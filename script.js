'use strict'
const board = document.querySelector('canvas')
const ctx = board.getContext('2d')
const palette = document.querySelector('#palette')
const statusLine = document.querySelector('[role=status]')
const audio = document.querySelector('audio')
let selected = palette.querySelector('button')
let brush = ''
let stroke = null
const mute = document.querySelector('#mute')
const slider = document.querySelector('input')
let context, gain, previous = 60
function volume() {
  const value = Number(slider.value)
  if (value) previous = value
  mute.classList.toggle('silent', !value)
  mute.setAttribute('aria-label', value ? 'Mute' : 'Unmute')
  audio.muted = !value
  if (gain) gain.gain.setTargetAtTime(value/100, context.currentTime, 0.01)
  else audio.volume = value/100
}
slider.oninput = volume
mute.onclick = () => {
  slider.value = Number(slider.value) ? 0 : previous
  volume()
}
volume()
function enableSound() {
  // Web Audio gain also works on mobile browsers with fixed element volume.
  if (!context && window.AudioContext && location.protocol !== 'file:') {
    try {
      context = new AudioContext()
      const level = context.createGain()
      context.createMediaElementSource(audio).connect(level).connect(context.destination)
      gain = level
      audio.volume = 1
      volume()
    } catch { context = null }
  }
  context?.resume().catch(()=>{})
}
for (const b of palette.querySelectorAll('[data-track]')) b.setAttribute('aria-pressed','false')

palette.addEventListener('click', event => {
  const button = event.target.closest('button')
  if (!button || (selected === button && !audio.paused)) return
  stroke = null
  selected.setAttribute('aria-pressed', 'false')
  selected = button
  selected.setAttribute('aria-pressed', 'true')
  brush = selected.style.getPropertyValue('--ink')
  statusLine.textContent = ''
  audio.pause()
  const track = selected.dataset.track
  if (!track) {
    audio.removeAttribute('src')
    audio.load()
    return
  }
  enableSound()
  audio.src = 'audio/' + track + '.mp3'
  audio.play().catch(error => {
    if (selected === button && error.name !== 'AbortError')
      statusLine.textContent = 'Sound unavailable · Tap to retry'
  })
})

const wide = matchMedia('(width > 1350px)')
wide.addEventListener('change', () => {
  if (!wide.matches && selected.classList.contains('extra')) palette.querySelector('button').click()
})
const frame = document.querySelector('#frame')
const base = document.createElement('canvas')
const grid = base.getContext('2d')
const glow = new Map()
const inks = ['#95ec00','#ffb000','#ff307e','#4a91ff','#39ffe1']
let cols, rows, size, gap, animation
const pixels = new Map()
function paint(key, color) {
  const x = key % cols * size, y = Math.floor(key/cols) * size
  grid.clearRect(x,y,size,size)
  grid.fillStyle = color || '#313b4782'
  grid.fillRect(x,y,size-gap,size-gap)
}
function render() {
  const now = performance.now()
  ctx.clearRect(0,0,board.width,board.height)
  ctx.drawImage(base,0,0)
  for (const [key,flash] of glow) {
    const t = Math.max(0,now-flash.start-190)/2100
    if (t >= 1) { glow.delete(key); continue }
    ctx.globalAlpha = (1-t)**2
    ctx.shadowBlur = size*.8
    ctx.shadowColor = ctx.fillStyle = flash.color
    ctx.fillRect(key%cols*size, Math.floor(key/cols)*size,size-gap,size-gap)
  }
  ctx.shadowBlur = 0
  ctx.globalAlpha = 1
  animation = glow.size ? requestAnimationFrame(render) : 0
}
let source
function resize() {
  stroke = null
  const ratio = Math.min(devicePixelRatio,2)
  const w = Math.floor(frame.clientWidth*ratio), h = Math.floor(frame.clientHeight*ratio)
  if (!w || !h) return
  size = Math.round(12*ratio)
  const nx = Math.max(1,Math.floor(w/size))
  const ny = Math.max(1,Math.floor(h/size))
  if (cols && (nx !== cols || ny !== rows)) {
    // Always resize from the last edit, avoiding progressive loss on window drags.
    source ??= {cols,rows,pixels:new Map(pixels),glow:new Map(glow)}
    pixels.clear()
    glow.clear()
    const scale = Math.min(1,nx/source.cols,ny/source.rows)
    function project(key) {
      const x = (key%source.cols + .5 - source.cols/2)*scale
      const y = (Math.floor(key/source.cols) + .5 - source.rows/2)*scale
      return Math.floor(y+ny/2)*nx + Math.floor(x+nx/2)
    }
    source.pixels.forEach((color,key)=>pixels.set(project(key),color))
    source.glow.forEach((flash,key)=>glow.set(project(key),flash))
  }
  cols = nx
  rows = ny
  gap = Math.min(size-1,Math.round(ratio))
  base.width = board.width = size*cols
  base.height = board.height = size*rows
  board.style.width = board.width/ratio+'px'
  board.style.height = board.height/ratio+'px'
  for (let key=0;key<rows*cols;key++) paint(key,pixels.get(key))
  cancelAnimationFrame(animation)
  render()
}
resize()
new ResizeObserver(resize).observe(frame)

function position(event, rect) {
  return {
    x: (event.clientX - rect.left) * cols / rect.width,
    y: (event.clientY - rect.top) * rows / rect.height
  }
}
board.onpointerdown = event => {
  if (stroke || !event.isPrimary || event.button !== 0) return
  board.setPointerCapture(event.pointerId)
  stroke = {id: event.pointerId, last: position(event, board.getBoundingClientRect())}
}
board.onpointermove = event => {
  if (!stroke || stroke.id !== event.pointerId) return
  if (!(event.buttons & 1)) {
    stroke = null
    return
  }
  const rect = board.getBoundingClientRect()
  const samples = event.getCoalescedEvents?.()
  for (const sample of samples?.length ? samples : [event]) {
    const next = position(sample, rect)
    const last = stroke.last
    stroke.last = next
    const vx = next.x - last.x, vy = next.y - last.y
    const steps = Math.ceil(Math.max(Math.abs(vx), Math.abs(vy)) * 2)
    if (!steps) continue
    for (let i = 0; i <= steps; i++) {
      const x = Math.floor(last.x + vx*i/steps)
      const y = Math.floor(last.y + vy*i/steps)
      if (x < 0 || y < 0 || x >= cols || y >= rows) continue
      const key = y*cols + x
      if (stroke.key === key) continue
      stroke.key = key
      source = null
      if (brush) pixels.set(key,brush)
      else pixels.delete(key)
      paint(key,brush)
      glow.set(key,{start:performance.now(),color:inks[Math.floor(Math.random()*inks.length)]})
      if (!animation) animation = requestAnimationFrame(render)
    }
  }
}
function finish(event) {
  if (stroke?.id === event.pointerId) stroke = null
}
board.onpointerup = board.onpointercancel = board.onlostpointercapture = finish
window.addEventListener('blur', () => { stroke = null })


