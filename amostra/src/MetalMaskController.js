// máscara de metal com mandíbula que abre. Serve para os vilões e para qualquer personagem com ossos (.glb também).
//   const m=new MetalMaskController(personagem,{bone:'Head',upper,jaw,inner,pivot:[0,.03,.02]});
//   m.setJawOpen(.6);  m.update(dt);   m.setOffset({y:.01,scale:1.02})
// Desenho das máscaras: próprio (arte/viloes.py). Aço escovado: ambientCG Metal009, CC0.
import * as T from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
const achaOsso=(r,b)=>{if(b&&b.isObject3D)return b;let o=null;r.traverse(q=>{if(!o&&q.isBone&&(q.name===b||q.name.toLowerCase().endsWith(String(b).toLowerCase())))o=q});if(!o)throw new Error('osso não encontrado: '+b);return o};
export class MetalMaskController{
 constructor(root,{bone='Head',upper,jaw,inner=null,material,pivot=[0,0,0],matrix=null,maxAngle=.30,speed=16}={}){
  this.root=root;this.bone=achaOsso(root,bone);this.max=maxAngle;this.vel=speed;this.alvo=0;this.valor=0;
  const m=material||MetalMaskController.aco(),malha=(g,mt,n)=>{const q=g.isMesh?g:new T.Mesh(g,mt);q.name=n;q.castShadow=q.receiveShadow=true;return q};
  // espaço: leva a peça da pose de repouso para o osso; ajuste: posição e escala finas, por cima
  this.espaco=new T.Group();if(matrix){this.espaco.matrixAutoUpdate=false;this.espaco.matrix.copy(matrix)}
  this.group=new T.Group();this.group.name='mascara';this.espaco.add(this.group);this.bone.add(this.espaco);
  this.upperMask=malha(upper,m,'upperMask');this.group.add(this.upperMask);
  this.eixo=new T.Group();this.eixo.position.set(...pivot);this.group.add(this.eixo);
  this.jawMesh=malha(jaw,m,'jawMesh');this.jawMesh.position.set(...pivot).negate();this.eixo.add(this.jawMesh);
  if(inner){this.innerMesh=malha(inner,m,'innerMesh');this.innerMesh.castShadow=false;this.group.add(this.innerMesh)}
 }
 setOffset({x=0,y=0,z=0,scale=1,rx=0,ry=0,rz=0}={}){this.group.position.set(x,y,z);this.group.rotation.set(rx,ry,rz);this.group.scale.setScalar(scale);return this}
 // 0 fechada, 1 toda aberta; o caminho é feito aos poucos em update
 setJawOpen(q){this.alvo=Math.min(1,Math.max(0,q||0));return this}
 update(dt){this.valor+=(this.alvo-this.valor)*(1-Math.exp(-this.vel*dt));this.eixo.rotation.x=this.valor*this.max}
 dispose(){this.bone.remove(this.espaco)}
 // sem um lugar para refletir, metal fica preto: só cria se a cena ainda não tiver
 static ambiente(renderer,cena){if(!cena.environment){const p=new T.PMREMGenerator(renderer),r=new RoomEnvironment();cena.environment=p.fromScene(r,.04).texture;r.dispose?.();p.dispose()}return cena.environment}
 static aco({normalMap=null,roughnessMap=null}={}){return new T.MeshStandardMaterial({color:0x9a9da2,metalness:.95,roughness:roughnessMap?1:.32,normalMap,roughnessMap})}
 // corta uma malha em cima e mandíbula pela linha f(x,y,z)=0 (negativo é mandíbula), com espessura na borda
 static separa(g,f,{filtro=()=>true,extra='aP',grossura=.005,sombra=(a)=>a}={}){
  const P=g.attributes.position,N=g.attributes.normal,A=g.attributes[extra],I=g.index.array,na=A?A.itemSize:0,L=[0,1].map(()=>({m:new Map(),p:[],n:[],a:[],i:[]})),F=new Float32Array(P.count);for(let i=0;i<P.count;i++)F[i]=f(P.getX(i),P.getY(i),P.getZ(i));
  const pega=i=>({k:i,p:[P.getX(i),P.getY(i),P.getZ(i)],n:[N.getX(i),N.getY(i),N.getZ(i)],a:A?Array.from({length:na},(_,j)=>A.array[i*na+j]):[],f:F[i]}),meio=(a,b)=>{const t=a.f/(a.f-b.f),l=(u,v)=>u.map((x,j)=>x+(v[j]-x)*t);return{k:a.k<b.k?a.k+'_'+b.k:b.k+'_'+a.k,p:l(a.p,b.p),n:l(a.n,b.n),a:a.a.map((x,j)=>j===0?x:Math.round(x+(b.a[j]-x)*t)),f:0}};
  const poe=(o,v)=>{let q=o.m.get(v.k);if(q==null){q=o.p.length/3;o.m.set(v.k,q);o.p.push(...v.p);o.n.push(...v.n);o.a.push(...v.a)}return q},junta=(o,V)=>{for(let j=1;j<V.length-1;j++)o.i.push(poe(o,V[0]),poe(o,V[j]),poe(o,V[j+1]))};const resto=[],corte=[];
  for(let t=0;t<I.length;t+=3){if(!filtro(I[t])){resto.push(I[t],I[t+1],I[t+2]);continue}const v=[pega(I[t]),pega(I[t+1]),pega(I[t+2])],n=v.filter(q=>q.f<0).length;if(!n||n===3){junta(L[n?1:0],v);continue}const C=[],B=[],X=[];for(let j=0;j<3;j++){const a=v[j],b=v[(j+1)%3];(a.f<0?B:C).push(a);if(a.f<0!==b.f<0){const q=meio(a,b);C.push(q);B.push(q);X.push(q)}}junta(L[0],C);junta(L[1],B);corte.push(X)}
  for(const[a,b]of corte)for(const s of[0,1]){const o=L[s],d=q=>q.p.map((x,j)=>x-q.n[j]*grossura),i=o.p.length/3,A_=[a.p,b.p,d(a),d(b)],u=[0,1,2].map(j=>b.p[j]-a.p[j]),w=[0,1,2].map(j=>A_[2][j]-a.p[j]);let n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]];const l=Math.hypot(...n)||1;n=n.map(x=>x/l);const c=(f(a.p[0]+n[0]*.004,a.p[1]+n[1]*.004,a.p[2]+n[2]*.004)<0)===(s===1)?1:-1;if(c>0)n=n.map(x=>-x);for(let q=0;q<4;q++){o.p.push(...A_[q]);o.n.push(...n);o.a.push(...sombra((q%2?b:a).a.slice(),q>1))}o.i.push(...(c>0?[i,i+2,i+1,i+1,i+2,i+3]:[i,i+1,i+2,i+1,i+3,i+2]))}
  const feito=o=>{const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(o.p,3));q.setAttribute('normal',new T.Float32BufferAttribute(o.n,3));if(A)q.setAttribute(extra,new T.BufferAttribute(new A.array.constructor(o.a),na,A.normalized));q.setIndex(o.i);q.computeBoundingSphere();return q};
  const r=new T.BufferGeometry();for(const k in g.attributes)r.setAttribute(k,g.attributes[k]);r.setIndex(resto);return{upper:feito(L[0]),jaw:feito(L[1]),resto:r}}
 // forro preto fosco: a mesma pele, um pouco para dentro, só atrás dos olhos e da boca
 static forro(g,{filtro,fundo,extra='aP',valor=[7,255,0,255]}){const P=g.attributes.position,N=g.attributes.normal,I=g.index.array,m=new Map(),p=[],n=[],a=[],ix=[],vai=i=>{let q=m.get(i);if(q==null){q=p.length/3;m.set(i,q);const x=P.getX(i),y=P.getY(i),z=P.getZ(i),e=fundo(x,y,z);p.push(x-N.getX(i)*e*.3,y,z-e);n.push(N.getX(i),N.getY(i),N.getZ(i));a.push(...valor)}return q};for(let t=0;t<I.length;t+=3)if(filtro(I[t],P)&&filtro(I[t+1],P)&&filtro(I[t+2],P))ix.push(vai(I[t]),vai(I[t+1]),vai(I[t+2]));const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(p,3));q.setAttribute('normal',new T.Float32BufferAttribute(n,3));q.setAttribute(extra,new T.BufferAttribute(new Uint8Array(a),4));q.setIndex(ix);q.computeBoundingSphere();return q}
}
