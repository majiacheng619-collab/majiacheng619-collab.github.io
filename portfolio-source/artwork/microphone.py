"""Original microphone study. Blender 4.3: blender -b -t 2 -P microphone.py -- OUTPUT."""
import argparse,math,sys,time
from pathlib import Path
import bpy
from mathutils import Vector
from math import pi, sin, cos, sqrt
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from identity import POINTS
cli=argparse.ArgumentParser()
cli.add_argument('out',type=Path)
cli.add_argument('--samples',type=int,default=14)
cli.add_argument('--width',type=int,default=1200)
cli.add_argument('--frames',type=int,default=126)
cli.add_argument('--raw',action='store_true')
cli.add_argument('--first',type=int,default=0)
cli.add_argument('--step',type=int,default=1)
cli.add_argument('--stop',type=int,default=126)
args=cli.parse_args(sys.argv[sys.argv.index('--')+1:])
args.out.mkdir(parents=True,exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
s=bpy.context.scene
s.render.engine='CYCLES'
s.render.threads_mode='FIXED';s.render.threads=2
s.cycles.samples=args.samples
s.cycles.use_denoising=not args.raw
s.cycles.use_adaptive_sampling=False
s.cycles.max_bounces=3
s.cycles.diffuse_bounces=1
s.cycles.glossy_bounces=2
s.cycles.seed=12
s.render.resolution_x=args.width
s.render.resolution_y=args.width*2//3
s.render.resolution_percentage=100
s.render.image_settings.file_format='PNG'
s.render.image_settings.color_mode='RGB'
s.render.use_persistent_data=True
s.view_settings.view_transform='AgX'
s.view_settings.look='AgX - Medium High Contrast'
s.world=bpy.data.worlds.new('Black cyclorama')
s.world.use_nodes=True
s.world.node_tree.nodes['Background'].inputs[0].default_value=(.031,.031,.041,1)
s.world.node_tree.nodes['Background'].inputs[1].default_value=.6
s.render.film_transparent=True
scene=s.collection.objects

def group(label,parent=None,at=(0,0,0)):
 ob=bpy.data.objects.new(label,None);scene.link(ob)
 ob.parent=parent;ob.location=at
 return ob
base=group('Studio arm')
body=group('Tilt assembly',base)
body.rotation_euler.y=math.radians(-25)
def material(name,rgb,metal,rough,bump=0):
 m=bpy.data.materials.new(name);m.use_nodes=True
 nt=m.node_tree
 bs=nt.nodes['Principled BSDF']
 for slot,val in [('Base Color',(*rgb,1)),('Metallic',metal),('Roughness',rough)]:
  bs.inputs[slot].default_value=val
 if bump:
  grain=nt.nodes.new('ShaderNodeTexNoise')
  grain.inputs['Scale'].default_value=300
  grain.inputs['Detail'].default_value=2
  normal=nt.nodes.new('ShaderNodeBump')
  normal.inputs['Strength'].default_value=bump
  normal.inputs['Distance'].default_value=.0035
  nt.links.new(grain.outputs['Fac'],normal.inputs['Height'])
  nt.links.new(normal.outputs['Normal'],bs.inputs['Normal'])
 return m
ink=material('Graphite anodized aluminum',(.045,.048,.055),.84,.335,.19)
navy=material('Milled slate',(.036,.038,.046),.76,.34,.11)
rim=material('Burnished edges',(.22,.23,.25),.94,.23)
edge=material('Gunmetal',(.097,.10,.105),.94,.28)
grille=material('Stainless weave',(.204,.21,.22),.89,.36)
logo=material('Silk mark',(.58,.6,.64),.72,.4)
rubber=material('Damping seals',(.006,.007,.009),.15,.47)
foam=material('Capsule foam',(.002,.002,.002),.03,.76,.35)
def obj(label,mesh,parent,mat):
 o=bpy.data.objects.new(label,mesh);scene.link(o);o.parent=parent;mesh.materials.append(mat);return o
def surface(label,verts,faces,mat,parent=body,smooth=False,bevel=0):
 me=bpy.data.meshes.new(label)
 me.from_pydata(verts,[],faces);me.update()
 ob=obj(label,me,parent,mat)
 if smooth:me.polygons.foreach_set('use_smooth',[True]*len(faces))
 if bevel:
  b=ob.modifiers.new('Rounded edge','BEVEL');b.width=bevel;b.segments=4;b.harden_normals=True
  ob.modifiers.new('Face normals','WEIGHTED_NORMAL')
 return ob
def lathe(label,profile,mat,parent=body,axis='x',center=(0,0,0),n=144):
 verts=[];faces=[]
 for z,r in profile:
  for j in range(n):
   a=j*2*pi/n;x=r*cos(a);y=r*sin(a)
   verts.append((z,x,y) if axis=='x' else (y,z,x) if axis=='y' else (x,y,z))
 for k in range(0,(len(profile)-1)*n,n):
  for j in range(n):
   m=(j+1)%n;faces.append((k+j,k+m,k+m+n,k+j+n))
 faces.extend((tuple(range(n-1,-1,-1)),tuple(range(len(verts)-n,len(verts)))))
 ob=surface(label,verts,faces,mat,parent,True)
 ob.location=center
 return ob
def barrel(label,a,b,r,mat,parent=body,axis='x',center=(0,0,0),d=.012):
 d=min(d,(b-a)/2,r/3)
 return lathe(label,[(a,.7*r),(a,r-d),(a+d*.3,r-d*.28),(a+d,r),(b-d,r),(b-d*.3,r-d*.28),(b,r-d),(b,.7*r)],mat,parent,axis,center)
# Rear body, seams, threads and gaskets.
lathe('Back cap',[(-1.153,.2),(-1.153,.59),(-1.151,.623),(-1.14,.65),(-1.11,.679),(-1.07,.702),(-1.022,.715),(-.93,.723),(-.913,.72)],navy)
barrel('Upper seam',-.927,-.888,.712,rubber)
lathe('Main valve',[(-.896,.54),(-.896,.7),(-.891,.719),(-.879,.724),(.845,.761),(.881,.762),(.896,.756),(.904,.741)],ink)
barrel('Hairline',.89,.925,.742,rubber)
barrel('Collar',.92,1.078,.768,navy,d=.026)
barrel('Polished reveal',1.065,1.084,.758,rim,d=.005)
barrel('Lower seam',1.08,1.107,.746,rubber)
barrel('Threaded bezel',1.094,1.184,.765,ink)
barrel('Internal foam',1.174,2.62,.687,foam)
barrel('Grille lip',1.162,1.22,.758,edge,d=.018)
barrel('End cap',2.58,2.68,.765,navy,d=.027)
barrel('Front cut',2.664,2.686,.748,rim,d=.008)
# Rolled grille. The two sets of threads alternate above and below each crossing.
def paths(label,wires,r,mat,parent=body,closed=False):
 c=bpy.data.curves.new(label,'CURVE');c.dimensions='3D';c.bevel_depth=r;c.bevel_resolution=1
 c.resolution_u=1;c.twist_mode='MINIMUM'
 for pts in wires:
  line=c.splines.new('POLY');line.points.add(len(pts)-1)
  line.points.foreach_set('co',[a for v in pts for a in (*v,1)])
  line.use_cyclic_u=closed
 return obj(label,c,parent,mat)
R=.727;start=1.189;count=100;step=2*pi*R/count;wire=.0107
meridian=[];parallels=[]
for j in range(count):
 a=j*2*pi/count
 pts=[]
 for k in range(3*32+1):
  r=R+.0112*cos((j+k/3)*pi)
  pts.append((start+k*step/3,r*cos(a),r*sin(a)))
 meridian.append(pts)
for j in range(32):
 pts=[]
 for k in range(3*count):
  a=k/(3*count)*2*pi
  r=R-.0112*cos((j+k/3)*pi)
  pts.append((start+j*step,r*cos(a),r*sin(a)))
 parallels.append(pts)
paths('Longitudinal threads',meridian,wire,grille)
paths('Lateral threads',parallels,wire,grille,closed=True)
for j in range(4):
 a=pi*(.09+.5*j)
 verts=[(x,r*cos(a+d),r*sin(a+d)) for x in (1.17,2.62) for r in (.68,.762) for d in (-.088,.088)]
 surface('Spine',verts,[(0,1,3,2),(4,6,7,5),(0,2,6,4),(1,5,7,3),(2,3,7,6),(0,4,5,1)],ink,body,False,.009)
def cap(y,z):return 2.804-.265*(y*y+z*z)
lathe('Membrane',[(cap(r,0)-.034,r) for r in (.741,.716,.69,.62,.55,.47,.4,.34,.27,.15,.06,.02)],foam)
for direction in [1,-1]:
 lines=[]
 for j in range(-16,17):
  u=j*step;vmax=sqrt(max(0,.734**2-u*u))
  if vmax<.04:continue
  curve=[]
  for k in range(-int(vmax/step*3),int(vmax/step*3)+1):
   v=k*step/3
   y=(u+v)*.7071;z=direction*(v-u)*.7071
   curve.append((cap(y,z)+direction*.0112*cos((j+k/3)*pi),y,z))
  lines.append(curve)
 paths('Woven dome',lines,wire,grille)
# Front ring is hollow, so the mesh remains visible through the aperture.
lathe('Rounded grille ring',[(2.61,.68),(2.65,.684),(2.674,.698),(2.682,.72),(2.678,.753),(2.673,.761),(2.628,.765),(2.602,.75),(2.602,.681)],ink)


# Bent cradle, with circular trunnions on both arms.
def cradle(radius):
 pts=[(-.892-radius,.03),(-.892-radius,-.95)]
 # Outer width is 2*(.892 + radius). Corner radius follows wall thickness.
 for j in range(1,25):
  a=j*pi/48
  pts.append((-.50-(.392+radius)*cos(a),-.95-(.392+radius)*sin(a)))
 pts.append((.5,-1.342-radius))
 for j in range(1,25):
  a=j*pi/48
  pts.append((.5+(.392+radius)*sin(a),-.95-(.392+radius)*cos(a)))
 pts.append((.892+radius,.03))
 return pts
profile=cradle(.051)+list(reversed(cradle(-.051)))
n=len(profile)
verts=[(x,y,z) for x in (-.176,.176) for y,z in profile]
faces=[(k,(k+1)%n,(k+1)%n+n,k+n) for k in range(n)]
for k in range(n//2-1):
 f=(k,k+1,n-2-k,n-1-k)
 faces+=[f[::-1],tuple(t+n for t in f)]
surface('Boom arm',verts,faces,navy,base,False,.024)
def washer(label,side,a,b,r,mat):
 return barrel(label,*sorted([side*a,side*b]),r,mat,base,axis='y')
for side in (-1,1):
 for params in [('Stop',.70,.758,.28,rubber),('Shock damper',.758,.846,.221,ink),('Pivot',.836,.946,.253,navy),
                ('Bearing',.944,.97,.187,rubber),('Adjustment',.966,1.087,.221,ink),('Fine cut',1.084,1.098,.209,edge),
                ('Face',1.097,1.105,.183,navy)]:
  washer(params[0],side,*params[1:])
 ridges=[]
 for i in range(84):
  a=2*pi*i/84
  ridges.append([(.221*sin(a),side*y,.221*cos(a)) for y in (.98,1.074)])
 paths('Knurl',ridges,.0042,edge,base)
barrel('Socket',-1.6,-1.385,.204,ink,base,axis='z')
barrel('Socket seam',-1.637,-1.59,.186,rubber,base,axis='z')
barrel('Stand',-4.5,-1.627,.143,navy,base,axis='z')
for z in (-1.444,-1.468,-1.492,-1.516):barrel('Socket machining',z-.004,z+.004,.205,edge,base,axis='z',d=.002)
# Inset brand and an illuminated recording marker on the barrel.
mark=[(.533+(x-19.5)*.006,-.765,(15.5-y)*.006) for x,y in POINTS]
surface('Signature',mark,[tuple(reversed(range(len(mark))))],logo)
pilot=material('Live signal',(.22,.014,.008),.4,.36)
node=pilot.node_tree.nodes['Principled BSDF']
node.inputs['Emission Color'].default_value=(.94,.031,.009,1)
node.inputs['Emission Strength'].default_value=2.8
barrel('LED mount',-.769,-.742,.036,edge,axis='y',center=(.774,0,0),d=.008)
barrel('Live indicator',-.772,-.761,.021,pilot,axis='y',center=(.774,0,0),d=.006)
# Large light boxes are reflected in brushed surfaces but invisible to the lens.
focus=Vector((.5,0,.28))
def target(o,t=focus):o.rotation_euler=(t-o.location).to_track_quat('-Z','Y').to_euler()
def lamp(name,at,w,h,color,power):
 data=bpy.data.lights.new(name,type='AREA')
 data.shape='RECTANGLE';data.size=w;data.size_y=h;data.color=color;data.energy=power
 a=bpy.data.objects.new(name,data);scene.link(a);a.location=at;target(a)
 return a
white=(1,.98,.94)
key=lamp('Overhead paper',(0,-2.2,4.6),4.7,1.85,white,560)
lamp('Front silk',(2,-5,.4),5.5,2.6,(.86,.91,1),175)
lamp('Ceiling edge',(-2.5,1.7,2.6),1.95,.23,white,310)
cool=lamp('Capsule rim',(3.3,1.9,2.3),2.5,.72,(.15,.39,1),460)
lamp('Cradle reflection',(-2,-2,-.58),1.3,.3,(.8,.9,1),29)
lamp('Rear fill',(-3.6,-1.9,.65),1.45,2.15,(1,.65,.39),94)
lamp('Grille fill',(5,-1.9,-1.95),2.2,.4,(.85,.91,1),162)
lamp('Low bounce',(.7,0,-3.6),3.8,1,(.38,.46,.56),40)
camdata=bpy.data.cameras.new('Portrait')
cam=bpy.data.objects.new('Portrait',camdata);scene.link(cam);s.camera=cam
camdata.lens=65
def ease(t):
 t=min(1,max(0,t));return t*t*(3-2*t)
for n in range(args.first,min(args.frames,args.stop),args.step):
 t=n/(args.frames-1)
 # Pull back from a detail view as the capsule turns toward the sidelight.
 move=1-(1-t)**3.8*(1+3.8*t)
 angle=math.radians(71-25*move-5*ease(t))
 distance=4.8+5.49*move+.25*ease(t)
 h=math.radians(14-6*move)
 center=Vector((1.91-1.32*move,-.14*(1-move),1.06-.86*move))
 cam.location=center+distance*Vector((cos(h)*sin(angle),-cos(h)*cos(angle),sin(h)))
 target(cam,center)
 key.location.x=-1.8+3.1*ease(t*1.1);target(key)
 cool.location.y=1.55+.7*move;target(cool)
 path=args.out/f'mic-{n:04d}.png'
 if path.exists():continue
 s.render.filepath=str(path)
 then=time.monotonic()
 bpy.ops.render.render(write_still=True)
 print('Microphone',n,'seconds',round(time.monotonic()-then,2),flush=True)
