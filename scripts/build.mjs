import { copyFileSync, lstatSync, mkdirSync, readFileSync, readdirSync, rmSync } from 'node:fs'
import { dirname, posix } from 'node:path'
import { fileURLToPath } from 'node:url'

process.chdir(fileURLToPath(new URL('../', import.meta.url)))

// Keep build scripts, credentials and repository metadata outside the Pages artifact.
const pages = ['index.html', 'fa/index.html', 'en/index.html']
const files = new Set([...pages, '404.html', 'sitemap.xml', 'robots.txt', 'resume.pdf', 'resume-fa.pdf'])
for (const dir of ['assets', 'projects']) {
  for (const name of readdirSync(dir)) {
    if (/^[\w-]+\.(?:css|js|woff2|webp|png|jpe?g|svg|mp4)$/i.test(name) || name === 'licenses.txt') {
      files.add(`${dir}/${name}`)
    }
  }
}

function checkReference(source, ref) {
  if (/^(?:[a-z]+:|\/\/)/i.test(ref)) return
  const path = ref.split(/[?#]/)[0]
  const cleanPath = path.replace(/^\/+/, '')
  let target = posix.join(posix.dirname(source), cleanPath)
  if (!cleanPath || cleanPath.endsWith('/')) target = posix.join(target, 'index.html')
  if (!files.has(target)) throw new Error(`${source} references missing file ${ref}`)
}

for (const page of pages) {
  const html = readFileSync(page, 'utf8')
  const ids = new Set(Array.from(html.matchAll(/\bid="([^"]+)"/g), match => match[1]))
  for (const [, ref] of html.matchAll(/\b(?:src|href|poster|data-mobile|data-desktop)="([^"]+)"/g)) {
    if (ref.startsWith('#')) {
      if (!ids.has(ref.slice(1))) throw new Error(`${page} references missing anchor ${ref}`)
    } else {
      checkReference(page, ref)
    }
  }
}
for (const page of pages) {
  const html = readFileSync(page, 'utf8')
  const schema = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])
  const profile = schema['@graph'].find(node => node['@type'] === 'ProfilePage')
  if (!html.includes('rel="canonical" href="' + profile.url + '"')) throw Error('Canonical mismatch')
  for (const [, ref] of html.matchAll(/srcset="([^" ]+)/g)) checkReference(page, ref)
  checkReference('index.html', new URL(profile.image).pathname.slice(1))
}
const css = readFileSync('assets/style.css', 'utf8')
for (const [, ref] of css.matchAll(/url\(\s*['"]?([^'"\s)]+)/g)) checkReference('assets/style.css', ref)
checkReference('assets/script.js', 'processor.js')

for (const file of files) {
  const info = lstatSync(file)
  if (!info.isFile() || !info.size) throw new Error(`Invalid or empty file: ${file}`)
}
rmSync('dist', { recursive: true, force: true })
for (const file of files) {
  mkdirSync(dirname(`dist/${file}`), { recursive: true })
  copyFileSync(file, `dist/${file}`)
}
console.log(`Validated and copied ${files.size} files to dist/`)
