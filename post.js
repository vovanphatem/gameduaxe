// Renderer defaults for the prototype. Advanced temporal reconstruction is not implemented.
export function configurePost(renderer){renderer.toneMappingExposure=1.05;renderer.outputColorSpace='srgb';return {motionBlur:false,temporalUpscale:false,bloom:false};}
