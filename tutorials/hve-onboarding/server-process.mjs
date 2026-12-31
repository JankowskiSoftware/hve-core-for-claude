// Starts serve.mjs on a free port, for check.mjs and publish.mjs.
import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const serveFile = path.join(path.dirname(fileURLToPath(import.meta.url)), 'serve.mjs');

export function startServer() {
    const child = spawn(process.execPath, [serveFile, '0'], { stdio: ['ignore', 'pipe', 'inherit'] });
    const stopped = new Promise((resolve) => child.once('close', resolve));
    const address = new Promise((resolve, reject) => {
        let output = '';
        child.stdout.setEncoding('utf8').on('data', (data) => {
            output += data;
            const found = output.match(/Tutorial: (http:\/\/localhost:\d+\/)/)?.[1];
            if (found) resolve(found);
        });
        child.once('error', reject);
        child.once('exit', (code, signal) => reject(new Error(`server exited (${signal ?? code})`)));
    });
    return { address, stop: () => { child.kill(); return stopped; } };
}
