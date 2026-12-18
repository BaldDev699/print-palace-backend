ALTER TABLE public.orders
  ALTER COLUMN currency SET DEFAULT 'USD';

UPDATE public.orders
SET currency = 'USD'
WHERE currency IS NULL
   OR upper(currency) IN ('KSH', 'KES');
