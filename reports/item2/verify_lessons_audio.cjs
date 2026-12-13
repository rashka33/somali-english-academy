/* Build 2 Item 2: open lessons 101-110 in the real app, render every step, exercise and quiz question,
   and check that every play button finds a recorded clip (English and Somali). Then play a sample of
   Somali and English clips. The item2 bundles are not on R2 yet, so their R2 address is served from
   r2-staging/item2/ here; every other request goes to the worktree.
   Run from the repo root: node reports/item2/verify_lessons_audio.cjs   (needs playwright) */
const {chromium}=require('playwright');
const {createServer}=require('node:http');
const {readFile}=require('node:fs/promises');
const {existsSync}=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..','..');
const types={'.html':'text/html','.css':'text/css','.js':'text/javascript','.json':'application/json','.mp3':'audio/mpeg','.webp':'image/webp','.png':'image/png'};
const server=createServer(async(req,res)=>{
  try{
    const url=decodeURIComponent(req.url.split('?')[0]);
    const file=path.resolve(root,'.'+(url==='/'?'/index.html':url));
    if(!file.startsWith(root+path.sep)){res.writeHead(403).end();return}
    const body=await readFile(file);res.setHeader('Content-Type',types[path.extname(file)]||'application/octet-stream');res.end(body);
  }catch{res.writeHead(404).end()}
});
(async()=>{
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  const base='http://127.0.0.1:'+server.address().port;
  const chrome='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
  const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||(existsSync(chrome)?chrome:undefined),args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']});
  const errors=[];let failed=false;
  try{
    const page=await (await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'block'})).newPage();
    page.on('pageerror',e=>errors.push(e.message));
    await page.route('https://static.cloudflareinsights.com/**',r=>r.fulfill({status:200,contentType:'application/javascript',body:''}));
    await page.route('https://audio.somalienglishacademy.com/item2/**',async r=>{
      const name=path.basename(new URL(r.request().url()).pathname);
      r.fulfill({status:200,contentType:'audio/mpeg',body:await readFile(path.join(root,'r2-staging/item2',name))});
    });
    await page.goto(base+'/academy.html');
    await page.waitForFunction(()=>window.S&&typeof openLesson==='function');
    const ok=await page.evaluate(async()=>{S.profile.onboarded=true;S.profile.unlock=1000;S.profile.ui='so';S.profile.immersion=false;return loadAudioRegistry()});
    if(!ok)throw new Error('audio registry did not load');
    const result=await page.evaluate(()=>{
      const out={lessons:{},missing:[],soButtons:0,enButtons:0,other:{}};
      const collect=(n,where)=>document.querySelectorAll('#app [data-speak]').forEach(b=>{
        const so=b.getAttribute('lang')==='so'&&!b.classList.contains('voice-lead');
        if(b.classList.contains('voice-lead'))return; // Somali instructions are text only from lesson 101 (INSTR_UP_TO)
        const text=b.dataset.speak,lang=b.dataset.speakLang;
        const key=(so?'so':'en')+'|'+text;
        out.lessons[n][so?'so':'en'].add(key);
        if(!lookupAudioClip(text,lang))out.missing.push({n,where,lang:so?'so':'en',text});
      });
      for(let n=101;n<=110;n++){
        out.lessons[n]={so:new Set(),en:new Set()};
        openLesson(n);
        for(let s=0;s<=7;s++){step=s;renderLesson();collect(n,'step '+s)}
        for(let i=0;i<8;i++){step=8;exIdx=i;renderLesson();collect(n,'exercise '+(i+1))}
        guidedPending=true;guidedShown=false;step=9;renderLesson();collect(n,'guided review');guidedPending=false;
        for(let i=0;i<quizTotal(cur);i++){step=9;qIdx=i;renderLesson();collect(n,'quiz '+(i+1))}
        out.lessons[n]={so:out.lessons[n].so.size,en:out.lessons[n].en.size};
      }
      for(const n of [100,111]){openLesson(n);let c=0;for(let s=0;s<=7;s++){step=s;renderLesson();c+=document.querySelectorAll('#app [data-speak][lang="so"]:not(.voice-lead)').length}out.other[n]=c}
      return out;
    });
    console.log('Distinct play buttons per lesson (English / Somali):');
    for(const [n,c] of Object.entries(result.lessons))console.log('  '+n+': '+c.en+' / '+c.so);
    console.log('Somali buttons on lessons 100 and 111 (must be 0):',JSON.stringify(result.other));
    console.log('Buttons with no clip:',result.missing.length);
    result.missing.forEach(m=>console.log('  L'+m.n+' '+m.where+' ['+m.lang+'] '+m.text));
    if(result.missing.length||result.other[100]||result.other[111])failed=true;
    /* Play the reading, the grammar explanation and the first word in Somali, and the first example in English, for each lesson. */
    const plays=[];
    for(let n=101;n<=110;n++){
      const l=await page.evaluate(n=>{const l=LESSONS[n-1];return{so:[l.reading.so,l.grammar.explainSo,l.vocab[0].so,l.objSo],en:[l.vocab[1].exEn]}},n);
      for(const [lang,texts] of Object.entries(l))for(const text of texts){
        const r=await page.evaluate(async({text,lang})=>{
          window.__audioRegistry.lastPlayed=null;window.__audioRegistry.lastError=null;
          speak(text,false,null,lang==='en'?'en':undefined);
          const t0=Date.now();while(Date.now()-t0<8000){const p=window.__audioRegistry.lastPlayed;if(p&&p.text===text)return{played:p,clip:lookupAudioClip(text,lang==='en'?'en':undefined)};await new Promise(r=>setTimeout(r,100))}
          return{error:window.__audioRegistry.lastError||'timeout',route:window.__audioRegistry.lastRoute};
        },{text,lang});
        plays.push({n,lang,text,...r});
        await page.evaluate(()=>stopAllAudio());
      }
    }
    const bad=plays.filter(p=>!p.played||p.played.bundle<422);
    console.log('Sample playback: '+(plays.length-bad.length)+' / '+plays.length+' clips started from a recorded bundle ('+plays.filter(p=>p.lang==='so').length+' Somali, '+plays.filter(p=>p.lang==='en').length+' English)');
    bad.forEach(p=>console.log('  FAILED L'+p.n+' ['+p.lang+'] '+p.text.slice(0,60)+' -> '+JSON.stringify(p.error||p.played)));
    if(bad.length)failed=true;
    if(errors.length){console.log('Page errors:',errors);failed=true}
  }finally{await browser.close();server.close()}
  console.log(failed?'FAIL':'PASS');
  process.exitCode=failed?1:0;
})().catch(e=>{console.error(e);process.exit(1)});
