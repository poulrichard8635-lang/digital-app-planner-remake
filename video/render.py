import json,subprocess,sys
from PIL import Image,ImageDraw
W,out,total=sys.argv[1],sys.argv[2],float(sys.argv[3])
only=sys.argv[4].split(',') if len(sys.argv)>4 else None
FPS=30;SX,SY,SW,SH=272,260,1376,760
scenes=[s for s in json.load(open(W+'/scenes.json')) if not only or s['id'] in only]
load=lambda f:Image.open(f'{W}/{f}').convert('RGB')
def cursor(im,x,y,ring):
    d=ImageDraw.Draw(im,'RGBA')
    if ring is not None:
        r=14+ring*42;d.ellipse((x-r,y-r,x+r,y+r),outline=(217,86,111,int(255*(1-ring))),width=6)
    pts=[(0,0),(0,38),(10,29),(17,44),(25,40),(18,26),(31,26)]
    d.polygon([(x+a,y+b) for a,b in pts],fill=(255,255,255),outline=(43,36,64),width=3)
intro,end=(1.0,1.6) if total<20 else (2.4,3.0)
# share the remaining time between beats by their weight
weights=[b['hold'] for s in scenes for b in s['beats']]
unit=(total-intro-end)/sum(weights)
ff=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s','1920x1080','-r',str(FPS),'-i','-','-c:v','libx264','-preset','medium','-crf','20','-pix_fmt','yuv420p','-movflags','+faststart',out],stdin=subprocess.PIPE)
count=0;last=None
def put(im):
    global count,last
    ff.stdin.write(im.tobytes());count+=1;last=im
def card(name,secs):
    im=load(name+'.png');prev=last
    for i in range(round(secs*FPS)):
        put(Image.blend(prev,im,(i+1)/9) if prev and i<9 else im)
card('intro',intro)
pos=(1500,900);clock=intro
for s in scenes:
    bg=load(f"bg_{'short_' if total<20 else ''}{s['id']}.png");prev=last;k=0
    for b in s['beats']:
        shot=bg.copy();shot.paste(load(b['img']).resize((SW,SH),Image.LANCZOS),(SX,SY))
        start=round(clock*FPS);clock+=b['hold']*unit;n=round(clock*FPS)-start
        target=(SX+b['at'][0]*SW,SY+b['at'][1]*SH) if b['at'] else None
        travel=max(1,int(n*.6))
        for i in range(n):
            im=shot.copy()
            if target:
                t=min(1,i/travel);t=t*t*(3-2*t)
                x,y=pos[0]+(target[0]-pos[0])*t,pos[1]+(target[1]-pos[1])*t
                ring=(i-travel)/(n-travel) if b['click'] and i>=travel else None
                cursor(im,x,y,ring)
            else: cursor(im,*pos,None)
            if k<8 and prev: im=Image.blend(prev,im,(k+1)/8)
            put(im);k+=1
        if target: pos=target
card('end',total-count/FPS)
ff.stdin.close();ff.wait();print(out,count/FPS,'s')
