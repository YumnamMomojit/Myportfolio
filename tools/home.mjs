// Run node tools/home.mjs after editing the shared Cloud Island content.
import { readFileSync, writeFileSync } from 'node:fs'
const file = path => new URL('../' + path, import.meta.url)
const source = readFileSync(file('js/data.js')).toString('base64')
const {PROFILE:profile,PROJECTS,ARCHIVE,EXPERIENCE,PUBLICATIONS,THESES,EDUCATION,CERTIFICATIONS,SKILLS} = await import('data:text/javascript;base64,' + source)
const h = text => String(text).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const icons = {
 ne:'<path d="M5 19 19 5M6 5h13v13"/>',
 right:'<path d="M3 12h17m-7-7 7 7-7 7"/>',
 down:'<path d="M12 3v17m-7-7 7 7 7-7"/>',
 up:'<path d="M12 21V4m-7 7 7-7 7 7"/>',
 moon:'<path d="M20.7 14.1A9 9 0 0 1 9.9 3.3 9 9 0 1 0 20.7 14Z"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.6 1.6m12.8 12.8L20 20M4 20l1.6-1.6M18.4 5.6 20 4"/>',
 menu:'<path d="M2 8h20M2 16h20"/>',close:'<path d="m5 5 14 14M19 5 5 19"/>',
 play:'<path fill="currentColor" stroke="none" d="M6 4.8Q6 3.1 7.6 4L20 11Q21.6 12 20 13L7.6 20Q6 21 6 19.2Z"/>',
 game:'<path d="M7 5h10q3.1 0 4 5l1.1 6.6c.5 3.6-2.3 4.1-4.5 1.6L15.7 16H8.3l-1.9 2.2c-2.2 2.5-5 2-4.5-1.6L3 10Q3.9 5 7 5Z"/><path d="M5.6 10.7h4.8M8 8.3v4.8M15 11.8h.2m2.55-2.5h.2" stroke-width="2.2"/>',
 pin:'<path d="M20 10c0 5-8 12-8 12s-8-7-8-12a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.8"/>',
 plus:'<path d="M4 12h16M12 4v16"/>',
 copy:'<rect x="8" y="8" rx="2" width="13" height="13"/><path d="M15 5V4a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1v10q0 1 1 1h1"/>',
 github:'<path fill="currentColor" stroke="none" d="M12 .9a11.35 11.35 0 0 0-3.6 22.1c.56.1.78-.24.78-.55l-.01-2.12c-3.15.68-3.82-1.34-3.82-1.34-.52-1.3-1.26-1.66-1.26-1.66-1.03-.7.08-.69.08-.69 1.14.08 1.74 1.17 1.74 1.17 1 1.74 2.65 1.24 3.29.95.1-.73.4-1.23.72-1.51-2.52-.29-5.17-1.26-5.17-5.6 0-1.24.44-2.26 1.17-3.05-.11-.29-.5-1.45.11-3.01 0 0 .96-.31 3.13 1.16a10.8 10.8 0 0 1 5.7 0c2.17-1.47 3.13-1.16 3.13-1.16.61 1.56.22 2.72.11 3.01a4.46 4.46 0 0 1 1.17 3.05c0 4.35-2.65 5.31-5.19 5.59.41.36.77 1.04.77 2.1l-.01 3.11c0 .31.2.66.79.55A11.35 11.35 0 0 0 12 .9Z"/>',
 linkedin:'<path stroke="none" fill="currentColor" fill-rule="evenodd" d="M3.15 1.6h17.7q1.55 0 1.55 1.55v17.7q0 1.55-1.55 1.55H3.15q-1.55 0-1.55-1.55V3.15Q1.6 1.6 3.15 1.6Zm1.6 7.72h3.11V19.3H4.75zm1.56-4.95a1.8 1.8 0 1 1 0 3.6 1.8 1.8 0 0 1 0-3.6ZM9.93 9.32h2.97v1.37h.04a3.26 3.26 0 0 1 2.95-1.62c3.14 0 3.72 2.07 3.72 4.77v5.46h-3.1v-4.84c0-1.17-.02-2.65-1.62-2.65-1.62 0-1.86 1.26-1.86 2.56v4.93h-3.1Z"/>',
 scholar:'<path d="m1 9 11-5 11 5-11 5Z"/><path d="M5 11v6q7 5 14 0v-6M22 10v7"/>',
 stackoverflow:'<path d="M4 16v5h15v-5M7 17h9M7.4 13.2l9.1 1.3m-8-5.6 8.5 3.2m-6.1-7 7.6 4.8M15 2l5.5 6"/>'
}
function icon(id){return `<svg class="icon i-${id}" width="20" height="20" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[id]}</svg>`}
function link(url,body,cls='textlink',attrs=''){return `<a class="${cls}" href="${h(url)}" target="_blank" rel="noopener noreferrer" ${attrs}>${body}</a>`}
const networkNames = {github:'GitHub',linkedin:'LinkedIn',scholar:'Google Scholar',stackoverflow:'Stack Overflow'}
const social = Object.keys(networkNames).map(id=>link(profile.links[id],icon(id),'social',`aria-label="${networkNames[id]}" title="${networkNames[id]}"`))
const chips=items=>`<ul class="tags">${items.map(t=>`<li>${h(t)}</li>`).join('')}</ul>`
const list=items=>`<ul class="bullets">${items.map(t=>`<li>${h(t)}</li>`).join('')}</ul>`
const row=(title,subtitle,detail,side='')=>`<details class="fold"><summary>${side}<span><strong>${h(title)}</strong><small>${h(subtitle)}</small></span>${icon('plus')}</summary><div class="inside">${detail}</div></details>`
const sem=PROJECTS.find(p=>p.short==='SEM AI')
const arrow=icon('ne')
const fields={
 location:h(profile.location),name:h(profile.name),year:new Date().getFullYear(),email:h(profile.links.email),
 socials:social.slice(0,3).join(''),footerSocials:social.join(''),
 scholarLink:link(profile.links.scholar,'Google Scholar '+arrow),
 semTags:chips(['Agentic AI','Model routing','Evaluation']),semUrl:h(sem.link.url),semLink:link(sem.link.url,'Open Sem'+arrow,'cta'),
 projects:PROJECTS.filter(p=>p!==sem).map(p=>row(p.name,p.client,list(p.points)+chips(p.tech)+(p.link?link(p.link.url,h(p.link.label)+arrow):''))).join(''),
 archive:ARCHIVE.map(p=>`<article><strong>${h(p.name)}</strong><p>${h(p.desc)}</p></article>`).join(''),
 publications:[...PUBLICATIONS].reverse().sort((a,b)=>Number(b.venue.match(/20\d\d/)?.[0]||0)-Number(a.venue.match(/20\d\d/)?.[0]||0)).map(p=>{
   const year=p.venue.match(/20\d\d/)?.[0]||''
   const card=`<time>${year}</time><div><h3>${h(p.title)}</h3><p>${h(p.venue)}</p>${p.note?`<small>${h(p.note)}</small>`:''}</div>`
   return p.url?link(p.url,card+arrow,'paper'):`<article class="paper">${card}</article>`
 }).join(''),
 theses:list(THESES.map(t=>t.title)),
 jobs:[...EXPERIENCE].reverse().sort((a,b)=>Number(b.short==='Indira University')-Number(a.short==='Indira University')).map(e=>row(e.role,e.org,list(e.points)+chips(e.tags),`<time>${h(e.period)}</time>`)).join(''),
 education:list(EDUCATION.map(e=>e.degree+' · '+e.school+' · '+e.period)),
 certifications:list(CERTIFICATIONS.map(c=>c.name+' · '+c.issuer)),
 skills:SKILLS.map(g=>`<h4>${h(g.name)}</h4>${chips(g.items)}`).join(''),
 stats:profile.stats.map(s=>`<div><strong>${h(s.value)}</strong><p>${h(s.label)}</p></div>`).join('')
}
const html=readFileSync(file('tools/portfolio.html'),'utf8').replace(/\[\[(\w+)\]\]/g,(_,key)=>{
 if (Object.hasOwn(icons,key))return icon(key)
 if (!Object.hasOwn(fields,key))throw Error(key)
 return fields[key]
})
writeFileSync(file('index.html'),html)
