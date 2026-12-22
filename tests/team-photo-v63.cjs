const {chromium,webkit}=require('playwright');
const {spawn}=require('node:child_process');
const assert=require('node:assert/strict');
const server=spawn('python3',['-m','http.server','8124','--bind','127.0.0.1'],{stdio:'ignore'});
const url='http://127.0.0.1:8124/';
const fixture={price:350000,salePrice:299000,saleLabel:'Ưu đãi',team:[{name:'Thành viên thử',role:'Thiết kế',bio:'Mô tả',photo:''}]};
const modules={
 'firebase-app.js':'export const initializeApp=config=>config;',
 'firebase-auth.js':`export const getAuth=()=>({});export const onAuthStateChanged=(a,cb)=>queueMicrotask(()=>cb({getIdTokenResult:async()=>({claims:{admin:true}})}));export const signInWithEmailAndPassword=async()=>{};export const signOut=async()=>{};`,
 'firebase-firestore.js':`const key='fixture-site';const initial=${JSON.stringify(fixture)};
 const data=()=>JSON.parse(localStorage.getItem(key)||JSON.stringify(initial));
 const snap=()=>({exists:()=>true,data});
 export const getFirestore=()=>({});export const doc=(...args)=>args;export const serverTimestamp=()=>1234;
 export const getDoc=async()=>snap();
 export const setDoc=async(ref,content)=>{localStorage.setItem(key,JSON.stringify(content))};
 export const onSnapshot=(ref,callback)=>{queueMicrotask(()=>callback(snap()));window.addEventListener('storage',e=>{if(e.key===key)callback(snap())});return ()=>{};};`
};
(async()=>{
 try{
  await new Promise(r=>setTimeout(r,900));
  for(const engine of [chromium,webkit]){
   const browser=await engine.launch({headless:true});
   try{
    const context=await browser.newContext({viewport:{width:1000,height:800},reducedMotion:'reduce'});
    await context.route('https://www.gstatic.com/firebasejs/**',r=>{
     const name=new URL(r.request().url()).pathname.split('/').pop();
     if(!modules[name])return r.abort();
     return r.fulfill({contentType:'text/javascript',headers:{'access-control-allow-origin':'*'},body:modules[name]});
    });
    const admin=await context.newPage(),pub=await context.newPage(),errors=[];
    admin.on('pageerror',e=>errors.push(e.message));pub.on('pageerror',e=>errors.push(e.message));
    await admin.goto(url+'admin.html');
    await admin.locator('.admin-tabs [data-admin-tab=content]').click();await admin.locator('.member .name').waitFor();
    assert.equal(await admin.locator('.member .name').inputValue(),'Thành viên thử');
    await pub.goto(url);
    await pub.locator('#team-grid h3').filter({hasText:'Thành viên thử'}).waitFor();
    const png=await admin.evaluate(()=>{const c=document.createElement('canvas');c.width=480;c.height=360;const x=c.getContext('2d');x.fillStyle='#215142';x.fillRect(0,0,480,360);x.fillStyle='#d2a657';x.fillRect(80,60,320,240);return c.toDataURL('image/png').split(',')[1]});
    await admin.locator('.photo').setInputFiles({name:'portrait.png',mimeType:'image/png',buffer:Buffer.from(png,'base64')});
    await admin.waitForFunction(()=>document.querySelector('.member').dataset.photoDirty==='true');
    assert(await admin.locator('.member-photo img').isVisible());
    assert((await admin.locator('.photo-status').innerText()).includes('chưa lưu'));
    await admin.locator('.save').click();
    await admin.waitForFunction(()=>document.querySelector('#save-message').dataset.kind==='success'&&document.querySelector('#save-message').textContent.includes('Đã lưu'));
    const saved=await admin.evaluate(()=>JSON.parse(localStorage.getItem('fixture-site')));
    assert.equal(saved.team[0].name,fixture.team[0].name);
    assert.equal(saved.price,fixture.price);
    assert.match(saved.team[0].photo,/^data:image\/(webp|jpeg);base64,/);
    assert(saved.team[0].photo.length<=24000);
    await pub.waitForFunction(()=>{const img=document.querySelector('#team-grid .team-avatar img');return img&&!img.hidden&&img.complete&&img.naturalWidth>0});
    assert.equal(await pub.locator('#team-grid .team-avatar img').getAttribute('src'),saved.team[0].photo);
    await admin.reload();await admin.locator('.admin-tabs [data-admin-tab=content]').click();await admin.locator('.member-photo img:not([hidden])').waitFor();
    assert.equal(await admin.locator('.member-photo img').getAttribute('src'),saved.team[0].photo);
    await admin.locator('.clear-photo').click();await admin.locator('.save').click();
    await pub.waitForFunction(()=>!document.querySelector('#team-grid .team-avatar img'));
    assert.deepEqual(errors,[]);
    console.log(engine.name(),'photo compression, save, live update, reload and remove PASS');
    await context.close();
   }finally{await browser.close()}
  }
 }finally{server.kill()}
})().catch(e=>{console.error(e);process.exitCode=1});
