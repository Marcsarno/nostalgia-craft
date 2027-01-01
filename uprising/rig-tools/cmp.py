from moves import *
a=G('yola/yola.glb'); b=G('lab/xbot.glb'); A={x['name']:x for x in a.j['animations']}; B={x['name'][2:]:x for x in b.j['animations']}; print('same clips',[n for n in A if n in B])
def world(q):
    w={}
    for k in BN: w[k]=w[PAR[k]]*Ro.from_quat(q[k]) if k in PAR else Ro.from_quat(q[k])
    return w
res={}
for n in A:
    if n not in B: continue
    Ta,qa,*_=fit(a,A[n]); Tb,qb,*_=fit(b,B[n]); m=min(len(Ta),len(Tb)); 
    if abs(len(Ta)-len(Tb))>1: print(n,'length differs',len(Ta),len(Tb)); continue
    wa,wb=world({k:v[:m] for k,v in qa.items()}),world({k:v[:m] for k,v in qb.items()})
    for k in BN:
        if 'Hand' in k and k[-1].isdigit() or k.endswith('_End'): continue
        d=(wb[k]*RT[k].inv()).inv()*(wa[k]*RT[k].inv()); res.setdefault(k,[]).append((n,d.mean().as_rotvec(degrees=True).round(1),round(np.degrees((d.mean().inv()*d).magnitude()).max(),1)))
for k,v in res.items(): print(k,*[(n[:12],r.tolist(),s) for n,r,s in v[:4]])
