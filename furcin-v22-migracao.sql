-- Execute no SQL Editor antes de usar os novos campos.
BEGIN;
ALTER TABLE public.apps
 ADD COLUMN IF NOT EXISTS url_app text,
 ADD COLUMN IF NOT EXISTS url_icone text,
 ADD COLUMN IF NOT EXISTS versao_publicada text;
COMMIT;
NOTIFY pgrst, 'reload schema';
