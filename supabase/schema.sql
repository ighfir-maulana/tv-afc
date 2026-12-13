-- Jalankan sekali di Supabase → SQL Editor.

create table if not exists public.config (
  id int primary key default 1 check (id = 1),
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
insert into public.config (id) values (1) on conflict do nothing;

alter table public.config enable row level security;
-- Izin akses lewat Data API (ditulis eksplisit agar tidak bergantung pada pengaturan project)
grant select on public.config to anon, authenticated;
grant update on public.config to authenticated;
-- TV (tanpa login) hanya boleh membaca
create policy "baca publik" on public.config for select using (true);
-- Hanya admin yang login yang boleh mengubah
create policy "admin ubah" on public.config for update to authenticated using (true) with check (true);

-- Jam server, dipakai TV untuk mengoreksi jam STB
create or replace function public.server_time() returns timestamptz language sql stable as $$ select now() $$;
grant execute on function public.server_time() to anon, authenticated;

-- Penyimpanan gambar/video
insert into storage.buckets (id, name, public) values ('media', 'media', true) on conflict do nothing;
create policy "media baca" on storage.objects for select using (bucket_id = 'media');
create policy "media unggah" on storage.objects for insert to authenticated with check (bucket_id = 'media');
create policy "media hapus" on storage.objects for delete to authenticated using (bucket_id = 'media');
