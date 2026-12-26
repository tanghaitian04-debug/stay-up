from pathlib import Path
import zipfile
for folder,tag in [('web','Web'),('xhs','XHS')]:
    path=Path(folder)
    target=Path('output')/('STAY-UP-'+tag+'-v0.1.zip')
    target.parent.mkdir(exist_ok=True)
    with zipfile.ZipFile(target,'w',zipfile.ZIP_DEFLATED,compresslevel=9) as z:
        for f in sorted(path.rglob('*')):
            if f.is_file():z.write(f,f.relative_to(path))
    with zipfile.ZipFile(target) as z:
        assert z.testzip() is None and 'index.html' in z.namelist()
        print(target,target.stat().st_size,z.namelist())
