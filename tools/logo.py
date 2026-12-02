import os,numpy as np,potrace
from PIL import Image
R=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
im=Image.open(os.path.join(R,'_ref','logo','crop4.png')).convert('L')
a=np.asarray(im)
ink=a<128
H,W=ink.shape
ys,xs=np.nonzero(ink);x0,x1,y0,y1=xs.min(),xs.max(),ys.min(),ys.max()
pl=potrace.Bitmap(~ink).trace(turdsize=12,turnpolicy=potrace.POTRACE_TURNPOLICY_MINORITY,alphamax=1.0,opticurve=True,opttolerance=0.2)
f=lambda v:f"{v:.1f}".rstrip('0').rstrip('.')
ps=[]
for c in pl:
    s=c.start_point;d=[f"M{f(s.x)} {f(s.y)}"]
    for g in c.segments:
        d.append(f"L{f(g.c.x)} {f(g.c.y)}L{f(g.end_point.x)} {f(g.end_point.y)}" if g.is_corner else f"C{f(g.c1.x)} {f(g.c1.y)} {f(g.c2.x)} {f(g.c2.y)} {f(g.end_point.x)} {f(g.end_point.y)}")
    d.append('Z');ps.append(''.join(d))
p=''.join(ps);pad=6
vb=f"{x0-pad} {y0-pad} {x1-x0+2*pad} {y1-y0+2*pad}"
S=os.path.join(R,'site','img')
for nome,cor in (('selo.svg','#e9e4da'),('selo-escuro.svg','#0b0b0c')):
    open(os.path.join(S,nome),'w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}"><path fill="{cor}" fill-rule="evenodd" d="{p}"/></svg>')
print(vb,len(p))
# icones: selo claro sobre preto
m=Image.fromarray((ink*255).astype(np.uint8)).crop((x0,y0,x1,y1))
for n,fn in ((32,'favicon-32.png'),(180,'apple-touch.png'),(192,'icon-192.png')):
    big=Image.new('RGBA',m.size,(11,11,12,255));big.paste((233,228,218,255),(0,0),m)
    big=big.resize((int(n*.86),int(n*.86)),Image.LANCZOS);c=Image.new('RGBA',(n,n),(11,11,12,255));c.paste(big,((n-big.width)//2,(n-big.height)//2));c.save(os.path.join(S,fn))
