"""Helpers for writing job.json specs in Python (scene bodies for src/jobs/types.ts).
Usage: from h import *  (run with PYTHONPATH=scripts/job)"""
import json
def S(key,script,source,chrome,body): return {"key":key,"script":script,"source":source,"chrome":chrome,"body":body}
def stack(*w,gap=30): return {"type":"stack","gap":gap,"widgets":list(w)}
def pict(h,at,items): return {"t":"pict","height":h,"at":at,"items":items}
def big(t,sub,at,size=150): return {"t":"bigtext","text":t,"sub":sub,"at":at,"size":size}
def chk(*rows): return {"t":"checklist","rows":[{"text":a,"sub":b,"state":c,"at":d} if b else {"text":a,"state":c,"at":d} for a,b,c,d in rows]}
def _opt(d,**k):
    for a,b in k.items():
        if b is not None and b is not False: d[a]=b
    return d
def bd(x,y,t,at,r=54,**k): return _opt({"k":"badge","x":x,"y":y,"label":t,"r":r,"at":at},**k)
def lb(x,y,t,at,tone=None,size=26,color=None): return _opt({"k":"label","x":x,"y":y,"text":t,"at":at,"size":size},tone=tone,color=color)
def ln(x1,y1,x2,y2,at,tone=None,arrow=True,dur=26,flow=False): return _opt({"k":"link","x1":x1,"y1":y1,"x2":x2,"y2":y2,"at":at,"dur":dur,"arrow":arrow,"flow":flow},tone=tone)
def line(x1,y1,x2,y2,at,tone=None,until=None): return _opt({"k":"line","x1":x1,"y1":y1,"x2":x2,"y2":y2,"at":at},tone=tone,until=until)
def xx(x,y,at,s=1.2): return {"k":"x","x":x,"y":y,"s":s,"at":at}
def pr(x,y,at,label=None,s=1.1,**k): return _opt({"k":"person","x":x,"y":y,"s":s,"at":at},label=label,**k)
def bl(x,y,at,w=170,label=None,dashed=False,fade=None): return _opt({"k":"building","x":x,"y":y,"w":w,"at":at},label=label,dashed=dashed,fade=fade)
def doc(x,y,at,w=110,lines=3,label=None,**k): return _opt({"k":"doc","x":x,"y":y,"w":w,"lines":lines,"at":at},label=label,**k)
def plane(x,y,at,s=1.0,rot=None,tone=None,move=None): return _opt({"k":"plane","x":x,"y":y,"s":s,"at":at},rot=rot,tone=tone,move=move)
def ship(x,y,at,s=1.0,tone=None,label=None,move=None): return _opt({"k":"ship","x":x,"y":y,"s":s,"at":at},tone=tone,label=label,move=move)
def bx(x,y,w,h,t,at,sub=None,dashed=False,tone=None,size=None,slam=False,white=False,tilt=None,move=None,rot=None):
    return _opt({"k":"box","x":x,"y":y,"w":w,"h":h,"text":t,"at":at},sub=sub,dashed=dashed,tone=tone,size=size,slam=slam,white=white,tilt=tilt,move=move,rot=rot)
def orbit(at,dotAt,lap,cx=438,cy=300,r=170,nr=62,**k):
    d={"k":"orbit","cx":cx,"cy":cy,"r":r,"nr":nr,"nodes":["TECH","AI","DATACENTER","CHIP"],"at":at,"dotAt":dotAt,"lapSec":lap}; d.update(k); return d
def coin(x1,y1,x2,y2,at,dur=28,backAt=None,hollow=False,label=None): return _opt({"k":"coin","x1":x1,"y1":y1,"x2":x2,"y2":y2,"at":at,"dur":dur},backAt=backAt,hollow=hollow,label=label)
def bar(x,y,w,h,at,label=None,tone=None,anim=None,dur=20): return _opt({"k":"bar","x":x,"y":y,"w":w,"h":h,"at":at,"dur":dur},label=label,tone=tone,anim=anim)
def bolt(x,y,at,s=1.0,redAt=None): return _opt({"k":"bolt","x":x,"y":y,"s":s,"at":at},redAt=redAt)
def graph(x,y,w,h,at,dur=60,dropAt=None,down=False): return _opt({"k":"graph","x":x,"y":y,"w":w,"h":h,"at":at,"dur":dur},dropAt=dropAt,down=down)
def scale(x,y,at,left,right,w=600,tiltAt=None): return _opt({"k":"scale","x":x,"y":y,"w":w,"at":at,"leftLabel":left,"rightLabel":right},tiltAt=tiltAt)
def write(job_id,parts,path):
    json.dump({"id":job_id,"parts":parts},open(path,'w'),ensure_ascii=False,indent=1)

def shape(pts,at,tone=None,dashed=False): return _opt({"k":"shape","pts":[[round(a,1),round(b,1)] for a,b in pts],"at":at},tone=tone,dashed=dashed)
CUBA=[(-84.95,21.85),(-84.4,22.35),(-83.5,22.9),(-82.8,23.05),(-82.36,23.14),(-81.5,23.12),(-81.15,23.15),(-80.0,23.0),(-79.2,22.55),(-78.2,22.35),(-77.5,21.95),(-76.8,21.6),(-76.2,21.15),(-75.5,21.0),(-74.9,20.7),(-74.2,20.25),(-74.13,20.2),(-74.7,19.95),(-75.6,19.9),(-75.83,19.98),(-76.8,19.9),(-77.7,19.85),(-77.3,20.6),(-78.0,21.3),(-78.8,21.6),(-79.7,21.85),(-80.4,22.0),(-81.1,22.1),(-82.0,22.2),(-83.0,22.2),(-84.0,21.9)]
FLORIDA=[(-82.2,27.6),(-81.9,26.5),(-81.1,25.2),(-80.4,25.1),(-80.13,25.8),(-80.0,26.7),(-80.05,27.6)]
class Proj:
    """lon/lat -> canvas px for pict maps: x=(lon-lon0)*sx+x0, y=(lat1-lat)*sy+y0"""
    def __init__(s,lon0,lat1,sx,sy,x0=0,y0=0): s.lon0,s.lat1,s.sx,s.sy,s.x0,s.y0=lon0,lat1,sx,sy,x0,y0
    def __call__(s,lon,lat): return ((lon-s.lon0)*s.sx+s.x0,(s.lat1-lat)*s.sy+s.y0)
    def poly(s,pts): return [s(a,b) for a,b in pts]
