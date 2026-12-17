"""Package existing review atlases without resampling or modifying their pixels."""
import hashlib,json,shutil
from pathlib import Path
out=Path(__file__).resolve().parents[2]/'assets/ny-lab/v3'
for source,key in [('piloto/compacto','axoloteu'),('Oficina','axio'),('Moriga','morrigan')]:
    root=Path(source)
    data=json.loads((root/'manifest.json').read_text())
    assert data['directions']==['S','SW','W','NW','N','NE','E','SE']
    count=1+max(f[0] for a in data['animations'].values() for seq in a['directions'].values() for f in seq)
    for i,t in enumerate(data['textures'][:count]):
        path=root/t['file']
        assert hashlib.sha256(path.read_bytes()).hexdigest()==t['sha256']
        shutil.copyfile(path,out/f'{key}-{i}.webp')
    clips={}
    for name,clip in data['animations'].items():
        frames=[clip['directions'][d] for d in data['directions']]
        for seq in frames:
            for i,x,y,w,h,dx,dy in seq:
                t=data['textures'][i]
                assert x>=0 and y>=0 and x+w<=t['w'] and y+h<=t['h']
        clips[name]=[clip['fps'],frames]
    payload=dict(height=data['height'],stride=data['stride'],sheets=count,clips=clips)
    (out/f'{key}.js').write_text('export default '+json.dumps(payload,separators=(',',':'))+';\n')
