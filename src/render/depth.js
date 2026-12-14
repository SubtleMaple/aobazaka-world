// Roof and sunlight use orthographic maps. Expose the same near-to-far
// coordinates to all receivers, including rain in the vertex shader.
// Reversed WebGL cameras use ZERO_TO_ONE clip depth, not [-1, 1].
export const atlasGL=`
vec3 atlasCoords(mat4 projection,vec3 p){
  vec3 q=(projection*vec4(p,1.)).xyz;
  #ifdef USE_REVERSED_DEPTH_BUFFER
    return vec3(q.xy*.5+.5,1.-q.z);
  #else
    return q*.5+.5;
  #endif
}
float atlasDepth(sampler2D field,vec2 uv){
  float z=texture2D(field,uv).r;
  #ifdef USE_REVERSED_DEPTH_BUFFER
    return 1.-z;
  #else
    return z;
  #endif
}
`

// Black outline strokes on the florist and the corner store need a bias
// toward the viewer. Keep it relative to depth on the floating-point path.
export function offsetOutline(shader){
  shader.vertexShader=shader.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
    #ifdef USE_REVERSED_DEPTH_BUFFER
      gl_Position.z *= 1.000024;
    #else
      gl_Position.z -= .0000008 * gl_Position.w;
    #endif
  `)
}
