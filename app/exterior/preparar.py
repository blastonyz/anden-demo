"""Ejecutar desde web con python app/exterior/preparar.py."""
from pathlib import Path
import subprocess
folder=Path('public/exterior')
folder.mkdir(exist_ok=True)
frames=[0,138,283,373]
def export(filters,name,*args):
    subprocess.run(['ffmpeg','-loglevel','error','-y','-i','public/clips/calle-plano.mp4','-an','-vf',filters,*args,str(folder/name)],check=True)
for i,f in enumerate(frames):
    export(f'trim=start_frame={f}:end_frame={f+1}',f'{i}.webp','-frames:v','1','-quality','96')
    if not i: continue
    for rev in (False,True):
        vf=f'trim=start_frame={frames[i-1]}:end_frame={f+1},scale=1280:720'
        if rev: vf+=',reverse'
        export(vf+',setpts=PTS-STARTPTS',f'{i}-{i-1}.mp4' if rev else f'{i-1}-{i}.mp4','-c:v','libx264','-pix_fmt','yuv420p','-threads','4','-crf','16','-movflags','+faststart')
