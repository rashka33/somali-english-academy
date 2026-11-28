/* Browser integration suite. Run with Playwright installed; optional CHROMIUM_PATH. */
const {chromium}=require('playwright');
const {createServer}=require('node:http');
const {readFile}=require('node:fs/promises');
const {existsSync}=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const entry=[{word:'hello',phonetic:'/həˈləʊ/',phonetics:[],meanings:[{partOfSpeech:'interjection',definitions:[{definition:'Used as a greeting.',example:'Hello, Sam!'},{definition:'An expression of surprise.'}]}],sourceUrls:['https://en.wiktionary.org/wiki/hello'],license:{name:'CC BY-SA 3.0',url:'https://creativecommons.org/licenses/by-sa/3.0'}}];
const server=createServer(async(req,res)=>{
  try{
    const file=path.resolve(root,'.'+decodeURIComponent(req.url.split('?')[0]==='/'?'/index.html':req.url.split('?')[0]));
    if(!file.startsWith(root+path.sep)){res.writeHead(403).end();return}
    const body=await readFile(file);res.setHeader('Content-Type',file.endsWith('.html')?'text/html':file.endsWith('.css')?'text/css':file.endsWith('.js')?'text/javascript':file.endsWith('.json')?'application/json':'image/png');res.end(body);
  }catch{res.writeHead(404).end()}
});
(async()=>{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const systemChrome='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
 const executablePath=process.env.CHROMIUM_PATH||(existsSync(systemChrome)?systemChrome:undefined);
 const browser=await chromium.launch({headless:true,executablePath,args:['--no-sandbox']});
 try{
  const context=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});
  const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
  await page.route('https://static.cloudflareinsights.com/**',r=>r.fulfill({status:200,contentType:'application/javascript',body:''}));
  await page.route('**/favicon.ico',r=>r.fulfill({status:204,body:''}));
  await page.route('**/audio/index.json',r=>r.fulfill({json:{clips:{},bundles:[]}}));
  /* f53: Home is Continue, Review and the journey; every other section lives on the More page. */
  const homeTool=async id=>{await page.evaluate(()=>{setNav('more');render()});await page.locator('#'+({homePlay:'morePlay',homeDict:'moreDict',homeWatch:'moreWatch'}[id]||id)).click()};
  const toProfile=async()=>{await page.evaluate(()=>{setNav('profile');render()})};
  await page.goto(process.env.ACADEMY_TEST_URL||'http://127.0.0.1:'+server.address().port+'/');
  await page.locator('#welcomeStart').waitFor();
  assert.equal(await page.locator('#welcomeStart').count(),1,'First visit should have one primary start button');
  assert.equal(await page.locator('#app input').count(),0,'First visit should not ask for a name');
  assert.equal(await page.evaluate(()=>document.activeElement===document.body),true,'First visit should not autofocus a control');
  assert.match(page.url(),/academy\.html/,'The landing page hands visitors to the single in-app welcome');
  assert.equal(await page.locator('.welcome-benefit').count(),4,'First visit shows four ranked doors (games unlinked, owner Nov 28)');
  assert.deepEqual(await page.locator('.welcome-benefit h2').allTextContents(),['Casharro','Jinsiyadda','Foomamka','GED'],'Doors are ranked Lessons, Review, Citizenship, Forms, GED; no Baro AI');
  assert.match(await page.locator('.welcome-benefit').last().innerText(),/Xisaab: koorso buuxa · maadooyinka kale: hubin diyaargarow/,'GED is described honestly');
  assert.equal(await page.locator('#welcomeSay').count(),1,'The welcome headline has a speaker button');
  assert.match(await page.locator('.welcome-benefit').first().innerText(),/1,000 cashir/,'Welcome states the true lesson count');
  assert.equal(await page.locator('.welcome-trust-pill').count(),2,'First visit shows two trust statements (free, no account; progress stays on this device)');
  assert.ok((await readFile(path.join(root,'index.html'))).byteLength<30000,'Fast welcome shell stays under 30 KB');
  {/* Bilow starts a real, saved Lesson 1 (own context so the main flow still meets the welcome). */
   const startContext=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});const start=await startContext.newPage();
   await start.route('https://static.cloudflareinsights.com/**',r=>r.fulfill({status:200,contentType:'application/javascript',body:''}));await start.route('**/audio/index.json',r=>r.fulfill({json:{clips:{},bundles:[]}}));
   await start.goto('http://127.0.0.1:'+server.address().port+'/academy.html');await start.locator('#welcomeStart').click();
   await start.waitForFunction(()=>window.S&&!guestMode&&view==='lesson'&&cur&&cur.n===1&&S.profile.onboarded===true);
   await start.reload();await start.locator('#academyContinue').waitFor();assert.equal(await start.locator('.welcome-benefit').count(),0,'After Bilow, a reload goes to Home, not the welcome');
   await startContext.close();}
  await page.goto('http://127.0.0.1:'+server.address().port+'/');await page.locator('#welcomePlacement').waitFor();
  await page.locator('#welcomePlacement').click();await page.waitForURL(/academy\.html/);await page.locator('#plUnknown').waitFor();assert.equal(await page.evaluate(()=>plState.qs.length),50);
  assert.equal(await page.locator('#plSkip').innerText(),'Ka bood hadda');
  const placementQuestion=await page.evaluate(()=>({english:plState.qs[plState.idx].q,somali:plState.qs[plState.idx].qSo}));
  assert.equal(await page.locator('#app h2').innerText(),placementQuestion.somali);
  assert.notEqual(await page.locator('#app h2').innerText(),placementQuestion.english);
  const bands=await page.evaluate(()=>[0,4,5,9,10,14,15,19,20,24,25,29,30,34,35,39,40,44,45,49,50].map(n=>plComputeResult(Array.from({length:50},(_,i)=>({ok:i<n}))).startLesson));assert.deepEqual(bands,[1,1,51,51,101,101,201,201,301,301,401,401,501,501,601,601,701,701,801,801,801]);
  await page.locator('#plUnknown').click();await page.waitForFunction(()=>plState.idx===1);await page.reload();await page.waitForFunction(()=>S&&S.placementDraft);await page.evaluate(()=>plBegin('profile'));assert.equal(await page.evaluate(()=>plState.idx),1);
  for(let i=1;i<3;i++){await page.locator('#plUnknown').click();await page.waitForFunction(n=>plState.idx===n,i+1)}
  const answers=await page.evaluate(()=>JSON.stringify(plState.answers));
  await page.reload();await page.waitForFunction(()=>S&&S.placementDraft);await page.evaluate(()=>{S.profile.ui='en';plBegin('profile')});
  assert.equal(await page.evaluate(()=>plState.idx),3);assert.equal(await page.evaluate(()=>JSON.stringify(plState.answers)),answers);
  assert.match(await page.locator('#app').innerText(),/Question 4 \/ 50/);
  await page.locator('#plSkip').click();assert.match(await page.locator('#p1Next').innerText(),/Continue learning/,'Skip really skips; placement stays available from Profile');
  await page.route('https://somali-academy-tutor.rashkaa33.workers.dev',r=>r.fulfill({json:{answer:'Placement does not block tutoring.'}}));
  for(const destination of ['home','profile']){
    await page.evaluate(()=>{setNav('home');render()});
    if(destination==='home'){await homeTool('moreTutor')}else{await page.locator('[data-view="profile"]:visible').click();await page.locator('#homeAiTutor').click()}
    await page.locator('#academyTutor textarea').fill('Explain hello');await page.locator('#academyTutor button').click();await page.getByText('Placement does not block tutoring.',{exact:true}).waitFor();
  }
  await page.evaluate(()=>openLesson(1));assert.equal(await page.evaluate(()=>cur.n),1);assert.equal(await page.locator('#plUnknown').count(),0);
  const picks=await page.evaluate(()=>{const now=Date.now;const result=[];try{for(let i=0;i<30;i++){Date.now=()=>now()+i*86400000;setNav('profile');render();const text=Array.from(document.querySelectorAll('p')).find(p=>p.textContent.startsWith('Word of the day: ')).textContent.slice(17);result.push(text)}}finally{Date.now=now}return result});
  for(const pick of picks){const [word,gloss]=pick.split(' — ');assert.match(word,/^[A-Za-z]+(?:[-’'][A-Za-z]+)*$/);assert(await page.evaluate(({word,gloss})=>LESSONS.some(l=>l.vocab.some(v=>v.en===word&&v.so===gloss)),{word,gloss}))}
  await page.evaluate(()=>plBegin('profile'));
  for(let i=3;i<50;i++){await page.locator('#plUnknown').click();await page.waitForFunction(n=>plState.idx===n,i+1)}await page.locator('#plStartThere').click();await page.locator('#academyContinue').waitFor();assert.equal(await page.evaluate(()=>S.profile.placedLesson),1);assert.equal(await page.evaluate(()=>S.profile.name),'');
  await page.evaluate(()=>{S.profile.onboarded=true;S.profile.name='Ayaan';S.profile.theme='light';S.profile.ui='en';save();setNav('home');render()});
  assert.equal(await page.title(),'Somali English Academy — Baro Ingiriisi');
  assert.deepEqual(await page.locator('#mainNav button').allTextContents(),['Home','Lessons','Citizenship','Review','Dictionary','More','AAyaan'],'Phase 1: six destinations, citizenship top-level, profile chip at the rail foot');
  assert.equal(await page.evaluate(()=>typeof window.renderBaroAI),'undefined','Baro AI is not part of the academy bundle');
  assert.equal(await page.locator('#homeBaroAI, #mainNav [data-view="ai"]').count(),0,'Baro AI has no door in the academy');
  assert.deepEqual(await page.locator('.p1-tile b').allTextContents(),['English','Speaking & listening','Forms','GED'],'Phase 1 Home: the four learn-today cards');assert.equal(await page.locator('#p1Tutor').count(),1,'The tutor stays one tap from Home (F54 item 3)');
  assert.equal(await page.locator('.p1-steps .is-now').count(),1,'Safarkaaga marks where the learner is');
  await page.evaluate(()=>{setNav('more');render()});
  assert.match(await page.locator('#moreGed').innerText(),/GED Math — full course · other subjects — readiness check/);
  assert.equal(await page.locator('#moreCit .status-full').count(),1,'Every section carries an honest status');
  await page.evaluate(()=>{setNav('home');render()});
  {/* Baro AI lives on its own page, baro-ai.html, with the unchanged baro-ai.js. */
   const ai=await context.newPage();ai.on('pageerror',e=>errors.push('baro-ai.html: '+e.message));
   await ai.goto('http://127.0.0.1:'+server.address().port+'/baro-ai.html');await ai.locator('.ai-stage').first().waitFor();
   assert.equal(await ai.locator('.ai-stage').count(),6,'Baro AI shows all six roadmap stages');
   assert.equal(await ai.locator('.ai-stage.is-coming').count(),5,'Only Stage 1 is available in round one');
   assert.match(await ai.locator('#app').innerText(),/Bilow — Waa maxay AI\?/);
   assert.match(await ai.locator('#app').innerText(),/Daah-fur — dhis oo daabac website-kaagii ugu horreeyay \+ shahaado/);
   assert.equal(await ai.locator('footer a[href="academy.html"]').count(),1,'Baro AI links back to the academy');
   await ai.locator('#aiStage1').click();assert.match(await ai.locator('h1').innerText(),/Waa maxay AI/);
   for(let lesson=0;lesson<5;lesson++){await ai.locator('#aiContinue').click()}
   await ai.locator('[data-ai-answer="wrong"]').first().click();await ai.locator('#aiCheck').click();await ai.locator('#aiFeedback .feedback.bad').waitFor();
   await ai.locator('[data-ai-answer="right"]').click();await ai.locator('#aiCheck').click();await ai.locator('#aiFinish').click();await ai.getByText('Marxaladda 1 waa dhammaatay',{exact:true}).waitFor();
   await ai.reload();await ai.locator('#aiStage1').waitFor();assert.match(await ai.locator('#aiStage1').innerText(),/Dhammaatay/,'Stage 1 completion persists on this device');
   await ai.close();}
  await page.evaluate(()=>{setNav('more');render()});assert.equal(await page.locator('#morePlay').count(),0,'Games are not linked from More');/* the games stay in the repo, reachable only by route */await page.evaluate(()=>window.__seaGo('play'));await page.waitForFunction(()=>window.__GM&&typeof window.renderPlay==='function');
  await page.evaluate(()=>{setNav('play');render()});await page.waitForFunction(()=>window.__GM&&window.__GM.P);await page.evaluate(()=>{window.__GM.P.game='run';window.__GM.P.route='levels';render()});
  assert.equal((await page.locator('.gmh .hero-eyebrow').innerText()).toLowerCase(),'word town 3d');
  await page.locator('[data-l="1"]').click();await page.locator('.gm-town canvas').waitFor();
  const townBefore=await page.locator('.gm-town canvas').evaluate(c=>({width:c.width,height:c.height}));
  await page.locator('.gm-town').evaluate(stage=>{stage.style.width='300px';stage.style.height='360px'});await page.waitForTimeout(100);
  const townAfter=await page.locator('.gm-town canvas').evaluate(c=>({width:c.width,height:c.height,clientWidth:c.clientWidth,clientHeight:c.clientHeight,dpr:Math.min(1.5,devicePixelRatio||1)}));
  assert.notDeepEqual([townAfter.width,townAfter.height],[townBefore.width,townBefore.height],'Word Town canvas backing size follows viewport changes');
  assert.equal(townAfter.width,Math.round(townAfter.clientWidth*townAfter.dpr));
  assert.equal(townAfter.height,Math.round(townAfter.clientHeight*townAfter.dpr));
  await page.locator('#gmQuit').click();
  await page.evaluate(()=>{S.profile.ui='so';window.__GM.P.route='home';setNav('play');render()});
  assert.match(await page.locator('#app').innerText(),/Hal ciyaar/);
  assert.doesNotMatch(await page.locator('#app').innerText(),/Hal ciyaar ciyaar/);
  await page.evaluate(()=>{S.profile.ui='en';setNav('dict');render()});
  await page.locator('#dictionaryQuery').fill('look');
  assert.match(await page.locator('#dictionaryResults').innerText(),/look[\s\S]*fiiri/i);
  const commonWords=['look','go','come','get','make','take','give','say','see','know','think','want','need','like','love','use','find','tell','ask','work','learn','read','write','listen','speak'];
  const commonMissing=await page.evaluate(words=>words.filter(word=>!dictUnified().some(e=>norm(e.en)===norm(word)&&String(e.so||'').trim())),commonWords);
  assert.deepEqual(commonMissing,[],'25-word English-to-Somali index spot check');
  await page.locator('#dictionaryQuery').fill('red');
  const redResult=await page.locator('#dictionaryResults').innerText();
  assert.match(redResult,/red[\s\S]*cas — red \(adjective\); guduud, casaan — redness \/ reddish-brown \(related nouns\); gaduud — search alias/i);
  await page.locator('#dictionaryQuery').fill('gaduud');
  assert.match(await page.locator('#dictionaryResults').innerText(),/red[\s\S]*cas — red \(adjective\); guduud, casaan — redness \/ reddish-brown \(related nouns\); gaduud — search alias/i);
  await page.locator('#dictionaryQuery').fill('');
  assert.deepEqual(errors,[],'placement, games, Word Town, and dictionary checks add no console errors');
  await page.setViewportSize({width:390,height:844});await page.evaluate(()=>{setNav('home');render()});
  assert.equal(await page.locator('#academyContinue').count(),1); assert.equal(await page.locator('#communicationLessons').count(),0);
  assert.equal(await page.locator('.simple-lesson').count(),0);
  assert.doesNotMatch(await page.locator('#app').innerText(),/Academies|\/ Continue|XP/,'One language and no XP pill on Home');
  await page.screenshot({path:'/tmp/minimal-home-mobile.png',fullPage:false});
  await page.locator('#academyContinue').click();await page.waitForFunction(()=>view==='lesson');
  assert.equal(await page.locator('#lesNext').innerText(),'Continue');await page.locator('#simpleResources summary').click();await page.locator('#simpleSpeakPractice').click();await page.waitForFunction(()=>step===4);await page.locator('#backPath').click();await page.waitForFunction(()=>view==='simpleLessons');
  await page.locator('#simpleBack').click();await homeTool('moreLessons');await page.locator('#academyUnit').selectOption('1');assert.equal(await page.locator('.simple-lesson').first().getAttribute('data-academy-lesson'),'11');assert.equal(await page.locator('.simple-lesson').first().isDisabled(),true);
  await homeTool('homeDict');assert.match(await page.locator('#dictionaryResults').innerText(),/Course matches[\s\S]*tufaax/,'An empty search shows the next lesson\'s words, never a blank page');assert.equal(await page.locator('.dictionary-tabs').count(),0);
  let mode='success',requests=0;
  await page.route('https://api.dictionaryapi.dev/**',async r=>{requests++;if(mode==='offline')return r.abort();if(mode==='missing')return r.fulfill({status:404,json:{title:'No Definitions Found'}});return r.fulfill({json:entry})});
  await page.route('https://en.wiktionary.org/api/rest_v1/page/definition/**',async r=>{requests++;if(mode==='offline')return r.abort();if(mode==='missing')return r.fulfill({status:404,json:{title:'Not found'}});return r.fulfill({json:r.request().url().endsWith('/biyo')?{so:[{language:'Somali',partOfSpeech:'Noun',definitions:[{definition:'water'}]}]}:{en:[{language:'English',partOfSpeech:'Noun',definitions:[{definition:'hello'}]}]}})});
  await page.locator('#dictionaryQuery').fill('hello');assert.equal(requests,0);
  /* bug-fix Nov 28: the academy's own dictionary answers first; the external one only when there is no local hit */
  await page.locator('#dictionaryForm button').click();await page.locator('.local-entry').waitFor();assert.equal(requests,0,'A local word never calls the external dictionary');
  await page.locator('#dictionaryQuery').fill('howdy');await page.locator('#dictionaryForm button').click();await page.getByText('Used as a greeting.',{exact:true}).waitFor();
  assert.equal(await page.getByText('An expression of surprise.',{exact:true}).isVisible(),false,'Extra meanings stay collapsed');
  await page.getByText('More meanings',{exact:true}).click();assert.equal(await page.getByText('An expression of surprise.',{exact:true}).isVisible(),true);
  await page.getByText('More meanings',{exact:true}).click();
  assert.match(await page.locator('.dictionary-attribution').first().innerText(),/CC BY-SA 3.0/);
  await page.locator('.live-entry').first().locator('[data-save-word]').click();assert.equal(await page.locator('.live-entry').first().locator('[data-save-word]').getAttribute('aria-pressed'),'true');
  await page.screenshot({path:'/tmp/minimal-dictionary-mobile.png',fullPage:false});
  await page.locator('[data-view="profile"]:visible').click();assert.equal(await page.locator('.simple-profile-rows>.simple-row').count(),13);await page.locator('#simpleEditName').click();await page.locator('#simpleCurrentName').fill('Ayaan Cabdi');await page.locator('#simpleNameForm button[type="submit"]').click();await page.locator('.simple-person h2').getByText('Ayaan Cabdi',{exact:true}).waitFor();assert.equal(await page.evaluate(()=>S.profile.name),'Ayaan Cabdi');await page.reload();await page.waitForFunction(()=>S&&S.profile.name==='Ayaan Cabdi');await page.locator('[data-view="profile"]:visible').click();assert.equal(await page.locator('.simple-person h2').innerText(),'Ayaan Cabdi');await page.screenshot({path:'/tmp/minimal-profile-mobile.png',fullPage:false});
  await page.locator('#simpleSaved').click();await page.locator('[data-define="hello"]').click();await page.locator('.local-entry').waitFor();assert.equal(await page.locator('#dictionaryQuery').inputValue(),'hello');
  await page.reload();await page.waitForFunction(()=>window.S&&S.profile.onboarded);await page.locator('[data-view="profile"]:visible').click();await page.locator('#simpleSaved').click();assert.match(await page.locator('#app').innerText(),/hello/);
  await homeTool('homeDict');mode='offline';await page.locator('#dictionaryQuery').fill('howdy');await page.locator('#dictionaryForm button').click();await page.getByText('Saved definition · offline',{exact:true}).waitFor();
  await page.locator('#dictionaryQuery').fill('uncachedword');await page.locator('#dictionaryForm button').click();await page.getByText('Unable to connect. Please try again.',{exact:true}).waitFor();
  mode='missing';await page.locator('#dictionaryQuery').fill('unfindableword');await page.locator('#dictionaryForm button').click();await page.getByText('Word not found. Check the spelling.',{exact:true}).waitFor();
  await page.locator('#dictionaryQuery').fill('tufaax');assert.ok(await page.locator('.dictionary-course-row').count()>0);
  mode='success';await page.locator('#dictionaryQuery').fill('biyo');await page.locator('#dictionaryForm button').click();await page.locator('.local-entry').waitFor();assert.match(await page.locator('.live-entry').first().innerText(),/water/);/* a local Somali word: answered by the academy's dictionary (the Somali Wiktionary path stays covered by the client tests) */
  await page.locator('[data-view="profile"]:visible').click();await page.locator('#simpleLanguageRow').click();await page.locator('[data-language="so"]').click();assert.equal(await page.locator('h1').innerText(),'Luqadda');assert.deepEqual(await page.locator('#mainNav button').allTextContents(),['Hoyga','Casharro','Jinsiyadda','Ku celceli','Qaamuus','Wax kale','ACAyaan C.']);
  await page.locator('#mainNav [data-view="home"]').click();assert.doesNotMatch(await page.locator('#app').innerText(),/Continue learning|Browse lessons|Lesson 1/);await page.screenshot({path:'/tmp/minimal-home-somali.png',fullPage:false});
  await page.locator('#simpleLanguage').click();assert.equal(await page.locator('#p1Next .p1-next-cta').innerText(),'Continue learning');
  await page.locator('[data-view="profile"]:visible').click();await page.locator('#simpleAppearance').click();assert.equal(await page.locator('[data-theme-option]').count(),0);assert.equal(await page.locator('html').getAttribute('data-theme'),'light');/* Phase 2: light look locked app-wide, theme choices removed */await page.locator('#simpleLargeText').check();assert.equal(await page.locator('html').getAttribute('class').then(x=>x.includes('largetext')),true);
  await page.setViewportSize({width:320,height:740});for(const destination of ['home','simpleLessons','cit','review','dict','more','profile']){await page.locator('[data-view="'+destination+'"]:visible').click();assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true)}
  for(const id of ['homeWatch','homeDict','moreCit','moreForms','moreGed']){await homeTool(id);await page.waitForTimeout(300);assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true)}
  await page.locator('[data-view="profile"]:visible').click();
  await page.screenshot({path:'/tmp/minimal-profile-dark-small.png',fullPage:false});
  await page.evaluate(()=>{S.profile.largeText=false;S.profile.theme='light';render()});
  await page.locator('#simpleTools').click();await page.locator('#simplePractice').click();await page.waitForFunction(()=>view==='practice');await page.locator('#simpleLegacyBack').click();await page.locator('#simpleReview').click();await page.waitForFunction(()=>view==='review');await page.locator('#simpleLegacyBack').click();await page.locator('#simpleVideos').click();await page.waitForFunction(()=>view==='watch');await page.locator('#simpleLegacyBack').click();
  await page.locator('[data-view="profile"]:visible').click();await page.locator('#simpleMore').click();await page.locator('#fRowSave').click();assert.ok((await page.locator('#app').innerText()).length>100);await page.locator('#simpleBack').click();
  await page.evaluate(()=>{S.completed.L1={score:100};save();setNav('home');render()});await page.locator('#academyContinue').click();await page.waitForFunction(()=>cur&&cur.n===2);await page.locator('#backPath').click();
  await page.setViewportSize({width:1440,height:1000});await page.locator('#mainNav [data-view="home"]').click();await page.screenshot({path:'/tmp/minimal-home-desktop.png',fullPage:false});
  await page.locator('[data-view="profile"]:visible').click();await page.screenshot({path:'/tmp/minimal-profile-desktop.png',fullPage:false});
  await homeTool('homeDict');await page.locator('#dictionaryQuery').fill('howdy');await page.locator('#dictionaryForm button').click();await page.getByText('Used as a greeting.',{exact:true}).waitFor();await page.screenshot({path:'/tmp/minimal-dictionary-desktop.png',fullPage:false});
  await homeTool('moreComm');assert.equal(await page.locator('#app .simple-row').count(),100);
  await page.locator('#app .simple-row').last().click();assert.match(await page.locator('h1').innerText(),/accessibility/);await page.locator('#commBack').click();await page.locator('#app .simple-row').first().click();assert.equal(await page.locator('#commDialogue p[lang="en"]').count(),8);assert.equal(await page.locator('#commForm').count(),0);assert.equal(await page.locator('#commDialogue [data-speak]').count(),16);await page.evaluate(()=>{window.__speech=[];window.speak=(text,slow)=>window.__speech.push({text,slow:!!slow})});await page.getByRole('button',{name:'Listen slowly to line 1',exact:true}).click();assert.equal(await page.evaluate(()=>window.__speech[0].slow),true);
  assert.equal(await page.locator('#commDialogue p[lang="so"]').count(),8);await page.locator('#commStartTest').click();assert.equal(await page.locator('#commDialogue [lang="so"]').count(),0);assert.equal(await page.locator('#commDialogue').count(),0);assert.equal(await page.locator('#commListen').count(),0);assert.doesNotMatch(await page.locator('#app').innerText(),/Could you say that again, please/);
  await page.locator('#commAnswer').fill('say');await page.locator('#commForm button').click();await page.locator('#commAnswer').fill('Please repeat that.');await page.locator('#commTestBack').click();assert.equal(await page.locator('#commAnswer').inputValue(),'say');await page.locator('#commForm button').click();await page.locator('#commAnswer').fill('Please repeat that.');await page.locator('#commForm button').click();await page.getByText('Sax! Waa la kaydiyay. / Correct. Saved!',{exact:true}).waitFor();await page.locator('#commNext').click();assert.match(await page.locator('h1').innerText(),/Book a medical/);
  await page.reload();await page.waitForFunction(()=>S&&S.communication&&S.communication[0]);
  await page.evaluate(()=>{S.profile.ui='en';setNav('profile');render()});await page.getByText('Daily practice & learning tools',{exact:true}).click();
  await page.getByRole('button',{name:'Find my level · Placement test',exact:true}).click();await page.locator('[data-plopt]').first().waitFor();
  await page.locator('#plBack').click();await toProfile();
  await page.locator('#homeAiTutor').click();assert.equal(await page.locator('#academyTutor').getAttribute('open'),'');
  await page.route('https://somali-academy-tutor.rashkaa33.workers.dev',r=>r.fulfill({json:{answer:'A helpful explanation.'}}));
  await page.locator('#academyTutor textarea').fill('Explain hello');await page.locator('#academyTutor button').click();await page.getByText('A helpful explanation.',{exact:true}).waitFor();
  await page.locator('#backPath').click();await toProfile();await page.locator('#profileCoachPlan').click();await page.locator('#coachGoal').selectOption('work');await page.locator('#coachMinutes').selectOption('15');await page.locator('.coach-plan button').click();await page.locator('#academyContinue').waitFor();await page.reload();await page.waitForFunction(()=>S&&S.learningPlan&&S.learningPlan.goal==='work');assert.equal(await page.evaluate(()=>S.learningPlan.minutes),15);
  await page.evaluate(()=>{S.profile.ui='en';S.completed.L3={placed:true};setNav('profile');render()});await page.locator('#profileCoachProgress').click();assert.match(await page.locator('#app').innerText(),/lessons skipped through placement/);await page.locator('#coachBack').click();
  await toProfile();await page.locator('#profileCoachSpeaking').click();assert.equal(await page.locator('.coach-phrase').count(),3);await page.evaluate(()=>{navigator.mediaDevices.getUserMedia=async()=>{throw new Error('denied')}});await page.locator('#coachRecord').click();await page.getByText('Microphone unavailable. Allow microphone access or practise aloud without recording.',{exact:true}).waitFor();await page.evaluate(()=>{window.__trackStopped=false;navigator.mediaDevices.getUserMedia=async()=>({getTracks:()=>[{stop:()=>window.__trackStopped=true}]});window.MediaRecorder=class{constructor(){this.state='inactive';this.mimeType='audio/webm'}start(){this.state='recording'}stop(){this.state='inactive';this.ondataavailable({data:new Blob(['audio'],{type:'audio/webm'})});this.onstop()}}});await page.locator('#coachRecord').click();assert.equal(await page.locator('#coachStop').isDisabled(),false);await page.locator('#coachStop').click();assert.equal(await page.locator('.coach-recorder audio').isVisible(),true);assert.equal(await page.evaluate(()=>window.__trackStopped),true);await page.locator('#coachBack').click();
  console.log('PASS: four tabs incl. More; Home = Continue, Review, journey; honest status labels; Baro AI page; focused home; placement strings; games copy; Word Town resize; dictionary English-to-Somali index; lesson launch, unlocks and next lesson; unit browsing; lesson resources; collapsed definitions; live English and Somali; attribution; saved words and reload; offline/error states; single-language UI; language/appearance/large text; 320px mobile + desktop; practice/review/videos and backup accessible.');
  await context.close();
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
