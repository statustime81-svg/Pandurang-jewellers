# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])

```

You can also install [eslint-plugin-react-x](https://npmx.dev/package/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://npmx.dev/package/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])

```
# Pandurang Jewellers setup

The app is React, Vite, Tailwind, Node.js, and Supabase. `npm run dev` starts Vite with the project's local Node API middleware, so local API requests work without `vercel dev`.

## Local setup

1. Copy `.env.example` to `.env.local`.
2. Fill in the Supabase and Razorpay values listed below. Keep server secrets out of `VITE_` variables.
3. Run:

   ```powershell
   npm install
   npm run dev
   ```

The local APIs are served by the Vite Node process at `/api/*`. If an API returns an error, check the same terminal where `npm run dev` is running; it prints the backend error and route name.

## Environment values

| Name | Where used |
| --- | --- |
| `VITE_SUPABASE_URL` | Browser app Supabase connection |
| `VITE_SUPABASE_ANON_KEY` | Browser app; safe with RLS enabled |
| `VITE_RAZORPAY_KEY_ID` | Razorpay checkout script in the browser |
| `SUPABASE_URL` | Node API Supabase connection; may match `VITE_SUPABASE_URL` |
| `SUPABASE_ANON_KEY` | Node API auth-token verification |
| `SUPABASE_SERVICE_ROLE_KEY` | Node API only, required for trusted order/admin operations |
| `RAZORPAY_KEY_ID` | Node API Razorpay order creation |
| `RAZORPAY_KEY_SECRET` | Node API only, used for order creation and payment signature verification |
| `RAZORPAY_WEBHOOK_SECRET` | Node API webhook validation |
| `PUBLIC_SITE_URL` | Canonical site URL for SEO endpoints |

Never put `SUPABASE_SERVICE_ROLE_KEY`, `RAZORPAY_KEY_SECRET`, or `RAZORPAY_WEBHOOK_SECRET` in a `VITE_` variable or commit their values.

## Supabase SQL setup

Run the files in `supabase/migrations` in ascending filename order in **Supabase → SQL Editor**. This includes `202612050001_payment_order_fields.sql`, which adds the payment metadata columns used when a successful Razorpay payment is confirmed. Run `supabase/seed.sql` only if you want starter data. The storefront uses demo catalogue content when no active/published catalogue data exists yet.

The admin account needs an active `public.profiles` row with `role = 'admin'`.

## Production deployment

The `api/` Node handlers can be deployed as Vercel Node functions if you continue using your existing Vercel project. Add the same server environment values in its project settings. Local development uses `npm run dev`; it does not require the Vercel CLI.

For Razorpay, configure the webhook at `https://YOUR_DEPLOYMENT_DOMAIN/api/payments/webhook` with `payment.captured` and `payment.failed` events. Keep test keys paired with Test Mode and live keys paired with Live Mode.

## Credentials in the uploaded archive

The original archive included credential values in `.env.example`. This package replaces them with placeholders. Rotate any Razorpay secret and any Supabase service-role/secret key that was present in the uploaded archive, then update Vercel variables. The Supabase anon key is intended for client use, but should still match the current project.
