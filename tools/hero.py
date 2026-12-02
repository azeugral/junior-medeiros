# Monta o filme do hero: 8 peças prontas (trechos sem texto), recorte 4:5, dissolve 0,5 s, grade fria.
import subprocess,os,json
R=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
V=os.path.join(R,'_ref','ig','videos');T=os.path.join(R,'_ref','hero');O=os.path.join(R,'site','video')
D=2.8;X=0.5
SEG=[ # arquivo, início, foco-x (0..1), título, local
 ('035_Dbboe0jv2HA.mp4',13.0,.5,'Indígena com cocar','Braço'),
 ('006_Dfxt_aTvoyz.mp4',2.2,.5,'Onça','Panturrilha'),
 ('023_DdKiscdv1fG.mp4',6.6,.5,'Nossa Senhora','Antebraço'),
 ('051_DYdclxnt9DY.mp4',6.2,.5,'Olho com arabescos','Braço · reforma'),
 ('002_DgTVblHPNa9.mp4',8.0,.5,'Lince com flores','Peito'),
 ('024_DdFSxk7FC22_2.mp4',0.4,.5,'Águia','Braço'),
 ('019_Dd2Ir5NN-rj.mp4',12.2,.5,'Jesus','Peito e ombro'),
 ('022_DdPJuY-PfEb.mp4',9.0,.5,'Lobo e runas','Antebraço'),
]
W,H=864,1080
parts=[]
for i,(f,s,fx,_,_) in enumerate(SEG):
    out=os.path.join(T,f'seg{i}.mp4')
    vf=(f"scale=-2:{H}:flags=lanczos,crop='if(gt(iw,{W}),{W},iw)':'ih':'(iw-ow)*{fx}':0,"
        f"scale={W}:-2:flags=lanczos,crop={W}:{H},"
        "eq=saturation=0.32:contrast=1.06:brightness=-0.015,unsharp=5:5:0.45,fps=30,format=yuv420p")
    subprocess.run(['ffmpeg','-v','error','-y','-ss',str(s),'-t',str(D+X),'-i',os.path.join(V,f),'-vf',vf,'-an','-c:v','libx264','-crf','16','-preset','slow',out],check=True)
    parts.append(out)
# xfade em cadeia + volta ao início para o loop emendar
inp=[];[inp.extend(['-i',p]) for p in parts+[parts[0]]]
n=len(parts)+1;fc=[];last='[0:v]';off=0
for k in range(1,n):
    off+=D
    lab=f'[x{k}]';fc.append(f"{last}[{k}:v]xfade=transition=fade:duration={X}:offset={off}{lab}");last=lab
total=D*len(parts)
fc.append(f"{last}trim=start={X}:duration={total},setpts=PTS-STARTPTS[o]")
for nome,crf,w in (('hero.mp4',25,W),('hero-m.mp4',27,640)):
    subprocess.run(['ffmpeg','-v','error','-y',*inp,'-filter_complex',';'.join(fc)+(f';[o]scale={w}:-2:flags=lanczos[z]' if w!=W else ';[o]null[z]'),'-map','[z]','-an','-c:v','libx264','-profile:v','high','-crf',str(crf),'-preset','slow','-movflags','+faststart','-pix_fmt','yuv420p',os.path.join(O,nome)],check=True)
subprocess.run(['ffmpeg','-v','error','-y','-ss','0.3','-i',os.path.join(O,'hero.mp4'),'-frames:v','1','-c:v','libwebp','-quality','82',os.path.join(R,'site','img','hero-poster.webp')],check=True)
# tabela de legendas (início de cada peça no filme, já descontado o trim)
cap=[{'t':round(max(0,i*D-X/2),2),'titulo':s[3],'local':s[4]} for i,s in enumerate(SEG)]
open(os.path.join(R,'site','js','hero-legendas.js'),'w',encoding='utf-8').write('window.HERO='+json.dumps({'dur':total,'pecas':cap},ensure_ascii=False)+';\n')
print('ok',total)
