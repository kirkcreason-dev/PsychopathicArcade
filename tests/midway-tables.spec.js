import {test,expect} from '@playwright/test';

test.beforeEach(async({page})=>{
  await page.goto('/game.html');await page.waitForFunction(()=>window.ARCADE && typeof MIDWAY_PLAY!=='undefined');
  await page.evaluate(()=>{ARCADE.Sound.on=false;ARCADE.T.scale=.02;});
});
async function open(page,game){await page.evaluate(g=>ARCADE.showScreen(g),game);await page.locator('#mtTools'+game+'>summary').click();}

test('Tic Tac Slam finds the winning square without playing it',async({page})=>{
  await open(page,'ttt');await page.evaluate(()=>ARCADE.TTT.setMode('2p'));await page.waitForFunction(()=>ARCADE.TTT.state.state==='playing');
  await page.evaluate(()=>[0,3,1,4].forEach(i=>ARCADE.TTT.humanCell(i)));
  await page.locator('#mtTicHint').click();await expect(page.locator('#tttBoard .cell[data-i="2"]')).toHaveClass(/mt-advised/);
  await expect(page.locator('#mtToolsttt .mt-play-note')).toContainText('Complete');
  expect(await page.evaluate(()=>ARCADE.TTT.state.board[2])).toBe('');
  await page.keyboard.press('Enter');await page.waitForFunction(()=>ARCADE.TTT.state.board[2]==='X');
});
test('Chess move planner plays a legal move and refreshes for the next side',async({page})=>{
  await open(page,'chess');await page.evaluate(()=>ARCADE.CHESS.setMode('2p'));
  await page.locator('#mtChessPiece').selectOption('e2');await page.locator('#mtToolschess button[data-to="e4"]').click();
  await expect.poll(()=>page.evaluate(()=>ARCADE.CHESS.game.history())).toEqual(['e4']);
  await expect(page.locator('#mtChessPiece option[value="e7"]')).toHaveCount(1);
  await expect(page.locator('#mtChessPiece option[value="e2"]')).toHaveCount(0);
});
test('Checkers route guide highlights a generated legal move and does not mutate the board',async({page})=>{
  await open(page,'checkers');await page.evaluate(()=>ARCADE.CHECKERS.setMode('2p'));
  const before=await page.evaluate(()=>JSON.stringify(ARCADE.CHECKERS.board));
  await page.locator('#mtCheckerRoute').click();await expect(page.locator('#ckBoard .mt-advised')).toHaveCount(2);
  expect(await page.evaluate(()=>JSON.stringify(ARCADE.CHECKERS.board))).toBe(before);
  await page.locator('#ckBoard .can-move').first().click();await expect.poll(()=>page.evaluate(()=>ARCADE.CHECKERS.state.moveCount)).toBe(1);
});
test('Four planner finds an immediate block, leaves full columns alone, and preserves the position',async({page})=>{
  await open(page,'faygo');await page.evaluate(()=>{const g=ARCADE.FAYGO;g.setMode('2p');const b=Array.from({length:6},()=>Array(8).fill(0));b[5]=[2,2,2,0,1,0,0,0];for(let r=0;r<6;r++)b[r][7]=r%2+1;g.debug.set(b);});
  const before=await page.evaluate(()=>JSON.stringify(ARCADE.FAYGO.grid));await page.locator('#mtFourHint').click();
  await expect(page.locator('#fgCols .fcol').nth(3)).toHaveClass(/mt-advised/);await expect(page.locator('#mtToolsfaygo .mt-play-note')).toContainText('Block');
  expect(await page.evaluate(()=>JSON.stringify(ARCADE.FAYGO.grid))).toBe(before);
});
test('Memory focus skips matched cards without revealing hidden identities',async({page})=>{
  await open(page,'memory');await page.locator('#mtMemoryClear').click();await expect(page.locator('#mmGrid')).toHaveClass(/mt-clear-matches/);
  await page.locator('#mmGrid .mm-card').first().focus();await page.keyboard.press('Enter');
  await expect.poll(()=>page.evaluate(()=>[...document.querySelectorAll('#mmGrid .mm-card')].indexOf(document.activeElement))).toBe(1);
  await expect(page.locator('#mmGrid .mm-card.up')).toHaveCount(1);
  await expect(page.locator('#mmGrid .mm-card').nth(1)).toHaveAttribute('aria-label','Card 2, face down');
  expect(await page.evaluate(()=>ARCADE.MEMORY.state.moves)).toBe(0);
  const pair=await page.evaluate(()=>ARCADE.MEMORY.deck.findIndex((c,i)=>i>0&&c.f===ARCADE.MEMORY.deck[0].f));
  await page.locator('#mmGrid .mm-card').nth(pair).click();await expect(page.locator('#mmGrid .mm-card.done')).toHaveCount(2);
  await expect(page.locator('#mmFlash')).toBeHidden();await page.locator('#mtMemoryNext').click();
  expect(await page.evaluate(()=>document.activeElement.matches('#mmGrid .mm-card:not(.done):not(.up)'))).toBe(true);
});
test('Blackjack guidance uses only the upcard and sends the chosen action through the game',async({page})=>{
  await open(page,'bj');await page.evaluate(()=>{const g=ARCADE.BLACKJACK;g.newGame();g.debug.setShoe([...Array.from({length:15},()=>({r:'2',s:'c'})),{r:'2',s:'s'},{r:'9',s:'s'},{r:'6',s:'h'},{r:'8',s:'d'},{r:'5',s:'c'}]);g.deal();});
  await page.waitForFunction(()=>ARCADE.BLACKJACK.state.state==='player');await page.locator('#mtBjExplain').click();
  const before=await page.locator('#mtToolsbj .mt-play-note').textContent();
  await page.evaluate(()=>{ARCADE.BLACKJACK.state.dealer[1]={r:'A',s:'h',joker:false};});
  await page.locator('#mtBjExplain').click();await expect(page.locator('#mtToolsbj .mt-play-note')).toHaveText(before);
  const count=await page.evaluate(()=>ARCADE.BLACKJACK.state.player.length);await page.locator('#mtBjPlay').click();
  await expect.poll(()=>page.evaluate(n=>ARCADE.BLACKJACK.state.player.length!==n||ARCADE.BLACKJACK.state.state!=='player',count)).toBe(true);
});
test('Juggalo 31 chooses the best retained hand and discards through normal scoring',async({page})=>{
  await open(page,'j31');await page.evaluate(()=>{const g=ARCADE.J31;g.state.token++;g.debug.setHands([[{r:'A',s:'h'},{r:'K',s:'h'},{r:'9',s:'h'},{r:'2',s:'s'}]]);g.debug.setTurn(0);g.state.phase='discard';MIDWAY_PLAY.refresh();});
  await page.locator('#mtJ31Plan').click();await expect(page.locator('#mtToolsj31 .mt-play-note')).toContainText('Discard 2♠ to keep 30');
  await page.locator('#mtDiscard').click();await expect.poll(()=>page.evaluate(()=>ARCADE.J31.state.players[0].hand.length)).toBe(3);
  expect(await page.evaluate(()=>ARCADE.J31.handValue(ARCADE.J31.state.players[0].hand))).toBe(30);
});
test('Solitaire smart action moves the suggested ace through the existing scoring path',async({page})=>{
  await open(page,'solitaire');await page.evaluate(()=>{ARCADE.SOLITAIRE.debug.set({stock:[],waste:[{r:'A',s:'h'}],found:{h:[],d:[],c:[],s:[]},tab:Array.from({length:7},()=>[]),state:'playing',score:0,moves:0});});
  await page.locator('#mtSolitaireExplain').click();await expect(page.locator('#mtToolssolitaire .mt-play-note')).toContainText('A♥: build its foundation');
  await page.locator('#mtSolitairePlay').focus();await page.keyboard.press('Space');expect(await page.evaluate(()=>({n:ARCADE.SOLITAIRE.state.found.h.length,score:ARCADE.SOLITAIRE.state.score,moves:ARCADE.SOLITAIRE.state.moves}))).toEqual({n:1,score:10,moves:1});
});
test('tactical assistance is disabled during an online match',async({page})=>{
  await open(page,'faygo');await page.evaluate(()=>{ARCADE.FAYGO.setMode('2p');ARCADE.NET.debug.fakeSession('faygo','host');MIDWAY_PLAY.refresh();});
  await expect(page.locator('#mtFourHint')).toBeDisabled();await expect(page.locator('#mtToolsfaygo .mt-play-note')).toContainText('off during online');
  await page.evaluate(()=>ARCADE.NET.debug.endFake());
});

test('Solitaire shows the stock count above the full deck without intercepting draws',async({page})=>{
  await page.setViewportSize({width:390,height:740});
  await page.evaluate(()=>ARCADE.showScreen('solitaire'));
  const count=page.locator('#soStockN');
  await expect(count).toHaveText('24');
  const point=await count.evaluate(el=>{
    const r=el.getBoundingClientRect(), x=r.x+r.width/2, y=r.y+r.height/2;
    const card=document.elementFromPoint(x,y).closest('.so-card');
    return {x,y,above:Number(getComputedStyle(el).zIndex)>Number(card?.style.zIndex),source:card?.__src?.k};
  });
  expect(point.above).toBe(true);
  expect(point.source).toBe('stock');
  await page.mouse.click(point.x,point.y);
  await expect(count).not.toHaveText('24');
});

test('Juggalo 31 keeps the round label clear of opponents and both piles',async({page})=>{
  await page.evaluate(()=>ARCADE.showScreen('j31'));
  await expect(page.locator('#j31Opps .j31-opp').first()).toBeVisible();
  for(const [width,height] of [[320,568],[390,740],[640,390],[920,800],[1200,850]]){
    await page.setViewportSize({width,height});
    const gap=await page.evaluate(()=>{
      const bounds=id=>document.getElementById('j31'+id).getBoundingClientRect();
      return Math.min(bounds('Status').top-bounds('Opps').bottom,bounds('Center').top-bounds('Status').bottom);
    });
    expect(gap,String(width)).toBeGreaterThan(1);
  }
});
