-- Блоки изображений с подписями под календарём на главной
insert into public.site_settings (key, value) values
  (
    'calendar_sidebar_images',
    '[]'::jsonb
  )
on conflict (key) do nothing;
