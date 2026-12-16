"use client";

import { useEffect, useRef, useState } from "react";

export default function Habitacion({onClose}:{onClose?:()=>void}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const move = useRef((x:number,y:number,z:number,reset=false)=>{void [x,y,z,reset]});
  const [status,setStatus] = useState("Cargando habitación…");
  useEffect(()=>{
    const el = canvas.current!;
    const gl = el.getContext("webgl2",{antialias:false,alpha:false});
    if(!gl){setStatus("WebGL 2 no disponible · Abrir imagen");return}
    const program = gl.createProgram()!;
    function shader(type:number,src:string){
      const s=gl!.createShader(type)!;
      gl!.shaderSource(s,src);gl!.compileShader(s);
      if(!gl!.getShaderParameter(s,gl!.COMPILE_STATUS)) throw Error(gl!.getShaderInfoLog(s) || "Shader");
      gl!.attachShader(program,s);gl!.deleteShader(s);
    }
    shader(gl.VERTEX_SHADER,`#version 300 es
    out vec2 xy;
    void main(){
      xy=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);
      gl_Position=vec4(xy,0.,1.);
    }`);
    shader(gl.FRAGMENT_SHADER,`#version 300 es
    precision highp float;
    in vec2 xy;
    out vec4 color;
    uniform sampler2D pano;
    uniform vec4 cam;
    void main(){
      vec3 ray=normalize(vec3(xy*vec2(cam.w,1.)*cam.z,1.));
      float c=cos(cam.y), s=sin(cam.y);
      ray.yz=mat2(c,-s,s,c)*ray.yz;
      float u=fract(.5+(atan(ray.x,ray.z)+cam.x)/6.2831853);
      float v=.5-asin(clamp(ray.y,-1.,1.))/3.14159265;
      float d=min(u,1.-u);
      float seam=1.-smoothstep(0.,.023,d);
      float offset=(u<.5?-1.:1.)*.003*seam;
      vec3 a=textureLod(pano,vec2(u,v+offset),0.).rgb;
      vec3 b=textureLod(pano,vec2(1.-u,v-offset),0.).rgb;
      color=vec4(mix(a,b,.5*seam),1.);
    }`);
    gl.linkProgram(program);gl.useProgram(program);
    const loc=gl.getUniformLocation(program,"cam");
    const tex=gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D,tex);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    let yaw=.39,pitch=-.12,lens=1,ready=false,frame=0;
    function draw(){
      frame=0;
      if(!ready)return;
      const scale=Math.min(devicePixelRatio,1.5,1920/el.clientWidth);
      const w=Math.round(el.clientWidth*scale),h=Math.round(el.clientHeight*scale);
      if(el.width!==w||el.height!==h){el.width=w;el.height=h}
      gl!.viewport(0,0,w,h);
      gl!.uniform4f(loc,yaw,pitch,lens*Math.min(1.15,1.36*h/w),w/h);
      gl!.drawArrays(gl!.TRIANGLES,0,3);
    }
    function queue(){if(!frame)frame=requestAnimationFrame(draw)}
    move.current=(x,y,z,reset)=>{
      yaw+=x;pitch=Math.max(-1.56,Math.min(1.56,pitch+y));lens=Math.max(.6,Math.min(1.25,lens+z));
      if(reset){yaw=.39;pitch=-.12;lens=1}
      queue();
    };
    const img=new Image();
    img.onload=()=>{
      gl.bindTexture(gl.TEXTURE_2D,tex);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,img);
      ready=true;setStatus("");queue();
    };
    img.onerror=()=>setStatus("Abrir la imagen original");
    img.src="/anden-360.png";
    let last:PointerEvent|null=null;
    el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);last=e};
    el.onpointermove=e=>{
      if(last?.pointerId!==e.pointerId)return;
      const k=2*lens/Math.max(el.clientHeight,el.clientWidth*.66);
      move.current((last.clientX-e.clientX)*k,(e.clientY-last.clientY)*k,0);last=e;
    };
    el.onlostpointercapture=()=>{last=null};
    el.onwheel=e=>{e.preventDefault();move.current(0,0,e.deltaY*.001)};
    const key=(e:KeyboardEvent)=>{
      if(e.key.startsWith("Arrow"))e.preventDefault();
      move.current(e.key==="ArrowLeft"?-.12:e.key==="ArrowRight"?.12:0,e.key==="ArrowUp"?.1:e.key==="ArrowDown"?-.1:0,0,e.key==="Home");
    };
    window.addEventListener("keydown",key);window.addEventListener("resize",queue);
    return ()=>{
      window.removeEventListener("keydown",key);window.removeEventListener("resize",queue);
      img.onload=img.onerror=null;cancelAnimationFrame(frame);
      gl.deleteTexture(tex);gl.deleteProgram(program);
      el.onwheel=el.onpointerdown=el.onpointermove=el.onlostpointercapture=null;
    };
  },[]);
  return <div className="stage">
    <canvas ref={canvas} aria-label="Habitación panorámica. Arrastrá o usá las flechas para girar." style={{width:"100%",height:"100%",touchAction:"none",cursor:"grab"}}/>
    <div className="topbar">
      {onClose ? <button className="pill" aria-label="Cerrar panorámica" onClick={onClose}>← Volver</button> : <a className="pill" style={{color:"inherit",textDecoration:"none"}} href="/">← Andén</a>}
      <div className="spacer"/>
      {onClose ? <span className="pill">Dormitorio · 360°</span> : <a className="pill" style={{color:"inherit",textDecoration:"none"}} href="/anden-360.png" download>Imagen 360° ↓</a>}
    </div>
    <div style={{position:"fixed",bottom:24,left:"50%",transform:"translateX(-50%)",textAlign:"center",whiteSpace:"nowrap"}}>
      {status?<a className="pill" style={{color:"inherit"}} href="/anden-360.png">{status}</a>:<>
        <div className="chip" style={{padding:"8px 16px",fontSize:12,marginBottom:10}}>Vista ilustrativa · Arrastrá para girar</div>
        <div style={{display:"flex",gap:8,justifyContent:"center"}}>
          <button className="btn" aria-label="Alejar" onClick={()=>move.current(0,0,.12)}>−</button>
          <button className="pill" onClick={()=>move.current(0,0,0,true)}>Centrar</button>
          <button className="btn" aria-label="Acercar" onClick={()=>move.current(0,0,-.12)}>+</button>
        </div></>}
    </div>
  </div>
}

