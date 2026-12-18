// Original game artwork rendered at high resolution. Models share an oblique
// overhead projection. Each moving part has its own anchor and local transform.
const TAU=2*Math.PI;
export function paint(c){
  const path=(d,fill,line,w=2)=>{
    const p=new Path2D(d);
    if(fill){c.fillStyle=fill;c.fill(p)}
    if(line){c.strokeStyle=line;c.lineWidth=w;c.stroke(p)}
  };
  const oval=(x,y,a,b,fill,line,w=1)=>{
    c.beginPath();c.ellipse(x,y,a,b,0,0,TAU);
    if(fill){c.fillStyle=fill;c.fill()}
    if(line){c.strokeStyle=line;c.lineWidth=w;c.stroke()}
  };
  function stops(g,colors){colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g}
  const linear=(y,h,...cols)=>stops(c.createLinearGradient(0,y,0,h),cols);
  const radial=(x,y,r,...cols)=>stops(c.createRadialGradient(x,y,0,x,y,r),cols);
  return {path,oval,linear,radial};
}
function sprite(w,h,draw){
  const cv=document.createElement('canvas');
  cv.width=w*2;cv.height=h*2;
  const c=cv.getContext('2d');c.scale(2,2);c.translate(w/2,h/2);
  c.lineCap='round';c.lineJoin='round';
  draw(c,paint(c));return cv;
}
export function stamp(c,s,x,y,size=1,rot=0,flip=1){
  c.save();c.translate(x,y);if(rot)c.rotate(rot);c.scale(size*flip,size);
  c.drawImage(s,-s.width/4,-s.height/4,s.width/2,s.height/2);c.restore();
}
const edge='#151827';
const metals=[
  ['#192937','#526884','#c0d9e8','#f5ffff','#8296ac','#d6fcff'],
  ['#8c3604','#e06007','#ffb500','#ffef52','#ffa600','#fffbd8'],
  ['#41116f','#921ae7','#db49ff','#ffc5ff','#c52af1','#ffedff'],
  ['#046454','#00c095','#2cffa1','#caffcd','#00d794','#d6fff2'],
  ['#530b2b','#a10030','#ec123a','#ff6a52','#f40026','#ffebb7']
];
export function art(){
  const blades=metals.map(([rim,deep,main,shine,mid,light])=>sprite(78,64,(c,{path,linear})=>{
    // Swept crescent with a forged bevel, polished edge and dark outer keyline.
    const d='M-30 15 Q-25 -17 -1 -19 Q22 -20 31 9 Q18 -2 1 -1 Q-17 0 -30 15Z';
    c.shadowBlur=8;c.shadowColor=rim;c.shadowOffsetY=4;
    path(d,linear(-20,14,light,shine,main,mid,deep),edge,3);
    c.shadowColor='transparent';
    path(d,null,rim,1.6);
    path('M-28 10Q-18 -20 3 -15 Q18 -14 27 4 Q19 -3 5 -4 Q-15 -5 -28 10',linear(-15,9,shine,main,deep));
    path('M-29 13Q-21 -22 5 -17 Q19 -14 29 5Q15 -16 -1 -14Q-17 -12 -29 13',light);
    path('M-24 8Q0 -13 24 4 Q1 -6 -24 8',deep);
    path('M-30 14Q-3 -10 29 8',null,light,1.3);
    path('M-15 -10 Q-5 -17 6 -15',null,'#ffffffde',1.5);
  }));
  const orbs=metals.map(([rim,deep,main,shine,mid,light],i)=>sprite(94,94,(c,{oval,radial,path})=>{
    oval(0,0,47,47,radial(0,0,47,main,main+'a9',main+'00'));
    oval(0,0,26,26,radial(-6,-11,37,light,shine,main,deep,rim),light,1.6);
    oval(0,-1,22,21,radial(2,6,27,deep,rim,main));
    stamp(c,blades[i],0,1,.61,-.35);
    path('M-21 -11Q-12 -26 6 -22 Q-8 -18 -21 -11','#fff');
    path('M11 21Q18 17 21 10',null,light,2);
    oval(10,-18,3,2,'#fff');
  }));
  const car=sprite(100,86,(c,{path,oval,linear})=>{
    for(const x of [-24,18]){
      oval(x,17,8,11,'#0a0d14',edge,2);
      oval(x+3,18,6,8,'#404858','#9096a8',1.4);
      oval(x+4,18,3,4,'#0e1320');
      path('M'+(x+1)+' 14l6 8m-6 0 6-8',null,'#8b9caf',1);
    }
    path('M-39 -1L-12 -24L25 -25L39 -13L39 3L28 15Q25 -1 15 9L11 19L-19 25Q-20 9 -29 15L-34 23L-40 18Z',linear(-22,22,'#fdfdff','#bccede','#60788b','#263046'),edge,2.8);
    path('M-39 0L-14 -18L-4 -30L19 -30L27 -24L38 -15L12 5L-20 12Z',linear(-25,11,'#fefefe','#a0b2c4'),edge,1.5);
    path('M-39 1L-17 -14L12 -8L-12 12L-31 9Z',linear(-12,11,'#526782','#182435'),edge,1.6);
    path('M-31 1L-15 -10L2 -7L-7 1L-21 5Z','#28364a');
    path('M-17 -15L-5 -29L18 -24L10 -9Z',linear(-29,-10,'#101728','#526884'),edge,1.6);
    path('M-11 -16L-5 -26L9 -23L-4 -22Z','#a2bdcf90');
    path('M-6 -29L10 -35L30 -30L18 -23Z','#f9feff',edge,1.5);
    path('M13 -9L20 -22L29 -27L30 -19L30 -13L13 0Z','#182334',edge,1.2);
    path('M22 -19L20 -7M30 -14L30 -25',null,'#d8f0ff',1.8);
    path('M-10 12L12 -6L36 -18L39 -13L-10 20Z','#f4f7ff',edge,1.1);
    path('M-4 12L9 2L9 11L-4 20Z','#2e5d91',edge,1);
    path('M-1 11L5 7L5 11L2 15L-1 14Z','#ffbe4b');
    path('M-40 1L-13 10L-14 24L-40 17Z','#101b2a',edge,1.8);
    for(let i=0;i<3;i++)path('M-37 '+(8+i*3)+'l18 5',null,'#76879c',1);
    for(const x of [-38,-21])path('M'+x+' '+(x===-38?4:9)+'l6 2v4l-6-2Z','#ffedb1','#ea8e26',1);
    path('M-40 15L-14 22L-14 25L-40 19Z','#a6b9ce',edge,1);
    path('M-28 2L-19 -4L-9 -2L-17 4Z','#476085');
    path('M-24 1L-18 -3L-12 -1L-18 2Z','#e2eeff');
    path('M1 -30L17 -27L20 -30L4 -33Z','#203447',edge,1);
    path('M2 -31L8 -30',null,'#fc3d21',3);path('M12 -29L17 -28',null,'#35bcff',3);
    path('M-17 -11L4 -7M-33 2L-24 -5M13 -3L26 -11',null,'#e9f7ff98',1.3);
  });
  const head=sprite(96,96,(c,{path,oval,linear,radial})=>{
    const ink='#211523';
    // Windblown hair, leather flight goggles, amber scarf.
    path('M-27 -4Q-35 -14 -28 -24L-34 -28L-17 -28L-21 -37L-7 -32Q4 -43 19 -40L14 -34Q36 -33 34 -18L29 -21Q35 -11 26 4Z',linear(-39,-5,'#544353','#181429'),ink,2.7);
    oval(-22,6,6,7,'#c87850',ink,2);oval(22,6,6,7,'#c87850',ink,2);
    path('M-22 -13Q-1 -25 22 -10L21 8Q20 21 5 25Q-4 28 -18 19Q-25 12 -22 -13Z',radial(3,0,29,'#ffebbb','#f6b975','#ae563f'),ink,2.1);
    path('M-23 10L-28 -6Q-26 -20 0 -23Q30 -10 23 9L17 -5L13 1L5 -11L-5 -3L-4 -12L-18 1L-18 10Z','#352139',ink,1.7);
    for(const x of [-10,10]){
      oval(x,7,5,6.8,'#fff3d4');
      oval(x+1,7,3.9,5.8,'#201a2e');
      oval(x+1.5,5,1.45,1.7,'#fff');
      path(x<0?'M-16 0L-5 3':'M5 3L16 0',null,ink,2.7);
      oval(x*1.48,14,3.6,1.9,'#e37959aa');
    }
    path('M-4 17Q0 20 6 16',null,'#7e3731',1.4);
    path('M-28 -15L-32 -10L-32 3L-26 7L-23 -7L23 -7L24 6L30 2L30 -14Z','#e9852c',ink,2);
    for(const x of [-13,13]){
      oval(x,-14,13.4,11.8,'#ffab32',ink,2);
      oval(x,-14,10,8.6,linear(-23,-6,'#141e37','#116c8a','#64f3fd'),ink,1.4);
      path('M'+(x-8)+' -12l7 -9l6 1l-9 10Z','#ccffff91');
      oval(x+5,-17,1.7,1.7,'#fff');
    }
    path('M-18 -31L-6 -28L-9 -35L6 -31L15 -36',null,'#99747796',2.1);
  });
  const body=sprite(86,80,(c,{path,oval,linear})=>{
    path('M-17 -17Q0 -23 17 -17L14 13Q1 21 -14 13Z',linear(-19,15,'#227799','#1d3654','#17213a'),edge,2.4);
    path('M-13 -8L4 10L9 5L-9 -12Z','#df9144',edge,1.7);
    path('M-14 9L15 9L15 15L-14 15Z','#754128',edge,1.6);
    path('M-4 9L4 9L4 15L-4 15Z','#ffd154',edge,1);
    path('M-18 -18Q1 -9 18 -18L19 -9Q5 -1 0 -2L-17 -9Z','#fe7121',edge,2.2);
    path('M-12 -14Q2 -8 15 -13',null,'#ffd05d',2.4);
  });
  const boot=sprite(32,48,(c,{oval,path,linear})=>{
    oval(0,-4,7,13,'#324661',edge,2);
    oval(1,8,8.3,10.6,linear(0,17,'#9d623c','#482e27','#242135'),edge,2);
    path('M-5 4Q1 1 7 4',null,'#efac56',2.6);
  });
  const glove=sprite(38,50,(c,{oval,path,linear})=>{
    oval(0,-6,8,12,'#1b4968',edge,2);
    oval(0,-10,9,7,'#96cdd7',edge,1.8);
    oval(0,9,8,10,linear(2,19,'#945736','#3f2930'),edge,2);
    path('M-7 4h14',null,'#ffb834',3);
  });
  const bug=sprite(156,150,(c,{oval,path,linear,radial})=>{
    for(const d of [-1,1]){
      c.save();c.scale(d,1);
      path('M13 7Q42 0 53 -42L34 -29L10 -34L15 -22L0 -13Z',linear(-42,9,'#fff0aa','#ff5852','#9c0d3d','#280e24'),edge,3);
      path('M27 -9L45 -33L31 -24L15 -27Z','#ffb746');
      path('M18 25Q49 15 40 46L31 32L24 42Z','#d54232',edge,2.5);
      c.restore();
    }
    oval(0,0,31,38,radial(-5,-16,42,'#a6b1c5','#353653','#160d27'),edge,3);
    path('M-30 -24L-11 -14L0 -32L11 -14L30 -24L23 2L0 16L-23 2Z',linear(-30,8,'#ffcf54','#f34724','#760626'),edge,3);
    path('M-23 -7L-6 0L-7 6L-20 2ZM23 -7L6 0L7 6L20 2Z','#fff7a0','#ff7328',2);
    path('M-19 10L0 17L19 10L12 26H-12Z','#9799b5',edge,2);
    for(let x=-8;x<=8;x+=4)path('M'+x+' 17v6',null,edge,2);
  });
  return {blades,orbs,car,head,body,boot,glove,bug};
}
