// Parametric strips let the GPU deform the sculpture without rebuilding a mesh.
export const vertexSource = `#version 300 es
uniform float time;
uniform vec2 tilt;
uniform int shape;
uniform vec2 segments;

out vec3 surfaceNormal;
out vec3 position;

const float tau = 6.283185307;
mat2 rotate(float angle) {
  float c = cos(angle), s = sin(angle);
  return mat2(c, s, -s, c);
}

vec3 loopSurface(float u, float v) {
  float wave = 3.0*u + time*0.52;
  vec2 radial = vec2(cos(u), sin(u));
  vec3 spine = vec3(radial*(0.70 + 0.045*sin(wave)), 0.12*cos(wave));
  // Twist an elliptical cross section, keeping the highlights in motion.
  vec2 section = rotate(u*2.0 - time*0.36) * vec2(0.132*cos(v), 0.077*sin(v));
  return spine + vec3(radial*section.x, section.y);
}

vec3 turn(vec3 p) {
  p.yz = rotate(0.74 + 0.12*sin(time*0.64) + tilt.y*0.16) * p.yz;
  p.xz = rotate(0.16*cos(time*0.41) + tilt.x*0.24) * p.xz;
  p.xy = rotate(0.54 + 0.085*sin(time*0.56)) * p.xy;
  return p;
}

void main() {
  float u = tau * float(gl_VertexID / 2) / segments.x;
  float v = tau * float(gl_InstanceID + gl_VertexID % 2) / segments.y;
  if (shape == 0) {
    vec3 point = loopSurface(u,v);
    vec3 tangent = loopSurface(u+0.002,v) - point;
    vec3 bitangent = loopSurface(u,v+0.002) - point;
    surfaceNormal = turn(normalize(cross(tangent, bitangent)));
    position = turn(point);
  } else {
    float latitude = (v - tau*0.5) * 0.5;
    vec3 normal = vec3(cos(u)*cos(latitude), sin(u)*cos(latitude), sin(latitude));
    vec3 center = shape == 1 ? vec3(-0.61,0.52,0.19)
                : shape == 2 ? vec3(0.715,-0.25,0.29) : vec3(0.78,0.68,-0.32);
    float phase = time*0.8 + float(shape)*2.4;
    center.xy += center.z*tilt*0.24 + vec2(0.024*cos(phase), 0.042*sin(phase));
    float radius = shape == 1 ? 0.080 : shape == 2 ? 0.098 : 0.032;
    position = center + radius * normal;
    surfaceNormal = normal;
  }
  gl_Position = vec4(position.xy, -position.z, 1.0 - position.z/5.5);
}`;

export const fragmentSource = `#version 300 es
precision highp float;
precision highp int;
in vec3 surfaceNormal;
in vec3 position;
uniform int shape;
out vec4 color;

float band(float x, float center, float width) {
  float d = (x-center)/width;
  return exp(-d*d);
}

void main() {
  vec3 normal = normalize(surfaceNormal);
  vec3 view = normalize(vec3(0.,0.,5.5)-position);
  vec3 ray = reflect(-view,normal);
  float rim = 1.0 - clamp(dot(normal,view),0.,1.);
  float horizon = ray.y + 0.32*ray.x + 0.16*ray.z;
  // Satin silver with a soft studio strip, warm floor bounce and dark flag.
  vec3 silver = vec3(.83,.815,.79);
  vec3 shadow = vec3(.28,.27,.255);
  vec3 light = vec3(1.,.99,.965);
  float diffuse = dot(normal,normalize(vec3(-.55,.83,.55)))*.5+.5;
  vec3 base = mix(shadow,silver,.23+.70*diffuse);
  base = mix(base, light, .92*band(horizon,.68,.42));
  base = mix(base, light, .75*band(horizon,-.52,.32));
  base = mix(base, shadow, .83*band(horizon,.04,.13));
  base = mix(base, vec3(1.,.78,.6), .42*band(horizon,-.95,.25));
  if (shape == 1) {
    base = mix(vec3(.65,.17,.025),vec3(1.,.49,.13),diffuse);
    base += .14*band(horizon,-.78,.4);
  } else if (shape == 3) {
    base *= .38;
  }
  base += vec3(.32)*band(horizon,.29,.065);
  base += .60*pow(max(0.,dot(ray,normalize(vec3(-.65,.54,.6)))),16.);
  base += .64*pow(max(0.,dot(ray,normalize(vec3(.4,.8,-.5)))),38.);
  base = mix(base, light, .70*smoothstep(.53,.99,rim));
  color = vec4(base,1.);
}`;
