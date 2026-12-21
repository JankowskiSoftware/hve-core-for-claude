// SPDX-License-Identifier: MIT

import { createHash } from 'node:crypto';

/** Claude Code names a subagent with a short hex ID; the canvases expect a UUID, so derive a stable one. */
export function agentUuid(sessionId, agentId) {
    const hex = createHash('sha256').update(`${sessionId}/${agentId}`).digest('hex');
    return [hex.slice(0, 8), hex.slice(8, 12), hex.slice(12, 16), hex.slice(16, 20), hex.slice(20, 32)].join('-');
}

const textOf = (content) => (typeof content === 'string'
    ? content
    : Array.isArray(content) ? content.map((block) => (block?.type === 'text' ? block.text : block?.type ? `[${block.type}]` : '')).join('\n') : '');

/**
 * Turns one Claude Code transcript (the main session's or one subagent's) into the Copilot session
 * events the Session Log canvas reads. Feed it records in file order; each call returns the events
 * that record adds.
 *
 * @param {{ sessionId: string, agent?: { id: string, type?: string, description?: string, toolUseId?: string, model?: string } | null }} options
 */
export function createConverter({ sessionId, agent = null }) {
    const agentId = agent ? agentUuid(sessionId, agent.id) : undefined;
    let started = false;
    let model = null;
    /** The API response being read: Claude Code writes one record per content block. */
    let turn = null;
    let endedId = null;
    let sequence = 0;

    return function convert(record) {
        const events = [];
        const at = record.timestamp ?? record.attachment?.timestamp;
        const emit = (type, data, timestamp = at) => {
            events.push({ id: `${record.uuid ?? sessionId}-${sequence++}`, type, timestamp, ...(agentId && { agentId }), data });
        };
        const endTurn = () => {
            if (!turn) return;
            const usage = turn.usage ?? {};
            const cacheReadTokens = usage.cache_read_input_tokens ?? 0;
            const cacheWriteTokens = usage.cache_creation_input_tokens ?? 0;
            emit('session.usage_record', {
                usage: {
                    model: turn.model,
                    inputTokens: (usage.input_tokens ?? 0) + cacheReadTokens + cacheWriteTokens,
                    outputTokens: usage.output_tokens ?? 0,
                    cacheReadTokens,
                    cacheWriteTokens,
                },
            }, turn.at);
            emit('assistant.turn_end', { turnId: turn.id, model: turn.model }, turn.at);
            endedId = turn.id;
            turn = null;
        };

        if (!started && at) {
            started = true;
            if (agent) {
                emit('subagent.started', {
                    agentName: agent.type, agentDisplayName: agent.type, agentType: agent.type,
                    agentDescription: agent.description, toolCallId: agent.toolUseId, model: agent.model,
                });
            } else {
                emit('session.start', {
                    sessionId, producer: 'Claude Code', startTime: at,
                    context: { cwd: record.cwd, branch: record.gitBranch },
                });
            }
        }

        const { message } = record;
        if (record.type === 'assistant' && message) {
            if (turn?.id !== message.id && endedId !== message.id) {
                endTurn();
                if (message.model && message.model !== model) {
                    model = message.model;
                    emit('session.model_change', { newModel: model, reasoningEffort: record.effort });
                }
                emit('assistant.turn_start', { turnId: message.id, model });
                turn = { id: message.id, model };
            }
            if (turn) Object.assign(turn, { usage: message.usage, at });
            const blocks = Array.isArray(message.content) ? message.content : [];
            const content = blocks.filter((block) => block.type === 'text').map((block) => block.text).join('\n');
            const reasoningText = blocks.filter((block) => block.type === 'thinking').map((block) => block.thinking).join('\n');
            if (content || reasoningText) {
                emit('assistant.message', { messageId: record.uuid, turnId: message.id, model, content, ...(reasoningText && { reasoningText }) });
            }
            for (const block of blocks.filter((item) => item.type === 'tool_use')) {
                const mcp = /^mcp__(.+?)__(.+)$/.exec(block.name);
                emit('tool.execution_start', {
                    toolCallId: block.id, toolName: block.name, arguments: block.input, turnId: message.id,
                    ...(mcp && { mcpServerName: mcp[1], mcpToolName: mcp[2] }),
                });
            }
            if (message.stop_reason && message.stop_reason !== 'tool_use') endTurn();
            return events;
        }

        // Claude Code repeats results in its records of API requests.
        const results = record.type === 'user' && Array.isArray(message?.content) ? message.content.filter((block) => block.type === 'tool_result') : [];
        for (const result of results) {
            const content = textOf(result.content);
            emit('tool.execution_complete', {
                toolCallId: result.tool_use_id, success: !result.is_error,
                ...(result.is_error ? { error: { message: content } } : { result: { content } }),
            });
        }
        if (results.length) return events;
        // Results and attachments can arrive between the blocks of one response; a prompt cannot.
        if (record.type === 'user') endTurn();

        const prompt = record.type === 'user' ? textOf(message?.content) : null;
        const { attachment } = record;
        if (record.invokedSkill) {
            emit('skill.invoked', { name: record.invokedSkill.name, path: record.invokedSkill.path, content: prompt });
        } else if (prompt && !record.isMeta && !record.isCompactSummary) {
            emit('user.message', { content: prompt });
        } else if (attachment?.type === 'queued_command') {
            emit('user.message', { content: textOf(attachment.prompt), delivery: 'steering' });
        } else if (attachment?.type === 'prompt_snapshot' && Array.isArray(attachment.systemPrompt)) {
            emit('system.message', { role: 'system', content: attachment.systemPrompt.join('\n\n') });
        } else if (attachment?.hookEvent && attachment.type.startsWith('hook_') && attachment.type !== 'hook_additional_context') {
            const success = attachment.type === 'hook_success';
            const hook = { hookInvocationId: record.uuid, hookType: attachment.hookEvent };
            emit('hook.start', { ...hook, input: { toolName: attachment.hookName } });
            emit('hook.end', { ...hook, success, ...(!success && { error: { message: attachment.stderr || attachment.content || attachment.type } }) });
        } else if (record.subtype === 'compact_boundary') {
            const { trigger, preTokens, postTokens } = record.compactMetadata ?? {};
            emit('session.compaction_start', { trigger, currentTokens: preTokens });
            emit('session.compaction_complete', { success: true, preCompactionTokens: preTokens, postCompactionTokens: postTokens });
        }
        return events;
    };
}
