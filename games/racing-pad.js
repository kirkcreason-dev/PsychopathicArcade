// Shared standard controller layout. Polled by the active cabinet's existing
// frame loop. No second animation timer, and no synthetic key or pointer events.
function racingPad(combat, pause, startRace, selectRider) {
  const idle = Object.freeze({steer:0,brake:false,boost:false,attackLeft:false,attackRight:false,block:false});
  const hint = document.getElementById(combat?'rrPadGuide':'rcPadGuide');
  let identity='', armed=false, used=false, last=idle, previous=[];
  function reset() {
    last=idle; armed=false; previous=[]; used=false;
  }
  function poll(mode, solo=true) {
    let device;
    try {
      if(navigator.getGamepads) {
        for(const pad of navigator.getGamepads()) {
          if(pad?.connected && pad.mapping==='standard'){
            device=pad;
            if(identity===pad.index+'|'+pad.id)break;
          }
        }
      }
    } catch { /* A restricted iframe can still use every keyboard and touch control. */ }
    const key=device ? device.index+'|'+device.id : '';
    if(identity!==key) {
      const interrupted=used && mode==='racing';
      identity=key;
      reset();
      hint.hidden=!device;
      if(interrupted){pause(true);return;}
    }
    if(!device)return;
    if(document.hidden || !document.hasFocus() || !document.getElementById('rpModal').hidden ||
        gameKeysBlocked({target:document.activeElement||document.body})){
      reset();return;
    }
    const button=i=>!!device.buttons[i]?.pressed || Number(device.buttons[i]?.value)>.5;
    const x=Number.isFinite(device.axes[0])?device.axes[0]:0;
    const axis=Math.abs(x)<.18 ? 0 : Math.sign(x)*Math.min(1,(Math.abs(x)-.18)/.82);
    const digital=Number(button(15))-Number(button(14));
    const steering=digital||axis;
    const current=[button(0),button(9),steering<-.55,steering>.55];
    if(!armed){
      if(!steering && !device.buttons.some((_,i)=>button(i)))armed=true;
      previous=current;
      return;
    }
    const fresh=current.map((pressed,i)=>pressed&&!previous[i]);
    previous=current;
    if(mode==='ready' && solo) {
      if(fresh[2]||fresh[3])selectRider(fresh[2]?-1:1);
      if(fresh[0]||fresh[1])startRace();
      return;
    }
    if(fresh[1] && ['countdown','racing','paused'].includes(mode)){
      pause(mode!=='paused');
      return;
    }
    if(mode!=='racing'){last=idle;return;}
    last={
      steer:steering,brake:button(6)||button(1)||button(13),boost:current[0],
      attackLeft:combat&&button(4),attackRight:combat&&button(5),block:combat&&(button(7)||button(2)),
    };
    if(Object.values(last).some(Boolean))used=true;
  }
  function mix(input) {
    if(last===idle)return input;
    input.steer=input.steer||last.steer;
    for(const k of combat?['brake','boost','attackLeft','attackRight','block']:['brake','boost']){
      input[k]=input[k]||last[k];
    }
    return input;
  }
  return {poll,reset,mix};
}
