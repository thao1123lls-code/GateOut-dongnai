import {useEffect,useRef} from 'react';
import * as THREE from 'three';
// Cảnh 3D: mái hoa sen (cảm hứng nhà ga Long Thành), vòng bay và máy bay
export default function Hero3D(){
 const box=useRef<HTMLDivElement>(null);
 useEffect(()=>{
  const el=box.current!;
  let r:THREE.WebGLRenderer;
  try{r=new THREE.WebGLRenderer({antialias:true,alpha:true})}catch{return}
  r.setPixelRatio(Math.min(devicePixelRatio,2));el.appendChild(r.domElement);
  const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(38,1,.1,100),world=new THREE.Group();
  scene.add(world,new THREE.AmbientLight(0xffe2b0,.7));
  const sun=new THREE.DirectionalLight(0xffd58a,2.6);sun.position.set(4,6,3);scene.add(sun);
  const gold=new THREE.MeshStandardMaterial({color:0xd4a94f,metalness:.75,roughness:.32,side:THREE.DoubleSide});
  const edge=new THREE.LineBasicMaterial({color:0xffe3a3,transparent:true,opacity:.55});
  const shape=new THREE.Shape();
  shape.moveTo(0,0);shape.quadraticCurveTo(.75,.9,0,2.3);shape.quadraticCurveTo(-.75,.9,0,0);
  const petal=new THREE.ShapeGeometry(shape,24);
  const p=petal.attributes.position;
  for(let i=0;i<p.count;i++)p.setZ(i,p.getX(i)**2*.55+p.getY(i)**2*.09); // uốn cong cánh
  petal.computeVertexNormals();
  [[8,1.25,1,0],[8,.85,.82,Math.PI/8],[5,.4,.6,0]].forEach(([n,tilt,s,off])=>{
   for(let i=0;i<n;i++){
    const hold=new THREE.Group(),m=new THREE.Mesh(petal,gold);
    m.add(new THREE.LineSegments(new THREE.EdgesGeometry(petal,30),edge));
    m.rotation.x=tilt;m.scale.setScalar(s);hold.rotation.y=off+i*Math.PI*2/n;hold.add(m);world.add(hold);
   }
  });
  [2.7,3.3].forEach((rad,i)=>{const t=new THREE.Mesh(new THREE.TorusGeometry(rad,.008,8,160),gold);t.rotation.x=Math.PI/2;t.position.y=-.05-i*.12;world.add(t)});
  const plane=new THREE.Group(),white=new THREE.MeshStandardMaterial({color:0xfff4da,metalness:.5,roughness:.3});
  const part=(w:number,h:number,d:number,z=0,y=0)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),white);m.position.set(0,y,z);plane.add(m)};
  part(.1,.1,.7);part(.85,.02,.16);part(.32,.02,.09,-.3);part(.02,.17,.1,-.3,.1);
  scene.add(plane);
  const dots=new Float32Array(600);for(let i=0;i<600;i++)dots[i]=(Math.random()-.5)*(i%3===1?7:14);
  const dg=new THREE.BufferGeometry();dg.setAttribute('position',new THREE.BufferAttribute(dots,3));
  const stars=new THREE.Points(dg,new THREE.PointsMaterial({color:0xf0c977,size:.035}));scene.add(stars);
  let mx=0,my=0,id=0;
  const move=(e:PointerEvent)=>{mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5};
  addEventListener('pointermove',move);
  const size=()=>{const w=el.clientWidth,h=el.clientHeight;r.setSize(w,h);cam.aspect=w/h;cam.position.set(0,3.6,w/h<1?12.5:9.2);cam.lookAt(0,.5,0);cam.updateProjectionMatrix();r.render(scene,cam)};
  const ro=new ResizeObserver(size);ro.observe(el);size();
  const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const tick=(ms:number)=>{
   const t=ms/1000,a=t*.55;
   world.rotation.y+=(t*.12+mx*1.2-world.rotation.y)*.05;world.rotation.x+=(my*.3-world.rotation.x)*.05;
   plane.position.set(Math.sin(a)*3.3,1.3+Math.sin(a*2)*.25,Math.cos(a)*3.3);
   plane.rotation.set(0,a+Math.PI/2,-.25);stars.rotation.y=t*.02;
   r.render(scene,cam);id=requestAnimationFrame(tick);
  };
  if(!still)id=requestAnimationFrame(tick);else plane.position.set(2.6,1.4,2);
  return()=>{cancelAnimationFrame(id);ro.disconnect();removeEventListener('pointermove',move);
   scene.traverse(o=>{(o as THREE.Mesh).geometry?.dispose()});r.dispose();r.domElement.remove()};
 },[]);
 return <div ref={box} aria-hidden="true" className="hero3d"/>;
}
