// SPDX-License-Identifier: MIT

/** Names Claude Code in the canvases' own text, where upstream names Copilot as the running host. */

import http from 'node:http';

/** Only these phrases mean the host. `Copilot CLI` and `GitHub Copilot app` name where a session came from. */
const HOST = /\bCopilot(?= (?:sessions?|version|is|summarized|compacts|does)\b| \$\{)/g;

export const nameHost = (text) => text.replace(HOST, 'Claude Code');

/** The pages' scripts are read from disk, so they change as they are sent. JSON holds user data and stays as it is. */
export function nameHostInScripts() {
    const createServer = http.createServer;
    http.createServer = (handler) => createServer((request, response) => {
        if (request.url.split('?')[0].endsWith('.mjs')) {
            const { end } = response;
            response.end = (body, ...rest) => end.call(response, body && nameHost(String(body)), ...rest);
        }
        return handler(request, response);
    });
}
