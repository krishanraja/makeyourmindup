// Inverse projection of a sheet wrapped around a cylinder. In fold coordinates
// the curved part projects to r sin(theta), while the print travels r theta.
// The near and far branches meet at pi/2. Test the back first for occlusion.
const fragment = [
'precision highp float;',
'varying vec2 uv;',
'uniform sampler2D paper, below;',
'uniform vec2 n;',
'uniform float axis, radius, aspect, direction, px;',
'vec2 coords(vec2 p) {',
'  return vec2(direction>0.?p.x:1.-p.x,p.y/aspect);',
'}',
'float edge(vec2 p) { return min(min(p.x,1.-p.x),min(p.y,aspect-p.y)); }',
'float gauss(float x,float spread) { float d=x/spread; return exp(-d*d); }',
'void main() {',
'  vec2 p=vec2(direction>0.?uv.x:1.-uv.x,uv.y*aspect);',
'  float s=dot(p,n)-axis;',
'  float r=radius*(1.+.72*n.y*(p.y/aspect-.5));',
'  float z=s/r;',
'  float theta=asin(clamp(z,0.,1.));',
'  vec2 back=p+n*(r*(3.14159265-theta)-min(0.,s)-s);',
'  vec2 front=p+n*(theta*r-max(0.,s));',
'  float e=edge(back);',
'  float aa=px*.72;',
'  float lift=min(1.,r*28.);',
'  float inBack=smoothstep(-aa,aa,e);',
'  float inFront=smoothstep(-aa,aa,edge(front));',
'  float lip=smoothstep(-aa,aa,r-s);',
'  float shadow=exp(-max(0.,s-r)/(.012+r*.63));',
'  vec3 under=texture2D(below,uv).rgb;',
'  under*=1.-lift*(.345*shadow+.085*exp(-max(0.,s)/(.08+1.5*r)));',
'  vec3 outColour=under;',
'  if(s<=r+aa){',
'    float d=max(-e,0.);',
'    float curl=clamp(z,0.,1.);',
'    float occlusion=.31*exp(-d/(r*.78+px))+.115*exp(-d/(r*2.1+px));',
'    vec3 printed=texture2D(paper,coords(front)).rgb;',
'    printed*=1.-lift*(occlusion+.255*curl*curl+.04*gauss(z,.9));',
'    printed+=vec3(.09,.087,.077)*gauss(z-.51,.27)*lift;',
'    vec3 face=mix(under,printed,inFront);',
'    if(inBack>0.) {',
'      vec3 through=texture2D(paper,coords(back)).rgb;',
'      float pigment=dot(through,vec3(.24,.63,.13));',
'      vec3 stock=mix(vec3(1.,.977,.92),through,.158)+.027*(pigment-.48);',
'      float roll=smoothstep(-1.7,.22,z);',
'      float diffuse=.928+.081*roll-.43*pow(curl,3.3);',
'      diffuse-=.106*gauss(z+.6,.65)+.035*gauss(z+2.2,1.6);',
'      float glint=.37*gauss(z-.35,.27)+.11*gauss(z-.46,.07);',
'      float along=dot(p,vec2(-n.y,n.x))/aspect;',
'      float skylight=.65+.35*cos(3.1*along-axis*2.5);',
'      vec3 verso=mix(stock*diffuse,vec3(1.),glint*skylight);',
'      verso+=vec3(.102,.098,.092)*gauss(z-.28,.31)*skylight;',
'      verso*=1.-.075*gauss(e,px*2.);',
'      verso+=.085*gauss(e-px*2.,px*1.45);',
'      face=mix(face,verso,inBack);',
'    }',
'    outColour=mix(under,face,lip);',
'  }',
'  gl_FragColor=vec4(outColour,1.);',
'}'].join('\n');

export function makeRenderer(turn,aspect){
  const gl=turn.getContext('webgl',{alpha:false,antialias:false,depth:false,stencil:false,premultipliedAlpha:false,powerPreference:'low-power'});
  if(!gl)return null;
  function shader(type,src) {
    const sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh);
    if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));
    gl.attachShader(program,sh);gl.deleteShader(sh);
  }
  const program=gl.createProgram();
  shader(gl.VERTEX_SHADER,'attribute vec2 point; varying vec2 uv; void main(){gl_Position=vec4(point,0.,1.);uv=(point*vec2(1.,-1.)+1.)*.5;}');
  shader(gl.FRAGMENT_SHADER,fragment);
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const buffer=gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  const at=gl.getAttribLocation(program,'point');
  gl.enableVertexAttribArray(at);gl.vertexAttribPointer(at,2,gl.FLOAT,false,0,0);
  const loc={};
  for(const k of ['paper','below','n','axis','radius','aspect','direction','px'])loc[k]=gl.getUniformLocation(program,k);
  const tex=['paper','below'].map((key,i)=>{
    gl.uniform1i(loc[key],i);
    const t=gl.createTexture();
    gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    return {t,src:null};
  });
  function prepare(a,b){
    [a,b].forEach((src,i)=>{
      if(tex[i].src===src)return;
      gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,tex[i].t);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);
      tex[i].src=src;
    });
  }
  return { prepare, dispose(){
    for(const {t} of tex)gl.deleteTexture(t);
    gl.deleteBuffer(buffer);gl.useProgram(null);gl.deleteProgram(program);
  }, curl(a,b,g){
    prepare(a,b);
    gl.viewport(0,0,turn.width,turn.height);
    gl.uniform2f(loc.n,g.x,g.y);
    gl.uniform1f(loc.axis,g.axis);
    gl.uniform1f(loc.radius,g.radius);
    gl.uniform1f(loc.aspect,aspect());
    gl.uniform1f(loc.px,1/turn.width);
    gl.uniform1f(loc.direction,g.dir);
    gl.drawArrays(gl.TRIANGLES,0,3);
    turn.style.visibility='visible';
  }};
}
