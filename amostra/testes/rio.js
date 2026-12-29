// rio da história com ondas: QUEM=voo,queda,andar  HORA=manha|sol|chuva
const h=process.env.HORA||'manha';await J(async h=>{document.getElementById('ini').style.display='none';document.body.classList.add('jogo');__A.MENU.on=0;await __A.vale();__A.lugar(3,h);window.rio=z=>10+38*Math.sin(z*.0115+.9)+14*Math.sin(z*.027+2)},h);
const poe=(z,y,est,dz)=>J(([z,y,est,dz])=>{const{H,CAM}=__A;H.cam=H.livre=H.pose=null;H.p.set(rio(z),(__A.VA.niv||0)+y,z);H.v.set(0,0,0);H.est=est;H.semAuto=est==='voo'?0:1;CAM.yaw=dz>0?Math.PI:0;CAM.pit=.42;CAM.ini=0;CAM.solto=-99;zera()},[z,y,est,dz]);
for(const n of(process.env.QUEM||'voo,queda,andar').split(',')){
 if(n==='voo'){await poe(20,2.2,'voo',1);await J(()=>{const{H,CAM,VA}=__A;for(let i=0;i<50;i++){const z=H.p.z;H.v.set((rio(z+1)-rio(z))*22+(rio(z)-H.p.x)*4,0,22);H.p.y=VA.niv+1.1;CAM.solto=-99;CAM.pit=.55;passa(1)}});log('ondas',await J(()=>[__A.ON.on,__A.ON.nE,__A.uOn.uJ.value.toArray()].join(' ')));await foto('voo')}
 if(n==='queda'){await poe(60,16,'ar',1);log('caiu',await J(()=>{const{H,E}=__A;let i=0;for(;i<120&&!(H.agua>0);i++){H.est='ar';E.desce=1;if(H.v.y>-22)H.v.y-=1.5;passa(1)}E.desce=0;for(let k=0;k<12;k++){__A.CAM.pit=.7;__A.CAM.solto=-99;passa(1)}return[i,H.p.y,H.agua,__A.ON.nE].join(' ')}));await foto('queda');await passa(18);await foto('aneis')}
 if(n==='andar'){await poe(90,0,'chao',1);await J(()=>{__A.E.y=.6;for(let i=0;i<60;i++){__A.CAM.solto=-99;__A.CAM.pit=.6;passa(1)}__A.E.y=0});await foto('andar')}}

