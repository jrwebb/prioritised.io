/* Hero fog: a few layers of soft mist drifting sideways along the bottom of
   the hero. Plain WebGL, no dependencies. Decorative only: hidden from
   assistive tech, ignores clicks, holds one still frame with reduced motion,
   and only animates while the hero is on screen. */
(function(){
  var host=document.querySelector('[data-fog]');
  if(!host)return;
  var canvas=document.createElement('canvas');
  canvas.className='fog';
  canvas.setAttribute('aria-hidden','true');
  var gl=canvas.getContext('webgl',{premultipliedAlpha:true,alpha:true,antialias:false});
  if(!gl)return;
  host.insertBefore(canvas,host.firstChild);

  var vs='attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  var fs=[
    'precision mediump float;',
    'uniform vec2 res;uniform float t;',
    'float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}',
    'float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);',
    ' return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}',
    'float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*n(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return v;}',
    // Colours: very pale greys, the nearest layers with a hint of blue
    'const vec3 far=vec3(.886,.894,.906);',   // #E2E4E7 very pale grey
    'const vec3 near=vec3(.827,.847,.871);',  // #D3D8DE pale grey, hint of blue
    'const vec3 cobalt=vec3(.122,.31,.749);', // #1F4FBF
    'void main(){',
    ' vec2 uv=gl_FragCoord.xy/res;float asp=res.x/res.y;',
    ' vec3 sc3=vec3(0.);float sw=0.;float al=0.;',
    ' for(int i=0;i<4;i++){',
    '  float d=float(i)/3.;',                  // 0 far, 1 near
    '  float sc=mix(1.6,3.2,d);',
    '  vec2 q=vec2(uv.x*asp,uv.y)*sc;',
    '  q.x+=t*mix(.025,.09,d)+float(i)*13.7;',
    '  vec2 w=vec2(fbm(q+vec2(0.,t*.03)),fbm(q+vec2(5.2,1.3)));',
    '  float f=fbm(q+w*1.2);',
    '  float top=mix(.68,.45,d);',              // near banks sit lower
    '  float y=uv.y+(f-.5)*.2;',
    '  float bank=1.-smoothstep(0.,top,y);',  // 1 at the bottom, soft tail upwards
    '  float a=bank*(.12+.88*smoothstep(.38,.7,f))*mix(.42,.7,d);',
    '  vec3 c=mix(far,near,d);c=mix(c,cobalt,.025*d*bank);',
    '  sc3+=c*a;sw+=a;al=a+al*(1.-a);',
    ' }',
    ' float g=h(gl_FragCoord.xy+t)*.02-.01;',  // a little grain to avoid banding
    ' float k=clamp(.9+g*4.,0.,1.);',
    ' vec3 col=sw>0.0001?sc3/sw:far;',      // straight (un-premultiplied) mist colour
    ' al=clamp(al*k,0.,1.);',
    ' gl_FragColor=vec4(col*al,al);',
    '}'
  ].join('\n');

  function sh(type,src){var s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);return s;}
  var pr=gl.createProgram();
  gl.attachShader(pr,sh(gl.VERTEX_SHADER,vs));
  gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,fs));
  gl.linkProgram(pr);
  if(!gl.getProgramParameter(pr,gl.LINK_STATUS)){canvas.remove();return;}
  gl.useProgram(pr);
  var buf=gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER,buf);
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  var loc=gl.getAttribLocation(pr,'p');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
  var uRes=gl.getUniformLocation(pr,'res'),uT=gl.getUniformLocation(pr,'t');

  var still=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  var scale=0.5; // mist is soft, so half resolution looks the same and costs a quarter
  var visible=true,raf=0,start=performance.now();

  function size(){
    var r=canvas.getBoundingClientRect();
    var w=Math.max(1,Math.round(r.width*scale)),hh=Math.max(1,Math.round(r.height*scale));
    if(canvas.width!==w||canvas.height!==hh){canvas.width=w;canvas.height=hh;gl.viewport(0,0,w,hh);}
  }
  function draw(now){
    size();
    gl.uniform2f(uRes,canvas.width,canvas.height);
    gl.uniform1f(uT,still?20:20+(now-start)/1000);
    gl.drawArrays(gl.TRIANGLES,0,3);
  }
  function loop(now){draw(now);raf=(visible&&!document.hidden&&!still)?requestAnimationFrame(loop):0;}
  function kick(){if(!raf&&visible&&!document.hidden)raf=requestAnimationFrame(loop);}

  if('IntersectionObserver' in window){
    new IntersectionObserver(function(e){visible=e[0].isIntersecting;kick();}).observe(host);
  }
  document.addEventListener('visibilitychange',kick);
  window.addEventListener('resize',function(){if(still)draw(performance.now());else kick();});
  kick();
  requestAnimationFrame(function(){canvas.classList.add('on');});
})();
