export P=fi RES=1600x680 ESC=1 CADA=1 FPS=25 SG=1400 T=$1
until ! pgrep -f "tr/final.sh" >/dev/null; do sleep 4; done
FF=30 ALVO='juntas das pernas' ESP=1 DUR=1.8 POR='A.H.semMarca=1;const L=A.VESPAS.filter(e=>e.tipo==="bomba"&&!e.morto),c=[0,0,0];for(const e of L){c[0]+=e.p.x/L.length;c[1]+=e.p.y/L.length;c[2]+=e.p.z/L.length}const w=-1.2+i*.006,h=A.chaoEm(c[0]+Math.sin(w)*17,c[2]+Math.cos(w)*17,99).h;A.fixa=[c[0]+Math.sin(w)*17,h+2.2,c[2]+Math.cos(w)*17,c[0],c[1]+2.5,c[2]]' bash $T/x.sh ceifa2
