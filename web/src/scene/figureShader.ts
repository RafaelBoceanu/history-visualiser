/** Advances in real time while playing. Shared by every figure material */
export const animTime = { value: 0 }

export const ANIM = { idle: 0, march: 1, fight: 2, rout: 3, fallen: 4 } as const

export const figureVertex = /* glsl */ `
    attribute float aPart;
    attribute float aMat;
    attribute vec3 aPivot;
    attribute float aSeed;
    attribute float aRow;
    
    uniform float uAnimTime;
    uniform float uState;
    
    varying float vMat;
    varying float vSeed;
    
    vec3 rotateAroundX(vec3 p, vec3 pivot, float angle) {
        vec3 q = p - pivot;
        float c = cos(angle);
        float s = sin(angle);
        return pivot + vec3(q.x, q.y * c - q.z * s, q.y * s + q.z * c);
    }
        
    void main() {
        vMat = aMat;
        vSeed = aSeed;
        
        float phase = aSeed * 6.2831853;
        float marching = (uState > 0.5 && uState < 1.5) ? 1.0 : 0.0;
        float routing = (uState > 2.5 && uState < 3.5) ? 1.0 : 0.0;
        float still = uState > 3.5 ? 0.0 : 1.0;
        // Only the front ranks of an engaged unit fight
        float fighting = (uState > 1.5 && uState < 2.5 && aRow < 0.15) ? 1.0 : 0.0;
        
        float gait = marching * 6.0 + routing * 11.0;
        float stride = marching * 0.45 + routing * 0.8;
        float swing = sin(uAnimTime * gait + phase) * stride;
        
        vec3 p = position;
        if (aPart > 0.5 && aPart < 1.5) {
          p = rotateAroundX(p, aPivot, swing);
        } else if (aPart > 1.5 && aPart < 2.5) {
          p = rotateAroundX(p, aPivot, -swing);
        } else if (aPart > 2.5) {
          float thrust = fighting * sin(uAnimTime * 7.0 + phase) * 0.7;
          p = rotateAroundX(p, aPivot, thrust - swing * 0.4);
        }
          
        // Idle sway, so formed units don't look frozen
        float idle = (1.0 - marching - routing) * 0.04 * still;
        p.x += sin(uAnimTime * 1.3 + phase) * idle * p.y;
        // A little bob while walking or running
        p.y += abs(swing) * 0.08;
        
        csm_Position = p;
    }
`

export const figureFragment = /* glsl */ `
    uniform vec3 uSideColour;
    uniform float uState;
    varying float vMat;
    varying float vSeed;
    
    vec3 srgb(vec3 c) { return pow(c, vec3(2.2)); }
    
    void main() {
        vec3 c;
        if (vMat < 0.5) c = uSideColour;
        else if (vMat < 1.5) c = srgb(vec3(0.80, 0.62, 0.48));
        else if (vMat < 2.5) c = srgb(vec3(0.62, 0.62, 0.60));
        else if (vMat < 3.5) c = srgb(mix(vec3(0.36, 0.24, 0.16), vec3(0.55, 0.42, 0.30), vSeed));
        else c = uSideColour * 0.65;
        
        // Slight per-figure variation, so a formation isn't a uniform block of colour
        c *= 0.9 + 0.2 * fract(vSeed * 7.31);
        if (uState > 3.5) c *= 0.6;
        csm_DiffuseColor = vec4(c, 1.0);
    }
`
