const {chromium}=require('playwright'),{pathToFileURL}=require('url'),assert=require('node:assert/strict');
(async()=>{
 const edge=await chromium.launch({channel:'msedge'}),page=await edge.newPage(), key=k=>page.keyboard.press(k);
 try{
 for(const name of ['main','form']){
  await page.goto(pathToFileURL(name+'.html').href);
  await page.addScriptTag({path:require.resolve('axe-core/axe.min.js')});
  const issues=await page.evaluate(async()=>(await axe.run(document)).violations.map(v=>v.id));
  assert.deepEqual(issues,[]);
  await key('Tab');
  assert.equal(await page.evaluate(()=>document.activeElement.getAttribute('href')),'#content');
  await key('Enter');await key('Tab');
  assert.equal(await page.evaluate(()=>document.activeElement.id||document.activeElement.innerText.trim().toLowerCase()),name==='main'?'shop women':'title');
  const check=await page.evaluate(()=>{
   const all=q=>Array.from(document.querySelectorAll(q));
   return {lang:document.documentElement.lang,title:document.title,main:all('main').length,ids:all('[id]').length-new Set(all('[id]').map(e=>e.id)).size,noTargets:all('a[href^="#"]').filter(a=>a.hash&&!document.getElementById(a.hash.slice(1))).length,positive:all('[tabindex]').length,levels:all('h1,h2,h3,h4,h5,h6').map(x=>+x.tagName[1]),quotes:all('blockquote').length,lists:all('footer ul').length,noAlt:all('img:not([alt])').length,required:all('#account [required]').map(e=>e.id),missing:all('#account input,#account select').filter(e=>!e.labels.length).length}
  })
  console.log(name,JSON.stringify(check));assert.equal(check.lang,'en-GB');assert.equal(check.main,1);assert.equal(check.ids+check.noAlt+check.positive+check.missing+check.noTargets,0);
  assert.equal(check.levels.filter(x=>x==1).length,1);assert(check.levels.every((x,i,a)=>!i||x<=a[i-1]+1))
  if(name==='main'){
   assert.equal(check.quotes,3);assert.equal(check.lists,4);
   console.log('normal text links',await page.locator('.card-body a.text-muted').first().boundingBox())
  }else{
   assert.deepEqual(check.required,['title','first','last','email']);
   await page.getByLabel('Title (required)').selectOption('Ms');
   await page.getByLabel('First Name').fill('Test');await page.getByLabel('Last Name').fill('Person');
   await page.getByLabel('Email Address (required)').first().fill('invalid');await key('Enter');
   assert.equal(await page.evaluate(()=>document.activeElement.id),'email');
   await page.keyboard.press('Control+a');await page.keyboard.type('lab@example.org');await key('Enter');
   assert.match(await page.locator('#account [role=status]').innerText(),/Form validated/);console.log('invalid email rejected, valid form with neither optional choice passed');
   await key('Tab');await key('Space');await key('Tab');await key('ArrowDown');assert.equal(await page.locator('[name=shipping]:checked').getAttribute('value'),'priority');await key('Shift+Tab');assert.equal(await page.evaluate(()=>document.activeElement.id),'signup');console.log('radio priority, reverse navigation OK')
  }
 }
 }finally{await edge.close()}
})().catch(e=>{console.error(e);process.exit(1)})
