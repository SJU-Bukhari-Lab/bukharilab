/* Original deterministic teaching experiments for Papers 02–11. */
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
    series.forEach((s,i)=>{const points=s.points.map(p=>[x(p[0]),y(p[1])]);body+=path(points,s.color)+dot(points.at(-1)[0],points.at(-1)[1],4,s.color);if(s.name){const lx=series.length>2?175+i*108:205+i*142;body+=line(lx,15,lx+15,15,s.color)+txt(lx+20,19,s.name,"start",s.color,10);}});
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
  // Papers 06–11: all calculations are small, deterministic teaching models.
  const softmax=a=>{const m=Math.max(...a),e=a.map(x=>Math.exp(x-m)),z=e.reduce((s,x)=>s+x,0);return e.map(x=>x/z);};
  const dp=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0), vec=a=>`(${a.map(x=>f(x)).join(', ')})`;
  const weighted=(weights,values)=>values[0].map((_,j)=>weights.reduce((s,w,i)=>s+w*values[i][j],0));
  const chips=(items,active=()=>false)=>`<div class="learn-token-strip">${items.map((x,i)=>`<span class="learn-token${active(i)?' active':''}">${x}</span>`).join('')}</div>`;
  const label=(h,x)=>`<h4 class="learn-viz-label">${h}</h4>${x}`;
  const table=(headers,rows)=>`<div class="learn-mini-table-wrap"><table class="learn-mini-table"><thead><tr>${headers.map(s=>`<th scope="col">${s}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(s=>`<td>${s}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  function contextWindow(v){
    const words=['the','cat','drinks','warm','milk'],center=v.center,idx=words.map((_,i)=>i).filter(i=>i!==center&&Math.abs(i-center)<=v.radius),ctx=idx.map(i=>words[i]);
    const pairs=v.mode==='cbow'?[[ctx.join(' + '),words[center]]]:ctx.map(w=>[words[center],w]);
    return result([['Training examples',pairs.length],['Context size',ctx.length]],v.mode==='cbow'?`CBOW averages the ${ctx.length} context embeddings and predicts “${words[center]}”.`:`Skip-gram uses the center word “${words[center]}” to predict each surrounding word separately.`,label('Selected center and context',chips(words.map((w,i)=>i===center?'★ '+w:w),i=>i===center||idx.includes(i)))+label('Input → target training pairs',table(['Input','Target'],pairs)));
  }
  function wordGeometry(v){
    const theta=v.angle*Math.PI/180,a=[Math.cos(theta),Math.sin(theta)],dog=[.8,.6],car=[0,1],c1=dp(a,dog),c2=dp(a,car),X=x=>260+115*x,Y=y=>139-115*y;
    let b=line(X(-1.1),Y(0),X(1.1),Y(0),C.muted)+line(X(0),Y(-1.1),X(0),Y(1.1),C.muted)+`<circle cx="260" cy="139" r="115" fill="none" stroke="${C.grid}"/>`;
    [[a,'Query',C.blue,-10],[dog,'dog',C.green,14],[car,'car',C.orange,-10]].forEach(([p,n,c,o])=>{b+=`<line x1="260" y1="139" x2="${X(p[0])}" y2="${Y(p[1])}" stroke="${c}" stroke-width="3"/>`+dot(X(p[0]),Y(p[1]),6,c)+txt(X(p[0])+9,Y(p[1])+o,n,'start',c,12);});
    return result([['cos(query, dog)',f(c1)],['cos(query, car)',f(c2)]],`The vectors have unit length, so cosine similarity equals their dot product. Query ${vec(a)}. The same representation can have different similarities to different words.`,svg('Unit vectors and cosine similarity',b,278)+bars([['dog',c1,C.green],['car',c2,C.orange]],'Cosine similarities'));
  }
  function wordTrain(v){
    // Full-softmax skip-gram for a single fixed center word; both input embedding and output vectors train.
    let h=[.22,-.13],W=[[.15,-.2],[-.1,.25],[.04,.08]],hist=[],p=[],loss;const names=['milk','water','car'],target=names.indexOf(v.target);
    for(let s=0;s<=v.steps;s++){p=softmax(W.map(w=>dp(w,h)));loss=-Math.log(p[target]);hist.push([s,loss]);if(s===v.steps)break;const d=p.map((x,i)=>x-(i===target?1:0)),gh=h.map((_,j)=>d.reduce((z,x,i)=>z+x*W[i][j],0));W=W.map((w,i)=>w.map((x,j)=>x-v.rate*d[i]*h[j]));h=h.map((x,j)=>x-v.rate*gh[j]);}
    return result([['Target probability',f(p[target])],['Cross-entropy',f(loss)],['Center embedding',vec(h)]],`Center word “drinks” → current embedding → 3 vocabulary logits. Each training step minimizes −ln p(${v.target}) and updates both the embedding and output vectors. A single training pair cannot learn general semantics.`,bars(names.map((n,i)=>[n,p[i],i===target?C.green:C.blue]),'Predicted context word probabilities')+graph([{points:hist,color:C.orange}],{loX:0,hiX:Math.max(1,v.steps),loY:0,xlabel:'Training steps',ylabel:'Loss',title:'Actual gradient descent'}));
  }
  const eow='&lt;/w&gt;';
  function bpeTrain(n,low=4){
    const corpus=[['low',low],['lower',2],['new',1],['test',1]].map(([w,count])=>({word:w,count,tokens:[...w,eow]})),merges=[];
    const pairs=()=>{const m=new Map();corpus.forEach(r=>r.tokens.slice(0,-1).forEach((x,i)=>{const y=r.tokens[i+1],k=JSON.stringify([x,y]);m.set(k,(m.get(k)||0)+r.count);}));return [...m.entries()].sort((a,b)=>b[1]-a[1]);};
    function merge(tokens,a,b){let out=[];for(let i=0;i<tokens.length;i++){if(tokens[i]===a&&tokens[i+1]===b){out.push(a+b);i++;}else out.push(tokens[i]);}return out;}
    for(let i=0;i<n;i++){const p=pairs()[0];if(!p)break;const [a,b]=JSON.parse(p[0]);merges.push({a,b,count:p[1]});corpus.forEach(r=>r.tokens=merge(r.tokens,a,b));}
    return {corpus,merges,pairs:pairs().map(([k,c])=>[...JSON.parse(k),c]),encode:w=>merges.reduce((s,m)=>merge(s,m.a,m.b),[...w,eow])};
  }
  function bpeMerges(v){const b=bpeTrain(v.steps,v.low),next=b.pairs[0];return result([['Merges applied',b.merges.length],['Next pair count',next?next[2]:0]],next?`Next most frequent pair: ${next[0].replaceAll('&lt;','<').replaceAll('&gt;','>')} + ${next[1].replaceAll('&lt;','<').replaceAll('&gt;','>')}. Counts are weighted by word frequency. Ties follow corpus order.`:'No adjacent pairs remain in this small training vocabulary.',label('Current training words',table(['Word','Frequency','Symbols'],b.corpus.map(r=>[r.word,r.count,chips(r.tokens)])))+label('Current pair counts',table(['Pair','Count'],b.pairs.slice(0,6).map(([a,c,n])=>[a+' + '+c,n])))+label('Learned merge rules',b.merges.length?table(['Step','Merge','Count'],b.merges.map((m,i)=>[i+1,m.a+' + '+m.b,m.count])):'No merges yet.'))}
  function bpeUnseen(v){const b=bpeTrain(v.steps),tok=b.encode(v.word),known=b.corpus.some(r=>r.word===v.word);return result([['Character symbols',v.word.length+1],['BPE symbols',tok.length],['Whole word known?',known?'Yes':'No']],`With the chosen learned merge rules “${v.word}” is represented as ${tok.length} symbols including any end marker. The model can process known pieces even when the whole word is absent.`,label('Characters',chips([...v.word,eow]))+label('Apply learned merges',chips(tok,()=>true))+label('Rules used at training',b.merges.length?table(['Order','Merge'],b.merges.map((m,i)=>[i+1,m.a+' + '+m.b])):'No learned merges.'));}
  function bpeTrade(v){const b=bpeTrain(v.steps),vocab=new Set(b.corpus.flatMap(r=>r.tokens)),count=b.corpus.reduce((s,r)=>s+r.count*r.tokens.length,0),sample=['lowest','newest','lower','test'],total=sample.reduce((s,w)=>s+b.encode(w).length,0);return result([['Active training symbols',vocab.size],['Training token count',count],['Test token count',total]],'Merges shorten frequent sequences, but increasing the number of learned symbol types increases model vocabulary capacity. Active training symbols need not grow monotonically because earlier pieces stop occurring.',label('Test words',table(['Word','Segmentation','Length'],sample.map(w=>[w,chips(b.encode(w)),b.encode(w).length])))+bars([['Training',count,C.blue],['Test',total,C.green]],'Symbol counts (including end markers)'));}
  function seqMemory(v){const inputs=[1,0,0,.6,0,0,0,0];let c=0,cs=[],hs=[],xs=[];for(let t=0;t<v.steps;t++){c=v.forget*c+v.input*inputs[t];cs.push([t+1,c]);hs.push([t+1,v.output*Math.tanh(c)]);xs.push([t+1,inputs[t]]);}return result([['Cell state c',f(c)],['Hidden state h',f(hs.at(-1)[1])]],`Toy LSTM cell: cₜ = f·cₜ₋₁ + i·gₜ and hₜ = o·tanh(cₜ). Gates are held constant here; a real LSTM learns them from input and prior state.`,graph([{points:cs,color:C.blue,name:'Cell state'},{points:hs,color:C.green,name:'Hidden state'},{points:xs,color:C.orange,name:'Candidate'}],{loX:1,hiX:8,loY:0,xlabel:'Token position',ylabel:'State',title:'Memory and hidden output over time'}));}
  function seqReverse(v){const src=['I','see','two','birds'].slice(0,v.length),trg=['Je','vois','deux','oiseaux'].slice(0,v.length),order=v.reverse==='yes'?[...src].reverse():src,n=src.length,dist=src.map((w,i)=>n+i-order.indexOf(w));let b='';order.forEach((w,i)=>{b+=node(9+i*125,20,110,54,'Source '+(i+1),w);});trg.forEach((w,i)=>{const x=9+order.indexOf(src[i])*125+55,y=9+i*125+55;b+=line(x,74,y,167,C.green)+node(9+i*125,167,110,54,'Target '+(i+1),w);});return result([['First aligned gap',dist[0]],['Mean aligned gap',f(dist.reduce((s,x)=>s+x,0)/n)]],`For this illustrative positional alignment, the first target is ${dist[0]} recurrent transitions from its source. Reversal shortens early dependencies but lengthens others; it does not necessarily decrease the average.`,svg('Source and target positions with illustrative alignments',b,240)+table(['Pair','Recurrent separation'],src.map((w,i)=>[w+' → '+trg[i],dist[i]])));}
  function seqBeam(v){const paths=[['A → X',v.first*v.a],['A → Y',v.first*(1-v.a)],['B → X',(1-v.first)*v.b],['B → Y',(1-v.first)*(1-v.b)]];const allowed=v.beam===1?(v.first>=.5?paths.slice(0,2):paths.slice(2)):paths;const best=allowed.reduce((a,b)=>a[1]>=b[1]?a:b),global=paths.reduce((a,b)=>a[1]>=b[1]?a:b);const b=node(208,8,105,48,'Start','1')+line(260,56,120,91,C.grid)+line(260,56,400,91,C.grid)+node(66,91,108,48,'A',f(v.first))+node(346,91,108,48,'B',f(1-v.first))+paths.map(([name,p],i)=>{const x=8+i*128;return line(i<2?120:400,139,x+57,175,C.grid)+node(x,175,114,55,name,f(p),name===best[0]?C.green:C.blue);}).join('');return result([['Decoded path',best[0]],['Joint probability',f(best[1])],['Global best',global[0]]],v.beam===1?'Greedy keeps one prefix; it cannot reconsider a pruned prefix.':'Beam width 2 keeps both first-step prefixes in this two-branch toy example. Compare complete joint probabilities.',svg('Two-step decoding probability tree',b,243));}
  function alignWeights(v){const scores=[v.s1,v.s2,v.s3],p=softmax(scores),h=[[1,0],[0,1],[1,1]],c=weighted(p,h);return result([['Context c',vec(c)],['Weight sum',f(p.reduce((s,x)=>s+x,0))]],`Normalize alignment scores across source positions, then compute c = Σ αⱼhⱼ. Current weights: ${p.map(x=>f(x)).join(', ')}.`,bars(p.map((x,i)=>[['the','red','car'][i],x,C.blue]),'Soft alignment weights')+table(['Source annotation','α × h'],h.map((x,i)=>['h'+(i+1)+' '+vec(x),vec(x.map(y=>p[i]*y))])));}
  function additiveAlign(v){const h=[[1,0],[0,1],[1,1]],s=[v.s,1-v.s],scores=h.map(x=>Math.tanh(v.w*s[0]+.8*x[0])-.7*Math.tanh(v.w*s[1]+1.1*x[1])),p=softmax(scores),c=weighted(p,h);return result([['Decoder s',vec(s)],['Context c',vec(c)]],`Toy additive score eⱼ = tanh(w·s₁ + 0.8hⱼ₁) − 0.7 tanh(w·s₂ + 1.1hⱼ₂). Real alignment-network weights are trained with the translation objective.`,table(['Annotation','Score e','Weight α'],h.map((x,i)=>[vec(x),f(scores[i]),f(p[i])]))+bars(p.map((x,i)=>['h'+(i+1),x,C.green]),'Calculated alignment weights'));}
  function attentionMap(v){const score=[[3,0,0],[0,0,3],[0,3,0]].map(r=>r.map(x=>x*v.sharp)),p=score.map(softmax),source=['the','red','car'],target=['la','voiture','rouge'];return result([['Target word',target[v.step]],['Largest weight',source[p[v.step].indexOf(Math.max(...p[v.step]))]]],`Illustrative decoder step “${target[v.step]}”: each row sums to one. A larger score scale produces sharper soft alignments. These are not actual learned model outputs.`,heatmap(p,source,target,v.step)+bars(p[v.step].map((x,i)=>[source[i],x,C.blue]),'Selected target attention'));}
  function heatmap(data,cols,rows,active=-1){return `<div class="learn-mini-table-wrap"><table class="learn-mini-table learn-heatmap"><thead><tr><th scope="col">Query ↓ / Key →</th>${cols.map(s=>`<th scope="col">${s}</th>`).join('')}</tr></thead><tbody>${data.map((r,i)=>`<tr><th scope="row">${rows[i]}</th>${r.map(x=>`<td${i===active?' class="active"':''} style="background:color-mix(in srgb,${C.blue} ${Math.round(x*65)}%,${C.surface})">${f(x,3)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;}
  function transformerDot(v){const query=[v.q1,v.q2],keys=[[1,0],[0,1],[1,1]],values=[[1,0],[0,2],[1,1]],scale=v.scale==='yes'?Math.sqrt(2):1,scores=keys.map(k=>dp(query,k)/scale),a=softmax(scores),o=weighted(a,values);return result([['Output O',vec(o)],['Scale divisor',f(scale)]],`Q·K / divisor → softmax → weighted sum of V. Keys determine the weights; values determine what is combined.`,table(['K','V','Score','Weight'],keys.map((k,i)=>[vec(k),vec(values[i]),f(scores[i]),f(a[i])]))+bars(a.map((x,i)=>['Token '+(i+1),x,C.blue]),'Attention probabilities'));}
  function transformerMask(v){const q=[[1,0],[0,1],[1,1],[.5,-.5]],n=q.length,rows=['cats','chase','small','mice'],data=q.map((x,i)=>{const raw=q.map((k,j)=>v.mask==='causal'&&j>i?-1e9:dp(x,k)/Math.sqrt(2));return softmax(raw);});return result([['Selected query',rows[v.row]],['Visible keys',v.mask==='causal'?v.row+1:n]],v.mask==='causal'?'Future key positions are masked before softmax, so their weight is exactly zero in this numerical example.':'Unmasked encoder self-attention can attend to every input token.',heatmap(data,rows,rows,v.row)+bars(data[v.row].map((x,i)=>[rows[i],x,C.green]),'Selected query distribution'));}
  function transformerHeads(v){const h1=softmax([v.a,0,-v.a]),h2=softmax([-v.b,0,v.b]),V1=[[1,0],[0,1],[1,1]],V2=[[0,1],[1,0],[2,0]],o1=weighted(h1,V1),o2=weighted(h2,V2),cat=[...o1,...o2],out=[cat[0]+.5*cat[2],cat[1]+.5*cat[3]];return result([['Head 1',vec(o1)],['Head 2',vec(o2)],['Projected output',vec(out)]],`Two illustrative attention heads produce separate weighted sums using distinct value projections. Concatenate ${vec(cat)}, then apply a toy output projection. Head roles are learned, not predetermined.`,bars(h1.map((x,i)=>['Token '+(i+1),x,C.blue]),'Head 1 weights')+bars(h2.map((x,i)=>['Token '+(i+1),x,C.orange]),'Head 2 weights'));}
  function transformerPosition(v){const n=10,dim=v.dim,sin=(pos,j)=>{const a=pos/10000**(2*Math.floor(j/2)/dim);return j%2?Math.cos(a):Math.sin(a);},p=Array.from({length:n},(_,i)=>Array.from({length:dim},(_,j)=>sin(i,j)));const j=v.dim===4?2:4;return result([['Position',v.pos],['First pair',vec(p[v.pos].slice(0,2))],['Later pair',vec(p[v.pos].slice(j,j+2))]],'Original Transformer sinusoidal encoding uses sin for even dimensions and cos for odd ones, with different frequencies across dimension pairs. This vector is added to the token embedding.',graph([{points:p.map((x,i)=>[i,x[0]]),color:C.blue,name:'sin 0'},{points:p.map((x,i)=>[i,x[1]]),color:C.orange,name:'cos 1'},{points:p.map((x,i)=>[i,x[j]]),color:C.green,name:'later sin'}],{loX:0,hiX:9,loY:-1,hiY:1,xlabel:'Token position',ylabel:'Encoding',marker:[v.pos,p[v.pos][0]],title:'Position features at two frequencies'})+label('Selected position vector',chips(p[v.pos].map(x=>f(x)))));}
  function bertContext(v){const words=v.context==='river'?['sat','beside','bank','river']:['deposited','money','bank','account'],emb=v.context==='river'?[[.1,.7],[.1,.6],[.2,.2],[0,1]]:[[.8,.1],[.9,.1],[.2,.2],[1,0]],idx=v.mode==='causal'?[0,1,2]:[0,1,2,3],w=idx.map(()=>1/idx.length),c=weighted(w,idx.map(i=>emb[i]));return result([['Static bank',vec(emb[2])],['Toy contextual bank',vec(c)],['Visible tokens',idx.length]],'This toy uniform-average contextualizer is not BERT itself. It isolates why the same token embedding can acquire different context-dependent representations; a real encoder learns attention and transformations.',label('Visible information for bank',chips(words,i=>idx.includes(i)))+bars([['Finance feature',c[0],C.blue],['River feature',c[1],C.green]],'Illustrative contextual coordinates'));}
  function bertCorruption(v){const selected=Math.round(v.total*v.rate/100),masked=Math.round(selected*.8),random=Math.floor(selected*.1),unchanged=selected-masked-random;return result([['Selected for prediction',selected],['Not selected',v.total-selected],['Selected unchanged',unchanged]],`Original BERT selects about 15% of WordPiece token positions and predicts the original token at each. Among selected positions, 80% are masked, 10% randomized, and 10% unchanged in expectation. Counts here are rounded for demonstration.`,bars([['[MASK]',masked,C.blue],['Random',random,C.orange],['Unchanged',unchanged,C.green],['Not selected',v.total-selected,C.muted]],'Illustrative corruption counts')+table(['Category','Expected share of selected'],[['[MASK]','80%'],['Random token','10%'],['Original token','10%']]));}
  function bertMLM(v){const names=['milk','water','chair'],a=softmax([v.milk,v.water,v.chair]),t=names.indexOf(v.target),loss=-Math.log(a[t]);return result([['Correct token probability',f(a[t])],['Cross-entropy',f(loss)]],`The target is the original token “${v.target}”, not a human annotation. Loss = −ln p(target); higher probability for the correct token reduces loss. These are editable toy logits, not a pretrained BERT prediction.`,label('Masked sentence',chips(['the','cat','drank','[MASK]','from','the','bowl'],i=>i===3))+bars(a.map((x,i)=>[names[i],x,i===t?C.green:C.blue]),'Vocabulary prediction probabilities'));}
  function bertHead(v){let w=[.1,-.1],b=0;const X=[[1,.1],[.8,.2],[.1,1],[.2,.9]],ys=[1,1,0,0];const sig=z=>1/(1+Math.exp(-z));let history=[];for(let s=0;s<=v.steps;s++){const p=X.map(x=>sig(dp(w,x)+b)),L=p.reduce((z,x,i)=>z-ys[i]*Math.log(Math.max(1e-12,x))-(1-ys[i])*Math.log(Math.max(1e-12,1-x)),0)/X.length;history.push([s,L]);if(s===v.steps)break;const d=p.map((x,i)=>(x-ys[i])/X.length);w=w.map((x,j)=>x-v.rate*d.reduce((z,y,i)=>z+y*X[i][j],0));b-=v.rate*d.reduce((z,x)=>z+x,0);}const prob=sig(dp(w,X[v.sample])+b);return result([['Positive probability',f(prob)],['Head weights',vec(w)],['Training loss',f(history.at(-1)[1])]],'This actual logistic head trains on fixed toy contextual features. It illustrates adding a task head; original BERT fine-tuning generally updates the encoder and head together, unlike this frozen-encoder demonstration.',table(['Frozen features','Label'],X.map((x,i)=>[vec(x),ys[i]?'Positive':'Negative']))+graph([{points:history,color:C.blue}],{loX:0,hiX:Math.max(1,v.steps),loY:0,xlabel:'Gradient steps',ylabel:'Loss',title:'Classification-head training loss'}));}
  const renderers={neuron,backprop,recurrent,"adam-moments":moments,"adam-path":adamPath,"adam-noise":adamNoise,convolution,pooling,"conv-shape":convShape,dropout,"residual-block":residual,"residual-gradient":residualGradient,"residual-shape":residualShape,"word-window":contextWindow,"word-geometry":wordGeometry,"word-train":wordTrain,"bpe-merges":bpeMerges,"bpe-unseen":bpeUnseen,"bpe-trade":bpeTrade,"seq-memory":seqMemory,"seq-reverse":seqReverse,"seq-beam":seqBeam,"align-weights":alignWeights,"align-additive":additiveAlign,"align-map":attentionMap,"transformer-dot":transformerDot,"transformer-mask":transformerMask,"transformer-heads":transformerHeads,"transformer-position":transformerPosition,"bert-context":bertContext,"bert-corruption":bertCorruption,"bert-mlm":bertMLM,"bert-head":bertHead};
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
