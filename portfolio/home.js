const $ = selector => document.querySelector(selector)
const page = document.documentElement
const theme = $('#theme')
function paint() {
  const dark = page.dataset.theme === 'dark'
  theme.setAttribute('aria-pressed', dark)
  $('meta[name=theme-color]').content = dark ? '#161819' : '#faf9f6'
}
paint()
theme.onclick = () => {
  page.dataset.theme = page.dataset.theme === 'dark' ? 'light' : 'dark'
  try { localStorage.setItem('ym-colour', page.dataset.theme) } catch {}
  paint()
}

const clock = new Intl.DateTimeFormat('en-US', {timeZone:'Asia/Kolkata',hour:'numeric',minute:'2-digit'})
function setTime() { $('#localtime').textContent = clock.format(new Date())+' IST' }
setTime()
setInterval(setTime, 15000)

const menu = $('#menu'), nav = $('#navigation')
function showNav(open) {
  menu.setAttribute('aria-expanded',open)
  nav.classList.toggle('expanded',open)
}
menu.onclick = e => {
  const open = !nav.classList.contains('expanded')
  showNav(open)
  if(open && e.detail===0)nav.querySelector('a').focus()
}
document.addEventListener('click', e=>{if(!menu.contains(e.target)) showNav(false)})
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && nav.classList.contains('expanded')) {showNav(false); menu.focus()}
})
document.addEventListener('focusin',e=>{if(!e.target.closest('.bar')) showNav(false)})
const anchors = Array.from(nav.querySelectorAll('a[href^="#"]'))
const sections = anchors.map(a=>$(a.hash))
function highlight(){
  const atEnd = window.scrollY+innerHeight >= page.scrollHeight-2
  const index = atEnd ? sections.length-1 : sections.findLastIndex(el=>el.getBoundingClientRect().top < innerHeight*.31)
  anchors.forEach((a,i)=>i===index ? a.setAttribute('aria-current','location') : a.removeAttribute('aria-current'))
}
addEventListener('scroll',highlight,{passive:true})
addEventListener('resize',highlight)
highlight()

const more = $('#more'), other = $('#other-work')
more.hidden = false
other.hidden = true
$('#less').hidden = false
$('#less').onclick = ()=>{
  more.click()
  more.focus({preventScroll:true})
  $('#work').scrollIntoView({block:'start'})
}
more.onclick = ()=>{
  other.hidden = !other.hidden
  more.setAttribute('aria-expanded',!other.hidden)
  more.querySelector('span').textContent = other.hidden ? 'All projects' : 'Show less'
  if(!other.hidden){
    other.querySelector('h3').focus({preventScroll:true})
    other.scrollIntoView({block:'start'})
  }
}
const video = $('#cinema video')
for(const a of document.querySelectorAll('[data-open]')){
  const dialog = $('#'+a.dataset.open)
  a.onclick = e=>{
    if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||!dialog.showModal)return
    e.preventDefault()
    dialog.showModal()
    if(dialog.id==='cinema'){
      if(!video.src)video.src=a.href
      video.currentTime=0
      video.play().catch(()=>{})
    }
  }
  dialog.onclick = e=>{if(e.target===dialog||e.target.closest('[data-close]'))dialog.close()}
  dialog.onclose = ()=>{if(dialog.id==='cinema')video.pause()}
}
let noticeTimer
$('#copy').onclick=async()=>{
  const item=$('.email a')
  try{
    await navigator.clipboard.writeText(item.textContent)
    $('#notice').textContent='Email copied'
  }catch{
    const range=document.createRange()
    range.selectNodeContents(item)
    const selection=getSelection()
    selection.removeAllRanges()
    selection.addRange(range)
    $('#notice').textContent='Select Copy to save this address'
  }
  clearTimeout(noticeTimer)
  noticeTimer=setTimeout(()=>$('#notice').textContent='',2600)
}
