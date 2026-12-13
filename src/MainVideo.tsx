import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame, interpolate, Easing } from "remotion";
import { GoldParticles } from "./components";
import type { StudioProjectProps, StudioScene } from "./project";

const NeuralNetwork: React.FC<{ frame: number; index: number }> = ({ frame, index }) => {
  const nodes = [
    [70,90],[190,45],[300,100],[110,220],[245,205],[365,245],
    [65,365],[190,330],[315,390],[125,500],[270,535]
  ];
  const edges = [[0,1],[0,3],[1,2],[1,4],[2,4],[2,5],[3,4],[3,6],[3,7],[4,5],[4,7],[4,8],[5,8],[6,7],[6,9],[7,8],[7,9],[7,10],[8,10],[9,10]];
  const pulse = (n:number) => .45 + .55 * ((Math.sin(frame/12+n*1.7+index)+1)/2);
  return <svg viewBox="0 0 435 590" width="100%" height="100%" style={{maxWidth:520,overflow:"visible"}}>
    <defs><filter id="glow"><feGaussianBlur stdDeviation="5" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
    {edges.map(([a,b],i)=><line key={i} x1={nodes[a][0]} y1={nodes[a][1]} x2={nodes[b][0]} y2={nodes[b][1]} stroke="#57e8db" strokeWidth="2" opacity={.16+pulse(i)*.38} strokeDasharray="7 9" strokeDashoffset={-frame*1.4}/>)}
    {nodes.map(([x,y],i)=><g key={i} filter="url(#glow)"><circle cx={x} cy={y} r={10+pulse(i)*5} fill="#0a8f91" opacity=".35"/><circle cx={x} cy={y} r="6" fill={i%3===0?"#f2d27b":"#79fff0"} opacity={pulse(i)}/></g>)}
    <circle cx="215" cy="285" r={88+Math.sin(frame/18)*5} fill="none" stroke="#d6c36a" strokeWidth="1.5" opacity=".45"/>
    <circle cx="215" cy="285" r="69" fill="#073d42" stroke="#75f5e6" strokeWidth="2"/>
    <text x="215" y="278" textAnchor="middle" fill="#fff" fontSize="23" fontWeight="bold">AI</text>
    <text x="215" y="309" textAnchor="middle" fill="#a9fff2" fontSize="13">تعلم وتحليل</text>
  </svg>;
};

const Scene: React.FC<StudioScene & { fps:number; index:number; overlap:number; last:boolean }> = ({title,description,duration,fps,index,overlap,last}) => {
  const frame=useCurrentFrame();
  const total=duration*fps+(last?0:overlap);
  const fade=Math.min(overlap,18,Math.floor(total/3));
  const opacity=interpolate(frame,[0,fade,total-fade,total],[0,1,1,last?1:0],{extrapolateLeft:"clamp",extrapolateRight:"clamp"});
  const intro=Math.min(24,Math.floor(total/4));
  const progress=interpolate(frame,[0,intro,total],[0,1,1],{extrapolateRight:"clamp",easing:Easing.out(Easing.back(1.15))});
  const drift=Math.sin(frame/24)*12;
  return <AbsoluteFill style={{background:"radial-gradient(ellipse at 50% 42%,#123c50 0%,#071725 55%,#020812 100%)",overflow:"hidden",opacity,color:"#f4f5f7",fontFamily:"Arial,sans-serif",direction:"rtl"}}>
    <AbsoluteFill style={{background:"linear-gradient(125deg,transparent 25%,rgba(64,220,218,.12) 50%,transparent 75%)",transform:`translateX(${(frame%100)*-8}px)`}}/>
    <GoldParticles count={38}/>
    <div style={{position:"absolute",top:"7%",left:"8%",right:"8%",height:2,background:"linear-gradient(90deg,transparent,#d6c36a,transparent)"}}/>
    <div style={{position:"absolute",top:"11%",width:"100%",textAlign:"center",fontSize:20,letterSpacing:3,color:"#d6c36a"}}>AI MOTION STUDIO</div>
    <div style={{position:"absolute",top:"19%",left:"8%",right:"8%",height:"47%",display:"flex",alignItems:"center",justifyContent:"center",transform:`translateY(${drift}px) scale(${.78+progress*.22})`,opacity:progress}}>
      <NeuralNetwork frame={frame} index={index}/>
    </div>
    <div style={{position:"absolute",bottom:"9%",left:"6%",right:"6%",textAlign:"center",padding:"25px 14px",borderTop:"1px solid rgba(120,245,230,.45)",borderBottom:"1px solid rgba(120,245,230,.25)",background:"linear-gradient(180deg,rgba(2,8,18,.1),rgba(2,8,18,.82))",transform:`translateY(${(1-progress)*55}px)`,opacity:progress}}>
      <div style={{fontSize:index===0?48:43,fontWeight:900,lineHeight:1.4,color:"#f2d27b",textShadow:"0 3px 25px rgba(100,240,230,.22)"}}>{title}</div>
      <div style={{fontSize:24,lineHeight:1.6,marginTop:10,color:"#e3edf4"}}>{description}</div>
    </div>
    <div style={{position:"absolute",bottom:20,left:"18%",right:"18%",height:3,background:"rgba(255,255,255,.16)"}}><div style={{height:"100%",width:`${Math.min(100,frame/total*100)}%`,background:"#70e9dc"}}/></div>
  </AbsoluteFill>;
};

export const MainVideo: React.FC<StudioProjectProps> = ({scenes,settings}) => {
  const overlap=Math.round(settings.fps*.45);
  let start=0;
  return <AbsoluteFill style={{background:"#020812"}}>
    {scenes.map((scene,index)=>{
      const from=start;
      const durationInFrames=scene.duration*settings.fps+(index<scenes.length-1?overlap:0);
      start+=scene.duration*settings.fps;
      return <Sequence key={scene.id} from={from} durationInFrames={durationInFrames}>
        <Scene {...scene} fps={settings.fps} index={index} overlap={overlap} last={index===scenes.length-1}/>
      </Sequence>;
    })}
  </AbsoluteFill>;
};
