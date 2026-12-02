import os,sys,subprocess,io,json,shutil,tempfile
from PIL import Image,ImageFilter
R=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0,os.path.join(R,'_ref'));from obras import OBRAS
F=os.path.join(R,'_ref','ig','fotos');V=os.path.join(R,'_ref','ig','videos');S=os.path.join(R,'site')
RE=os.path.expanduser('~/Documents/L R G Z/Ferramentas/ferramentas/realesrgan')
TMP=tempfile.mkdtemp()
def up(im):
    if im.width>=1000: return im
    a=os.path.join(TMP,'a.png');b=os.path.join(TMP,'b.png');im.save(a)
    subprocess.run([os.path.join(RE,'realesrgan-ncnn-vulkan.exe'),'-i',a,'-o',b,'-n','realesrgan-x4plus','-m',os.path.join(RE,'models')],capture_output=True)
    o=Image.open(b).convert('RGB');return o.resize((o.width//2,o.height//2),Image.LANCZOS)
def load(src):
    if src.startswith('v:'):
        f,t=src[2:].split('@')
        b=subprocess.run(['ffmpeg','-v','error','-ss',t,'-i',os.path.join(V,f),'-frames:v','1','-f','image2pipe','-vcodec','png','-'],capture_output=True).stdout
        return Image.open(io.BytesIO(b)).convert('RGB')
    return Image.open(os.path.join(F,src)).convert('RGB')
def crop45(im,fy,fx=.5):
    W,H=im.size
    if W/H>0.8: w=int(H*.8);x=int((W-w)*fx);return im.crop((x,0,x+w,H))
    h=int(W/0.8);y=int(max(0,min(H-h,H*fy-h/2)));return im.crop((0,y,W,y+h))
def save(im,path,size,q=82):
    os.makedirs(os.path.dirname(path),exist_ok=True)
    im.resize(size,Image.LANCZOS).save(path,'WEBP',quality=q,method=6)
def run_obras():
    out=[]
    for i,(src,tema,tit,fy) in enumerate(OBRAS,1):
        im=up(crop45(load(src),fy))
        n=f'{i:02d}'
        save(im,os.path.join(S,'img','p',n+'.webp'),(720,900),80)
        save(im,os.path.join(S,'img','g',n+'.webp'),(1080,1350),84)
        out.append({'n':n,'t':tema,'titulo':tit})
        print(n,tit,flush=True)
    open(os.path.join(S,'js','obras.js'),'w',encoding='utf-8').write('window.OBRAS='+json.dumps(out,ensure_ascii=False)+';\n')

def run_prova():
    D=os.path.join(R,'_ref','ig','destaques')
    pares=[('retratos/02.jpg',150,'fp1'),('retratos/09.jpg',120,'fp2'),('retratos/11.jpg',150,'fp3'),('retratos/01.jpg',0,'fp4'),
           ('antes-depois/05.jpg',60,'ad1'),('antes-depois/06.jpg',0,'ad2'),('antes-depois/07.jpg',0,'ad3'),('antes-depois/09.jpg',100,'ad4'),('antes-depois/13.jpg',0,'ad5'),('antes-depois/04.jpg',0,'ad6')]
    for f,y,n in pares:
        im=Image.open(os.path.join(D,f)).convert('RGB');W=im.width;h=int(W/0.8)
        save(im.crop((0,y,W,y+h)),os.path.join(S,'img','prova',n+'.webp'),(960,1200),84)
    F2=os.path.join(R,'_ref','ig','fotos')
    a=Image.open(os.path.join(F2,'112_DKcG4MBga7p_4.jpg')).convert('RGB');save(crop45(a,.5),os.path.join(S,'img','sobre.webp'),(960,1200),84)
    b=Image.open(os.path.join(F2,'112_DKcG4MBga7p_1.jpg')).convert('RGB');save(crop45(b,.5),os.path.join(S,'img','estudio.webp'),(960,1200),84)
    c=Image.open(os.path.join(F2,'112_DKcG4MBga7p_7.jpg')).convert('RGB');W,H=c.size;save(c.crop((0,int(H*.1),W,int(H*.1)+int(W*.8))),os.path.join(S,'img','premio.webp'),(1000,800),84)
    p=Image.open(os.path.join(S,'img','hero-poster.webp')).convert('RGB');og=Image.new('RGB',(1200,630),(11,11,12));p.thumbnail((504,630));og.paste(p,(1200-504-60,0));og.save(os.path.join(S,'img','og.jpg'),quality=86)

if __name__=='__main__':
    run_prova() if "prova" in sys.argv else run_obras()
