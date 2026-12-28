# um capítulo inteiro: CAP=3 PREF=x_ python3 testes/t.py 640x360 testes/cap.py
exec(open('testes/pil.py').read())
pilot(int(os.environ['CAP'])-1,float(os.environ.get('SEG','260')),float(os.environ.get('PASSO','2')),os.environ.get('PREF','d'),0,bool(os.environ.get('RAPIDO')),70,int(os.environ.get('ESC','0')))
