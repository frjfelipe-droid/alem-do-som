export P=fi RES=1600x680 ESC=1 CADA=1 FPS=25 SG=1400 T=$1 FF=43
until ! pgrep -f "tr/final.sh" >/dev/null; do sleep 4; done
{ echo "ANTES=$T/raj.js DUR=2.4 POR='A.H.semMarca=1' bash $T/x.sh raj"
echo "ANTES=$T/raj.js DUR=1.8 POR='A.H.semMarca=1;const e=window.EI||(window.EI=A.VESPAS.find(e=>e.modo===\"rajada\")),p=e.p,r=e.at.rv+.45;A.fixa=[p.x+Math.sin(r)*(5-i*.03),.7,p.z+Math.cos(r)*(5-i*.03),p.x,3.0,p.z]' bash $T/x.sh sentcu"; } | xargs -d '\n' -P 2 -I{} bash -c "{}"
