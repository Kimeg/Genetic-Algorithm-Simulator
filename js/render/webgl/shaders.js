/**
 * GLSL (WebGL 2 / ES 3.00) shaders for the voxel renderer.
 *
 * Vertices arrive already projected to clip space by the CPU (see gl-renderer.js),
 * so the vertex shader only forwards attributes. The fragment shader adds a
 * directional diffuse light, a hemispheric ambient term, a specular highlight,
 * the per-face "ambient occlusion" tint and a soft distance fog.
 */

export const vertexShader = `#version 300 es
        in vec4 aClip; in vec3 aNormal; in vec3 aColor; in float aAO;
        out vec3 vNormal; out vec3 vColor; out float vAO; out float vDepth;
        void main(){ gl_Position=aClip; vNormal=aNormal; vColor=aColor; vAO=aAO; vDepth=aClip.w; }`;

export const fragmentShader = `#version 300 es
        precision highp float;
        in vec3 vNormal; in vec3 vColor; in float vAO; in float vDepth;
        out vec4 outColor;
        void main(){
          vec3 n=normalize(vNormal); vec3 lightDir=normalize(vec3(-0.45,0.82,-0.62));
          float diffuse=max(dot(n,lightDir),0.0);
          float hemi=0.34+0.22*max(n.y,0.0);
          vec3 viewDir=normalize(vec3(0.0,0.0,-1.0));
          vec3 halfDir=normalize(lightDir+viewDir);
          float spec=pow(max(dot(n,halfDir),0.0),34.0)*0.24;
          vec3 lit=vColor*(hemi+diffuse*0.72)*vAO+vec3(spec);
          float fog=smoothstep(30.0,85.0,vDepth);
          vec3 bg=vec3(0.035,0.045,0.09);
          outColor=vec4(mix(lit,bg,fog*0.42),1.0);
        }`;
