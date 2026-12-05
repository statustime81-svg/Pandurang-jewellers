# Admin route, theme, and test catalogue

## Admin route
`/admin` now opens the admin login route. After an administrator signs in, the login page forwards them to `/admin/dashboard`. The admin sidebar uses the storefront burgundy, cream, and gold colors.

## Create a disposable test catalogue
1. Open Supabase Dashboard → SQL Editor.
2. Paste and run `supabase/test_catalogue_5x5.sql`.
3. It creates five TEST categories and 25 TEST products, five per category. Every product has a generated UUID, published/active status, stock, and a sample image URL.
4. Refresh `/collections` in the storefront. These are test listings with placeholder prices/images. Keep Razorpay in Test Mode.

To hide this catalogue later, run the two commented `UPDATE` statements at the bottom of the SQL file. Archiving preserves any test orders that reference the products.

## Source files changed
- `src/app/router.tsx`
- `src/components/admin/AdminLayout.tsx`
- `src/components/admin/AdminSidebar.tsx`
- `src/components/admin/AdminHeader.tsx`
- `src/pages/admin/AdminLoginPage.tsx`
- `src/pages/admin/ProductsPage.tsx`
- `src/pages/admin/CategoriesPage.tsx`
