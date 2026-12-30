import { readFileSync } from 'node:fs'
import { defineConfig } from 'vite'
import { workHTML, skillsHTML, leetcodeHTML } from './content/render.js'
import leetcode from './content/leetcode.json' with { type: 'json' }

const showLeetCode = false
const productionDomain = process.env.VERCEL_PROJECT_PRODUCTION_URL
const siteOrigin = new URL(process.env.SITE_URL || (productionDomain
  ? 'https://' + productionDomain
  : 'https://jaydeepsingh-portfolio.vercel.app')).origin

// Produce a static, indexable page. No third-party requests are needed at runtime.
export default defineConfig({
  plugins: [{
    name: 'portfolio-content',
    generateBundle() {
      const notices = ['three','lenis'].map(pkg=>readFileSync('node_modules/'+pkg+'/LICENSE','utf8'))
      notices.push(readFileSync('node_modules/lottie-web/LICENSE.md','utf8'))
      notices.push('GSAP © GreenSock / Webflow. Standard license https://gsap.com/standard-license/')
      this.emitFile({ type:'asset',fileName:'LIBRARIES.txt',source:notices.join('\n\n') })
      this.emitFile({ type: 'asset', fileName: 'ICON-CREDITS.md', source: readFileSync('ICON-CREDITS.md') })
    },
    transformIndexHtml: {
      order: 'pre',
      handler(html) {
        const page = html.replaceAll('__SITE_ORIGIN__', siteOrigin)
          .replace(/<!-- if leetcode -->([\s\S]*?)<!-- end leetcode -->/g,
            (_, block) => showLeetCode ? block : '')
        return page.replace('<!-- projects -->', workHTML())
          .replace('<!-- skills -->', skillsHTML())
          .replace('<!-- leetcode navigation -->', showLeetCode
            ? '<a href="#leetcode">LeetCode</a>'
            : '<a href="https://leetcode.com/u/jaydeepsg/" target="_blank" rel="noopener noreferrer">LeetCode <svg class="icon" aria-hidden="true"><use href="#up-right"/></svg></a>')
          .replace('<!-- leetcode -->', () => leetcodeHTML(leetcode))
      }
    }
  }]
})
