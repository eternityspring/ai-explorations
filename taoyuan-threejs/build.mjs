// Inline this project's scripts, font and licenses. No runtime requests or build dependencies.
import { readFileSync, writeFileSync } from 'node:fs';

const local = (path) => new URL(path, import.meta.url);
const read = (path) => readFileSync(local(path), 'utf8');
const font = readFileSync(local('vendor/brush.ttf')).toString('base64');
const licenses = ['vendor/Three-LICENSE.txt', 'vendor/MaShanZheng-OFL.txt'].map(read).join('\n\n');
const standalone = read('index.html')
  .replace(/vendor\/brush\.ttf(?:\?v=\d+)?/, 'data:font/ttf;base64,' + font)
  .replace(/<script src="([^"]+\.js)"><\/script>/g, (_, name) => {
    const code = read(name).replace(/<\/script/gi, '<\\/script');
    return `<script>\n${code}\n</script>`;
  })
  .replace('</head>', () => `<!--\n${licenses}\n-->\n</head>`);

writeFileSync(local('烁皓山居.html'), standalone.replace(/[ \t]+$/gm, ''));
