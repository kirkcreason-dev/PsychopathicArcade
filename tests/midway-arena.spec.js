import {test,expect} from '@playwright/test';

async function open(page,screen,module,start){
  await page.goto('/game.html');await page.waitForFunction(m=>!!window.ARCADE?.[m],module);
  await page.evaluate(s=>{ARCADE.Sound.on=false;ARCADE.showScreen(s);},screen);
  if(screen==='pool')await page.locator('#plMode').selectOption('local');
  await page.locator('#'+start).click();
  if(['rumble','ladder'].includes(screen))await page.waitForFunction(m=>ARCADE[m].state.mode==='playing'&&ARCADE[m].state.fighters.length>=2,module);
}
for(const[screen,module,prefix]of[['rumble','RUMBLE','ru'],['ladder','LADDER','lw']]){
  test(`${screen}: a fresh guard counters a strike while held guard remains ordinary defense`,async({page})=>{
    await open(page,screen,module,prefix+'StartBtn');
    const result=await page.evaluate(({module,prefix})=>{
      const g=ARCADE[module],s=g.state,p=g.player(),v=s.fighters.find(f=>f!==p);s.countdown=0;s.elapsed=10;
      for(const f of s.fighters)Object.assign(f,{x:400,y:300,invuln:0,stun:0,cool:0,action:null,guardOn:false,guard:100,hp:100,aiWait:99,think:99});
      Object.assign(p,{x:200,y:300});Object.assign(v,{x:240,y:300,target:p.uid});
      const button=document.getElementById(prefix+'GuardBtn');button.setPointerCapture=()=>{};button.dispatchEvent(new PointerEvent('pointerdown',{button:0,pointerId:92,bubbles:true}));g.step(.01);
      v.action={kind:'light',t:.299,duration:.65,hit:false,target:p.uid};g.step(.01);const first={hp:p.hp,guard:p.guard,stun:v.stun,score:s.score,label:s.labels.some(l=>l.value==='PERFECT BLOCK')};
      for(let i=0;i<5;i++)g.step(.05);v.stun=0;v.action={kind:'light',t:.299,duration:.65,hit:false,target:p.uid};g.step(.01);
      const second={hp:p.hp,guard:p.guard};button.dispatchEvent(new PointerEvent('pointerup',{pointerId:92,bubbles:true}));g.step(.01);button.dispatchEvent(new PointerEvent('pointerdown',{button:0,pointerId:93,bubbles:true}));v.stun=0;v.action={kind:'light',t:.299,duration:.65,hit:false,target:p.uid};g.step(.01);const repressed={hp:p.hp};button.dispatchEvent(new PointerEvent('pointerup',{pointerId:93,bubbles:true}));return{first,second,repressed};
    },{module,prefix});
    expect(result.first.hp).toBe(100);expect(result.first.guard).toBeGreaterThan(88);expect(result.first.stun).toBeGreaterThan(.3);expect(result.first.label).toBe(true);expect(result.first.score).toBe(0);
    expect(result.second.hp).toBeLessThan(100);expect(result.second.guard).toBeLessThan(result.first.guard-20);expect(result.repressed.hp).toBeLessThan(result.second.hp);
  });
  test(`${screen}: close protected entrants do not steal the strike target`,async({page})=>{
    await open(page,screen,module,prefix+'StartBtn');
    const result=await page.evaluate(module=>{const g=ARCADE[module],s=g.state,p=g.player();s.countdown=0;for(const f of s.fighters)Object.assign(f,{invuln:0,stun:0,cool:0,action:null,climbing:false});Object.assign(p,{x:200,y:300});const a=s.fighters.find(f=>f!==p);Object.assign(a,{x:220,y:300,invuln:1});const b={...a,uid:'test-hittable',x:248,invuln:0};s.fighters.push(b);g.act('hit');return{target:p.action.target,expected:b.uid};},module);
    expect(result.target).toBe(result.expected);
  });
  test(`${screen}: guard can cancel an uncommitted strike without changing score`,async({page})=>{
    await open(page,screen,module,prefix+'StartBtn');
    const result=await page.evaluate(({module,prefix})=>{const g=ARCADE[module],s=g.state,p=g.player();s.countdown=0;p.invuln=0;p.action=null;p.cool=0;p.stun=0;g.act('hit');const b=document.getElementById(prefix+'GuardBtn');b.setPointerCapture=()=>{};b.dispatchEvent(new PointerEvent('pointerdown',{button:0,pointerId:33,bubbles:true}));g.step(.01);return{action:p.action,guard:p.guardOn,score:s.score};},{module,prefix});
    expect(result.action).toBeNull();expect(result.guard).toBe(true);expect(result.score).toBe(0);
  });
}

test('pool: one fine-aim tap is precise and holding sweeps without firing',async({page})=>{
  await open(page,'pool','POOL','plStartBtn');const before=await page.evaluate(()=>ARCADE.POOL.aim.angle);await page.locator('#plAimRight').click();const tapped=await page.evaluate(()=>ARCADE.POOL.aim.angle);expect(tapped-before).toBeCloseTo(Math.PI/1200,7);
  const b=await page.locator('#plAimRight').boundingBox();await page.mouse.move(b.x+b.width/2,b.y+b.height/2);await page.mouse.down();await page.waitForTimeout(490);await page.mouse.up();const held=await page.evaluate(()=>ARCADE.POOL.aim.angle);expect(held-tapped).toBeGreaterThan(Math.PI/450);await page.waitForTimeout(130);expect(await page.evaluate(()=>ARCADE.POOL.aim.angle)).toBe(held);expect(await page.evaluate(()=>ARCADE.POOL.state.mode)).toBe('aiming');
});
test('pool: pausing immediately cancels a held fine-aim control',async({page})=>{
  await open(page,'pool','POOL','plStartBtn');const b=await page.locator('#plAimLeft').boundingBox();await page.mouse.move(b.x+b.width/2,b.y+b.height/2);await page.mouse.down();await page.waitForTimeout(320);await page.evaluate(()=>ARCADE.POOL.pause(true));const angle=await page.evaluate(()=>ARCADE.POOL.aim.angle);await page.waitForTimeout(160);expect(await page.evaluate(()=>ARCADE.POOL.aim.angle)).toBe(angle);await page.mouse.up();
});
test('poker: bet presets show legal totals and decision cost follows the selected raise',async({page})=>{
  await open(page,'poker','POKER','pkStartBtn');await expect(page.locator('#pkHalfPotBtn')).toHaveText(/½ POT · \d+/);await page.locator('#pkPotBtn').click();const result=await page.evaluate(()=>{const s=ARCADE.POKER.state,l=POKER_RULES.legal(s,0);return{min:l.minRaiseTo,max:l.maxRaiseTo,total:Number(document.getElementById('pkRaiseAmount').value),committed:s.players[0].bet};});
  expect(result.total).toBeGreaterThanOrEqual(result.min);expect(result.total).toBeLessThanOrEqual(result.max);await expect(page.locator('#pkDecision')).toContainText('raise adds '+(result.total-result.committed));await expect(page.locator('#pkDecision')).toContainText('pot odds');
});
test('poker: a strong short stack commits using only public cards and its own hand',async({page})=>{
  await page.goto('/game.html');await page.waitForFunction(()=>!!window.ARCADE?.POKER);
  const strong=await page.evaluate(()=>{const s=POKER_RULES.create({stacks:[100,1900]});s.stage='river';s.turn=0;s.board=[8,9,10,26,40];s.pot=180;s.currentBet=0;s.players[0].hand=[11,12];s.players[1].hand=[null,null];return POKER_AI.choose({...s,seat:0},'hard',{rng:()=>.2});});expect(strong).toEqual({type:'allin'});
});
