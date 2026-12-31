// Simplified Pacejka-style lateral tyre curve. SI units: N, radians, kg.
export function tireLateralForce(slipAngle, normalLoad, friction=1.05){
  const B=8.5,C=1.35,E=-1.55,D=Math.max(0,friction*normalLoad);
  const x=B*slipAngle;
  return D*Math.sin(C*Math.atan(x-E*(x-Math.atan(x))));
}
export function combinedGrip(longitudinal,lateral,limit){
  const magnitude=Math.hypot(longitudinal,lateral);
  if(magnitude<=limit||magnitude===0)return {longitudinal,lateral};
  const scale=limit/magnitude;return {longitudinal:longitudinal*scale,lateral:lateral*scale};
}
