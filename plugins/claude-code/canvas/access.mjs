// SPDX-License-Identifier: MIT

/**
 * Keeps the canvas pages to this user. Every request needs this process's key, from the URL that
 * `open_canvas` returns or from the cookie set when that URL loads.
 */

import { randomBytes, timingSafeEqual } from 'node:crypto';
import http from 'node:http';

const KEY = randomBytes(32).toString('base64url');
const PARAMETER = 'access';
/** Browsers share cookies between ports, so each host process has its own name. */
const COOKIE = `hve-canvas-${process.pid}`;

const isKey = (value) => {
    const given = Buffer.from(value ?? '');
    return given.length === KEY.length && timingSafeEqual(given, Buffer.from(KEY));
};
const cookieOf = (request) => request.headers.cookie?.split(/; */).find((pair) => pair.startsWith(`${COOKIE}=`))?.slice(COOKIE.length + 1);

export function withKey(url) {
    const keyed = new URL(url);
    keyed.searchParams.set(PARAMETER, KEY);
    return keyed.href;
}

export function requireKey() {
    const createServer = http.createServer;
    http.createServer = (handler) => createServer((request, response) => {
        // Not `new URL`, which throws on some request paths and would end the host.
        if (isKey(new URLSearchParams(request.url.split('?')[1]).get(PARAMETER))) {
            response.setHeader('Set-Cookie', `${COOKIE}=${KEY}; Path=/; HttpOnly; SameSite=Strict`);
        } else if (!isKey(cookieOf(request))) {
            response.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
            response.end('This canvas page needs its key. Ask Claude to open the canvas again.');
            return;
        }
        return handler(request, response);
    });
}
