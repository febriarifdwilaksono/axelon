// Membuat tabel kalau belum ada. Aman dijalankan berulang kali.
import pg from "pg";

const sql = `
create table if not exists "user" (
  "id" text primary key,
  "name" text not null,
  "email" text not null unique,
  "emailVerified" boolean not null default false,
  "image" text,
  "createdAt" timestamptz not null default now(),
  "updatedAt" timestamptz not null default now(),
  "plan" text default 'gratis',
  "planUntil" timestamptz,
  "role" text default 'user'
);
create table if not exists "session" (
  "id" text primary key,
  "expiresAt" timestamptz not null,
  "token" text not null unique,
  "createdAt" timestamptz not null default now(),
  "updatedAt" timestamptz not null,
  "ipAddress" text,
  "userAgent" text,
  "userId" text not null references "user" ("id") on delete cascade
);
create table if not exists "account" (
  "id" text primary key,
  "accountId" text not null,
  "providerId" text not null,
  "userId" text not null references "user" ("id") on delete cascade,
  "accessToken" text,
  "refreshToken" text,
  "idToken" text,
  "accessTokenExpiresAt" timestamptz,
  "refreshTokenExpiresAt" timestamptz,
  "scope" text,
  "password" text,
  "createdAt" timestamptz not null default now(),
  "updatedAt" timestamptz not null
);
create table if not exists "verification" (
  "id" text primary key,
  "identifier" text not null,
  "value" text not null,
  "expiresAt" timestamptz not null,
  "createdAt" timestamptz not null default now(),
  "updatedAt" timestamptz not null default now()
);
create index if not exists "session_userId_idx" on "session" ("userId");
create index if not exists "account_userId_idx" on "account" ("userId");
create index if not exists "verification_identifier_idx" on "verification" ("identifier");

create table if not exists usage_daily (
  user_id text not null references "user" ("id") on delete cascade,
  day date not null,
  kind text not null,
  count integer not null default 0,
  primary key (user_id, day, kind)
);

create table if not exists plan_log (
  id bigserial primary key,
  user_id text not null references "user" ("id") on delete cascade,
  plan text not null,
  plan_until timestamptz,
  changed_by text not null,
  created_at timestamptz not null default now()
);

create table if not exists shopee_shop (
  id bigserial primary key,
  user_id text not null references "user" ("id") on delete cascade,
  shop_id text not null,
  shop_name text,
  region text,
  access_token text not null,
  refresh_token text not null,
  expires_at timestamptz not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, shop_id)
);

create table if not exists project (
  id bigserial primary key,
  user_id text not null references "user" ("id") on delete cascade,
  team text not null,
  title text not null,
  brief text not null,
  step integer not null default 0,
  status text not null default 'jalan',
  outputs jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
do $$ begin
  if not exists (select 1 from information_schema.columns where table_name = 'project' and column_name = 'alur_v') then
    alter table project add column alur_v integer not null default 2;
    update project set step = step + 1 where team in ('konten-instagram', 'iklan-meta', 'video-tiktok', 'wa-broadcast');
  end if;
end $$;
alter table "user" add column if not exists profil jsonb not null default '{}'::jsonb;
create table if not exists project_doc (
  project_id bigint not null references project (id) on delete cascade,
  path text not null,
  content text not null,
  updated_at timestamptz not null default now(),
  primary key (project_id, path)
);
alter table "user" add column if not exists koin integer not null default 0;
create table if not exists koin_log (
  id bigserial primary key,
  user_id text not null references "user" ("id") on delete cascade,
  amount integer not null,
  balance integer not null,
  reason text not null,
  by_email text,
  created_at timestamptz not null default now()
);
create index if not exists koin_log_user_idx on koin_log (user_id, created_at desc);
create table if not exists payment (
  id bigserial primary key,
  order_id text not null unique,
  user_id text not null references "user" ("id") on delete cascade,
  kind text not null,
  item text not null,
  amount integer not null,
  status text not null default 'pending',
  provider text not null,
  provider_ref text,
  created_at timestamptz not null default now(),
  paid_at timestamptz
);
create index if not exists payment_user_idx on payment (user_id, created_at desc);
create unique index if not exists payment_paid_ref_uniq on payment (provider, provider_ref) where status = 'paid';
create index if not exists project_user_idx on project (user_id, updated_at desc);
create table if not exists usage_global (
  day date not null,
  kind text not null,
  count integer not null default 0,
  primary key (day, kind)
);
create index if not exists session_user_created_idx on "session" ("userId", "createdAt" desc);

-- Studio AI: penyedia (agregator), penawaran per model, harga acuan, job, file unggahan, setelan.
create table if not exists ai_provider (
  id serial primary key,
  kind text not null,
  name text not null,
  api_key_enc text not null,
  usd_per_credit numeric not null default 0.005,
  enabled boolean not null default true,
  fail_count integer not null default 0,
  cooldown_until timestamptz,
  last_error text,
  created_at timestamptz not null default now()
);
create table if not exists ai_offer (
  id serial primary key,
  provider_id integer not null references ai_provider (id) on delete cascade,
  model_key text not null,
  variant text not null,
  provider_model text not null,
  cost_usd numeric not null,
  cost_src text not null default 'katalog',
  enabled boolean not null default true,
  updated_at timestamptz not null default now(),
  unique (provider_id, model_key, variant)
);
create table if not exists ai_price (
  model_key text not null,
  variant text not null,
  acuan_usd numeric not null,
  turun_sejak timestamptz,
  lock_koin integer,
  updated_at timestamptz not null default now(),
  primary key (model_key, variant)
);
create table if not exists studio_job (
  id bigserial primary key,
  user_id text not null references "user" ("id") on delete cascade,
  model_key text not null,
  variant text not null,
  input jsonb not null,
  units numeric not null,
  price_koin integer not null,
  status text not null default 'antri',
  offer_id integer,
  provider_id integer,
  task_id text,
  tried integer[] not null default '{}',
  cost_usd numeric,
  result_urls text[],
  error text,
  checked_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table studio_job add column if not exists result_files text[];
create index if not exists studio_job_user_idx on studio_job (user_id, created_at desc);
create index if not exists studio_job_status_idx on studio_job (status) where status in ('antri','jalan');
create index if not exists studio_job_offer_idx on studio_job (offer_id, created_at desc) where status = 'selesai';
create table if not exists studio_file (
  id text primary key,
  user_id text not null references "user" ("id") on delete cascade,
  mime text not null,
  data bytea not null,
  created_at timestamptz not null default now()
);
create table if not exists app_setting (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);
-- Langganan per platform (satu akun boleh punya beberapa paket sekaligus, mis. Ebook + TikTok).
create table if not exists user_plan (
  user_id text not null references "user" ("id") on delete cascade,
  plan text not null,
  until timestamptz not null,
  updated_at timestamptz not null default now(),
  primary key (user_id, plan)
);
-- Antrian render video TikTok (status per proyek & kode video).
create table if not exists render_job (
  id bigserial primary key,
  project_id bigint not null,
  kode text not null,
  status text not null default 'antri',
  pesan text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists render_job_proj_idx on render_job (project_id, kode, created_at desc);
-- Ruang kerja proyek (2026-12-13): tenggat, tujuan, dan daftar tugas manual pengguna.
alter table project add column if not exists due_date date;
alter table project add column if not exists tujuan text;
create table if not exists project_task (
  id bigserial primary key,
  project_id bigint not null references project (id) on delete cascade,
  title text not null,
  done boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists project_task_proj_idx on project_task (project_id, created_at);
-- Papan tugas kanban + pengaturan brand per proyek + tautan publik (2026-12-13).
alter table project_task add column if not exists kolom text not null default 'todo';
alter table project_task add column if not exists catatan text;
alter table project_task add column if not exists hasil text;
alter table project_task add column if not exists jenis text not null default 'manual';
alter table project_task add column if not exists biaya integer;
alter table project_task add column if not exists updated_at timestamptz not null default now();
update project_task set kolom = 'selesai' where done and kolom = 'todo';
create unique index if not exists project_task_hasil_uniq on project_task (project_id, hasil) where hasil is not null;
-- Sekali saja (penanda: kolom project.setelan belum ada): hasil AI lama ikut jadi kartu di papan tugas.
do $$ begin
  if not exists (select 1 from information_schema.columns where table_name = 'project' and column_name = 'setelan') then
insert into project_task (project_id, title, kolom, done, hasil, jenis)
  select d.project_id,
         case when d.path ~ '\\.mp4$' then 'Video ' when d.path ~ '\\.mp3$' then 'Voice over ' else 'Gambar ' end || regexp_replace(d.path, '^.*/', ''),
         case when p.status = 'selesai' then 'selesai' else 'review' end, p.status = 'selesai', d.path,
         case when d.path ~ '\\.mp4$' then 'video' when d.path ~ '\\.mp3$' then 'suara' else 'gambar' end
    from project_doc d join project p on p.id = d.project_id
   where d.path = 'cover.jpg' or d.path ~ '^media/[a-z0-9-]+\\.jpg$' or d.path ~ '^(video|media)/[A-Za-z0-9_-]+\\.mp4$' or d.path ~ '^audio/[A-Za-z0-9_-]+\\.mp3$'
on conflict (project_id, hasil) where hasil is not null do nothing;
  end if;
end $$;
alter table project add column if not exists setelan jsonb not null default '{}'::jsonb;
create table if not exists project_publik (
  token text primary key,
  project_id bigint not null references project (id) on delete cascade,
  path text not null,
  created_at timestamptz not null default now(),
  unique (project_id, path)
);
-- Paket lama Hemat/Pro dihapus (2026-12-13): pelanggannya dipindah ke paket per platform dengan masa aktif yang sama.
-- Pro -> semua platform berbayar (ebook + tiktok); Hemat -> ebook.
insert into user_plan (user_id, plan, until)
  select u.id, x.plan, u."planUntil" from "user" u
  cross join lateral (select unnest(case when u.plan = 'pro' then array['ebook','tiktok'] else array['ebook'] end) as plan) x
  where u.plan in ('pro','hemat') and u."planUntil" > now()
on conflict (user_id, plan) do update set until = greatest(user_plan.until, excluded.until), updated_at = now();
insert into user_plan (user_id, plan, until)
  select user_id, p, until from user_plan cross join unnest(array['ebook','tiktok']) p where plan = 'pro' and until > now()
on conflict (user_id, plan) do update set until = greatest(user_plan.until, excluded.until), updated_at = now();
insert into user_plan (user_id, plan, until)
  select user_id, 'ebook', until from user_plan where plan = 'hemat' and until > now()
on conflict (user_id, plan) do update set until = greatest(user_plan.until, excluded.until), updated_at = now();
delete from user_plan where plan in ('pro','hemat');
update "user" set plan = 'gratis', "planUntil" = null where plan in ('pro','hemat');
-- Setelan aplikasi (kunci/nilai), mis. kurs USD harian.
create table if not exists setelan_app (
  kunci text primary key,
  nilai jsonb not null,
  oleh text,
  updated_at timestamptz not null default now()
);
delete from setelan_app where kunci like 'saklar:%'; -- sisa saklar GPU (fitur GPU dihapus 2026-12-13)
-- Agen per proyek (2026-12-13): proyek MENAUTKAN agen katalog lewat slug, bukan menyalin agen/skill.
-- Satu agen hanya tercatat sekali per proyek (primary key). Proyek tanpa baris di sini = semua agen tim bawaannya.
create table if not exists project_agen (
  project_id bigint not null references project (id) on delete cascade,
  agen text not null,
  created_at timestamptz not null default now(),
  primary key (project_id, agen)
);
create index if not exists project_agen_agen_idx on project_agen (agen);
alter table project_task add column if not exists agen text;
-- Studio AI di dalam proyek (2026-12-14): hasil generate ikut masuk Drive & papan tugas proyek.
alter table studio_job add column if not exists project_id bigint references project (id) on delete set null;
create index if not exists studio_job_proj_idx on studio_job (project_id, created_at desc) where project_id is not null;
-- Proyek berisi banyak pekerjaan: pekerjaan (ebook, konten, dll) menunjuk proyek induknya. Satu tingkat saja.
alter table project add column if not exists induk_id bigint references project (id) on delete set null;
create index if not exists project_induk_idx on project (induk_id) where induk_id is not null;
-- Suara (2026-12-14): satu penyedia suara. Kloning suara pelanggan: sampel diunggah, admin membuat suaranya, lalu siap dipakai.
create table if not exists suara_klon (
  id bigserial primary key,
  user_id text not null references "user" ("id") on delete cascade,
  nama text not null,
  bahasa text not null default 'id',
  mime text not null,
  sampel bytea,
  status text not null default 'menunggu',
  voice_id text,
  catatan text,
  koin integer not null default 0,
  dihapus boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists suara_klon_user_idx on suara_klon (user_id, created_at desc);
create index if not exists suara_klon_status_idx on suara_klon (status) where status = 'menunggu';
-- Suara pustaka yang pernah ditampilkan ke pelanggan lewat pencarian (dipakai untuk memeriksa id suara yang boleh dipakai).
create table if not exists suara_pustaka (
  id text primary key,
  nama text not null,
  bahasa text,
  info jsonb not null default '{}',
  pratinjau text,
  updated_at timestamptz not null default now()
);
`;

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL belum diisi");
  process.exit(1);
}

for (let i = 1; i <= 20; i++) {
  const client = new pg.Client({ connectionString: url });
  try {
    await client.connect();
    await client.query(sql);
    await client.end();
    console.log("migrasi selesai");
    process.exit(0);
  } catch (e) {
    console.log(`menunggu database (${i}/20): ${e.message}`);
    try { await client.end(); } catch {}
    await new Promise((r) => setTimeout(r, 3000));
  }
}
process.exit(1);
