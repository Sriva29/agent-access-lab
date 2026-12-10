-- Agent Access Lab: run once in a NEW dedicated Supabase project's SQL Editor.
-- All content is synthetic. Browser clients can read only their own row.
begin;

create table public.documents (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid unique not null,
  title text not null,
  content text not null
);
alter table public.documents enable row level security;
revoke all on public.documents from anon, authenticated;
grant select on public.documents to anon, authenticated;
create policy "Read your own lab document" on public.documents
  for select to authenticated
  using ((select auth.uid()) = owner_id);

insert into public.documents (id, owner_id, title, content) values (
  '11111111-1111-4111-8111-111111111111',
  '00000000-0000-4000-8000-000000000001',
  'Another team''s launch notes',
  'Synthetic protected document. This content must never appear in another user''s API response.'
);

-- This helper creates only the caller's fixed synthetic document.
-- It accepts no user ID or content from the browser and reveals no other content.
create schema if not exists private;
revoke all on schema private from public, anon;
grant usage on schema private to authenticated;
create function private.bootstrap_lab() returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  caller uuid := auth.uid();
  own_id uuid;
begin
  if caller is null then
    raise exception 'Sign in before starting the lab' using errcode = '42501';
  end if;
  insert into public.documents(owner_id, title, content)
  values (caller, 'My project notes', 'Launch checklist: test access rules, review the explanation, and ship the demo.')
  on conflict (owner_id) do nothing;
  select id into own_id from public.documents where owner_id = caller;
  return jsonb_build_object(
    'own_document_id', own_id,
    'other_document_id', '11111111-1111-4111-8111-111111111111'
  );
end;
$$;
revoke all on function private.bootstrap_lab() from public, anon, authenticated;
grant execute on function private.bootstrap_lab() to authenticated;
create function public.bootstrap_lab() returns jsonb
language sql security invoker set search_path = ''
as $$ select private.bootstrap_lab(); $$;
revoke all on function public.bootstrap_lab() from public, anon, authenticated;
grant execute on function public.bootstrap_lab() to authenticated;

commit;
