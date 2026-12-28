exec(open('testes/tf.py').read())
ev('void G.capOD(0)')
n=0
for i in range(34):
    t0=time.time();r=roda(1.5);print(i,round(time.time()-t0,1),r)
    if r['esc']: ev('G.OD.esc_(0)')
    if not r['film']: break
    shot('d'+chr(97+i%26)+str(i//26))
