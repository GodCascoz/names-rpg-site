"""Bake only locomotion from two trusted, local source rigs. No database access."""
from pathlib import Path
from tempfile import TemporaryDirectory
from zipfile import ZipFile
from subprocess import run
from PIL import Image
from playwright.sync_api import sync_playwright
import base64,hashlib,io,json

root=Path(__file__).resolve().parents[2]
dest=root/'assets/ny-lab/v3'

def source(archive,name,digest):
    with ZipFile(root/archive) as z: raw=z.read(name)
    assert hashlib.sha256(raw).hexdigest()==digest
    return raw.decode()

def patch(text,old,new):
    assert text.count(old)==1,old
    return text.replace(old,new)

def pack(key,tiles,scale,pivot):
    # Eight rows (S through SE). Each row is one cycle. Keep the nominal scale.
    boxes=[];row_y=0;sheet=Image.new('RGBA',(2048,2048))
    for d in range(8):
        x=0;row_h=0;row=[]
        for i in range(8):
            src=tiles(d,i)
            l,t,r,b=src.getbbox()
            assert l>=4 and t>=4 and r<src.width-4 and b<src.height-4
            l,t=(l//scale-2)*scale,(t//scale-2)*scale
            r,b=(r//scale+3)*scale,(b//scale+3)*scale
            w,h=(r-l)//scale,(b-t)//scale
            assert x+w<=2048 and row_y+h<=2048
            tile=src.crop((l,t,r,b)).resize((w,h),Image.Resampling.LANCZOS)
            sheet.paste(tile,(x,row_y))
            row.append([x,row_y,w,h,(l-pivot[0])/scale,(t-pivot[1])/scale])
            x+=w+3;row_h=max(h,row_h)
        boxes.append(row);row_y+=row_h+3
    path=dest/(key+'-stride.webp')
    sheet.crop((0,0,max(r[-1][0]+r[-1][2] for r in boxes),row_y)).save(path,quality=92,method=5)
    print(key,path.stat().st_size)
    return boxes

def pilot(tmp):
    code=source('Axoloteu-Piloto.zip','piloto/autoria/rig.cpp','2fb1d4e7c68e8295cd1f34dfc698456b7fe51bc18db8990aa762006c913ee680')
    # Original knee solver uses two 21-unit bones. Counter-rotate the arms,
    # lower the pelvis at double support and keep the tail tip above the floor.
    code=patch(code,'-.93*cos(2*t)-.48*sin(2*t)','-2.65-2.13*cos(2*t+pi/4)')
    code=patch(code,'(-41+drop)*q','(-41+drop+(walk?47.45-hip.z:0))*q')
    code=patch(code,'p<=.5?9-36*p:-9*cos(2*pi*(p-.5))','p<.5?18-96*p:(p<.625?-20:p<.75?-13:p<.875?5:19)')
    code=patch(code,'p>.5?6*sin(2*pi*(p-.5))','p>=.5?(p<.625?4:p<.75?10:p<.875?9:4)')
    code=patch(code,'-.52*k*cos(t)','-.59*k*cos(t+.25)')
    code=patch(code,'V knee=h','assert(delta.len()<42);V knee=h')
    code=patch(code,'bar(h,knee,6.04','assert(abs((knee-h).len()-21)<.001 && abs((a-knee).len()-21)<.001);bar(h,knee,6.04')
    (tmp/'frames').mkdir()
    (tmp/'rig.cpp').write_text(code)
    run(['g++','-O2','-std=c++17','rig.cpp','-o','rig'],cwd=tmp,check=True)
    run(['./rig','walk','8'],cwd=tmp,check=True)
    return pack('axoloteu',lambda d,i: Image.frombytes('RGBA',(740,800),(tmp/f'frames/walk-{d}-{i}.rgba').read_bytes()),5,(370,562))

def fusion():
    code=source('Axio-Fusao.zip','Integracao/fusao.js','3ae0da46196743d207777d7da75adec5a48ddb6cbff4a064b107fa96108dc646')
    code=patch(code,'3.6*move*move','5.1+5.65*cos(2*phase+PI/4)')
    code=patch(code,'u<=1?1-2*u:-1+4*ease(swing)-2*swing','[40.5,13.5,-13.5,-40.5,-46,-25,13,43][u*4]/26')
    code=patch(code,'max(0,-sin(phase)*k)','[0,0,0,0,7,18,16,6][u*4]/13')
    code=patch(code,'const B=proj(17*k',"""if(Math.abs(hypot(b,waist-h)-36)>.001||Math.abs(hypot(advance-b,h-ankle)-40)>.001)throw Error('reach');
  const B=proj(17*k""")
    with sync_playwright() as p:
        browser=p.chromium.launch(executable_path='/tmp/chromium')
        tab=browser.new_page()
        tab.route('**/*',lambda route:route.abort())
        tab.add_script_tag(content=code)
        arts=['data:image/webp;base64,'+base64.b64encode((root/'Oficina'/name).read_bytes()).decode() for name in ('original.webp','diagonais.webp')]
        tab.evaluate("""async arts=>{
          const imgs=await Promise.all(arts.map(async src=>{let i=new Image;i.src=src;await i.decode();return i}));
          const M=Fusion.prepare(...imgs),c=document.createElement('canvas');c.width=c.height=560;
          const g=c.getContext('2d');
          window.bake=([d,i])=>{
           g.clearRect(0,0,560,560);g.save();g.translate(280,410);g.scale(1.25,1.25);
           Fusion.draw(g,M,{direction:(d+4)%8,action:'walk',frame:i});g.restore();
           return c.toDataURL().split(',')[1];
          }
        }""",arts)
        result=pack('axio',lambda d,i:Image.open(io.BytesIO(base64.b64decode(tab.evaluate('args=>window.bake(args)',[d,i])))),2,(280,410))
        browser.close()
        return result

if __name__=='__main__':
    with TemporaryDirectory() as tmp:
        data={'axoloteu':pilot(Path(tmp)),'axio':fusion()}
        (dest/'stride-frames.js').write_text('export default '+json.dumps(data,separators=(',',':'))+';\n')
