/* Presentation and keyboard navigation for the original table games.
 * No game state, deck, rules, input handlers, or saved records are replaced.
 * Card identities come from the images already rendered by each game. */
const MIDWAY_TABLES = (() => {
  const ids = ['tttScreen','chessScreen','checkersScreen','faygoScreen','mmScreen','bjScreen','j31Screen','soScreen'];
  const screens = ids.map(id => document.getElementById(id)).filter(Boolean);
  const suits = {h:['♥','hearts'],d:['♦','diamonds'],c:['♣','clubs'],s:['♠','spades']};
  const ranks = ['A','2','3','4','5','6','7','8','9','10','J','Q','K'];
  const cardCache = new WeakMap();
  const visibleMemoryNames = new WeakMap();
  let imageCards;
  let pending = false;

  function attr(el, key, value) {
    if(el.getAttribute(key) !== value) el.setAttribute(key, value);
  }
  function lookup(source) {
    if(!imageCards && typeof img === 'function') {
      imageCards = new Map();
      for(const suit of Object.keys(suits)) for(const rank of ranks) {
        const source = img('bj_c_' + suit + rank);
        if(source) imageCards.set(source, {rank,suit});
      }
    }
    return imageCards?.get(source);
  }
  function cardIdentity(face) {
    const match = /^(A|[2-9]|10|J|Q|K)([hdcs])$/.exec(face.alt || '');
    if(match) return {rank:match[1],suit:match[2]};
    const found = lookup(face.getAttribute('src'));
    if(found) return found;
    // The optional Joker deck has rank artwork rather than suit faces.
    if(ranks.includes(face.alt)) return {rank:face.alt,suit:null,art:true};
    return null;
  }
  function faceLabel(card) {
    const rank = ({A:'Ace',J:'Jack',Q:'Queen',K:'King'})[card.rank] || card.rank;
    return card.suit ? `${rank} of ${suits[card.suit][1]}` : rank;
  }
  function makeFace(card) {
    const face = document.createElement('span');
    face.className = 'mt-card-face' + (card.art ? ' mt-art' : '') + (['J','Q','K'].includes(card.rank) ? ' mt-court' : '');
    face.dataset.red = String(card.suit === 'h' || card.suit === 'd');
    face.setAttribute('aria-hidden','true');
    const symbol = card.suit ? suits[card.suit][0] : '★';
    for(const bottom of [false,true]) {
      const corner = document.createElement('span');
      corner.className = 'mt-card-corner' + (bottom ? ' mt-bottom' : '');
      const rank = document.createElement('b'), suit = document.createElement('i');
      rank.textContent = card.rank; suit.textContent = symbol;
      corner.append(rank,suit); face.append(corner);
    }
    const pip = document.createElement('span');
    pip.className = 'mt-card-pip';
    pip.textContent = ['J','Q','K'].includes(card.rank) ? card.rank : symbol;
    face.append(pip);
    return face;
  }
  function enhanceCard(el) {
    const face = el.querySelector(':scope > .in > img:not(.bk), :scope > img:not(.bk)');
    if(!face) return;
    const source = face.getAttribute('src');
    let cached = cardCache.get(el);
    if(!cached || cached.source !== source || cached.alt !== face.alt) {
      el.querySelector('.mt-card-face')?.remove();
      const card = cardIdentity(face);
      cached = {source,alt:face.alt,card}; cardCache.set(el,cached);
      el.classList.toggle('mt-has-face',Boolean(card));
      el.classList.toggle('mt-has-art-face',Boolean(card?.art));
      if(card) (el.querySelector(':scope > .in') || el).append(makeFace(card));
    }
    const hidden = el.classList.contains('down');
    const label = hidden ? 'Face-down card' : cached.card ? faceLabel(cached.card) : face.alt || 'Card';
    // A stock card remains a useful action without announcing its face.
    attr(el,'aria-label',hidden && el.__src?.k === 'stock' ? 'Draw from stock' : label);
    if(el.id === 'j31Disc') {
      const decorative = el.querySelector('.mt-card-face');
      if(decorative) decorative.hidden = face.style.visibility === 'hidden';
      attr(el,'aria-label',face.style.visibility === 'hidden' ? 'Empty discard pile' : `Draw ${label} from discard`);
    }
  }
  function enhanceControls(screen) {
    for(const button of screen.querySelectorAll('.ctl-row .img-btn:not(.icon), .v-btns .img-btn, #bjActions .img-btn')) {
      if(button.classList.contains('arcade-btn')) continue;
      const image = button.querySelector(':scope > img');
      if(!image || !image.alt || /back|style|sound|home/i.test(image.alt)) continue;
      let label = button.querySelector('.mt-control-label');
      if(!label) {
        label = document.createElement('span'); label.className = 'mt-control-label';
        button.append(label); button.classList.add('mt-text-control');
      }
      if(label.textContent !== image.alt) label.textContent = image.alt;
    }
    for(const button of screen.querySelectorAll('.seg button')) attr(button,'aria-pressed',String(button.classList.contains('on')));
  }
  function updateGridLabels(screen) {
    for(const square of screen.querySelectorAll('#ckBoard .csq')) {
      const piece = square.querySelector('.disc img');
      if(piece) attr(piece.parentElement,'data-side',piece.alt.startsWith('Player 1') ? '1' : '2');
      const location = `${String.fromCharCode(97+Number(square.dataset.c))}${8-Number(square.dataset.r)}`;
      const move = square.classList.contains('can-take') ? ', capture available' : square.classList.contains('can-move') ? ', legal move' : '';
      attr(square,'aria-label',`${location}, ${piece?.alt || 'empty'}${move}`);
      attr(square,'aria-pressed',String(square.classList.contains('sel')));
    }
    for(const button of screen.querySelectorAll('#fgCols .fcol')) {
      const column = Array.prototype.indexOf.call(button.parentNode.children,button);
      const cells = screen.querySelectorAll('#fgGrid .fcell');
      let count = 0;
      for(let row=0;row<6;row++) if(cells[row*8+column]?.querySelector('.pc')?.style.display !== 'none') count++;
      attr(button,'aria-label',`Drop into column ${column+1}${count===6 ? ', full' : `, ${6-count} spaces left`}`);
    }
    for(const card of screen.querySelectorAll('#mmGrid .mm-card')) {
      const index = Array.prototype.indexOf.call(card.parentNode.children,card)+1;
      const status = card.classList.contains('done') ? 'matched' : card.classList.contains('up') ? 'face up' : 'face down';
      const current=card.getAttribute('aria-label')||'';
      if(status!=='face down' && current && !/^Card \d/.test(current)) visibleMemoryNames.set(card,current.replace(/^Matched /,''));
      const name=status!=='face down' ? visibleMemoryNames.get(card) : null;
      attr(card,'aria-label',`Card ${index}, ${status}${name ? ', '+name.replace(/_/g,' ') : ''}`);
      attr(card,'aria-pressed',String(card.classList.contains('up') || card.classList.contains('done')));
    }
  }
  function refresh() {
    pending = false;
    for(const screen of screens) {
      if(screen.hidden) continue;
      enhanceControls(screen); updateGridLabels(screen);
      for(const card of screen.querySelectorAll('.bj-card,.j31-card,.so-card,#j31Disc')) enhanceCard(card);
    }
  }
  function schedule() {
    if(pending) return;
    pending = true; requestAnimationFrame(refresh);
  }
  function keyboardGrid(root, selector, columns) {
    if(!root) return;
    root.addEventListener('keydown', event => {
      if(event.altKey || event.ctrlKey || event.metaKey || !['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(event.key)) return;
      if(typeof gameKeysBlocked === 'function' && gameKeysBlocked(event)) return;
      const from = event.target.closest(selector);
      if(!from) return;
      const buttons = Array.from(root.querySelectorAll(selector));
      const index = buttons.indexOf(from), width = typeof columns === 'function' ? columns() : columns;
      if(index < 0 || !width) return;
      let next = index;
      if(event.key === 'Home') next = 0;
      else if(event.key === 'End') next = buttons.length-1;
      else if(event.key === 'ArrowLeft' && index%width > 0) next--;
      else if(event.key === 'ArrowRight' && index%width < width-1) next++;
      else if(event.key === 'ArrowUp') next -= width;
      else if(event.key === 'ArrowDown') next += width;
      event.preventDefault(); event.stopPropagation();
      buttons[Math.max(0,Math.min(buttons.length-1,next))]?.focus({preventScroll:true});
    });
  }
  function init() {
    for(const id of ['announce','chAnnounce','ckAnnounce','fgAnnounce','mmAnnounce','bjAnnounce','j31Announce','soAnnounce']) {
      const el = document.getElementById(id);
      if(el) { attr(el,'role','status'); attr(el,'aria-live','polite'); attr(el,'aria-atomic','true'); }
    }
    // Update terminology left over from the original bottle-cap theme.
    const four = document.getElementById('faygoScreen');
    for(const label of four?.querySelectorAll('.fc-style-lbl') || []) label.textContent = 'JOKER OF CHOICE';
    for(const button of four?.querySelectorAll('.var-btn') || []) {
      const label = button.getAttribute('aria-label');
      if(label) button.setAttribute('aria-label',label.replace('cap','Joker Card'));
    }
    const chess = document.getElementById('chessMid');
    if(chess && !chess.querySelector('.mt-chess-key')) {
      const legend = document.createElement('p'); legend.className = 'mt-chess-key';
      legend.setAttribute('aria-label','Chess piece guide');
      for(const [symbol,name] of [['♔','King'],['♕','Queen'],['♖','Rook'],['♗','Bishop'],['♘','Knight'],['♙','Pawn']]) {
        const item = document.createElement('span'), mark = document.createElement('b');
        mark.textContent = symbol; mark.setAttribute('aria-hidden','true'); item.append(mark,name); legend.append(item);
      }
      chess.append(legend);
    }
    keyboardGrid(document.getElementById('tttBoard'),'.cell',3);
    keyboardGrid(document.getElementById('ckBoard'),'.csq',8);
    keyboardGrid(document.getElementById('fgCols'),'.fcol',8);
    keyboardGrid(document.getElementById('mmGrid'),'.mm-card',() => Number(document.getElementById('mmGrid').style.getPropertyValue('--mmCols')) || 4);
    const observer = new MutationObserver(schedule);
    for(const screen of screens) observer.observe(screen,{subtree:true,childList:true,attributes:true,attributeFilter:['hidden','class','src','alt']});
    refresh();
  }
  init();
  return Object.freeze({refresh});
})();

/* Optional play tools use public positions and the player's own visible cards.
 * Every action returns through the existing human input/rules path. */
const MIDWAY_PLAY = (() => {
  const $ = id => document.getElementById(id), panels = {}, memo = new Map();
  const names = {p:'Pawn',n:'Knight',b:'Bishop',r:'Rook',q:'Queen',k:'King'};
  const lines = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
  const win = b => lines.map(l => b[l[0]] && l.every(i => b[i]===b[l[0]]) ? b[l[0]] : null).find(Boolean);
  const other = s => s==='X' ? 'O' : 'X';
  const value = c => c.r==='A' ? 11 : ['J','Q','K'].includes(c.r) ? 10 : Number(c.r);
  const cardName = c => c ? `${c.r}${({h:'♥',d:'♦',c:'♣',s:'♠'})[c.s] || ''}` : '';
  const blocked = id => Boolean(ARCADE.NET.active(id));
  function usable(id) {
    const p = panels[id];
    return p && !p.screen.hidden && !document.hidden && !blocked(id) &&
      ![...document.querySelectorAll('#lbModal,#netModal,#promoModal,.screen:not([hidden]) .overlay')].some(el => !el.hidden);
  }
  function human(id) {
    const g = ({ttt:ARCADE.TTT,chess:ARCADE.CHESS,checkers:ARCADE.CHECKERS,faygo:ARCADE.FAYGO,memory:ARCADE.MEMORY,bj:ARCADE.BLACKJACK,j31:ARCADE.J31,solitaire:ARCADE.SOLITAIRE})[id];
    if(!g || !usable(id) || g.state.state!==(id==='bj'?'player':'playing') || g.state.thinking) return false;
    const s = g.state;
    if(id==='ttt') return s.mode!=='cpu' || s.turn==='X';
    if(id==='chess') return s.mode!=='cpu' || g.game.turn()!==s.cpuColor;
    if(id==='checkers') return s.mode!=='cpu' || s.turn==='A';
    if(id==='faygo') return (s.mode!=='cpu' || s.turn===1) && s.gmode==='classic';
    if(id==='j31') return s.turn===0 && !s.players[0]?.dead;
    return true;
  }
  function tell(id,text) { const node=panels[id].output; if(node.textContent!==text) node.textContent=text; }
  function mark(id,nodes) {
    panels[id].screen.querySelectorAll('.mt-advised').forEach(el=>el.classList.remove('mt-advised'));
    nodes.filter(Boolean).forEach(el=>el.classList.add('mt-advised'));
  }
  function action(id,label,fn,key) {
    const b=document.createElement('button');b.type='button';b.textContent=label;b.id='mt'+key;b.className='mt-play-action';
    b.addEventListener('click',()=>{if(usable(id)) fn();});panels[id].actions.append(b);return b;
  }
  function panel(id,screenId,midId,title) {
    const box=document.createElement('details');box.className='mt-play-tools';box.id='mtTools'+id;
    const head=document.createElement('summary');head.textContent=title;
    const actions=document.createElement('div');actions.className='mt-play-actions';
    actions.addEventListener('keydown',event=>{if(event.target.closest('button')&&[' ','Enter'].includes(event.key))event.stopPropagation();});
    const output=document.createElement('p');output.className='mt-play-note';output.setAttribute('role','status');output.setAttribute('aria-live','polite');
    box.append(head,actions,output);$(midId).append(box);
    panels[id]={box,actions,output,screen:$(screenId),key:null};
    box.addEventListener('toggle',refresh);return panels[id];
  }
  function ticValue(board,turn,me) {
    const winner=win(board);if(winner)return winner===me ? 1 : -1;if(board.every(Boolean))return 0;
    const key=board.map(x=>x||'-').join('')+turn+me;if(memo.has(key))return memo.get(key);
    let best=turn===me ? -2 : 2;
    for(let i=0;i<9;i++)if(!board[i]){board[i]=turn;const n=ticValue(board,other(turn),me);board[i]='';best=turn===me ? Math.max(best,n) : Math.min(best,n);}
    memo.set(key,best);return best;
  }
  function ticHint(board,turn) {
    const b=board.slice(),choices=[4,0,2,6,8,1,3,5,7].filter(i=>!b[i]);if(!choices.length || win(b))return null;
    for(const side of [turn,other(turn)]) for(const i of choices){b[i]=side;const won=win(b)===side;b[i]='';if(won)return {index:i,reason:side===turn ? 'Complete your three-in-a-row.' : 'Block the opponent’s immediate winning line.'};}
    let best=choices[0],score=-2;for(const i of choices){b[i]=turn;const n=ticValue(b,other(turn),turn);b[i]='';if(n>score){best=i;score=n;}}
    return {index:best,reason:score>0 ? 'Build a position that can force a win.' : 'Keep a safe line against perfect replies.'};
  }
  function fourHint(grid,turn) {
    const b=grid.map(row=>row.slice()),cols=b[0].map((_,i)=>i).filter(i=>!b[0][i]),enemy=turn===1 ? 2 : 1;
    const drop=(g,c,p)=>{for(let r=g.length-1;r>=0;r--)if(!g[r][c]){g[r][c]=p;return r;}return -1;};
    const won=(g,p)=>{for(let r=0;r<g.length;r++)for(let c=0;c<g[0].length;c++)for(const [dy,dx] of [[0,1],[1,0],[1,1],[1,-1]]){let n=0;for(let k=0;k<4;k++)if(g[r+k*dy]?.[c+k*dx]===p)n++;if(n===4)return true;}return false;};
    if(!cols.length)return null;
    for(const p of [turn,enemy])for(const c of cols){const r=drop(b,c,p),w=won(b,p);b[r][c]=0;if(w)return {column:c,reason:p===turn ? 'Connect four on this drop.' : 'Block the opponent’s next winning drop.'};}
    const safe=cols.filter(c=>{const r=drop(b,c,turn);let danger=false;for(const reply of cols){const rr=drop(b,reply,enemy);if(rr>=0){danger ||= won(b,enemy);b[rr][reply]=0;}}b[r][c]=0;return !danger;});
    const options=safe.length?safe:cols;options.sort((a,c)=>Math.abs(a-3.5)-Math.abs(c-3.5));
    return {column:options[0],reason:safe.length ? 'Control the center without giving away an immediate win.' : 'No safe one-move defense remains; keep fighting.'};
  }
  function chessPlanner() {
    const p=panels.chess,g=ARCADE.CHESS,ready=human('chess');
    const moves=ready ? g.game.moves({verbose:true}) : [],key=g.game.fen()+'|'+g.state.sel+'|'+ready;
    if(p.key===key)return;p.key=key;
    p.select.disabled=!ready;p.moves.replaceChildren();
    const previous=p.select.value,froms=[...new Set(moves.map(m=>m.from))];p.select.replaceChildren();
    for(const from of froms){const o=document.createElement('option');o.value=from;o.textContent=`${names[g.game.get(from).type]} · ${from}`;p.select.append(o);}
    p.select.value=froms.includes(g.state.sel)?g.state.sel:froms.includes(previous)?previous:froms[0]||'';
    const legal=moves.filter(m=>m.from===p.select.value),seen=new Set();
    for(const move of legal){if(seen.has(move.to))continue;seen.add(move.to);const b=document.createElement('button');b.type='button';b.textContent=move.san;b.className='mt-play-action';b.dataset.to=move.to;
      b.setAttribute('aria-label',`${names[move.piece]} ${move.from} to ${move.to}${move.captured ? ', capture '+names[move.captured] : ''}${move.promotion ? ', choose promotion' : ''}`);
      b.onclick=()=>{if(!human('chess')||!g.game.moves({verbose:true}).some(m=>m.from===move.from&&m.to===move.to))return;g.clickSq(move.from);g.clickSq(move.to);schedule();};p.moves.append(b);}
    tell('chess',blocked('chess')?'Play tools are off during online matches.':!ready?'Waiting for your turn.':g.game.in_check()?'Check — only moves that save your king are listed.':'Choose a piece, then a legal destination. Captures use ×; + means check.');
  }
  function blackjackAdvice() {
    const g=ARCADE.BLACKJACK,s=g.state;if(!human('bj'))return null;
    const t=g.totals(s.player),up=s.dealer[0]; // Only the dealer's face-up card is considered.
    if(!up)return null;const d=value(up),soft=t.soft;let choice='Stand';
    if(t.total<17 || (soft&&t.total<19))choice='Hit';
    if(!soft&&t.total>=13&&t.total<=16&&d>=2&&d<=6)choice='Stand';
    if(!soft&&t.total===12&&d>=4&&d<=6)choice='Stand';
    if(soft&&t.total===18&&d>=2&&d<=8)choice='Stand';
    if(!up.joker&&!soft&&((t.total===11&&d<11)||(t.total===10&&d<=9)||(t.total===9&&d>=3&&d<=6))&&!$('bjDouble').hidden)choice='Double';
    if(up.joker)choice=t.total<17?'Hit':'Stand';
    const button=$('bj'+choice);if(!button||button.hidden||button.disabled)return null;
    return {choice,button,text:`${soft?'Soft':'Hard'} ${t.total} against ${up.joker?'a wild Joker':cardName(up)}: consider ${choice.toUpperCase()}. ${soft?'Your ace can fall back to 1.':'Dealer draws through 16.'} This is guidance, not a guaranteed win.`};
  }
  function bestDiscard(hand) {
    if(hand.length!==4)return null;let index=0,score=-1;
    hand.forEach((_,i)=>{const n=ARCADE.J31.handValue(hand.filter((_,j)=>j!==i));if(n>score){index=i;score=n;}});
    return {index,score};
  }
  function j31Plan(play=false) {
    const s=ARCADE.J31.state;if(!human('j31'))return;
    const hand=s.players[0].hand,plan=bestDiscard(hand);
    if(s.phase==='discard'&&plan){const card=$('j31Hand').children[plan.index];mark('j31',[card]);tell('j31',`Discard ${cardName(hand[plan.index])} to keep ${ARCADE.J31.fmtVal(plan.score)}. Only your own cards are compared.`);if(play)card?.click();return;}
    const totals={h:0,d:0,c:0,s:0};hand.forEach(c=>totals[c.s]+=value(c));
    tell('j31',Object.entries(totals).map(([s,n])=>`${({h:'♥',d:'♦',c:'♣',s:'♠'})[s]} ${n}`).join(' · ')+`. Best hand: ${ARCADE.J31.fmtVal(ARCADE.J31.handValue(hand))}. Draw, or knock to give everyone one last turn.`);
  }
  function solitairePlan(play=false) {
    const g=ARCADE.SOLITAIRE;if(!human('solitaire'))return;const h=g.findHint();
    if(!h){tell('solitaire','No legal move or stock recycle remains. Undo to explore another route, or start a new deal.');return;}
    if(h.src.k==='stock'){tell('solitaire',g.state.stock.length?`Draw ${g.state.draw} from the stock (${g.state.stock.length} left).`:'Recycle the waste into the stock.');if(play)g.drawStock();else g.hint();return;}
    const c=h.src.k==='waste'?g.state.waste.at(-1):g.state.tab[h.src.col][h.src.idx].card;
    tell('solitaire',`${cardName(c)}: ${h.why==='found'?'build its foundation':'move the sequence to a legal tableau column'}. ${h.src.k==='tab'&&h.src.idx>0?'This can uncover the card underneath.':''}`);
    if(play)g.smartMove(h.src);else g.hint();
  }
  function nextMemory() {
    const grid=$('mmGrid'),all=[...grid.querySelectorAll('.mm-card')],start=all.indexOf(document.activeElement);
    for(let n=1;n<=all.length;n++){const b=all[(start+n+all.length)%all.length];if(!b.disabled&&!b.classList.contains('done')&&!b.classList.contains('up')&&!b.classList.contains('gone')){b.focus({preventScroll:true});return;}}
  }
  let queued=false;
  function disable(button,value){if(button.disabled!==value)button.disabled=value;}
  function schedule(){if(!queued){queued=true;requestAnimationFrame(()=>{queued=false;refresh();});}}
  function refresh() {
    for(const [id,p] of Object.entries(panels))if(!p.screen.hidden){
      const online=blocked(id);p.box.classList.toggle('mt-online-disabled',online);
      p.actions.querySelectorAll('button').forEach(b=>{
        let off=online || (id!=='memory'&&!human(id));
        if(b.id==='mtDiscard')off ||= ARCADE.J31.state.phase!=='discard';
        if(b.id==='mtBjPlay')off ||= !blackjackAdvice();
        disable(b,off);
      });
      if(online)tell(id,'Play tools are off during online matches.');
      if(id==='chess'&&p.box.open)chessPlanner();
      if(id==='memory'&&!online){const cards=[...$('mmGrid').children],left=cards.filter(c=>!c.classList.contains('done')).length;const label=`${left} cards left · ${Math.floor(left/2)} pairs. Matched cards can be cleared without exposing any hidden faces.`;tell(id,label);
        if(p.auto&&document.activeElement?.matches('#mmGrid .mm-card')&&(document.activeElement.disabled||document.activeElement.classList.contains('up')))nextMemory();}
      const stateKey=id==='ttt'?ARCADE.TTT.state.board.join('|'):id==='faygo'?JSON.stringify(ARCADE.FAYGO.grid):id==='checkers'?ARCADE.CHECKERS.state.moveCount:id==='j31'?ARCADE.J31.state.players[0]?.hand.map(cardName).join('|'):null;
      if(stateKey!==null&&stateKey!==p.position){if(p.position!==undefined)mark(id,[]);p.position=stateKey;}
    }
  }
  function init(){
    panel('ttt','tttScreen','ringZone','Tactics · find your next move');
    action('ttt','Show a safe move',()=>{if(!human('ttt'))return;const s=ARCADE.TTT.state,h=ticHint(s.board,s.turn);if(h){const cell=ARCADE.TTT.cells[h.index];mark('ttt',[cell]);tell('ttt',`${cell.getAttribute('aria-label')}: ${h.reason}`);cell.focus({preventScroll:true});}},'TicHint');
    const cp=panel('chess','chessScreen','chessMid','Move planner · every legal move');
    cp.select=document.createElement('select');cp.select.id='mtChessPiece';cp.select.setAttribute('aria-label','Choose a chess piece');cp.moves=document.createElement('div');cp.moves.className='mt-chess-moves';cp.actions.append(cp.select,cp.moves);
    cp.select.onchange=()=>{if(human('chess'))ARCADE.CHESS.clickSq(cp.select.value);cp.key=null;chessPlanner();};
    panel('checkers','checkersScreen','ckMid','Jump guide · plan your route');
    action('checkers','Show a legal route',()=>{if(!human('checkers'))return;const g=ARCADE.CHECKERS,moves=g.allMoves(g.board,g.state.turn).slice().sort((a,b)=>b.caps.length-a.caps.length);const m=moves[0];if(!m)return;g.clickSq(...m.from);const coord=p=>`${String.fromCharCode(97+p[1])}${8-p[0]}`;mark('checkers',[m.from,...m.path].map(([r,c])=>$('ckBoard').children[r*8+c]));tell('checkers',`${m.caps.length?`Capture ${m.caps.length} — jumps are mandatory`:'Legal move'}: ${[m.from,...m.path].map(coord).join(' → ')}. Select the final square to play the whole route.`);},'CheckerRoute');
    panel('faygo','faygoScreen','fgMid','Drop planner · classic offline play');
    action('faygo','Find a strong column',()=>{if(!human('faygo'))return;const s=ARCADE.FAYGO.state,h=fourHint(s.grid,s.turn);if(h){const b=$('fgCols').children[h.column];mark('faygo',[b]);tell('faygo',`Column ${h.column+1}: ${h.reason}`);b.focus({preventScroll:true});}},'FourHint');
    const mm=panel('memory','mmScreen','mmMid','Focus tools · stay in the match');mm.auto=true;
    action('memory','Next unmatched card',nextMemory,'MemoryNext');
    const clear=action('memory','Clear matched cards',()=>{const on=$('mmGrid').classList.toggle('mt-clear-matches');clear.setAttribute('aria-pressed',String(on));clear.textContent=on?'Show matched cards':'Clear matched cards';},'MemoryClear');clear.setAttribute('aria-pressed','false');
    const auto=action('memory','Auto-focus: on',()=>{mm.auto=!mm.auto;auto.textContent='Auto-focus: '+(mm.auto?'on':'off');auto.setAttribute('aria-pressed',String(mm.auto));},'MemoryAuto');auto.setAttribute('aria-pressed','true');
    panel('bj','bjScreen','bjMid','Hand guide · understand your options');
    action('bj','Explain my hand',()=>{const a=blackjackAdvice();if(a){tell('bj',a.text);mark('bj',[a.button]);}},'BjExplain');
    action('bj','Play suggested action',()=>{const a=blackjackAdvice();if(a){tell('bj',a.text);a.button.click();}},'BjPlay');
    panel('j31','j31Screen','j31Mid','Hand planner · build your best suit');
    action('j31','Compare my cards',()=>j31Plan(),'J31Plan');action('j31','Discard suggested card',()=>j31Plan(true),'Discard');
    panel('solitaire','soScreen','soMid','Next move · keep the deal flowing');
    action('solitaire','Explain next move',()=>solitairePlan(),'SolitaireExplain');action('solitaire','Play next move',()=>solitairePlan(true),'SolitairePlay');
    const observer=new MutationObserver(schedule);for(const p of Object.values(panels))observer.observe(p.screen,{subtree:true,childList:true,attributes:true,attributeFilter:['class','hidden','disabled']});
    refresh();
  }
  init();return Object.freeze({refresh,ticHint,fourHint,bestDiscard});
})();
