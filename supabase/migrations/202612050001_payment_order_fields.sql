-- Required by checkout_confirm_razorpay_payment after Razorpay signature validation.
alter table public.orders
  add column if not exists payment_method text,
  add column if not exists payment_provider text,
  add column if not exists payment_reference text;
