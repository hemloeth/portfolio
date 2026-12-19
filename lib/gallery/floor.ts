import * as T from "three";
import { Reflector } from "three/addons/objects/Reflector.js";

// A second, mirrored view of the real rooms. A rough surface scatters the
// reflection with increasing distance from the eye. Joints are in world units.
export function stoneFloor(scene: T.Scene, grain: T.Texture, compact: boolean) {
  const floor = new Reflector(new T.PlaneGeometry(190, 190), {
    clipBias: 0.001,
    multisample: 0,
    textureWidth: compact ? 288 : 480,
    textureHeight: compact ? 168 : 272,
    shader: {
      uniforms: {
        color: { value: null },
        textureMatrix: { value: null },
        tDiffuse: { value: null },
        grain: { value: null },
      },
      vertexShader: `
        uniform mat4 textureMatrix;
        varying vec4 mirror;
        varying vec3 world;
        void main(){
          mirror=textureMatrix*vec4(position,1.);
          world=(modelMatrix*vec4(position,1.)).xyz;
          gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
        }
      `,
      fragmentShader: `
        uniform sampler2D tDiffuse, grain;
        varying vec4 mirror;
        varying vec3 world;
        void main(){
          vec2 uv=mirror.xy/mirror.w;
          vec2 p=world.xz;
          float noise=texture2D(grain,p*.23).r;
          vec2 scuff=texture2D(grain,p*vec2(.37,2.4)).rg-.28;
          float blur=.004+noise*.024;
          uv+=scuff*blur*1.8;
          vec3 bounced=texture2D(tDiffuse,uv).rgb;
          for (int i=0;i<5;i++){
            float a=float(i)*2.4;
            vec2 sampleUv=uv+vec2(cos(a)*.44,sin(a))*sqrt(float(i))*.58*blur;
            bounced+=texture2D(tDiffuse,sampleUv).rgb;
          }
          vec2 cell=abs(fract((p+.65)/1.7)-.5);
          vec2 join=1.-smoothstep(vec2(.001),.0018+fwidth(cell),cell);
          float grazing=1.-normalize(cameraPosition-world).y;
          vec3 stone=vec3(.027,.03,.038)*(.3+noise*2.3);
          vec3 result=stone+(bounced/6.)*(.105+.27*grazing*grazing);
          result*=1.-max(join.x,join.y)*.61;
          gl_FragColor=vec4(result,1.);
          #include <colorspace_fragment>
        }
      `,
    },
  });
  (floor.material as T.ShaderMaterial).uniforms.grain.value = grain;
  floor.rotation.x = -Math.PI / 2;
  floor.position.x = 5;
  scene.add(floor);
  return floor;
}
