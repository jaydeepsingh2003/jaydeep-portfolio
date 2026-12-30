import { projects } from './projects.js'
import { studies } from './studies.js'
import { skills } from './skills.js'

const icon = name => `<svg aria-hidden="true" class="icon"><use href="#${name}"/></svg>`
const escape = text => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
const two = n => String(n).padStart(2,'0')
const newTab = 'target="_blank" rel="noopener noreferrer"'

const logos = {
  kenova: '<svg viewBox="0 0 40 40" fill="currentColor"><path d="M2 2h10v36H2zM14 18 27 2h12L20 24zm1 10 7-8 17 18H26z"/></svg>',
  wanderlust: '<svg viewBox="0 0 50 34" stroke="currentColor" fill="none" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"><path d="M2 30 18 4l16 26ZM22 23 32 6l16 24h-8"/></svg>',
  careerflow: '<svg viewBox="0 0 42 42" fill="currentColor"><path d="M2 20A18 18 0 0 1 20 2h20L29 13h-8a8 8 0 0 0-8 8v8L2 40zM18 24a6 6 0 0 1 6-6h16L18 40z"/></svg>',
  mealmate: '<svg viewBox="0 0 46 36" stroke="currentColor" fill="none" stroke-width="4" stroke-linecap="round"><path d="M2 32h42M4 25a19 18 0 0 1 38 0ZM23 7V3M17 2h12"/></svg>',
  resumepro: '<svg viewBox="0 0 42 42" fill="currentColor"><path d="M15 0C14 12 11 15 0 17c11 1 14 4 15 16 1-12 4-15 15-16C19 15 16 12 15 0m18 20c-1 7-2 9-9 10 7 1 8 3 9 10 1-7 2-9 9-10-7-1-8-3-9-10"/></svg>',
  aquarius: '<svg viewBox="0 0 40 40" fill="currentColor"><path d="M14 1h12v13h13v12H26v13H14V26H1V14h13z"/></svg>',
  hackfinity: '<svg viewBox="0 0 48 28" fill="none" stroke="currentColor" stroke-width="4"><path d="M24 14C17 7 15 3 11 3a11 11 0 0 0 0 22c9 0 17-22 26-22a11 11 0 0 1 0 22c-5 0-9-6-13-11z"/></svg>'
}

// Render the same project cover inside the details dialog by cloning it on open.
function cover(project) {
  const {id, name, image, mark = name} = project
  return `<div class="cover ${id}" aria-hidden="true">
    ${image ? `<img src="/projects/${image}.webp" loading="lazy" alt="">` : '<div class="art"></div>'}
    <div class="wordmark">${logos[id] || ''}${escape(mark)}</div>
  </div>`
}

export function workHTML() {
  const groups = ['Featured', 'All', 'AI', 'Full stack', 'Websites']
  const filters = groups.map(group => {
    const count = group === 'Featured' ? 4 : group === 'All' ? projects.length : projects.filter(p => p.category === group).length
    return `<button type="button" data-filter="${group}" aria-pressed="${group === 'Featured'}" aria-controls="projects-grid">${group} <sup>${two(count)}</sup></button>`
  }).join('')
  const cards = projects.map((p, index) => `
    <article class="work" data-id="${p.id}" data-category="${p.category}" ${index < 4 ? 'data-featured' : 'hidden'}>
      <div class="plate">${cover(p)}</div>
      <div class="work-label">
        <div>
          <h3><button type="button" aria-haspopup="dialog" aria-controls="project-detail">${escape(p.name)}<span class="sr-only"> project details</span></button></h3>
          <p>${escape(p.tagline)}</p>
        </div>
        <span class="circle-link">${icon('up-right')}</span>
      </div>
      <span class="project-type">${p.category}</span>
      <div class="work-links">
        ${p.repo ? `<a href="https://github.com/jaydeepsingh2003/${p.repo}" aria-label="View ${escape(p.name)} on GitHub" ${newTab}>${icon('github')}</a>` : ''}
        ${p.demo ? `<a href="${p.demo}" aria-label="Open ${escape(p.name)} live site" ${newTab}>${icon('up-right')}</a>` : ''}
      </div>
      <template>
        <p>${escape(p.summary)}</p>
        <h3>The challenge</h3><p>${escape(studies[p.id].challenge)}</p>
        <h3>How it works</h3><p>${escape(p.detail)}</p>
        <ol class="flow">${studies[p.id].flow.map(step => `<li>${escape(step)}</li>`).join('')}</ol>
        <h3>Built with</h3>
        <ul class="tools">${p.stack.map(tool => `<li>${escape(tool)}</li>`).join('')}</ul>
        ${p.repo || p.demo ? `<div class="project-links">
          ${p.repo ? `<a class="text-link" href="https://github.com/jaydeepsingh2003/${p.repo}" ${newTab}>${icon('github')} Source code</a>` : ''}
          ${p.demo ? `<a class="text-link" href="${p.demo}" ${newTab}>Visit site ${icon('up-right')}</a>` : ''}
        </div>` : ''}
        ${p.demo ? '<button type="button" class="preview-toggle" aria-expanded="false">Preview live site</button>' : ''}
        ${p.repo ? '<button type="button" class="repo-data">Check GitHub activity</button>' : ''}
      </template>
    </article>`).join('')
  return `
    <div class="work-controls">
      <div class="filters" role="group" aria-label="Filter projects">${filters}</div>
      <div class="layouts" role="group" aria-label="Project layout">
        <button type="button" data-layout="gallery" aria-pressed="true" aria-label="Gallery view">${icon('grid')}</button>
        <button type="button" data-layout="list" aria-pressed="false" aria-label="List view">${icon('list')}</button>
      </div>
    </div>
    <div role="status" class="sr-only" id="project-count"></div>
    <div class="work-grid" id="projects-grid">${cards}</div>
    <div class="rail-foot">
      <div class="rail-nav">
        <button aria-label="Previous pair">${icon('down')}</button>
        <div class="rail-progress"><i></i></div>
        <button aria-label="Next pair">${icon('down')}</button>
      </div>
      <button type="button" class="browse-all pill">Explore all ${projects.length} projects ${icon('down')}</button>
    </div>
  `
}

export function skillsHTML() {
  return Object.entries(skills).map(([category, tools]) => `
    <div class="skill-row">
      <h3>${escape(category)}</h3>
      <ul>${Object.entries(tools).map(([file, label]) =>
        `<li><button type="button" data-skill="${file}" aria-haspopup="dialog"><span class="keycap"><img src="/skills/${file}.svg" alt="" width="36" height="36" loading="lazy"></span>${label}</button></li>`
      ).join('')}</ul>
    </div>`).join('')
}

export function leetcodeHTML(data) {
  const {easy, medium, hard, badges, streak, activeDays, calendar, asOf} = data
  const count = easy + medium + hard
  const date = new Date(asOf)
  const dateText = d => new Date(d).toLocaleDateString('en-GB', {timeZone: 'UTC', month:'short', day:'numeric', year:'numeric'})
  const submissions = Object.values(calendar).reduce((a,b) => a+b, 0)
  const achievements = badges.map(badge => `
    <figure class="medal">
      <img width="180" height="180" loading="lazy" src="${escape(badge.icon)}" alt="">
      <figcaption>${escape(badge.name)}<small>Earned ${dateText(badge.date)}</small></figcaption>
    </figure>`).join('')
  const legend = [['Easy',easy], ['Medium',medium], ['Hard',hard]]
  return `
    <div class="coding-report">
      <div class="score">
        <div class="tally"><strong>${count}</strong> problems solved</div>
        <div class="difficulty-track" aria-hidden="true" style="grid-template-columns:${easy}fr ${medium}fr ${hard}fr"><i></i><i></i><i></i></div>
        <div class="difficulty-labels">${legend.map(([level, amount]) => `<span>${level} <b>${amount}</b></span>`).join('')}</div>
        ${count >= 100 ? `<p class="milestone">${icon('check')} 100-problem milestone reached</p>` : ''}
      </div>
      <div class="medals">${achievements}</div>
    </div>
    <div class="activity">
      <div class="activity-stats">
        <h3>${submissions} submissions</h3>
        <span><b>${activeDays}</b> active days</span><span><b>${streak} days</b> longest streak</span>
      </div>
      <div class="year-grid" data-calendar='${JSON.stringify(calendar)}' data-end="${asOf}" aria-label="Submission activity through ${dateText(date)}"></div>
      <div class="chart-caption">
        <span>Updated ${dateText(asOf)}</span>
        <span class="key">Less <i></i><i></i><i></i><i></i><i></i> More</span>
      </div>
    </div>`
}
