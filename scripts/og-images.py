# Draws the share images in public/assets/og/ (1200x630) from the brand font, the logo and real app screens. python3 scripts/og-images.py
# One per guide too (public/assets/og/guides/<slug>.jpg, its topic and title beside a real app screen): python3 scripts/og-images.py guides
from PIL import Image, ImageDraw, ImageFont
import os, sys, json, re
root=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); out=root+'/public/assets/og'; os.makedirs(out,exist_ok=True)
F=root+'/public/assets/fonts/Satoshi-Variable.woff2'
def font(size, weight):
    f=ImageFont.truetype(F,size)
    try: f.set_variation_by_axes([weight])
    except Exception: pass
    return f
logo=Image.open(root+'/public/assets/inphox-logo-144.png').convert('RGBA').resize((72,72))
shot=Image.open(root+'/public/assets/ui/stock-list.webp').convert('RGB')
PAGES={'diagnostics':('inphox Diagnostics','Know what a used phone is before you pay for it.','quote-checks'),
'inventory':('inphox Inventory','One record per device, from intake to sale.','stock-list'),
'repair':('inphox Repairs','Repairs that stay attached to the device they fixed.','device-menu'),
'resale':('inphox Resale','Quotes, offers and shipping with the proof attached.','buyer-offer'),
'enterprise':('inphox for enterprise','Device operations across sites, on a contract.','analytics'),
'industries':('inphox Device Operations','Built for every business that buys, fixes or resells devices.','add-inventory'),
'tools':('Free tools from inphox','IMEI checker, cosmetic grade guide, data erasure checklist.','quote-checks'),
'learn':('inphox guides','Grading, locks, IMEI and erasure, for the counter and the bench.','stock-list')}
def card(kicker, headline, img, size=58, width=640):
    W,H=1200,630
    im=Image.new('RGB',(W,H),(251,248,245)); d=ImageDraw.Draw(im)
    d.rectangle([0,0,W,10],fill=(198,113,57))
    im.paste(logo,(72,64),logo)
    d.text((160,76),'inphox',font=font(48,700),fill=(15,23,42))
    d.text((72,200),kicker.upper(),font=font(28,600),fill=(176,90,38))
    f=font(size,750); lines=[]; cur=''
    for w in headline.split():
        nxt=(cur+' '+w).strip()
        if d.textlength(nxt,font=f)>width: lines.append(cur); cur=w
        else: cur=nxt
    lines.append(cur)
    y=250
    for l in lines[:4]: d.text((72,y),l,font=f,fill=(15,23,42)); y+=int(size*1.2)
    d.text((72,H-70),'www.inphox.net',font=font(26,500),fill=(95,106,125))
    s=Image.open(root+'/public/assets/ui/'+img+'.webp').convert('RGB').resize((300,650))
    frame=Image.new('RGB',(324,674),(11,18,32))
    frame.paste(s,(12,12))
    mask=Image.new('L',frame.size,0); ImageDraw.Draw(mask).rounded_rectangle([0,0,323,673],radius=40,fill=255)
    im.paste(frame,(810,60),mask)
    return im
# the real app screen that goes with each topic; a topic not named here yet (a new one from the content repository)
# gets the device screen, so a new topic never stops the publishing run
SCREEN={'Grading':'device-menu','Grading by model':'device-menu','Defects':'device-menu','Locks and IMEI':'quote-checks','Testing':'quote-checks',
'Buying and selling':'buyer-offer','Erasure':'delivery-check','Compliance':'delivery-check','Comparisons':'analytics'}
if 'guides' in sys.argv:
    guides=json.loads(re.search(r'export const GUIDES = (\[[\s\S]*\]);',open(root+'/src/learn/guides.js').read()).group(1))
    os.makedirs(out+'/guides',exist_ok=True)
    for g in guides:
        # 'missing': draw only a guide that has no image yet (the publish workflow: another machine draws the same card with other bytes)
        if 'missing' in sys.argv and os.path.exists(f"{out}/guides/{g['slug']}.jpg"): continue
        card(g['topic'], g['title'].split(':')[0] if len(g['title'])>52 else g['title'], SCREEN.get(g['topic'], 'device-menu'), size=50).save(f"{out}/guides/{g['slug']}.jpg",quality=82,optimize=True,progressive=True)
    keep={g['slug']+'.jpg' for g in guides}
    for f in os.listdir(out+'/guides'):
        if f not in keep: os.remove(out+'/guides/'+f)
    print(len(guides),'guide images'); sys.exit(0)
for k,(t,sub,img) in PAGES.items():
    W,H=1200,630
    im=Image.new('RGB',(W,H),(251,248,245)); d=ImageDraw.Draw(im)
    d.rectangle([0,0,W,10],fill=(198,113,57))
    im.paste(logo,(72,64),logo)
    d.text((160,76),'inphox',font=font(48,700),fill=(15,23,42))
    d.text((72,200),t.upper(),font=font(28,600),fill=(176,90,38))
    # wrap subtitle
    f=font(58,750); words=sub.split(); lines=[]; cur=''
    for w in words:
        nxt=(cur+' '+w).strip()
        if d.textlength(nxt,font=f)>640: lines.append(cur); cur=w
        else: cur=nxt
    lines.append(cur)
    y=250
    for l in lines[:4]: d.text((72,y),l,font=f,fill=(15,23,42)); y+=70
    d.text((72,H-70),'www.inphox.net',font=font(26,500),fill=(95,106,125))
    s=Image.open(root+'/public/assets/ui/'+img+'.webp').convert('RGB').resize((300,650))
    frame=Image.new('RGB',(324,674),(11,18,32))
    frame.paste(s,(12,12))
    mask=Image.new('L',frame.size,0); ImageDraw.Draw(mask).rounded_rectangle([0,0,323,673],radius=40,fill=255)
    im.paste(frame,(810,60),mask)
    im.save(f'{out}/{k}.png',optimize=True)
print(os.listdir(out))
