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
