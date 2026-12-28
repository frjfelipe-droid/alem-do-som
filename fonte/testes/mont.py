import cv2,sys,numpy as np
o,c,*f=sys.argv[1:];c=int(c);I=[cv2.imread(x) for x in f]
while len(I)%c:I.append(np.zeros_like(I[0]))
cv2.imwrite(o,np.vstack([np.hstack(I[i:i+c]) for i in range(0,len(I),c)]))
