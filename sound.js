// Procedural engine/tire tone. Audio starts only after the player's first tap/click.
export function createSound(){let ctx,osc,gain,tire,tireGain;return{
 start(){if(ctx)return;ctx=new (window.AudioContext||window.webkitAudioContext)();osc=ctx.createOscillator();gain=ctx.createGain();tire=ctx.createOscillator();tireGain=ctx.createGain();osc.type='sawtooth';tire.type='triangle';gain.gain.value=.018;tireGain.gain.value=0;osc.connect(gain).connect(ctx.destination);tire.connect(tireGain).connect(ctx.destination);osc.start();tire.start();},
 update(state,keys){if(!ctx)return;const rpm=950+Math.max(0,state.speed)*105+(keys.nitro?400:0);osc.frequency.setTargetAtTime(38+rpm/32,ctx.currentTime,.06);tire.frequency.setTargetAtTime(180+Math.abs(state.slip||0)*300,ctx.currentTime,.06);tireGain.gain.setTargetAtTime(keys.drift?.012:0,ctx.currentTime,.08);}
};}
