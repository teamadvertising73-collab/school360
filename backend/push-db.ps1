$url = "postgresql://neondb_owner:npg_mRxGYebX2tD1@ep-quiet-mud-bdi71vt3-pooler.c-8.us-east-2.aws.neon.tech/neondb?sslmode=require&channel_binding=require"
$env:DATABASE_URL = $url
"DATABASE_URL=$url" | Out-File -FilePath .\.env -Encoding utf8
npx.cmd prisma db push --skip-generate