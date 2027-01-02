# Marc's weapons for the game: palette colors move into the points and each weapon becomes one piece. python3 tools/gear.py
import sys,os; H=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,H); import numpy as np
from pack import prop,write
U=H+'/../../rig-viewer/gear/'; out={}
for n in 'Hammer Energy-Shotgun Arc-Pistol Drone-Backpack Lift-Goggles Sensor-Drone Precision-Pulse Tracker Fist Energy-Blade Pulse-Cannon Pulse-Pistol Sniper-Rifle Scattergun Hydraulic-Crusher Arm-Mounted-Chainsaw Riot-Shield Chest-Cannon'.split():
    parts=prop(U+n+'.glb'); base=0; P=[];N=[];C=[];I=[]
    for p in parts: P.append(p['P']+p['at']); N.append(p['N']); C.append(p['C']); I.append(p['I']+base); base+=len(p['P'])
    out[n]=[dict(name=n,at=np.zeros(3),P=np.concatenate(P),N=np.concatenate(N),C=np.concatenate(C),I=np.concatenate(I),glass=False,role=None,detach=False,col=None)]
print(write(out,H+'/../game/figures/gear.glb'))
