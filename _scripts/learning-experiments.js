/* Original deterministic teaching experiments for Papers 02–05. */
(() => {
  "use strict";
  const C = {blue:"var(--learn-model)",orange:"var(--learn-negative)",green:"var(--learn-positive)",grid:"var(--learn-border)",text:"var(--learn-text)",muted:"var(--learn-muted)",surface:"var(--learn-surface)"};
  const q=(r,s)=>r.querySelector(s), all=(r,s)=>Array.from(r.querySelectorAll(s));
  const f=(n,k=3)=>Math.abs(n)<1e-12?"0":Math.abs(n)>=10000||Math.abs(n)<0.001?n.toExponential(2):Number(n.toFixed(k)).toString();
  const rect=(x,y,w,h,fill=C.surface,stroke=C.grid,r=5)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}"/>`;
  const line=(x,y,X,Y,color=C.grid,dash="")=>`<line x1="${x}" y1="${y}" x2="${X}" y2="${Y}" stroke="${color}" stroke-width="1.5" ${dash?'stroke-dasharray="5 4"':""}/>`;
  const txt=(x,y,s,anchor="middle",fill=C.text,size=12)=>`<text x="${x}" y="${y}" text-anchor="${anchor}" style="fill:${fill};font-size:${size}px">${s}</text>`;
  const dot=(x,y,r=5,fill=C.blue)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${C.surface}" stroke-width="1.2"/>`;
  const arrow=(x,y,X,Y,color=C.blue)=>line(x,y,X,Y,color)+`<path d="M ${X} ${Y} l -7 -4 l 0 8 z" fill="${color}"/>`;
  const path=(pts,color)=>`<polyline points="${pts.map(p=>p.join(",")).join(" ")}" fill="none" stroke="${color}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>`;
  const svg=(title,body,h=260)=>`<svg viewBox="0 0 520 ${h}" role="img" aria-label="${title}" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;
  const node=(x,y,w,h,title,value,color=C.blue)=>rect(x,y,w,h,C.surface,color,8)+txt(x+w/2,y+19,title,"middle",C.muted,11)+txt(x+w/2,y+40,value,"middle",color,16);
  function graph(series,o={}) {
    const L=54,R=502,T=35,B=215;
    const points=series.flatMap(s=>s.points);
    const loX=o.loX??Math.min(...points.map(p=>p[0])),hiX=o.hiX??Math.max(...points.map(p=>p[0]));
    let loY=o.loY??Math.min(0,...points.map(p=>p[1])),hiY=o.hiY??Math.max(0,...points.map(p=>p[1]));
    if(hiY===loY)hiY=loY+1;
    const x=v=>L+(v-loX)/(hiX-loX||1)*(R-L),y=v=>B-(v-loY)/(hiY-loY)*(B-T);
    let body="";
    for(let i=0;i<=4;i++){const yy=loY+(hiY-loY)*i/4;body+=line(L,y(yy),R,y(yy))+txt(L-7,y(yy)+4,f(yy,2),"end",C.muted,10);}
    for(let i=0;i<=4;i++){const xx=loX+(hiX-loX)*i/4;body+=line(x(xx),T,x(xx),B)+txt(x(xx),B+16,f(xx,1),"middle",C.muted,10);}
    body+=line(L,B,R,B,C.muted)+line(L,T,L,B,C.muted)+txt((L+R)/2,249,o.xlabel||"Step","middle",C.muted)+txt(L,15,o.ylabel||"Value","start",C.muted);
    series.forEach((s,i)=>{const points=s.points.map(p=>[x(p[0]),y(p[1])]);body+=path(points,s.color)+dot(points.at(-1)[0],points.at(-1)[1],4,s.color);if(s.name)body+=line(205+i*142,15,220+i*142,15,s.color)+txt(225+i*142,19,s.name,"start",s.color,10);});
    if(o.marker)body+=dot(x(o.marker[0]),y(o.marker[1]),6,o.markerColor||C.orange);
    return svg(o.title||"Calculated chart",body);
  }
  const matrix=(title,m,opts={})=>{
    const max=Math.max(1,...m.flat().map(Math.abs));return `<div class="learn-matrix-wrap"><h4>${title}</h4><div class="learn-matrix" style="grid-template-columns:repeat(${m[0].length},minmax(23px,1fr))">${m.flatMap((row,i)=>row.map((v,j)=>`<div class="learn-matrix-cell ${opts.active?.(i,j)?"active":""}" style="background:color-mix(in srgb,${v<0?C.orange:C.blue} ${Math.round(Math.abs(v)/max*38)}%,${C.surface})">${f(v,2)}</div>`)).join("")}</div></div>`;
  };
  function bars(values,title) {
    const L=50,R=505,T=35,B=216,max=Math.max(1,...values.map(v=>Math.abs(v[1]))),min=values.some(v=>v[1]<0)?-max:0,y=v=>B-(v-min)/(max-min||1)*(B-T),zero=y(0),w=(R-L)/values.length;
    let body=line(L,zero,R,zero,C.muted)+txt(L,16,title,"start",C.muted);
    for(let i=0;i<values.length;i++){const [name,val,color]=values[i],x=L+i*w+w*.13,yy=y(val);body+=rect(x,Math.min(yy,zero),w*.74,Math.max(2,Math.abs(yy-zero)),color||C.blue,color||C.blue,3)+txt(x+w*.37,Math.max(T+10,Math.min(B-4,yy+(val>=0?-7:13))),f(val,3),"middle",C.text,11)+txt(x+w*.37,235,name,"middle",C.muted,10);}
    return svg(title,body,252);
  }
  function result(metrics,insight,plot){return {metrics,insight,plot};}
  function neuron(v){
    const z=v.w1*v.x1+v.w2*v.x2+v.bias,act=t=>v.act==="relu"?Math.max(0,t):v.act==="sigmoid"?1/(1+Math.exp(-t)):v.act==="tanh"?Math.tanh(t):t;
    const p=act(z),lim=Math.max(5,Math.ceil(Math.abs(z)+1)),curve=Array.from({length:101},(_,i)=>{const x=-lim+2*lim*i/100;return [x,act(x)];});
    const b=node(8,14,112,52,"x₁ × w₁",f(v.x1*v.w1))+node(8,78,112,52,"x₂ × w₂",f(v.x2*v.w2))+line(120,40,208,72,C.blue)+line(120,104,208,72,C.blue)+node(208,44,115,56,"Σ + b",f(z))+arrow(323,72,385,72)+node(385,44,124,56,v.act,f(p),C.orange);
    return result([["Weighted sum z",f(z)],["Output",f(p)]],`z = ${f(v.w1*v.x1)} + ${f(v.w2*v.x2)} + ${f(v.bias)} = ${f(z)}. Activation transforms z into ${f(p)}.`,svg("Neuron weighted sum and output",b,145)+graph([{points:curve,color:C.blue}],{loX:-lim,hiX:lim,xlabel:"Preactivation z",ylabel:"Activation",marker:[z,p],title:"Activation curve"}));
  }
  function backprop(v){
    const x=1.2,target=1.5;let w1=v.initial,w2=0.6,h=0,y=0,L=0,history=[];
    for(let i=0;i<=v.steps;i++){h=Math.tanh(w1*x);y=w2*h;L=.5*(y-target)**2;history.push([i,L]);if(i===v.steps)break;const d=y-target,g2=d*h,g1=d*w2*(1-h*h)*x;w1-=v.rate*g1;w2-=v.rate*g2;}
    const b=node(5,25,98,56,"Input x",f(x))+arrow(103,53,143,53)+node(143,25,108,56,"tanh(w₁x)",f(h))+arrow(251,53,292,53)+node(292,25,105,56,"Prediction",f(y))+arrow(397,53,423,53)+node(423,25,93,56,"Loss",f(L),C.orange)+txt(128,16,"w₁="+f(w1),"middle",C.blue,10)+txt(272,16,"w₂="+f(w2),"middle",C.blue,10)+txt(260,105,"Target = 1.5; gradients computed at each step","middle",C.muted);
    return result([["Prediction",f(y)],["Loss",f(L)],["Weight 1",f(w1)],["Weight 2",f(w2)]],`After ${v.steps} updates, prediction is ${f(y)}. Target is 1.5. The same loss drives gradients through both layers.`,svg("Forward pass through a two-layer network",b,118)+graph([{points:history,color:C.blue}],{loX:0,hiX:Math.max(1,v.steps),loY:0,xlabel:"Gradient update",ylabel:"Loss",title:"Training loss"}));
  }
  function recurrent(v){
    let h=0,states=[],inputs=[];for(let t=1;t<=v.steps;t++){const x=t===1?1:0;h=v.memory*h+x;states.push([t,h]);inputs.push([t,x]);}
    return result([["Final state",f(h)],["Input pulse",1]],v.memory<1?"The first signal decays as it is repeatedly multiplied by a.":v.memory===1?"The signal is preserved in this linear example.":"The signal grows; this is not necessarily desirable in a recurrent network.",graph([{points:states,color:C.blue,name:"Hidden state"},{points:inputs,color:C.orange,name:"Input"}],{loX:1,hiX:8,loY:0,xlabel:"Time step",ylabel:"State / input",title:"Recurrent state through time"}));
  }
  const updateAdam=(x,g,m,u,t,alpha,b1=.9,b2=.999)=>{m=b1*m+(1-b1)*g;u=b2*u+(1-b2)*g*g;const mh=m/(1-b1**t),uh=u/(1-b2**t);return [x-alpha*mh/(Math.sqrt(uh)+1e-8),m,u,mh,uh];};
  function moments(v){
    const gs=[4,-2,3,0,-1,2,-3,1];let x=0,m=0,u=0,mh=0,uh=0;
    for(let i=0;i<v.t;i++)[x,m,u,mh,uh]=updateAdam(x,gs[i],m,u,i+1,.001,v.b1,v.b2);
    return result([["Gradient g",gs[v.t-1]],["m̂",f(mh)],["v̂",f(uh)],["Weight θ",f(x,5)]],`Raw m = ${f(m,5)}, raw v = ${f(u,5)}. Corrected moments rescale the next step; α=0.001, ε=10⁻⁸.`,bars([["m",m,C.blue],["m̂",mh,C.green],["v",u,C.orange],["v̂",uh,C.orange]],"Raw versus corrected moment estimates"));
  }
  function adamPath(v){
    let s=[3,2],a=[3,2],m=[0,0],u=[0,0],sp=[s.slice()],ap=[a.slice()];
    const loss=p=>.5*(p[0]**2+12*p[1]**2);
    for(let t=1;t<=v.steps;t++){
      s=s.map((x,i)=>x-v.sgd*x*(i?12:1));
      a=a.map((x,i)=>{const z=updateAdam(x,x*(i?12:1),m[i],u[i],t,v.adam);m[i]=z[1];u[i]=z[2];return z[0];});sp.push(s.slice());ap.push(a.slice());
    }
    const xmax=4,ymax=2.5,X=x=>260+x*54,Y=y=>128-y*43;let b=line(40,Y(0),480,Y(0),C.muted)+line(X(0),18,X(0),236,C.muted);
    for(const l of [.5,2,5,12,24,40])b+=`<ellipse cx="260" cy="128" rx="${Math.sqrt(2*l)*54}" ry="${Math.sqrt(2*l/12)*43}" fill="none" stroke="${C.grid}"/>`;
    b=`<defs><clipPath id="adam-valley-clip"><rect x="31" y="14" width="458" height="228"/></clipPath></defs><g clip-path="url(#adam-valley-clip)">${b}${path(sp.map(p=>[X(p[0]),Y(p[1])]),C.blue)}${path(ap.map(p=>[X(p[0]),Y(p[1])]),C.orange)}${dot(X(0),Y(0),5,C.green)}${dot(X(s[0]),Y(s[1]),5,C.blue)}${dot(X(a[0]),Y(a[1]),5,C.orange)}${dot(X(3),Y(2),4,C.text)}</g>${txt(493,132,"x","middle",C.muted)}${txt(268,18,"y","start",C.muted)}${txt(75,15,"SGD","start",C.blue)}${txt(145,15,"Adam","start",C.orange)}${txt(260,252,"Equal-loss contours; black dot = start","middle",C.muted)}`;
    return result([["SGD loss",f(loss(s))],["Adam loss",f(loss(a))]],`SGD ends at (${f(s[0])}, ${f(s[1])}); Adam at (${f(a[0])}, ${f(a[1])}). This depends on the chosen rates.`,svg("SGD and Adam trajectories on an anisotropic quadratic",b));
  }
  function adamNoise(v){
    let s=3,a=3,m=0,u=0,sp=[[0,4.5]],ap=[[0,4.5]];
    for(let t=1;t<=v.steps;t++){const noise=v.noise*(Math.sin(t*2.91)+.5*Math.cos(t*1.75))/1.5;s-=v.rate*(s+noise);[a,m,u]=updateAdam(a,a+noise,m,u,t,v.rate);sp.push([t,.5*s*s]);ap.push([t,.5*a*a]);}
    return result([["SGD loss",f(.5*s*s)],["Adam loss",f(.5*a*a)]],`Final SGD weight = ${f(s)}; Adam weight = ${f(a)}. Neither algorithm is guaranteed to improve every noisy step.`,graph([{points:sp,color:C.blue,name:"SGD"},{points:ap,color:C.orange,name:"Adam"}],{loX:0,hiX:v.steps,loY:0,xlabel:"Update",ylabel:"True loss",title:"Stochastic optimizer comparison"}));
  }
  function convolution(v){
    const im=[[0,1,1,8,9],[0,1,2,7,9],[1,1,2,8,8],[1,2,1,3,4],[2,2,3,3,4]],kernels={vertical:[[-1,0,1],[-1,0,1],[-1,0,1]],horizontal:[[-1,-1,-1],[0,0,0],[1,1,1]],blur:Array.from({length:3},()=>Array(3).fill(1/9))},k=kernels[v.kernel];
    const out=Array.from({length:3},(_,i)=>Array.from({length:3},(_,j)=>k.reduce((s,row,r)=>s+row.reduce((a,w,c)=>a+w*im[i+r][j+c],0),0)));
    const patch=im.slice(v.row,v.row+3).map(r=>r.slice(v.col,v.col+3));const terms=patch.flatMap((r,i)=>r.map((x,j)=>x*k[i][j]));
    return result([["Patch response",f(out[v.row][v.col])],["Output size","3 × 3"]],`Multiply each patch value by its corresponding kernel weight and sum the nine products: ${terms.map(x=>f(x,2)).join(" + ")} = ${f(out[v.row][v.col])}.`,`<div class="learn-visual-grid">${matrix("Input 5×5",im,{active:(i,j)=>i>=v.row&&i<v.row+3&&j>=v.col&&j<v.col+3})}${matrix("Kernel 3×3",k)}${matrix("Feature map 3×3",out,{active:(i,j)=>i===v.row&&j===v.col})}</div>`);
  }
  function pooling(v){
    const im=[[1,2,4,3],[5,0,8,1],[2,6,1,7],[3,4,2,9]],n=Math.floor((4-2)/v.stride)+1,o=Array.from({length:n},(_,i)=>Array.from({length:n},(_,j)=>{const a=im.slice(i*v.stride,i*v.stride+2).flatMap(r=>r.slice(j*v.stride,j*v.stride+2));return v.mode==="max"?Math.max(...a):a.reduce((s,x)=>s+x,0)/4;}));
    return result([["Output width",n],["Top-left output",f(o[0][0])]],`The first window contains 1, 2, 5, 0; its ${v.mode==="max"?"maximum":"mean"} is ${f(o[0][0])}. Stride determines the next window.`,`<div class="learn-visual-grid">${matrix("Input 4×4",im,{active:(i,j)=>i<2&&j<2})}${matrix("Pooled map",o,{active:(i,j)=>i===0&&j===0})}</div>`);
  }
  function convShape(v){
    const o=Math.floor((v.size+2*v.pad-v.kernel)/v.stride)+1,params=(v.kernel**2*3+1)*v.channels,acts=o**2*v.channels;
    const b=node(8,65,135,76,"Input",v.size+"×"+v.size+"×3")+arrow(143,103,190,103)+node(190,65,140,76,"Filters",v.kernel+"×"+v.kernel+"×3")+arrow(330,103,378,103)+node(378,65,134,76,"Output",o+"×"+o+"×"+v.channels)+txt(260,32,"Stride "+v.stride+" · padding "+v.pad,"middle",C.muted)+txt(260,180,"Each filter has "+(v.kernel**2*3)+" weights + 1 bias","middle",C.muted);
    return result([["Output tensor",o+"×"+o+"×"+v.channels],["Parameters",params.toLocaleString()],["Activations",acts.toLocaleString()]],`Output width = floor((${v.size} + 2×${v.pad} − ${v.kernel})/${v.stride}) + 1 = ${o}. Parameter sharing means the weight count does not depend on input width.`,svg("Convolution input filter and output shapes",b,205));
  }
  function dropout(v){
    const input=[.3,1.3,.7,2.2,1.4,.5,1.8,.9];let seed=v.seed*739+13;const keep=input.map(()=>{seed=(seed*16807)%2147483647;return seed/2147483647>=v.p;}),out=input.map((x,i)=>keep[i]?x/(1-v.p):0);
    const max=Math.max(...input,...out,1),L=40,R=505,T=28,B=216,w=(R-L)/8,y=x=>B-x/max*(B-T);let b=line(L,B,R,B,C.muted)+txt(55,16,"Input","start",C.blue)+txt(115,16,"After dropout","start",C.orange);
    input.forEach((x,i)=>{const xx=L+i*w;b+=rect(xx+5,y(x),18,B-y(x),C.blue,C.blue,2)+rect(xx+25,y(out[i]),18,Math.max(1,B-y(out[i])),C.orange,C.orange,2)+txt(xx+24,B+16,"h"+(i+1),"middle",C.muted,10);if(!keep[i])b+=txt(xx+34,B-7,"×","middle",C.orange,13);});
    return result([["Retained",keep.filter(Boolean).length+" / 8"],["Scale",f(1/(1-v.p))]],`This mask retains ${keep.filter(Boolean).length} units. During training, surviving activations are scaled by 1/(1−p); the expected scaled activation equals the original.`,svg("Input activation bars and the masked scaled output",b,244));
  }
  function residual(v){
    const r=v.a*v.x+v.b,y=v.x+r;
    let b=node(7,95,100,56,"Input x",f(v.x))+line(107,123,151,123,C.blue)+line(151,123,151,49,C.blue)+arrow(151,49,203,49)+node(203,21,125,56,"Residual F(x)",f(r),C.orange)+line(328,49,365,49,C.blue)+line(365,49,365,123,C.blue)+arrow(365,123,416,123)+line(151,123,151,198,C.green)+line(151,198,365,198,C.green)+line(365,198,365,123,C.green)+txt(260,190,"Identity shortcut = "+f(v.x),"middle",C.green)+node(416,95,97,56,"F(x) + x",f(y),C.blue);
    return result([["Plain branch",f(r)],["Residual block",f(y)]],`F(x) = ${f(v.a)}×${f(v.x)} + ${f(v.b)} = ${f(r)}; add the input ${f(v.x)} to get ${f(y)}.`,svg("Residual branch combined with identity shortcut",b,235));
  }
  function residualGradient(v){
    const log=x=>Math.log10(Math.max(1e-12,Math.abs(x))),a=Array.from({length:v.layers+1},(_,i)=>[i,log(v.a**i)]),r=Array.from({length:v.layers+1},(_,i)=>[i,log((1+v.a)**i)]);
    return result([["Plain |gradient|",f(Math.abs(v.a**v.layers))],["Residual |gradient|",f(Math.abs((1+v.a)**v.layers))]],"The residual derivative is (1+a) per block, while the plain derivative is a. The sign and magnitude of a matter; this is a scalar illustration.",graph([{points:a,color:C.blue,name:"Plain"},{points:r,color:C.orange,name:"Residual"}],{loX:0,hiX:v.layers,xlabel:"Number of blocks",ylabel:"log₁₀ |gradient|",title:"Comparison of gradient magnitudes by depth"}));
  }
  function residualShape(v){
    const o=Math.ceil(v.size/v.stride),identity=v.stride===1&&v.cin===v.cout,params=identity?0:v.cin*v.cout,shape=o+"×"+o+"×"+v.cout;
    const b=node(8,93,118,58,"Input",v.size+"×"+v.size+"×"+v.cin)+line(126,122,158,122,C.blue)+line(158,122,158,46,C.blue)+arrow(158,46,202,46)+node(202,18,137,58,"Main branch",shape,C.orange)+line(339,46,371,46,C.blue)+line(371,46,371,122,C.blue)+arrow(371,122,411,122)+line(158,122,158,200,C.green)+arrow(158,200,202,200,C.green)+node(202,172,137,58,identity?"Identity":"1×1 projection",shape,C.green)+line(339,200,371,200,C.green)+line(371,200,371,122,C.green)+node(411,93,104,58,"Add",shape,C.blue);
    return result([["Shortcut",identity?"Identity":"Projection"],["Projection weights",params.toLocaleString()]],identity?"Both branches have the same dimensions. The identity can pass input unchanged.":"The dimensions differ; use a projection with the desired output channels and stride before addition.",svg("Matching main and shortcut tensor shapes",b,248));
  }
  const renderers={neuron,backprop,recurrent,"adam-moments":moments,"adam-path":adamPath,"adam-noise":adamNoise,convolution,pooling,"conv-shape":convShape,dropout,"residual-block":residual,"residual-gradient":residualGradient,"residual-shape":residualShape};
  function init(root){
    const controls=all(root,"[data-paper-control]"),renderer=renderers[root.dataset.paperLab];if(!renderer)return;
    const defaults=controls.map(c=>c.value);
    function render(){
      const v={};controls.forEach(c=>{const id=c.dataset.paperControl;v[id]=c.tagName==="SELECT"?c.value:Number(c.value);const out=q(root,`[data-paper-output="${id}"]`);if(out)out.textContent=c.value;});
      const r=renderer(v);q(root,"[data-paper-metrics]").innerHTML=r.metrics.map(([k,val])=>`<div><span>${k}</span><strong>${val}</strong></div>`).join("");q(root,"[data-paper-insight]").textContent=r.insight;q(root,"[data-paper-plot]").innerHTML=r.plot;
    }
    controls.forEach(c=>{c.addEventListener("input",render);c.addEventListener("change",render);});
    q(root,"[data-paper-reset]").addEventListener("click",()=>{controls.forEach((c,i)=>{c.value=defaults[i];});render();});
    render();
  }
  function start(){all(document,"[data-paper-lab]").forEach(init);}
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start();
})();
