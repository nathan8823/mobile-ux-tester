// Run: PLAYWRIGHT=/path/to/playwright/index.mjs node test.mjs   (uses your installed Chrome)
import {AsyncLocalStorage} from 'async_hooks';import {createServer} from 'http';import {readFileSync,writeFileSync,existsSync} from 'fs';import {fileURLToPath} from 'url';
// The tool carries a copy of this file. After editing it, run: node test.mjs --embed
const at=f=>fileURLToPath(new URL(f,import.meta.url)),FILE=at(['index.html','mobile-tester.html'].find(f=>existsSync(at(f)))||'mobile-tester.html');
const SELF=readFileSync(at('test.mjs'),'utf8').trimEnd()+'\n',SLOT=/(<script id="tests" type="application\/json">)([^<]*)/;
if(process.argv.includes('--embed')){writeFileSync(FILE,readFileSync(FILE,'utf8').replace(SLOT,(m,a)=>a+JSON.stringify(SELF).replace(/</g,'\\u003c')));console.log('Tests saved inside '+FILE);process.exit()}
const {chromium}=await import(process.env.PLAYWRIGHT||'playwright');
const tool=readFileSync(FILE,'utf8');
const pages={'/':tool};
const srv=createServer((q,r)=>{const p=q.url.split('?')[0];r.writeHead(pages[p]?200:404,{'content-type':'text/html'});r.end(pages[p]||'')}).listen(0,'127.0.0.1');await new Promise(r=>srv.on('listening',r));
const base='http://127.0.0.1:'+srv.address().port+'/';
const br=await chromium.launch({channel:'chrome',headless:!process.env.HEADED});
const als=new AsyncLocalStorage();
// Sections run at the same time, so each gets its own profile. Otherwise settings saved by one leak into another.
const ctx={newPage:async()=>{const l=als.getStore();return (await (l.ctx??=br.newContext({viewport:{width:1500,height:1100},deviceScaleFactor:process.env.HEADED?2:1}))).newPage()}};
const say=x=>als.getStore().push(x);let pass=0,fail=0;const ok=(n,a,b=true)=>{const g=JSON.stringify(a)===JSON.stringify(b);g?pass++:fail++;say((g?'  ok   ':'  FAIL ')+n+(g?'':' '+JSON.stringify(a)+' wanted '+JSON.stringify(b)))};
const H=(body,head='')=>`<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1${head.includes('NOCOVER')?'':',viewport-fit=cover'}"><title>T</title>${head}</head><body style="margin:0">${body}</body></html>`;
const open=async(html,o={})=>{const p=await ctx.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));await p.goto(base);await p.evaluate(()=>localStorage.clear());await p.goto(base);
 await p.evaluate(([html,o])=>mobileTester.run({devices:['iphone-17'],...(html.startsWith('http')?{url:html}:{html}),...o}),[html,o]);
 p.fr=async(i=0)=>(await p.locator('.view iframe').nth(i).elementHandle()).contentFrame();p.ev=async(f,a)=>(await p.fr()).evaluate(f,a);
 p.till=async(f,want)=>{let v;for(let i=0;i<30;i++){v=await p.ev(f);if(JSON.stringify(v)===JSON.stringify(want))break;await p.waitForTimeout(100)}return v};
 p.at=async(x,y)=>{const b=await p.locator('.view iframe').first().boundingBox(),w=await p.ev(()=>innerWidth);const z=b.width/w;return [b.x+x*z,b.y+y*z]};
 p.drag=async(x,y,x2,y2,o={})=>{const a=await p.at(x,y),b=await p.at(x2,y2);await p.mouse.move(...a);if(o.alt)await p.keyboard.down('Alt');await p.mouse.down();await p.mouse.move(...b,{steps:o.steps||10});if(o.hold)await p.waitForTimeout(o.hold);await p.mouse.up();if(o.alt)await p.keyboard.up('Alt')};
 p.tapAt=async(x,y,hold)=>{await p.mouse.move(...await p.at(x,y));await p.mouse.down();if(hold)await p.waitForTimeout(hold);await p.mouse.up();await p.waitForTimeout(250)};
 p.tap=async(s,hold)=>{const q=await p.ev(s=>{const r=document.querySelector(s).getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]},s);await p.tapAt(...q,hold)};
 await p.waitForTimeout(150); // Chrome needs a moment before it routes the mouse into a new frame
 return p};
const M=`<i id=a style="height:100vh"></i><i id=b></i><i id=c></i><i id=d></i><i id=e></i><div style="height:3000px"></div><style>i{position:absolute;visibility:hidden}#b{height:100svh}#c{height:100lvh}#d{height:100dvh}#e{padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)}</style>`;
const read=()=>{const h=i=>Math.round(document.getElementById(i).getBoundingClientRect().height),m=q=>matchMedia(q).matches,v=visualViewport;return {in:[innerWidth,innerHeight],out:[outerWidth,outerHeight],scr:[screen.width,screen.height],dpr:devicePixelRatio,vh:h('a'),svh:h('b'),lvh:h('c'),dvh:h('d'),sa:getComputedStyle(document.getElementById('e')).padding,vv:[v.width,v.height,v.scale],hover:m('(hover:hover)'),coarse:m('(pointer:coarse)'),ori:screen.orientation.type,tp:navigator.maxTouchPoints,plat:navigator.platform}};
const REAL={in:[402,714],out:[402,874],scr:[402,874],dpr:3,vh:754,svh:714,lvh:754,dvh:714,sa:'0px',vv:[402,714,1],hover:false,coarse:true,ori:'portrait-primary',tp:5,plat:'iPhone'};

const pngs={},PNG=async(w,h)=>pngs[w+'x'+h]??=await (async()=>{const p=await ctx.newPage();const u=await p.evaluate(([w,h])=>{const c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').fillRect(0,0,w,h);return c.toDataURL()},[w,h]);await p.close();return u})();
const WANT={'iphone-18-pro':'mute-L up-L down-L lock-R','iphone-18-pro-max':'mute-L up-L down-L lock-R','iphone-duo':'down-T up-T lock-R','iphone-air':'mute-L up-L down-L lock-R','iphone-17e':'mute-L up-L down-L lock-R','galaxy-s26':'up-R down-R lock-R','galaxy-z-fold8':'up-R down-R lock-R','pixel-11':'lock-R up-R down-R','small-phone':'mute-L up-L down-L lock-T home','iphone-se':'mute-L up-L down-L lock-R home','iphone-16':'mute-L up-L down-L lock-R','iphone-17':'mute-L up-L down-L lock-R','iphone-17-pro-max':'mute-L up-L down-L lock-R','galaxy-s25':'up-R down-R lock-R','pixel-9':'lock-R up-R down-R','ipad-mini':'down-T up-T lock-T','ipad-air':'up-R down-R lock-T','custom':'up-R down-R lock-R'};
const ONLY=process.env.ONLY;const all=[
async()=>{let p;say('Google guidelines');
const GOOD={head:'<meta name="description" content="Bikes to rent by the hour.">',body:`<h1>Bikes</h1><p>Rent a bike by the hour and ride along the water until sunset with a <a href="/map">free map of the harbour</a>.</p><p><a href="/prices" style="display:block;padding:16px">See prices</a></p><img src="IMG400" width="200" height="100" alt="A bike"><img src="IMG400" style="width:100%;aspect-ratio:2/1" alt="Pier"><form><label>Email<input type="email" name="email" autocomplete="email" style="display:block;height:48px;font-size:16px"></label><button style="height:48px;width:100%;margin-top:16px">Book</button></form><script type="application/ld+json">{"@type":"Product"}<\/script>`};
const fill=async h=>h.replaceAll('IMG400',await PNG(400,200)).replaceAll('IMG50',await PNG(50,25));
const res=async(body,head=GOOD.head,o={},wait=300)=>{p=await open(await fill(H(body,head)),o);await p.waitForTimeout(wait);const r=(await p.evaluate(()=>mobileTester.run({}))).devices[0];if(r.error)throw Error(r.error);p.g=Object.fromEntries(r.google.map(x=>[x.id,x]));return p};
const st=(...k)=>k.map(i=>p.g[i].status);
await res(GOOD.body);ok('a good page passes every rule',Object.values(p.g).filter(x=>x.status!=='pass').map(x=>x.id+':'+x.status+':'+x.note+JSON.stringify(x.items)),[]);
for(const b of ['full','rotate','dark'])await p.click('#'+b).then(()=>p.waitForTimeout(500));await p.tap('input').catch(()=>{});await p.waitForTimeout(400);
ok('the tool\'s own controls do not count as jumping',(await p.evaluate(()=>mobileTester.run({steps:[{type:'input',text:'a@b.co'}]}))).devices[0].google.find(x=>x.id==='shift').status,'pass');ok('no script errors',p.errs,[]);await p.close();
await res('<h1>Hi</h1><p>Text only</p>');ok('rules that do not apply say so',Object.values(p.g).filter(x=>x.status==='na').map(x=>x.id),['tap','space','sharp','alt','links','linktext','labels','autofill','data']);await p.close();
await res(`<p>One</p><div id=j></div><p style="height:300px;background:#eee">Block</p><script>setTimeout(()=>j.style.height='300px',500)<\/script>`,GOOD.head,{},1300);ok('late content that pushes the page',[st('shift')[0]!=='pass',p.g.shift.items.length>0],[true,true]);await p.close();
const bad=`<p style="font-size:11px">This long small print is most of the words on this page by far, really.</p><p>Ok</p><a href="javascript:go()">Open the map</a> <a>Dead</a> <a href="/x">Learn more</a><img src="IMG50" style="width:300px"><input placeholder="Email" name="email" type="email"><script type="application/ld+json">{oops}<\/script><iframe src="http://ads.example.com/" width=10 height=10></iframe><script>navigator.geolocation.getCurrentPosition(()=>{})<\/script>`;
await res(bad,'<meta name="robots" content="noindex">');ok('bad page fails the right rules',st('font','links','linktext','sharp','space','alt','labels','autofill','data','https','prompts','index','description'),['fix','fix','improve','improve','improve','improve','fix','improve','fix','fix','fix','fix','improve']);ok('names the culprits',[p.g.links.items.map(x=>x.detail),p.g.linktext.items.map(x=>x.label),p.g.sharp.items[0].detail],[['javascript:go()','no href'],['Learn more'],'50 px image shown 300 px wide']);await p.close();
p=await open('<html lang=en><body><h1>x</h1><p>Desktop page with words');{const r=(await p.evaluate(()=>mobileTester.run({}))).devices[0].google;const f=i=>r.find(x=>x.id===i).status;ok('no viewport tag, no title',[f('viewport'),f('title'),f('font')],['fix','fix','fix'])}await p.close();
await res('<div style="width:900px">wide</div>');ok('too wide',st('width'),['fix']);await p.close();
const B='display:inline-block;height:24px;width:24px;';
await res(`<button style="${B}">a</button><button style="${B}">b</button>`);ok('small buttons touching',[st('tap')[0],p.g.tap.total],['fix',2]);await p.close();
await res(`<button style="${B}margin:30px">a</button><button style="${B}margin:30px">b</button>`);ok('small buttons with space',st('tap'),['pass']);await p.close();
await res(`<button style="width:48px;height:48px;margin:0">a</button><button style="width:48px;height:48px;margin:0">b</button>`);ok('48 px buttons touching',st('tap'),['pass']);await p.close();
await res('<a href="#m" style="position:absolute;width:1px;height:1px;overflow:hidden">Skip</a><a href="#m" style="position:absolute;top:-90px">Skip 2</a><a href="/home" style="position:absolute;top:0;left:0;padding:16px">Home</a>');ok('hidden skip links are ignored',st('tap'),['pass']);await p.close();
{const c='<style>body{font:20px serif}h1{margin:80px}</style>';await res(c+GOOD.body.replace('<h1>','<script>const q=performance.now();while(performance.now()-q<150);<\/script><h1>'));ok('movement before the first paint is not counted',st('shift'),['pass']);await p.close()}
const text='<h1>Story</h1><p>'+'Long article text goes here. '.repeat(20)+'</p>',pop=s=>`<div id=pp style="position:fixed;background:#fff;${s}">Join our list <button style="height:48px" onclick="pp.remove()">Close</button></div>`;
await res(text+pop('inset:0'));ok('full-screen pop-up',st('popup'),['fix']);await p.close();
await res(text+pop('left:0;right:0;bottom:0;height:50%'));ok('half-screen pop-up',st('popup'),['improve']);await p.close();
await res(text+pop('left:0;right:0;bottom:0;height:90px'));ok('cookie banner',st('popup'),['pass']);await p.close();
await res(`<dialog id=d>Sign up now</dialog>`+text+'<script>d.showModal()<\/script><style>dialog::backdrop{background:#000a}</style>');ok('dialog with a backdrop',st('popup')[0]!=='pass');await p.close();
await res(`<div style="position:fixed;inset:0;overflow:auto">${text}</div>`);ok('an app that lives in a fixed box is not a pop-up',st('popup'),['pass']);await p.close();
await res(text+`<button id=o style="height:48px" onclick="n.hidden=false">Menu</button><nav id=n hidden style="position:fixed;inset:0;background:#fff">Home</nav>`);await p.tap('#o');await p.click('#t-checks');await p.click('#recheck');await p.waitForTimeout(400);ok('a menu you opened is not a pop-up',(await p.evaluate(()=>mobileTester.report())).devices[0].google.find(x=>x.id==='popup').status,'pass');ok('the menu really opened',await p.ev(()=>!n.hidden));
{await p.click('#t-checks');const ui=await p.locator('#issues').innerText();ok('shown in the Checks tab',/Google's mobile guidelines/i.test(ui)&&/\d+ of \d+ passed/.test(ui));const m=await p.evaluate(async()=>{let t;navigator.clipboard.writeText=async x=>{t=x};document.getElementById('copy-report').click();await new Promise(r=>setTimeout(r,800));return t});ok('in the copied report',/## Google's mobile guidelines\n\n/.test(m||''))}ok('no script errors',p.errs,[]);await p.close();
},
async()=>{let p;say('Matches Apple\'s iPhone 17 simulator (iOS 27)');
p=await open(H(M));ok('upright, bars showing',await p.ev(read),REAL);
await p.drag(200,600,200,300);await p.waitForTimeout(900);ok('bars tuck away on scroll',await p.ev(read),{...REAL,in:[402,754],dvh:754,vv:[402,754,1]});
await p.ev(()=>scrollTo(0,0));await p.waitForTimeout(300);await p.click('#rotate');await p.waitForTimeout(400);
{const g=await p.ev(read);ok('landscape width, units, insets',[g.in[0],g.out,g.scr,g.lvh,g.sa,g.ori],[874,[874,402],[402,874],402,'0px 62px 20px','landscape-primary'])}
ok('no script errors',p.errs,[]);await p.close();
p=await open(H(M,'<!--NOCOVER-->'),{landscape:true});ok('landscape without viewport-fit=cover',await p.ev(()=>innerWidth),750);await p.close();
p=await open(H('<input id=f style="font-size:12px;margin:300px 20px"><p style="height:2000px">'));await p.tap('#f');ok('12px field zooms to 1.33',await p.till(()=>[document.activeElement.id,+visualViewport.scale.toFixed(2)],['f',1.33]),['f',1.33]);await p.close();

},
async()=>{let p;say('Touch');
p=await open(H(`<div id=b style="height:4000px;background:linear-gradient(red,blue)">x</div><script>window.L=[];for(const t of ['pointerdown','pointermove','pointerup','pointercancel','touchstart','touchmove','touchend','mousemove','mousedown','mouseup','click','contextmenu','mouseover'])addEventListener(t,e=>{if(L.at(-1)!==t)L.push(t+(e.pointerType==='touch'?'':e.pointerType?'!'+e.pointerType:''))})</script>`));
await p.tapAt(100,100);ok('tap event order',await p.ev(()=>L.splice(0)),['pointerdown','touchstart','pointerup','touchend','mouseover','mousemove','mousedown','mouseup','click']);
await p.drag(200,600,200,200,{hold:200});{const y=await p.ev(()=>scrollY);ok('drag scrolls about 400',y>380&&y<=402)}
ok('scroll cancels the pointer, no click',await p.ev(()=>L.splice(0)),['pointerdown','touchstart','pointermove','touchmove','pointercancel','touchmove','touchend']);
{let far=0;for(let i=0;i<3&&far<=420;i++){await p.ev(()=>scrollTo(0,400));await p.waitForTimeout(100);await p.drag(200,600,200,300,{steps:4});await p.waitForTimeout(1500);far=await p.ev(()=>scrollY)-400}ok('flick keeps going',far>420)} // a busy computer can move the mouse too slowly to count as a flick, so try again
await p.ev(()=>scrollTo(0,0));await p.waitForTimeout(200);await p.drag(100,300,40,500,{alt:true});ok('Alt drag pinches',await p.ev(()=>visualViewport.scale>1.05));
{await p.drag(200,300,100,300,{hold:100});ok('zoomed page pans',await p.ev(()=>visualViewport.offsetLeft>0))}await p.close();
p=await open(H(`<div style="height:2000px">x</div>`),{devices:['pixel-9']});await p.ev(()=>{window.L=[];oncontextmenu=()=>L.push('cm');onclick=()=>L.push('click')});await p.tapAt(100,100,700);ok('Android long press',await p.ev(()=>L),['cm']);
await p.ev(()=>window.mark=1);await p.drag(200,100,200,560,{hold:100});await p.waitForTimeout(600);let re=false;for(let i=0;i<30&&!re;i++){re=await p.ev(()=>window.mark===undefined).catch(()=>false);await p.waitForTimeout(100)}ok('pull to refresh reloads',re);await p.close();
p=await open(H(`<div style="height:2000px">x</div>`),{devices:['pixel-9']});await p.ev(()=>{window.mark=1;addEventListener('touchstart',()=>setTimeout(()=>{const t=performance.now();while(performance.now()-t<900);},5),{once:true})});
{const a=await p.at(200,100),b=await p.at(200,560);await p.mouse.move(...a);await p.mouse.down();await p.waitForTimeout(60);await p.mouse.move(...b,{steps:10});await p.waitForTimeout(100);await p.mouse.up();let re=false;for(let i=0;i<40&&!re;i++){re=await p.ev(()=>window.mark===undefined).catch(()=>false);await p.waitForTimeout(100)}ok('a pull still counts when the page freezes under it',re)}await p.close();
p=await open(H(`<div id=c style="display:flex;overflow-x:auto;scroll-snap-type:x mandatory">${[1,2,3].map(i=>`<div style="flex:0 0 100%;height:300px;scroll-snap-align:start">${i}</div>`).join('')}</div><div id=s style="height:200px;touch-action:none;background:#ccc"></div><p style="height:2000px">`));
await p.drag(300,150,120,150);await p.waitForTimeout(1200);ok('carousel snaps to slide 2',await p.ev(()=>Math.round(c.scrollLeft)),402);
await p.ev(()=>{window.n=0;s.onpointermove=e=>{s.setPointerCapture(e.pointerId);n++};s.onpointercancel=()=>n=-99});await p.drag(200,350,200,500);ok('touch-action none keeps pointer events',await p.ev(()=>n>5&&scrollY===0));
await p.ev(()=>{const d=document.createElement('div');d.id='tm';d.style.cssText='position:fixed;top:0;left:0;width:200px;height:200px';d.addEventListener('touchmove',e=>e.preventDefault(),{passive:false});document.body.append(d)});await p.drag(100,180,100,20);ok('preventDefault stops scrolling',await p.ev(()=>scrollY),0);await p.close();

},
async()=>{let p;say('CSS as a phone sees it');
p=await open(H(`<style>.m{color:red}@media(hover:none) and (pointer:coarse){.m{color:rgb(1,2,3)}}.t{display:none}.b:hover .t{display:block}.h-100vh{height:50vh}#k{height:calc(100vh - 54px)}@media(display-mode:standalone){#k{color:rgb(9,9,9)}}@media(-webkit-min-device-pixel-ratio:2.5){#k{width:77px}}</style><div class=m>m</div><div class=b><button>menu</button><span class=t>tip</span></div><div class=h-100vh id=h></div><div id=k></div><div id=i style="height:100vh"></div>`));
ok('media queries',await p.ev(()=>[getComputedStyle(document.querySelector('.m')).color,k.offsetWidth]),['rgb(1, 2, 3)',77]);
ok('vh in class names, calc and inline styles',await p.ev(()=>[h.offsetHeight,k.offsetHeight,i.offsetHeight]),[377,700,754]);
const tip=()=>getComputedStyle(document.querySelector('.t')).display;await p.mouse.move(...await p.at(30,30));ok('mouse alone does not hover',await p.ev(tip),'none');await p.tap('.b button');ok('tap leaves sticky hover',await p.ev(tip),'block');
await p.ev(()=>{const s=document.createElement('style');document.head.append(s);s.sheet.insertRule('#h{height:100vh}');const t=document.createElement('style');t.textContent='#k{height:10vh}';document.body.append(t)});await p.waitForTimeout(100);ok('styles added by script',await p.ev(()=>[h.offsetHeight,Math.round(k.offsetHeight)]),[754,75]);
await p.click('#full');await p.waitForTimeout(900);ok('app mode: standalone, insets, full height',await p.ev(()=>[navigator.standalone,matchMedia('(display-mode:standalone)').matches,getComputedStyle(k).color,innerHeight]),[true,true,'rgb(9, 9, 9)',812]);
{const r=await p.evaluate(()=>mobileTester.run({app:false}));const R=r.devices[0].issues.map(i=>i.rule);ok('finds 100vh and hover-only problems',[R.includes('vh'),R.includes('hover')],[true,true])}await p.close();
p=await open('<html lang=en><title>Old</title><body><h1>Desktop page</h1>');ok('no viewport tag lays out at 980',await p.ev(()=>innerWidth),980);await p.close();

},
async()=>{let p;say('Keyboard, pickers and phone controls');
p=await open(H(`<form id=f><input id=n autocomplete=name style="font-size:16px"><input id=e type=email style="font-size:16px"><input id=q inputmode=numeric style="font-size:16px"><select id=s><option>A<option>B<option>C</select><button>Go</button></form><p id=o></p><div style="height:900px"></div><input id=z style="font-size:16px"><script>f.onsubmit=e=>{e.preventDefault();o.textContent='sent '+n.value}</script>`));
const K=k=>p.locator(`.kbd [data-k="${k}"]`).click();
await p.tap('#n');ok('keyboard opens and shrinks the visible area',[await p.locator('.kbd').isVisible(),await p.ev(()=>[innerHeight,Math.round(visualViewport.height)])],[true,[714,472-1+0]].map((x,i)=>i?[714,714-(341-98)]:x));
await K('H');await K('i');await K('back');await K('o');ok('phone keys type',await p.ev(()=>n.value),'Ho');await p.keyboard.type('la');ok('real keys type too',await p.ev(()=>n.value),'Hola');
await K('enter');await p.waitForTimeout(300);ok('Go submits and closes',[await p.ev(()=>o.textContent),await p.locator('.kbd').isVisible()],['sent Hola',false]);
await p.tap('#e');ok('email keyboard has @',await p.locator('.kbd [data-k="@"]').isVisible());await p.waitForTimeout(100);await p.tap('#q');await p.waitForTimeout(150);ok('number pad',await p.locator('.kbd .num').count(),4);await K('done');await p.waitForTimeout(300);
await p.tap('#s');await p.locator('.sheet [data-pick="2"]').click();await p.waitForTimeout(150);ok('picker sheet',await p.ev(()=>s.value),'C');
await p.ev(()=>{window.V=[];document.addEventListener('visibilitychange',()=>V.push(document.visibilityState));addEventListener('offline',()=>V.push('offline'));alert('Hi <b>x</b>')});await p.waitForTimeout(150);ok('alert is text, not markup',await p.locator('.sheet p').innerText(),'Hi <b>x</b>');await p.locator('.sheet .ok').click();
await p.locator('.ctl [data-a=home]').click();await p.waitForTimeout(100);ok('home screen shows',await p.locator('.homes').isVisible());await p.locator('.homes [data-a=browser]').click();await p.click('#t-device');await p.selectOption('#net','offline');await p.waitForTimeout(200);
ok('background and offline events',await p.ev(async()=>[V,navigator.onLine,await fetch('http://x.test/').catch(e=>e.message)]),[['hidden','visible','offline'],false,'Load failed']);
ok('location',await p.ev(()=>new Promise(r=>navigator.geolocation.getCurrentPosition(x=>r(x.coords.latitude)))),37.7749);
await p.ev(()=>{localStorage.setItem('a','1');document.cookie='c=2; path=/'});await p.waitForTimeout(100);await p.click('#reload');await p.waitForTimeout(900);ok('storage survives reload',await p.ev(()=>[localStorage.getItem('a'),document.cookie]),['1','c=2']);
ok('no script errors',p.errs,[]);await p.close();
p=await open(H('<input id=n style="font-size:16px">','<meta name=viewport content="width=device-width,interactive-widget=resizes-content">'),{devices:['pixel-9']});await p.tap('#n');ok('Android resizes-content shrinks the page',await p.till(()=>innerHeight<520,true));await p.close();

},
async()=>{let p;say('Steps, history, live pages and reports');
p=await open(H('<p>x'));{const r=await p.evaluate(()=>{document.getElementById('sample').click();return new Promise(r=>setTimeout(r,1200)).then(()=>mobileTester.run({devices:['iphone-17','galaxy-s25','ipad-mini'],steps:[{tap:'text=Menu'},{swipe:'up'},{swipe:'left',on:'#routes'},{type:'#email',text:'a@b.co'},{rotate:'landscape'},{expect:'#email'},{rotate:'portrait'},{type:'#who',text:'Sam'},{pinch:2},{pinch:1},{home:true},{open:true},{tap:'text=Reserve'},{expect:'text=Thanks, Sam'},{snapshot:true}]}))});ok('long flow on three devices',r.steps.map(s=>s.passed||s),[true,true,true]);ok('three devices, correct widths',r.devices.map(d=>d.viewport?.width||d.error),[402,360,744])}ok('no script errors',p.errs,[]);await p.close();
{p=await ctx.newPage();p.errs=[];await p.goto(base);await p.evaluate(()=>localStorage.clear());await p.goto(base);const snip=await p.evaluate(async()=>{let t;navigator.clipboard.writeText=async x=>{t=x};document.getElementById('copy-probe').click();await new Promise(r=>setTimeout(r,50));return t});const copy=await p.evaluate(async()=>{let t;navigator.clipboard.writeText=async x=>{t=x};document.getElementById('copy-tool').click();await new Promise(r=>setTimeout(r,50));return t});
const kept=await p.evaluate(async()=>{let t;navigator.clipboard.writeText=async x=>{t=x};document.getElementById('copy-tests').click();await new Promise(r=>setTimeout(r,50));return t});ok('the tool carries these tests (if not, run --embed)',kept===SELF);ok('feedback links go to GitHub, for people and agents',[...new Set(copy.replace(SLOT,'').match(/https:\/\/github\.com\/[^"'\s]+/g))].sort(),['https://github.com/nathan8823/mobile-ux-tester','https://github.com/nathan8823/mobile-ux-tester/issues','https://github.com/nathan8823/mobile-ux-tester/issues/new']);{const p=await ctx.newPage();await p.goto(base);const v=await p.evaluate(async()=>[mobileTester.version,document.getElementById('version').textContent,document.getElementById('agent').textContent,(await mobileTester.run({})).tool]);const n=tool.match(/const VERSION='([\d.]+)'/)[1];ok('version shows in the script API, Help tab and report',[v[0],v[1],v[3].version],[n,n,n]);
ok('agents are told where updates are and to ask first',[v[2].includes('version\n'+n),v[2].includes('raw.githubusercontent.com/nathan8823/mobile-ux-tester/main/index.html'),v[2].includes('claude.ai/artifact/M2VAK6TUVCRkzsvacATSmB'),/Get their OK before replacing/.test(v[2]),copy.includes('Agents: this may be an old copy')],[true,true,true,true,true]);await p.close()}ok('a copy is the whole tool, with tests and license',['<style id="css">','<script id="tests"','<script id="main">'].every(k=>{const i=tool.indexOf(k),x=tool.slice(i,tool.indexOf('</s',i));return i>0&&x.length>5000&&copy.includes(x)})&&copy.includes('Permission is hereby granted')&&copy.match(SLOT)[2].length>9999);await p.close();
 pages['/app/route']='<!DOCTYPE html><html lang=en><head>'+snip+'<meta name=viewport content="width=device-width"><title>Dev</title><style>#v{height:100vh}</style></head><body><div id=v></div><b id=r></b><script>r.textContent=location.pathname+" "+matchMedia("(hover:none)").matches</script></body></html>';pages['/plain']='<h1>Plain</h1>';pages['/copy']=copy;
 p=await open(base+'app/route');ok('snippet gives full emulation at the real address',await p.ev(()=>[r.textContent,v.offsetHeight,innerHeight,navigator.platform]),['/app/route true',754,714,'iPhone']);await p.close();
 {const hang=createServer(()=>{}).listen(0,'127.0.0.1');await new Promise(r=>hang.on('listening',r));p=await open(H('<h1>Slow</h1><img alt=x width=9 height=9 src="http://127.0.0.1:'+hang.address().port+'/never.png">'));ok('a page that never finishes loading still gets checked',await p.evaluate(()=>mobileTester.report().devices[0].error||'ok'),'ok');await p.close();hang.closeAllConnections();hang.close()}
 p=await open(base+'plain');ok('live page without the snippet still shows',await p.ev(()=>[document.body.innerText,innerWidth]),['Plain',402]);await p.close();
 p=await ctx.newPage();await p.goto(base+'app/route');ok('snippet does nothing outside the tool',await p.evaluate(()=>[navigator.platform!=='iPhone',v.offsetHeight===innerHeight]),[true,true]);await p.goto(base+'copy?device=pixel-9');await p.waitForTimeout(1200);ok('a copied tool works',await p.locator('.size').innerText(),'Page area 412 × 803');await p.close()}
p=await open(H('<a id=g href="#x">jump</a><button id=b>push</button><div style="height:2000px"></div><h2 id=x>End</h2><script>b.onclick=()=>history.pushState({n:1},"","/deep/link");onpopstate=()=>b.textContent="popped"</script>'));await p.tap('#b');await p.locator('.addr [data-a=back]').click();await p.waitForTimeout(400);ok('pushState and Back',await p.ev(()=>b.textContent),'popped');await p.close();
},
...[0,1,2].map(part=>async()=>{let p;say('Phone body, part '+(part+1));
const page=H('<p>Hi</p><video id=v></video>');p=await open(page);
// Swapping the phone in the menu must swap its buttons, and each one must work where it is drawn
for(const [id,want] of Object.entries(WANT).filter((x,i)=>i%3===part)){await p.selectOption('#dev-0',id);await p.waitForTimeout(700);
 const got=await p.evaluate(()=>[...document.querySelectorAll('.shell button')].map(b=>b.dataset.a+(b.classList.contains('key')?'-'+b.classList[1]:'')).join(' '));
 const row=await p.evaluate(()=>[...document.querySelectorAll('.ctl button')].map(b=>b.dataset.a).join(' '));
 ok(id+' buttons',[got,row],[want,(/galaxy|pixel|custom/.test(id)?'back ':'')+'home lock down up'+(/mute/.test(want)?' mute':'')]);
 const bad=[];for(const land of [0,1]){if(land){await p.click('#rotate');await p.waitForTimeout(250)}
  const fit=await p.evaluate(()=>{const r=e=>document.querySelector(e).getBoundingClientRect(),s=r('.screen'),b=r('.body');return s.left>b.left&&s.right<b.right&&s.top>b.top&&s.bottom<b.bottom});if(!fit)bad.push('screen outside body '+land);
  for(const a of want.split(' ').map(x=>x.split('-')[0])){const c=async()=>{const b=await p.locator(`.shell [data-a=${a}]`).boundingBox();await p.mouse.click(b.x+b.width/2,b.y+b.height/2);await p.waitForTimeout(60)},on=k=>p.evaluate(k=>document.querySelector(`.ctl [data-a=${k}]`).getAttribute('aria-pressed'),k);
   // aim at the part that sticks out
   const edge=async()=>{const k=p.locator(`.shell [data-a=${a}]`),cls=await k.getAttribute('class');if(cls==='touchid')return c();const b=await k.boundingBox(),s=await p.locator('.body').boundingBox();let x=b.x+b.width/2,y=b.y+b.height/2;if(b.x<s.x)x=s.x-1;else if(b.x+b.width>s.x+s.width)x=s.x+s.width+1;else if(b.y<s.y)y=s.y-1;else y=s.y+s.height+1;await p.mouse.click(x,y);await p.waitForTimeout(60)};
   await edge();if(a==='up'||a==='down'){if(!await p.locator('.hud b').count())bad.push(a+land)}else{const is=async w=>{for(let i=0;i<20;i++){if(await on(a)===w)return true;await p.waitForTimeout(50)}};if(!await is('true'))bad.push(a+land);await edge();if(!await is('false'))bad.push(a+' off '+land)}}
  if(land)await p.click('#rotate')}
 ok(id+' buttons work upright and sideways',bad,[])}
await p.close();if(part)return;
p=await open(page);await p.locator('.ctl [data-a=down]').click({clickCount:4});await p.waitForTimeout(300);ok('volume reaches the page',await p.ev(()=>v.volume),.75);
await p.locator('.ctl [data-a=home]').click();await p.locator('.homes [data-a=browser]').click();ok('home light goes off again',await p.locator('.ctl [data-a=home]').getAttribute('aria-pressed'),'false');
await p.click('#add');await p.waitForTimeout(600);ok('two phones side by side',await p.locator('.shell .body').count(),2);await p.locator('[data-a=remove]').first().click();await p.waitForTimeout(400);ok('removing one leaves one',await p.locator('.shell .body').count(),1);
ok('no script errors',p.errs,[]);await p.close();
}),
async()=>{let p;say('Matches Apple\'s iPhone Duo simulator (iOS 27.1)');
const DUO={...REAL,in:[382,580],out:[466,678],scr:[466,678],vh:598,svh:580,lvh:598,dvh:580,vv:[382,580,1]},OPEN={...DUO,in:[951,589],out:[951,669],vh:618,svh:589,lvh:618,dvh:589,sa:'2px 0px 34px',vv:[951,589,1],ori:'landscape-secondary'};
const same=async(n,want)=>{let g;for(let i=0;i<20;i++){g=await p.ev(read);if(JSON.stringify(g)===JSON.stringify(want))break;await p.waitForTimeout(100)}ok(n,g,want)};
const top=async()=>{for(let i=0;i<8&&await p.ev(()=>scrollY>0);i++){await p.drag(200,150,200,450);await p.waitForTimeout(500)}};
p=await open(H(M),{devices:['iphone-duo']});await p.ev(()=>{window.kept=1});await same('folded',DUO);
await p.drag(200,500,200,200);await same('folded, bars tucked',{...DUO,in:[382,598],dvh:598,vv:[382,598,1]});
await top();await p.click('#rotate');await same('folded, sideways',{...DUO,in:[594,368],out:[678,466],vh:386,svh:368,lvh:386,dvh:368,vv:[594,368,1],ori:'landscape-primary'});await p.click('#rotate');
await p.click('#fold');await same('Unfold opens it on its side',OPEN);ok('the page keeps running',await p.ev(()=>window.kept),1);
await p.drag(400,450,400,150);await same('open, bars tucked',{...OPEN,in:[951,618],dvh:618,sa:'31px 0px 34px',vv:[951,618,1]});
await top();await p.click('#rotate');await same('open, upright',{...OPEN,in:[669,871],out:[669,951],vh:900,svh:871,lvh:900,dvh:871,vv:[669,871,1],ori:'portrait-primary'});
await p.click('#rotate');await p.click('#fold');await same('Unfold again folds it',DUO);ok('no script errors',p.errs,[]);await p.close();
p=await open(H(M,'<!--NOCOVER-->'),{devices:['iphone-duo'],unfolded:true});await same('open without viewport-fit=cover',OPEN);
for(const land of [1,0]){const bad=[];if(!land)await p.click('#rotate');await p.waitForTimeout(250);for(const a of ['up','down','lock']){const b=await p.locator(`.shell [data-a=${a}]`).boundingBox(),s=await p.locator('.body').boundingBox();let x=b.x+b.width/2,y=b.y+b.height/2;if(b.x<s.x)x=s.x-1;else if(b.x+b.width>s.x+s.width)x=s.x+s.width+1;else if(b.y<s.y)y=s.y-1;else y=s.y+s.height+1;await p.mouse.click(x,y);await p.waitForTimeout(100);if(!await p.locator(a==='lock'?'.off':'.hud b').count())bad.push(a)}await p.locator('.ctl [data-a=lock]').click();ok('open, buttons work '+(land?'sideways':'upright'),bad,[])}await p.close();
p=await open(H(M),{devices:['iphone-duo'],unfolded:true,app:true});ok('open, app mode',await p.ev(()=>[innerWidth,innerHeight]),[951,618]);await p.close();
p=await open(H('<p>x'),{devices:['galaxy-z-fold8','iphone-17']});{const r=await p.evaluate(()=>mobileTester.run({steps:[{fold:'open'},{expect:'p'},{fold:'closed'}]}));ok('fold steps, mixed phones',r.steps.map(s=>s.passed),[true,true]);ok('a phone that does not fold stays put',r.settings.landscape,false)}
await p.click('#fold');await p.waitForTimeout(500);ok('Fold8 open',await p.ev(()=>[outerWidth,outerHeight,screen.width]),[704,933,704]);
await p.locator('[data-a=remove]').first().click();await p.waitForTimeout(300);ok('Unfold is hidden without a folding phone',await p.locator('#fold').isVisible(),false);ok('no script errors',p.errs,[]);await p.close();
},
];
const sections=all.filter((f,i)=>!ONLY||ONLY.split(',').includes(String(i)));
await Promise.all(sections.map(f=>{const l=[];return als.run(l,()=>f().catch(e=>{fail++;l.push('  FAIL stopped: '+e.message.slice(0,500))})).then(()=>console.log(l.join('\n')))}));
await br.close();srv.close();console.log(`\n${pass} passed, ${fail} failed`);process.exit(fail?1:0);
