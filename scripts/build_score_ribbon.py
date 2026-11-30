"""Preserve both hands from the user-selected engraving, normalize system spacing.
Source images and note timing stay separate: display the original polyphonic notation,
score only the already-transcribed right-hand melody.
"""
import json
from pathlib import Path
from PIL import Image, ImageChops
ROOT=Path(__file__).resolve().parent.parent
# page, treble top line, bass top line, measure boundaries, right-hand notehead anchors
SYSTEMS=[
 (1,319,434,[300,611,924,1214],[[323,454,495,535,576],[645,768,810,851,891],[966,1011,1052,1093]]),
 (1,611,723,[220,559,875,1214],[[237,280,321,361,401,480,520],[575,625,665],[905,1034,1074,1114,1154]]),
 (1,900,1005,[220,569,891,1214],[[254,404,450,494,538],[599,729,772,814,855],[922,1053,1095,1137,1179]]),
 (1,1182,1284,[220,540,876,1214],[[253,383,424,465,507],[575,620,663,707,751],[905,948,991,1033,1076,1190]]),
 (1,1461,1580,[220,530,871,1214],[[238],[566,710,754,798,842],[904,1034,1077,1120,1164]]),
 (2,200,324,[220,525,861,1214],[[237,307,350,392],[550,592,634,677,719,784,827],[883,925,967,1009,1051,1135,1177]]),
 (2,874,1051,[220,494,784,1049,1214],[[242,278,313,349,389],[540,576,613,650,686,760],[810],[1075]])
]
score=json.loads((ROOT/'scores/arioso-right-hand.json').read_text())
HEIGHT=260

def image_part(im,x0,x1,rh,lh):
    out=Image.new('L',(x1-x0,HEIGHT),255)
    # 48 pixels between treble lines and 48 between bass lines; no vertical stretching.
    out.paste(im.crop((x0,rh-44,x1,rh+78)),(0,10))  # treble top = 54
    out.paste(im.crop((x0,lh-38,x1,lh+80)),(0,128)) # bass top = 166
    alpha=ImageChops.invert(out)
    rgba=Image.new('RGBA',out.size,(33,47,42,0));rgba.putalpha(alpha)
    return rgba

manifest={'height':HEIGHT,'trebleTop':54,'bassTop':166,'source':'https://www.tanqin123.com/qiyue/gangqin/614995.html','bars':[]}
i=0
for page,rh,lh,bounds,anchors in SYSTEMS:
    im=Image.open(ROOT/f'scores/arioso-page-{page}.png').convert('L')
    for local,xs in enumerate(anchors):
        x0,x1=bounds[local:local+2]
        assert len(xs)==len(score['bars'][i]),(i+1,len(xs),len(score['bars'][i]))
        image_part(im,x0,x1,rh,lh).save(ROOT/f'scores/ribbon/bar-{i+1:02d}.png',optimize=True)
        manifest['bars'].append({'width':x1-x0,'image':f'scores/ribbon/bar-{i+1:02d}.png','anchors':[round(x-x0,2)for x in xs]})
        i+=1
im=Image.open(ROOT/'scores/arioso-page-1.png').convert('L')
image_part(im,190,295,319,434).save(ROOT/'scores/ribbon/clefs.png',optimize=True)
assert i==22
(ROOT/'scores/arioso-ribbon.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n')
print('Built 22 grand-staff measures and fixed clefs, preserving original left-hand notation.')
