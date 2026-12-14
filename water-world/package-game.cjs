// Pack all relative styles, scripts, images and the font into an offline HTML file.
const fs = require('node:fs');
const path = require('node:path');
const read = (file) => fs.readFileSync(path.join(__dirname, file), 'utf8');
if (!process.argv[2]) throw Error('Usage: node package-game.cjs /path/to/WaterWorld.html');
const css = read('style.css').replace(/url\(["']?(assets\/[\w.-]+)["']?\)/g, (_, file) => {
  const type = file.endsWith('.woff') ? 'font/woff' : 'image/webp';
  return (
    'url("data:' +
    type +
    ';base64,' +
    fs.readFileSync(path.join(__dirname, file)).toString('base64') +
    '")'
  );
});
const html = read('index.html')
  .replace(/<link rel="stylesheet" href="style.css"\s*\/?>/, () => '<style>' + css + '</style>')
  .replace(/<script src="([a-z]+\.js)"><\/script>/g, (_, src) => '<script>' + read(src) + '</script>')
  .replace(
    '</head>',
    () => '<script type="text/plain" id="font-license">' + read('assets/OFL.txt') + '</script></head>',
  );
fs.writeFileSync(process.argv[2], html);
