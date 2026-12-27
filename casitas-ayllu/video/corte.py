import subprocess
# (video, inicio, duracion original, velocidad)
K=1.3
S=[(v,a,d,K) for v,a,d in [('IMG_4583',3.0,4.2),('IMG_4584',6.75,5.4),('IMG_4584',14.4,3.5),
   ('IMG_4583',9.2,3.8),('IMG_4583',13.0,3.0),('IMG_4592',0.0,6.8),('IMG_4583',6.0,3.2)]]
X=0.35
def run(*a): subprocess.run(['ffmpeg','-v','error','-y',*a],check=True)
import os,sys
D=[]
for i,(v,a,d,k) in enumerate(S):
    if '--solo-final' in sys.argv:
        D.append(float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f's{i}.mp4'])));continue
    run('-ss',str(a),'-t',str(d),'-i',f'vid/{v}.mov','-vf','vidstabdetect=shakiness=7:accuracy=15:result=t%d.trf'%i,'-f','null','-')
    run('-ss',str(a),'-t',str(d),'-i',f'vid/{v}.mov','-an','-vf',
        f'vidstabtransform=input=t{i}.trf:smoothing=30:zoom=2:optzoom=1:interpol=bicubic,unsharp=5:5:0.4,setpts=(PTS-STARTPTS)/{k},fps=30,scale=1080:1920:flags=lanczos,setsar=1,format=yuv420p',
        '-c:v','libx264','-preset','fast','-crf','16',f's{i}.mp4')
    D.append(float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f's{i}.mp4'])))
args=[]
for i in range(len(S)): args+=['-i',f's{i}.mp4']
f=''.join(f'[{i}:v]settb=AVTB,setpts=PTS-STARTPTS[v{i}];' for i in range(len(S)))
last='v0';t=D[0]
for i in range(1,len(S)):
    f+=f'[{last}][v{i}]xfade=transition=fade:duration={X}:offset={t-X:.3f}[x{i}];';last=f'x{i}';t+=D[i]-X
f+=f'[{last}]eq=contrast=1.04:saturation=1.06:gamma=1.06,colorbalance=rm=.025:bm=-.025,vignette=PI/9,noise=c0s=9:c0f=t+u[g];[g][{len(S)}:v]overlay=0:0,fade=t=in:d=0.4,fade=t=out:st={t-0.8:.3f}:d=0.8,format=yuv420p[out]'
args+=['-i','marca.png']
run(*args,'-filter_complex',f,'-map','[out]','-an','-c:v','libx264','-preset','slow','-crf','23','-maxrate','4800k','-bufsize','9600k','-movflags','+faststart','casita.mp4')
print(round(t,1))
