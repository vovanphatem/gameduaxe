import { tireLateralForce } from './physics.js';
import {TRACK_LENGTH,sampleTrack} from './road.js';
export class RaceSim{
 constructor(cars){this.cars=cars;this.states=cars.map((_,i)=>({s:0,x:0,z:0,heading:0,speed:0,lat:0,slip:0,nitro:100,score:0}));this.states.forEach((s,i)=>{s.s=-i*5-18;s.lane=(i%2?1:-1)*1.15;s.skill=.975+i*.003;});this.time=0;}
 step(dt,input){this.time+=dt;const me=this.states[7];for(let i=0;i<8;i++){const s=this.states[i],p=sampleTrack(Math.max(0,s.s)),steer=i===7?(Number(input.right)-Number(input.left)):Math.sin(this.time*.55+i*2.1)*.22;
  const drift=i===7?input.drift:(Math.sin(this.time*.7+i)>0.82);
  const targetSpeed=(i===7?46:43+Math.sin(this.time*.4+i)*2)+(i===7&&input.nitro&&s.nitro>0?18:0);
  s.speed+=(targetSpeed-s.speed)*dt*(drift?.45:1.25);if(i===7&&input.nitro&&s.nitro>0)s.nitro=Math.max(0,s.nitro-dt*35);
  else if(drift&&Math.abs(steer)>.15)s.nitro=Math.min(100,s.nitro+dt*9);
  s.slip=drift?Math.sign(steer||1)*.52:steer*.12;
  const tireForce=tireLateralForce(s.slip,1560*9.81/4);s.lateralG=Math.abs(tireForce)/(1560/4)/9.81;
  s.heading=p.heading+steer*.19+s.slip*.18;
  s.s+=s.speed*dt*s.skill;
  const lateral=i===7?steer*2.8:s.lane+Math.sin(this.time*.3+i)*.35;
  s.x=p.x+Math.cos(p.heading)*lateral;s.z=p.z+Math.sin(p.heading)*lateral;
  if(s.s>TRACK_LENGTH)s.s=TRACK_LENGTH;
 }}
 getRank(){return 1+this.states.filter((s,i)=>i!==7&&s.s>this.states[7].s).length;}
}
