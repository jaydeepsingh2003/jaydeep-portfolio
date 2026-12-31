# Jaydeep Singh Galhotra

A personal portfolio with a video introduction, a project gallery with category filters, individual skill icons and an optional LeetCode activity calendar. It uses semantic HTML, CSS, JavaScript, GSAP, Lenis, Three.js, Lottie and Vite. The site runs without a database or API keys.

## Preview and edit

Use Node.js 22.12 or newer and run the following in this directory.

```sh
npm ci
npm run dev
```

- Edit the biography, experience, recognition and contact links in `index.html`.
- Edit projects in `content/projects.js`. The first four appear under Featured. Each entry belongs to AI, Full stack or Websites. Add a repository name to show a source link and a verified deployment URL to show a live demo.
- Update skill groups in `content/skills.js`. Each key matches a local SVG in `public/skills/`.
- The Vite plugin in `vite.config.js` uses `content/render.js` to generate the project, skill and LeetCode markup at build time. Use Vite to preview the source.
- `src/style.css` and `src/collections.css` control the responsive layout. `src/depth.css` and `src/studio.css` style the 3D layers below the intro.
- `src/depth.js` triggers the entrances and tracks scroll position. `src/objects.js` draws the rotating globe, stacked plates and medal. The globe uses locally sampled land coordinates in `content/land.json`. The effects respect the operating system’s reduced motion setting.
- `src/gallery.js` handles project filters, pointer tilt, and the opening and closing transitions. Visitors can use the left and right arrow keys in the project viewer and Escape to return to the gallery.
- `src/intro.js` handles the video, English captions and playback controls. The player pauses when the introduction scrolls offscreen. The stage is aligned to the subject and desk in the supplied video.
- `src/main.js` handles navigation, the local time in India and email copying. Clipboard access requires HTTPS or localhost. On other origins the fallback selects the email address.
- The downloadable résumé in `public/` includes a phone number. Replace the PDF before publishing if you want to keep that number private.
- See [media sources](CREDITS.md) and [technology icon credits](ICON-CREDITS.md) for attribution.

## Project selection

The gallery combines Kenova and Wanderlust from the résumé with 17 distinct projects from [Jaydeep’s public GitHub profile](https://github.com/jaydeepsingh2003/). Cinevexia represents the movie recommendation project also present as LBFC-Movies. The collection omits empty repositories, the profile README and forks without an identifiable contribution. Demo links are included only where the deployment matched the project during review.

## LeetCode

The navigation, intro and footer link to the public LeetCode profile. The statistics dashboard is hidden. To show the dashboard and point the navigation item to it, set `showLeetCode` to `true` in `vite.config.js` and rebuild. The original résumé PDF is unchanged.

The dashboard uses a dated snapshot of [jaydeepsg](https://leetcode.com/u/jaydeepsg/) in `content/leetcode.json`. Visitors can hover over or tap a day to see the submission count. Keyboard users can focus the calendar and use the arrow keys, Home and End.

To fetch new public statistics and badges, run the following before rebuilding.

```sh
npm run refresh:leetcode
```

The refresh script validates the profile, counts and calendar before replacing the snapshot. If LeetCode blocks automated requests, you can also run `npm run refresh:leetcode -- --file /path/to/profile.html` with the saved public profile HTML. If a new badge uses a remote URL, save it in `public/badges/` and update the icon mapping in `scripts/refresh-leetcode.mjs` before producing a fully offline copy.

## Build and share

```sh
npm run build
npm run preview
```

Upload the contents of `dist/` to a static host at the root of a domain. For a subdirectory, such as a project on GitHub Pages, build with `npm run build -- --base=/repository-name/` using the correct path.

Run `npm run standalone` for a self-contained `Jaydeep-Portfolio.html` with embedded fonts, video, icons and résumé. Open this file in a browser. External links to profiles, repositories and demos still require internet access.

## Interactions and fallbacks

- Use **Ctrl+K** or **⌘K** to find a section, skill, or project. The magnifier appears in the header below the video. The About section has a recruiter summary, a portfolio Q&A panel, and a theme toggle. Theme choice is stored locally when browser storage is available.
- **Ask Jaydeep** plays the original introduction for greetings. Other topics play prepared AI video summaries using Jaydeep’s voice and movement from his intro. Voice questions and prompt buttons start playback on supported browsers. Typed questions stay silent until the visitor selects **Watch AI reply**. The written answer includes details and links. Unknown topics get a short fallback and email link.
- Videos are static MP4s in `public/replies`, with matching English caption times in `src/captions.js`. The player requests just the selected clip. There is no runtime voice cloning, per-answer generation or paid avatar API. The browser may send microphone audio to its speech recognition provider. Typing works when microphone access is unavailable or denied.
- Speech was prepared locally with [Kyutai Pocket TTS](https://github.com/kyutai-labs/pocket-tts) ([CC BY 4.0 weights](https://creativecommons.org/licenses/by/4.0/)) using [sherpa-onnx](https://k2-fsa.github.io/sherpa/onnx/tts/pocket.html). The video uses facial landmarks and audio-driven mouth movements from the original recording. The model and intermediate voice files are excluded from the site.
- Answers come from the portfolio and matching rules in `src/answers.js`. An installed browser LanguageModel can optionally summarize long replies. No chat API key or model download is needed. The page keeps up to 30 exchanges in memory until cleared or reloaded. Run `node --test` to check matching and voice controls.
- Each case study combines the technical details from `content/projects.js` with a challenge and a three-step flow from `content/studies.js`. Keys must match. The awards open summaries from the résumé, not copies of issued certificates.
- The GitHub activity button requests public repository metadata on demand. Preview live site loads the linked deployment in a restricted iframe only after a click. Connectivity, API rate limits and third-party frame policies can affect those actions. Visit site and Source code open the originals directly.
- `src/motion.js` coordinates GSAP, ScrollTrigger, SplitText, Flip and Lenis. The horizontal featured gallery requires 1024 × 690 CSS pixels or more and normal motion preferences. Touch scrolling stays native. Reduced motion keeps the ordinary grid and disables scroll-linked animation.
- `src/studio.js` builds the Three.js scenes in a shared WebGL2 context. Devices without WebGL2 use the canvas projections in `src/objects.js`. Lower-power devices use smaller frame buffers and skip the photographic lens effect. `src/confirmation.js` loads the light Lottie player near Contact, with an SVG fallback.
- The standard build splits the JavaScript by feature. The standalone script makes a second in-memory build with all lazy modules inlined. Both versions include library notices. The static host can use `dist/404.html` as its custom error page at the domain root. No analytics or tracking is enabled.

## Checks before sharing

Verify desktop and mobile navigation, keyboard search, the project filters, role expansion, skill details, reduced motion, dark theme and PDF download. Test clipboard permissions on HTTPS. For the offline version, open the HTML with networking disabled. Live sites and GitHub activity require a connection. Check the embedded video controls and captions before replacing the original media.
