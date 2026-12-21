// SPDX-License-Identifier: MIT

import type { Register } from 'claude-code'

/** Submits what the user sends from a canvas as a prompt, the way the Copilot host does. */
export const register: Register = on => {
  let isWatching = false

  on('session.start', async ($, e, next) => {
    const started = await next(e)
    const env = await $.process.hookEnv()
    const outbox = `${env.CLAUDE_PLUGIN_ROOT}/claude-code/canvas/outbox.mjs`
    // Runs again on /clear, which gives the session a new ID.
    await $.process.run(['node', outbox, 'session'], { env })
    if (isWatching) return started
    isWatching = true

    const report = (id: string, outcome: object) =>
      $.process.run(['node', outbox, 'done', id, JSON.stringify(outcome)], { env })
    const submit = async (line: string) => {
      const { id, prompt, mode } = JSON.parse(line)
      const isImmediate = mode === 'immediate'
      try {
        await $.prompt.submit({ text: prompt, wait: !isImmediate })
        await report(id, { delivery: isImmediate ? 'steering' : 'idle' })
      } catch (error) {
        await report(id, { error: String(error) })
      }
    }
    void (async () => {
      let rest = ''
      for await (const { stream, text } of $.process.spawn({ argv: ['node', outbox, 'watch'], env })) {
        if (stream !== 'stdout') continue
        const lines = (rest + text).split('\n')
        rest = lines.pop() ?? ''
        for (const line of lines) void submit(line)
      }
      isWatching = false
    })()

    return started
  })
}
