/**
 * Renders the robot model from every angle into frames/, ready for draw.py.
 * Usage: node render.js [path/to/model.glb]
 */

const fs = require('fs');
const http = require('http');
const path = require('path');
const { chromium } = require('playwright');

const FRAMES = 72;
const WIDTH = 2000;
const HEIGHT = 1900;

const model = path.resolve(process.argv[2] || path.join(__dirname, '../../models/GeraldOptimized.glb'));
const three = path.join(__dirname, 'node_modules/three');
const output = path.join(__dirname, 'frames');

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.wasm': 'application/wasm' };

const server = http.createServer((request, response) => {
  const url = request.url.split('?')[0];
  let file = path.join(__dirname, 'scene.html');
  if (url === '/model.glb') file = model;
  else if (url.startsWith('/three/')) file = path.join(three, url.slice('/three/'.length));

  fs.readFile(file, (error, data) => {
    response.writeHead(error ? 404 : 200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' });
    response.end(data);
  });
});

async function main() {
  fs.rmSync(output, { recursive: true, force: true });
  fs.mkdirSync(output);
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));

  const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  try {
    const page = await browser.newPage();
    await page.goto(`http://127.0.0.1:${server.address().port}/`);
    await page.evaluate(() => loadModel());

    for (let i = 0; i < FRAMES; i++) {
      for (const pass of ['normal', 'depth']) {
        const url = await page.evaluate(args => renderPass(...args), [pass, i / FRAMES, WIDTH, HEIGHT]);
        const name = `${String(i).padStart(2, '0')}-${pass}.png`;
        fs.writeFileSync(path.join(output, name), Buffer.from(url.split(',')[1], 'base64'));
      }
      console.log(`Rendered ${i + 1}/${FRAMES}`);
    }
  } finally {
    await browser.close();
    server.close();
  }
}

main().catch(error => {
  console.error(error);
  process.exit(1);
});
