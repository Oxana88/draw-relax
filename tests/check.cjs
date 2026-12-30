const {chromium} = require('playwright-core')
const assert = require('node:assert/strict')
const path = require('node:path')
const {pathToFileURL} = require('node:url')
;(async () => {
 const browser = await chromium.launch()
 try {
 const p = await browser.newPage({hasTouch:true})
 const errors = [], tracks = []
 p.on('pageerror', e=>errors.push(e.message))
 p.on('request', r=>{if(r.url().includes('.mp3')) tracks.push(r.url())})
 await p.goto(pathToFileURL(path.resolve(__dirname,'../index.html')).href)
 for(const [width,height] of [[320,568],[360,640],[568,320],[390,844],[667,375],[1280,800]]) {
   await p.setViewportSize({width,height})
   await p.waitForTimeout(120)
   assert(await p.evaluate(()=>document.body.scrollWidth<=innerWidth && document.body.scrollHeight<=innerHeight && [...document.querySelectorAll('button,canvas')].every(b=>b.getBoundingClientRect().bottom<=innerHeight)))
 }
 assert.equal(tracks.length,0)
 const b = p.locator('canvas'), state = ()=>b.evaluate(c=>c.toDataURL())
 const {x,y}=await b.boundingBox()
 for(const name of ['forest','ocean','fire','night','river']){
   await p.locator('[data-track='+name+']').click()
   await p.waitForFunction(n=>{const a=document.querySelector('audio');return a.src.endsWith(n+'.mp3') && a.loop && !a.paused && a.currentTime>0 && a.duration>29},name,{timeout:4000})
 }
 await p.locator('input').fill('32')
 await p.locator('#mute').click()
 assert(await p.evaluate(()=>document.querySelector('audio').muted))
 await p.locator('#mute').click()
 assert.equal(await p.locator('input').inputValue(),'32')
 const orig = await state()
 const m=p.mouse
 await m.click(x+30,y+50)
 await m.down({button:'right'})
 await m.move(x+200,y+50)
 await m.up({button:'right'})
 assert.equal(await state(),orig)
 async function draw(){
   await m.move(x+30,y+50)
   await m.down()
   await m.move(x+200,y+50)
   await m.up()
 }
 await draw()
 await p.waitForTimeout(90)
 const trail=await state()
 await p.locator('[data-track=fire]').click()
 await p.waitForTimeout(2400)
 const line=await state()
 assert.notEqual(trail,line)
 assert(await p.evaluate(()=>[...pixels.values()].every(c=>c==='#1ec6d2')))
 assert.notEqual(line,orig)
 await m.move(x+80,y+160)
 assert.equal(await state(),line)
 await p.locator('button').first().click()
 assert(await p.evaluate(()=>document.querySelector('audio').paused))
 await draw()
 await p.waitForTimeout(80)
 assert.notEqual(await state(),orig)
 await p.waitForTimeout(2400)
 assert.equal(await state(),orig)
 await p.locator('[data-track=forest]').tap()
 const cdp=await p.context().newCDPSession(p)
 for(const type of ['touchStart','touchMove','touchEnd']){
   await cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:x+50,y:y+(type==='touchStart'?50:200)}]})
 }
 await p.waitForTimeout(100)
 const touch=await state()
 assert.notEqual(touch,orig)
 for(const type of ['mousePressed','mouseMoved','mouseReleased']){
   await cdp.send('Input.dispatchMouseEvent',{type,pointerType:'pen',button:'left',buttons:type==='mouseReleased'?0:1,x:x+140,y:y+(type==='mousePressed'?80:200)})
 }
 await p.waitForTimeout(100)
 assert(await p.evaluate(()=>pixels.size>15))
 assert.notEqual(await state(),touch)
 const desktop=await browser.newPage()
 await desktop.goto(p.url())
 for (const width of [1280,1350,1351,1440,1920,375,1440]) {
   await desktop.setViewportSize({width,height:800})
   await desktop.waitForTimeout(120)
   const area=await desktop.locator('canvas').boundingBox()
   console.log(width,area.width,area.height)
   assert(area.width>width*.89 && area.height>540)
   assert.equal(await desktop.locator('#palette button:visible').count(),width>1350?10:6)
   if(width===1280){
     await desktop.click('[data-track=river]')
     await desktop.mouse.move(300,200)
     await desktop.mouse.down()
     await desktop.mouse.move(700,300)
     await desktop.mouse.up()
   }
   assert(await desktop.evaluate(()=>pixels.size>0 && board.width/cols===board.height/rows))
   if(width===375) assert.equal(await desktop.evaluate(()=>new Set([...palette.querySelectorAll('button')].filter(b=>b.offsetWidth).map(b=>b.offsetTop)).size),2)
 }
 for(const name of ['snow','wind','boat','chimes']){
   await desktop.click('[data-track='+name+']')
   await desktop.waitForFunction(n=>audio.src.endsWith(n+'.mp3') && audio.currentTime>0 && audio.duration>29 && !audio.paused,name,{timeout:4000})
 }
 if(process.env.PREVIEW) await desktop.screenshot({path:'wide3.png'})
 await desktop.setViewportSize({width:1350,height:800})
 await desktop.waitForFunction(()=>audio.paused && !brush)
 for (const [width,height] of [[375,667],[375,812]]) {
   await p.setViewportSize({width,height})
   await p.reload()
   await p.waitForTimeout(150)
   await p.locator('[data-track=ocean]').click()
   const box=await b.boundingBox()
   await m.move(box.x+30,box.y+150)
   await m.down()
   for(let i=0;i<90;i++) await m.move(box.x+30+i*3,box.y+150+70*Math.sin(i/13))
   await m.up()
   if(process.env.PREVIEW) await p.screenshot({path:'mobile'+height+'.png'})
 }
 assert.deepEqual(errors,[])
 console.log('OK: layout, resize, lazy audio, nine sounds, mouse, eraser, touch, pen')
 } finally { await browser.close() }
})().catch(e=>{console.error(e);process.exitCode=1})


