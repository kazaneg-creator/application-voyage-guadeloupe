import pyarrow.fs as fs, pyarrow.dataset as ds, pyarrow.compute as pc, pyarrow.parquet as pq, json
s3=fs.S3FileSystem(anonymous=True,region='us-west-2')
R='overturemaps-us-west-2/release/2026-12-16.0/'
f=(pc.field('bbox','xmin')>-61.9)&(pc.field('bbox','xmax')<-60.95)&(pc.field('bbox','ymin')>15.8)&(pc.field('bbox','ymax')<16.56)
d=ds.dataset(R+'theme=divisions/type=division/',filesystem=s3,format='parquet')
cols=[c for c in ['id','names','subtype','class','bbox','population','geometry'] if c in d.schema.names]
tb=d.to_table(columns=cols,filter=f)
pq.write_table(tb,'geo/gp_div.parquet');print(tb.num_rows)
