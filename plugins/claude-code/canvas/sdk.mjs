// SPDX-License-Identifier: MIT

/**
 * Stand-in for `@github/copilot-sdk/extension` on Claude Code. The canvas extensions import the SDK
 * by name; `host.mjs` resolves that name here, so the extensions run unchanged.
 */

/** @type {Map<string, any>} canvas definitions by canvas ID */
export const canvases = new Map();

/** This process's session; `host.mjs` fills it in before it loads the extensions. */
export const session = {};

/** The view of it that the extensions now loading join. */
export const joining = { session };

export class CanvasError extends Error {
    constructor(code, message) {
        super(message);
        this.name = 'CanvasError';
        this.code = code;
    }
}

export const createCanvas = (definition) => definition;

export async function joinSession({ canvases: joined = [] } = {}) {
    // An extension that joins again for a new session leaves the open canvases with its first run.
    for (const canvas of joined) if (!canvases.has(canvas.id)) canvases.set(canvas.id, canvas);
    return joining.session;
}
