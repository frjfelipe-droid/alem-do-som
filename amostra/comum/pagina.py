# junta fontes e pedaços comuns numa página: python3 pagina.py entrada saida
import base64,os,sys
A=os.path.dirname(os.path.abspath(__file__));s=open(sys.argv[1]).read()
for m,f in(('/*HEROIS*/','herois.css'),('<!--HEROIS_BT-->','herois_bt.html'),('<!--HEROIS-->','herois.html'),('/*FAIXA*/','faixa.css')):s=s.replace(m,open(os.path.join(A,f)).read().strip())
for k in('500','700'):s=s.replace('FONTE'+k,'data:font/woff2;base64,'+base64.b64encode(open(f'{A}/../../fonte/libs/saira-semi-condensed-latin-{k}-normal.woff2','rb').read()).decode())
open(sys.argv[2],'w').write(s)
