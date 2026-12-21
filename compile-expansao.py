"""Locate independently generated RGBA sprite cells. Crop bounds are alpha-derived.
Source art stays intact; pack.cjs extracts the individual transparent WebP sprites.
"""
from pathlib import Path
from PIL import Image
import json
import numpy as np
root=Path(__file__).parent/'assets'/'expansao'
sheets={
 '01-Recursos-do-Reino':[
 'map_wood_1','map_wood_2','map_wood_3','map_ruins',
 'map_food_1','map_food_2','map_food_3','map_bridge',
 'map_stone_1','map_stone_2','map_stone_3','map_rock',
 'map_iron_1','map_iron_2','map_iron_3','map_bandit'],
 '02-Interface-Heraldica':[
 'hud_power','hud_wood','hud_food','hud_stone',
 'hud_iron','hud_mail','hud_army','hud_kingdom',
 'hud_bag','crest_wolf','crest_sun','crest_neutral',
 'hud_build','hud_queue','hud_event','hud_settings'],
 '03-Governantes-e-Comandantes':[
 'hero_lia','hero_breno','hero_iris','hero_governor',
 'portrait_alda','portrait_rui','portrait_iara','portrait_dinis',
 'portrait_maura','portrait_raul','portrait_cora','portrait_enzo',
 'portrait_nara','portrait_gil','portrait_elisa','portrait_bento'],
 '04-Obras-e-Marchas':[
 'stage_foundation','stage_timber','stage_stone','worker_mason',
 'march_infantry','march_archers','march_cavalry','march_siege',
 'march_supply','march_scout','march_raid','march_ally',
 'prop_crates','prop_lantern','prop_flag','prop_bush']
}
for sheet,keys in sheets.items():
 p=root/(sheet+'.png')
 if not p.exists():
  print('Pending',sheet);continue
 im=Image.open(p).convert('RGBA')
 width,height=im.size
 a=np.array(im.getchannel('A'))
 # Search for narrow low-alpha gutters around the intended grid. A sheet may
 # have unequal margins, so select a low occupancy cut, not a fixed 312px.
 def cuts(n,axis):
  counts=(a>24).sum(axis=axis)
  out=[0]
  for k in (1,2,3):
   ideal=round(n*k/4);radius=round(n*.022)
   out.append(min(range(ideal-radius,ideal+radius+1),key=lambda t:counts[t]+abs(t-ideal)*.3))
  return out+[n]
 xs=cuts(width,0);ys=cuts(height,1)
 frames={}
 for idx,key in enumerate(keys):
  row,col=divmod(idx,4)
  x,y,x2,y2=xs[col],ys[row],xs[col+1],ys[row+1]
  crop=a[y:y2,x:x2]
  mask=crop>36
  if mask.sum()<3000:raise ValueError(f'{key}: empty or wrong cell')
  yy,xx=np.where(mask)
  x0=max(x,x+int(xx.min())-2);y0=max(y,y+int(yy.min())-2)
  right=min(x2,x+int(xx.max())+3);bottom=min(y2,y+int(yy.max())+3)
  w,h=right-x0,bottom-y0
  # Check that transparency survives; possible minor clipping from generated
  # artwork near cell edges is reported for visual inspection.
  cropped=a[y0:bottom,x0:right]
  alpha_ratio=(cropped<32).mean()
  if alpha_ratio<.035:raise ValueError(f'{key}: no transparent margin')
  edges=[int((crop[0,:]>128).sum()),int((crop[-1,:]>128).sum()),int((crop[:,0]>128).sum()),int((crop[:,-1]>128).sum())]
  if max(edges)>8:print('Inspect boundary',key,edges)
  frames[key]={'frame':{'x':x0,'y':y0,'w':w,'h':h},'rotated':False,'trimmed':True}
 info={'frames':frames,'meta':{'image':p.name,'format':'RGBA8888','size':{'w':width,'h':height},'scale':'1'}}
 (p.with_suffix('.json')).write_text(json.dumps(info,indent=2,ensure_ascii=False))
 print(sheet,len(frames),im.size,'grid cuts',xs,ys)
