import pyarrow.dataset as ds, pyarrow.fs as fs, pyarrow.compute as pc
s3=fs.S3FileSystem(anonymous=True,region='us-west-2')
d=ds.dataset('overturemaps-us-west-2/release/2026-12-16.0/theme=places/type=place/',filesystem=s3,format='parquet')
f=(pc.field('bbox','xmin')>-61.13)&(pc.field('bbox','xmax')<-60.98)&(pc.field('bbox','ymin')>16.28)&(pc.field('bbox','ymax')<16.36)
t=d.to_table(columns=['id','names','basic_category','bbox','confidence'],filter=f)
print(t.num_rows)
for r in t.to_pylist():
  n=(r['names'] or {}).get('primary');c=r['basic_category']
  print(round(r['bbox']['ymin'],5),round(r['bbox']['xmin'],5),n,'|',c,'|',round(r['confidence'] or 0,2))
