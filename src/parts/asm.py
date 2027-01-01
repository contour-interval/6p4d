import os;D=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
r=lambda n:open(D+'parts/'+n).read()
import os;D=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
s=r('head.js')+r('new_a.js').replace('/*FORGE*/',r('forge.js')+r('ao.js')+r('airpaint.js')+r('huey.js')+r('harrier.js')+r('v22.js')+r('lightning.js')+r('cobra.js')+r('rotorfx.js'))+r('props.js')+r('new_b.js')+r('sea.js')+r('snd.js')+r('men.js')+r('t72.js')+r('war.js')+r('kuwait.js')+r('isle.js')+r('more.js')+r('kland.js')+r('perf.js')+r('gpu.js')+r('stress.js')+r('cockpit.js')+r('kino.js')+r('map.js')+r('cut.js')+r('main.js').replace('/*HUD*/',r('hud.js')).replace('/*EYES*/',r('eyes.js'))
open(D+'game.js','w').write(s)
