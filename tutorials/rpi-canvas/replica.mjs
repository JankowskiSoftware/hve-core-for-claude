// Turns the real canvas UI into one self-contained HTML document: styles and modules inlined, shim and data run first.
// cspell:ignore importmap
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ext = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../plugins/base/extensions/rpi-workflow');
const uiDir = path.join(ext, 'ui');
const { renderShell } = await import(path.join(ext, 'lib/server.mjs'));
const script = (text) => text.replace(/<\/script/gi, '<\\/script');

// `shim` must be self-contained: its source is copied into the document and called there with `data`, before the UI modules.
export async function canvasDocument(shim, data, prefs) {
    const imports = {};
    for (const name of (await fs.readdir(uiDir)).filter((file) => file.endsWith('.mjs'))) {
        const code = (await fs.readFile(path.join(uiDir, name), 'utf8')).replace(/(\bfrom\s+|^import\s+)'\.\/([\w-]+\.mjs)'/gm, "$1'ui/$2'");
        imports[`ui/${name}`] = `data:text/javascript;base64,${Buffer.from(code).toString('base64')}`;
    }
    const css = await fs.readFile(path.join(uiDir, 'styles.css'), 'utf8');
    return renderShell(await fs.readFile(path.join(uiDir, 'index.html'), 'utf8'), prefs)
        .replace('<link rel="stylesheet" href="/ui/styles.css">', () => `<style>\n${css}</style>`)
        .replace('<script type="module" src="/ui/app.mjs"></script>', () => [
            `<script>(${script(shim.toString())})(${script(JSON.stringify(data).replace(/</g, '\\u003c'))});</script>`,
            `<script type="importmap">${JSON.stringify({ imports })}</script>`,
            `<script type="module">import 'ui/app.mjs';</script>`,
        ].join('\n'));
}
