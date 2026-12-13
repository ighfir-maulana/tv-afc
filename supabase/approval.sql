-- Jalankan SETELAH schema.sql (Supabase → SQL Editor). Aman dijalankan ulang.
-- Siapa pun boleh mendaftar, tetapi baru bisa mengubah TV setelah disetujui admin.

create table if not exists public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  approved boolean not null default false,
  created_at timestamptz not null default now()
);

-- Setiap akun baru otomatis masuk daftar tunggu
create or replace function public.daftar_admin_baru() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.admins (user_id, email) values (new.id, coalesce(new.email, '')) on conflict do nothing;
  return new;
end $$;
drop trigger if exists admin_baru on auth.users;
create trigger admin_baru after insert on auth.users for each row execute function public.daftar_admin_baru();

-- Akun yang sudah terlanjur ada juga masuk daftar tunggu
insert into public.admins (user_id, email) select id, coalesce(email, '') from auth.users on conflict do nothing;

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.admins where user_id = auth.uid() and approved)
$$;
grant execute on function public.is_admin() to anon, authenticated;

alter table public.admins enable row level security;
grant select, update, delete on public.admins to authenticated;
drop policy if exists "lihat admin" on public.admins;
create policy "lihat admin" on public.admins for select to authenticated using (user_id = auth.uid() or public.is_admin());
-- Admin tidak bisa mengubah/menghapus dirinya sendiri, agar selalu tersisa minimal satu admin
drop policy if exists "setujui admin" on public.admins;
create policy "setujui admin" on public.admins for update to authenticated
  using (public.is_admin() and user_id <> auth.uid()) with check (public.is_admin());
drop policy if exists "hapus admin" on public.admins;
create policy "hapus admin" on public.admins for delete to authenticated using (public.is_admin() and user_id <> auth.uid());

-- Ganti aturan lama: "sudah login" menjadi "sudah disetujui"
drop policy if exists "admin ubah" on public.config;
create policy "admin ubah" on public.config for update to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "media unggah" on storage.objects;
create policy "media unggah" on storage.objects for insert to authenticated with check (bucket_id = 'media' and public.is_admin());
drop policy if exists "media hapus" on storage.objects;
create policy "media hapus" on storage.objects for delete to authenticated using (bucket_id = 'media' and public.is_admin());

-- ADMIN PERTAMA: ganti dua email di bawah dengan email admin Anda, lalu Run.
update public.admins set approved = true where email in ('admin1@contoh.com', 'admin2@contoh.com');

-- Hasil: daftar akun dan statusnya
select email, approved from public.admins order by created_at;
