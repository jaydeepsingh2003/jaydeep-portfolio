import { readFileSync, writeFileSync, readdirSync } from 'node:fs'
import { extname } from 'node:path'
import assert from 'node:assert/strict'
import { build } from 'vite'

// Rebundle the lazy WebGL module into the HTML for offline use. The normal
// hosted build still defers its download until the About section approaches.
const { output } = await build({ build: { write:false,
  rolldownOptions:{ output:{ codeSplitting:false } }
}})
const chunks=output.filter(entry=>entry.type==='chunk')
assert.equal(chunks.length,1)
const js = chunks[0].code.replaceAll(/<\/script/gi,'<\\/script')

// Run from the project root after the default Vite build.
const read = path => readFileSync('dist' + path, 'utf8')
const mime = {
  '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml',
  '.mp4': 'video/mp4', '.m4a': 'audio/mp4', '.vtt': 'text/vtt', '.pdf': 'application/pdf', '.woff2': 'font/woff2'
}
function embed(path) {
  const type = mime[extname(path)]
  assert(type, 'Unexpected asset ' + path)
  return 'data:' + type + ';base64,' + readFileSync('dist' + path).toString('base64')
}

const notices = [read('/DM-Sans-License.txt'), read('/ICON-CREDITS.md'), read('/LIBRARIES.txt')].join('\n')
const clips=readdirSync('dist/replies').filter(name=>name.endsWith('.m4a'))
  .map(name=>'<audio data-clip="'+name.slice(0,-4)+'" src="/replies/'+name+'"></audio>').join('')
const html = read('/index.html')
  .replace('</body>', '<template id="offline-clips">'+clips+'</template></body>')
  // The poster and the fallback download can reuse their existing data URLs.
  .replace(/<link rel="preload"[^>]*>/g, '')
  .replace('hidden href="/media/intro.mp4" download', 'hidden download="Jaydeep-intro.mp4"')
  .replace('</body>', `<script>document.querySelector('.intro-error').href = document.querySelector('#intro').src</script></body>`)
  .replace(/<script[^>]+src="(\/assets\/[^"]+\.js)"[^>]*><\/script>/g,
    () => '<script type="module">' + js + '</script>')
  .replace(/<link rel="stylesheet"[^>]+href="(\/assets\/[^"]+\.css)"[^>]*>/g, (_, path) => {
    const css = read(path).replace(/url\(["']?(\/assets\/[^)"']+)["']?\)/g,
      (_, file) => 'url(' + embed(file) + ')')
    return '<style>\n/*' + notices + '*/\n' + css + '</style>'
  })
  .replace(/(src|href|poster)="(\/[^"]+)"/g, (_, attr, path) => attr + '="' + embed(path) + '"')

assert(!/<(?:img|video|audio|track|script)\b[^>]*\bsrc="(?!data:)/.test(html), 'Found an unembedded asset')
assert(html.includes('<style>') && html.includes('<script type="module">'), 'Build tags changed')
writeFileSync('Jaydeep-Portfolio.html', html)
