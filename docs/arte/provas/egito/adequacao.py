import re
P='/mnt/project-files/egito/'
def sub(s,a,b,n=1):
    assert s.count(a)>=1,a
    return s.replace(a,b,n)
def compose(s,cells,h):
    i=s.index(" const c=document.createElement('canvas');c.width=1400")
    j=s.index(" return c.toDataURL('image/png');",i)
    body=f" const c=document.createElement('canvas');c.width=1400;c.height={h};const g2=c.getContext('2d');g2.fillStyle='#1c2430';g2.fillRect(0,0,c.width,c.height);g2.font='bold 26px sans-serif';\n"
    for y,ch,call,title in cells:
        for k,(x,adj,lab) in enumerate([(2,'false','atual'),(702,'true','adequada')]):
            body+=f" ADJ={adj};g2.drawImage(...{call},{x},{y+44},696,{ch});g2.fillStyle='#fff';g2.fillText('{title}: {lab}',{x+12},{y+32});\n"
    return s[:i]+body+s[j:]
def adj(s): return sub(s," const W=cm.worldToScreen;"," const W=cm.worldToScreen;let ADJ=false;")
# ---- templo
s=adj(open(P+'templo-terracos.cjs').read())
s=sub(s,"const box=(x0,x1,y0,y1,h0,h1,c=S,o={})=>{const L=[Q(x0,y1,h0),Q(x1,y1,h0),Q(x1,y1,h1),Q(x0,y1,h1)],R=[Q(x1,y1,h0),Q(x1,y0,h0),Q(x1,y0,h1),Q(x1,y1,h1)];",
 "const box=(x0,x1,y0,y1,h0,h1,c=S,o={})=>{const k=ADJ&&o.stone?.17:0,L=[Q(x0,y1,h0),Q(x1,y1,h0),Q(x1-k,y1-k,h1),Q(x0+k,y1-k,h1)],R=[Q(x1,y1,h0),Q(x1,y0,h0),Q(x1-k,y0+k,h1),Q(x1-k,y1-k,h1)],kt=h=>k*(h-h0)/(h1-h0);")
s=sub(s,"const M=(s,h)=>Q(x0+s/EDGE_PX,y1,h),len","const M=(s,h)=>Q(Math.min(x1-kt(h),Math.max(x0+kt(h),x0+s/EDGE_PX)),y1-kt(h),h),len")
s=sub(s,"const M=(s,h)=>Q(x1,y1-s/EDGE_PX,h),len","const M=(s,h)=>Q(x1-kt(h),Math.min(y1-kt(h),Math.max(y0+kt(h),y1-s/EDGE_PX)),h),len")
s=sub(s,"if(o.top!==false)shape([Q(x0,y1,h1),Q(x1,y1,h1),Q(x1,y0,h1),Q(x0,y0,h1)]","if(o.top!==false)shape([Q(x0+k,y1-k,h1),Q(x1-k,y1-k,h1),Q(x1-k,y0+k,h1),Q(x0+k,y0+k,h1)]")
s=sub(s,"const a=Q(x,y,h0),c=Q(x,y,h1);beam","const k=ADJ?.17*(h1-h0)/(h1-h0+7):0,a=Q(x,y,h0),c=Q(x===x0?x+k:x-k,y===y0?y+k:y-k,h1);beam")
s=sub(s,"const flank=(x,y0,y1,h0,h1,n)=>{const R=(y,h)=>Q(x,y,h)","const flank=(x,y0,y1,h0,h1,n)=>{const R=(y,h)=>Q(x-(ADJ?.17*(h-h0)/(h1-h0):0),y,h)")
s=sub(s,"{ const F=(x,h)=>Q(x,-1.05,h);","{ const F=(x,h)=>Q(x,-1.05-(ADJ?.17*(h-63)/33:0),h);")
s=compose(s,[(0,620,"shot(0,2.6,696,620,55)",'Templo')],668)
open('adq/templo.cjs','w').write(s)
# ---- piramides
s=adj(open(P+'piramides-padrao.cjs').read())
s=sub(s,"  gateAt(F,0,big?19:14,hp-(big?15:12),{stone:'#c79a55',wood:'#7a4a24',trim:TEAL});",
"""  if(!ADJ)gateAt(F,0,big?19:14,hp-(big?15:12),{stone:'#c79a55',wood:'#7a4a24',trim:TEAL});
  else{ const v=(big?19:14)/2,d=hp-(big?15:12),T=(a,b,c,e,h0,h1,col,w)=>shape([F(-a,h0),F(a,h0),F(b,h1),F(-b,h1)],col,null,w);
    T(v+5,v+3,0,0,0,d+2,'#c79a55',1.6);T(v+1.6,v-.2,0,0,0,d,TEAL,1);T(v,v-1.8,0,0,0,d-1.6,'#7a4a24',1.2);
    for(let i=-2;i<=2;i++)pen([F(i*v/3,0),F(i*v*.8/3,d-1.6)],'rgba(36,20,12,.55)',.7);pen([F(0,0),F(0,d-1.6)],'#24140c',1);
    for(const q of[.3,.68])pen([F(-v+1,d*q),F(v-1,d*q)],'#3c3a42',1.3);for(const sg of[-1,1])pen([F(sg*2.2,d*.46),F(sg*2.6,d*.46)],GOLD,1.8);
    // verga reta com cornija em gola
    T(v+3,v+3,0,0,d+2,d+5,S2,1.4);T(v+3,v+6,0,0,d+5,d+9,'#c79a55',1.4);for(let i=-3;i<=3;i++)pen([F(i*v/3.4,d+5.4),F(i*(v+3)/3.4,d+8.6)],[TEAL,RED][(i+3)%2],1.6);
  }""")
s=compose(s,[(0,520,"shot(true,5,1.7,696,520,70)",'Pirâmide grande'),(564,470,"shot(true,3,2.2,696,470,40)",'Pirâmide pequena')],1078)
open('adq/piram.cjs','w').write(s)
# ---- casa e colosso
s=adj(open(P+'casa-colosso-v4.cjs').read())
# salao com paredes inclinadas
s=sub(s,"up=lo.map(p=>Q(p[0],p[1],h1));","up=lo.map(p=>{const bt=(ADJ&&c===MUD&&h0===0)?.11:0;return Q(p[0]+(p[0]>(x0+x1)/2?-bt:bt),p[1]+(p[1]>(y0+y1)/2?-bt:bt),h1);});")
s=sub(s,"{ const M=(t,h)=>Q(-1.07+t/EDGE_PX,-.35,h);","{ const M=(t,h)=>Q(-1.07+t/EDGE_PX,-.35-(ADJ?.11*h/54:0),h);")
s=sub(s,"const R=(t,h)=>Q(1.27,-.55-t/EDGE_PX,h);","const R=(t,h)=>Q(1.27-(ADJ?.11*h/54:0),-.55-t/EDGE_PX,h);")
s=sub(s,"{ const F=(x,h)=>Q(x,-.35,h),G_=g();","{ const F=(x,h)=>Q(x,-.35-(ADJ?.11*h/54:0),h),G_=g();")
s=sub(s,"const dx=-.28,","const dx=ADJ?0:-.28,")
s=sub(s,"const c=F(-.28,42);","const c=F(ADJ?0:-.28,42);")
s=sub(s,"for(const x of[-.92]){","for(const x of(ADJ?[]:[-.92])){")
s=sub(s,"{ const cy_=.82,x0=.36,top=18;","{ const cy_=ADJ?.12:.82,x0=ADJ?.7:.36,top=ADJ?13:18,hw=ADJ?.19:.24,ex=ADJ?1.5:1.52;")
s=sub(s,"box(x0-.04,1.52,cy_-.24,cy_+.24,","box(x0-.04,ex,cy_-hw,cy_+hw,")
s=sub(s,"pen([Q(x0-.04,cy_+.24,h),Q(1.52,cy_+.24,h),Q(1.52,cy_-.24,h)]","pen([Q(x0-.04,cy_+hw,h),Q(ex,cy_+hw,h),Q(ex,cy_-hw,h)]")
s=sub(s,"const G_=g(),U=1.04,","const G_=g(),U=ADJ?.55:1.04,")
s=s.replace("'#050307'","(ADJ?INK:'#050307')").replace("'#060409'","(ADJ?INK:'#060409')")
s=sub(s,"if(w){","if(w){") if False else s
# Colosso: contorno unico
s=sub(s,"const solid=(parts,cols,cut=0,line=INK,w=1.3)=>{","const solid=(parts,cols,cut=0,line=INK,w=1.3)=>{if(ADJ){line=INK;w=1;}")
s=sub(s,"blob(kilt,1.3,0,0,1,SOFT)","blob(kilt,ADJ?1:1.3,0,0,1,ADJ?INK:SOFT)")
s=s.replace("G_.lineWidth=2.6;G_.stroke();}","G_.lineWidth=ADJ?2:2.6;G_.stroke();}")
s=compose(s,[(0,620,"shot(0,3,696,620,45)",'Casa de embalsamar'),(664,620,"shot(1,3,696,620,70)",'Colosso')],1328)
open('adq/casa.cjs','w').write(s)
# ---- obelisco (sem mudança)
s=open(P+'obelisco.cjs').read()
i=s.index(" const c=document.createElement('canvas');c.width=1400");j=s.index(" return c.toDataURL('image/png');",i)
s=s[:i]+" const c=document.createElement('canvas');c.width=1400;c.height=664;const g2=c.getContext('2d');g2.fillStyle='#1c2430';g2.fillRect(0,0,c.width,c.height);g2.font='bold 26px sans-serif';g2.fillStyle='#fff';g2.fillText('Obelisco: já está dentro, não muda',14,32);g2.drawImage(...shot(false,2.8,696,620,85),352,44,696,620);\n"+s[j:]
open('adq/obel.cjs','w').write(s)
