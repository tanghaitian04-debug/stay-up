from pathlib import Path
import re, zipfile
files=[Path(p) for p in ['package.json','package-lock.json','build.mjs','README.md','TEST-REPORT.md','XHS-AUDIT.md','ASSET-LICENSES.md']]
for d in ['public','src','tests','tools','evidence']:
    files+=sorted(f for f in Path(d).rglob('*') if f.is_file())
doc=Path('handoff-intro.md').read_text()
for f in files:
    data=f.read_text()
    assert data.endswith('\n') and '\n~~~~~\n' not in data
    doc+='\n### 文件 '+str(f)+'\n\n~~~~~'+f.suffix[1:]+'\n'+data+'~~~~~\n'
target=Path('AI-HANDOFF.md')
target.write_text(doc)
entries=re.findall(r'^### 文件 ([^\n]+)\n\n~~~~~\w*\n(.*?)^~~~~~$',target.read_text(),re.M|re.S)
assert len(entries)==len(files)
for filename,body in entries:
    assert Path(filename) in files and Path(filename).read_bytes()==body.encode()
print('Markdown round trip',len(entries),'files',target.stat().st_size,'bytes')
Path('output').mkdir(exist_ok=True)
with zipfile.ZipFile('output/STAY-UP-Source-v0.1.zip','w',zipfile.ZIP_DEFLATED,compresslevel=9) as z:
    for f in files+[target,Path('handoff-intro.md')]:z.write(f)
    for d in ['web','xhs','media']:
        for f in Path(d).rglob('*'):
            if f.is_file():z.write(f)
