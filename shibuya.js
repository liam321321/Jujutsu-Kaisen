// One world unit represents one meter. The crossing is compressed for combat.
function buildCrossing(){
  S.background=new T.Color(0x344566)
  S.fog=new T.FogExp2(0x495372,.0105)
  const street=new T.Group()
  S.add(street)
  const instances=[]
  function block(x,y,z,w,h,d,color,angle=0){
    const matrix=new T.Matrix4().makeRotationY(angle)
    matrix.scale(new V(w,h,d)).setPosition(x,y,z)
    instances.push([matrix,color])
  }
  function board(x,y,z,w,h,angle,paint){
    const canvas=document.createElement('canvas')
    canvas.width=1024;canvas.height=Math.round(1024*h/w)
    const g=canvas.getContext('2d')
    paint(g,canvas.width,canvas.height)
    const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
    const plane=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}))
    plane.position.set(x,y,z);plane.rotation.y=angle;street.add(plane)
    return plane
  }
  const fonts='"Yu Gothic",Meiryo,Arial,sans-serif'
  function label(g,s,x,y,size,width,color='#ffffff'){
    g.fillStyle=color;g.font='900 '+size+'px '+fonts;g.textAlign='center';g.textBaseline='middle'
    g.fillText(s,x,y,width)
  }
  function ad(x,y,z,w,h,angle,name,sub,bg,accent){
    return board(x,y,z,w,h,angle,(g,W,H)=>{
      g.fillStyle=bg;g.fillRect(0,0,W,H)
      g.strokeStyle=accent;g.lineWidth=H*.032
      for(let i=0;i<13;i++){
        g.beginPath();g.arc(W*.86,H*.24,H*(.08+i*.061),0,Math.PI*2);g.stroke()
      }
      g.shadowColor='#090e24';g.shadowBlur=15
      label(g,name,W*.47,H*.42,H*.46,W*.86)
      label(g,sub,W*.47,H*.81,H*.12,W*.9)
    })
  }
  // Five pedestrian crossings, with open lanes on every approach.
  block(0,-.12,0,94,.24,94,0x303341)
  for(let j=-20;j<=20;j++)block(j*.81,.014,j*.81,7,.02,.58,0xe1dfd6,Math.PI/4)
  for(let side of [-1,1]){
    for(let j=-11;j<=11;j++){
      block(j*1.13,.014,side*16, .59,.02,5.4,0xd5d7d5)
      block(side*16,.014,j*1.13,5.4,.02,.59,0xd5d7d5)
    }
    for(let lane of [-6,0,6]){
      for(let j=22;j<45;j+=5){
        block(lane,.014,j*side,.13,.02,3,lane?0xbac3ca:0xffb65c)
        block(j*side,.014,lane,3,.02,.13,lane?0xbac3ca:0xffb65c)
      }
    }
    block(0,.014,20*side,25,.02,.45,0xffffff)
    block(20*side,.014,0,.45,.02,25,0xffffff)
    for(let other of [-1,1]){
      block(side*29,.035,other*29,31,.07,31,0x818790)
      for(let j=0;j<9;j++){
        block(side*(15+j*.62),.08,other*15,.55,.02,.44,0xffc63d)
        block(side*15,.08,other*(15+j*.62),.44,.02,.55,0xffc63d)
      }
      const x=side*18,z=other*18
      block(x,3,z,.2,6,.2,0x333840)
      block(x-side*2.1,5.7,z,4.4,.13,.13,0x434e56)
      block(x-side*4,5.38,z,1.95,.76,.48,0x172638)
      for(let n=-1;n<=1;n++){
        const light=new T.Mesh(new T.SphereGeometry(.235,12,8),new T.MeshBasicMaterial({color:n===1?0xff3429:0x35444e}))
        light.position.set(x-side*4+n*.6,5.38,z-other*.21);street.add(light)
      }
      block(x,2.7,z-other*.25,.56,.98,.3,0x20252b)
      block(x,2.52,z-other*.42,.34,.32,.04,0x34ffab)
      for(let n=0;n<5;n++){
        block(x+side*(2+n*1.5),.6,z-other*4,.11,1.2,.11,0x536574)
      }
      block(x+side*5,1.05,z-other*4,6,.09,.09,0xb9c7d8)
    }
  }
  // Facades face the plaza. The same dimensions drive wall and roof collision.
  function tower(x,z,w,d,h,angle,title,accent){
    const across=Math.abs(Math.sin(angle))>.5
    const width=across?d:w
    blocks.push({x,z,w:w/2+.4,d:d/2+.4,h})
    block(x,h/2,z,w,h,d,0x283249)
    block(x,h-.25,z,w+.2,.48,d+.2,0x919bab)
    const face=(across?w:d)/2+.035
    const X=x+Math.sin(angle)*face,Z=z+Math.cos(angle)*face
    board(X,h/2,Z,width,h,angle,(g,W,H)=>{
      g.fillStyle='#526078';g.fillRect(0,0,W,H)
      const rows=Math.round(h/3.25),cols=Math.round(width/1.55)
      for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
        const a=W/cols,b=H/rows
        const grad=g.createLinearGradient(0,j*b,0,(j+1)*b)
        const warm=(j*13+i*7)%11<3||j===rows-1
        grad.addColorStop(0,warm?'#fff0be':'#567597')
        grad.addColorStop(1,warm?'#b57b58':'#13243a')
        g.fillStyle=grad;g.fillRect(i*a+3,j*b+4,a-6,b*.86)
        g.fillStyle='#1a2842';g.fillRect(i*a,j*b+b*.86,a,b*.14)
      }
      g.fillStyle=accent;g.fillRect(0,H-H*4.6/h,W,H*1.65/h)
      label(g,title,W/2,H-H*3.78/h,H*1.12/h,W*.91)
    })
    for(let side of [-1,1]){
      for(let j=6;j<h-1;j+=3.4){
        if(across)block(x,j,z+side*d/2,w*.88,1.8,.06,0x587299)
        else block(x+side*w/2,j,z,.06,1.8,d*.88,0x587299)
      }
    }
  }
  const half=Math.PI/2
  tower(19,-32,19,14,29,0,'渋谷駅前　 TSUTAYA','#172434')
  ad(19,16,-24.88,18,13,0,'SHIBUYA','Q FRONT   /   TOKYO   35°39′N','#1234ac','#29bfea')
  tower(-18,-32,17,14,25,0,'センター街　 BOOKS','#be293b')
  ad(-18,14,-24.88,16,11,0,'東京の夜','MIDNIGHT   /   RADIO  81.3','#b8175e','#fc6844')
  tower(-34,-17,12,15,32,half,'道玄坂　 MUSIC','#19233b')
  tower(-34,18,12,16,23,half,'渋谷　百貨店','#a32f37')
  ad(-27.9,14,18,14,8,half,'渋谷','TOKYO  /  DEPARTMENT STORE','#223678','#6955db')
  tower(34,-16,12,14,36,-half,'宮益坂　 HOTEL','#264479')
  tower(34,21,12,20,16,-half,'JR　渋谷駅　 Shibuya Station','#16724b')
  tower(18,35,19,12,13,Math.PI,'ハチ公口　 Hachikō Exit','#176442')
  tower(-19,35,18,12,31,Math.PI,'渋谷マークシティ','#344073')
  ad(-19,17,28.88,17,12,Math.PI,'東京発','SHIBUYA  •  CITY LIGHTS','#0c6367','#33baa6')
  // Rounded silver corner on the shopping street.
  const drum=new T.Mesh(new T.CylinderGeometry(5,5,27,48),new T.MeshStandardMaterial({color:0xb7b8c5}))
  drum.position.set(-28,13.5,-16);street.add(drum)
  blocks.push({x:-26,z:-16,w:3.3,d:5.2,h:27})
  for(let y=3;y<27;y+=3){
    const band=new T.Mesh(new T.TorusGeometry(5,.08,6,48),new T.MeshBasicMaterial({color:0x778394}))
    band.position.set(-28,y,-16);band.rotation.x=half;street.add(band)
  }
  board(-23.45,23,-13.5,8,4,1.06,(g,W,H)=>{
    g.fillStyle='#d1d1df';g.fillRect(0,0,W,H)
    label(g,'SHIBUYA',512,90,90,880,'#c42449')
    label(g,'109',512,312,350,840,'#e63753')
  })
  // Hachiko plaza, bronze dog on a stone pedestal.
  const bronze=0x425d52
  block(21,.79,21,1.45,1.5,1.55,0x747372)
  block(21,1.62,21,1.65,.18,1.75,0x343d44)
  block(21,2.18,21,.54,1,.72,bronze)
  block(21,2.76,20.82,.56,.54,.6,bronze)
  block(21,2.67,20.44,.37,.21,.28,bronze)
  for(const n of [-1,1]){
    block(21+n*.2,3.09,20.86,.13,.25,.2,bronze)
    block(21+n*.2,2,20.65,.14,.62,.15,bronze)
  }
  for(let i=0;i<3;i++){
    block(24+i*1.15,1.1,26,.98,2.2,.8,i?0xe23342:0xf4f4fe)
    block(24+i*1.15,1.45,25.58,.85,.78,.05,0xc3edff)
  }
  const detail=new T.InstancedMesh(cube,new T.MeshStandardMaterial(),instances.length)
  instances.forEach(([m,c],i)=>{detail.setMatrixAt(i,m);detail.setColorAt(i,new T.Color(c))})
  street.add(detail)
}
buildCrossing()
