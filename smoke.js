// Smoke system interface reserved for the later volumetric/GPU implementation.
export function smokeEmissionFromRearTyres(slip,throttle){return Math.max(0,Math.abs(slip)-.18)*Math.max(.2,throttle);}
