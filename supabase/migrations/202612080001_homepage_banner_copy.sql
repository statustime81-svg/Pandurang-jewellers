-- Store every hero copy field with the banner record so the storefront has no hard-coded slides.
alter table public.banners
  add column if not exists eyebrow text,
  add column if not exists tagline text;

comment on column public.banners.eyebrow is 'Small uppercase label shown above the hero heading.';
comment on column public.banners.tagline is 'Optional emphasized second line shown below the hero heading.';
