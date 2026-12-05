import { createBrowserRouter, Link, Navigate } from "react-router-dom";

import AdminLayout from "../components/admin/AdminLayout";
import StorefrontLayout from "../components/layout/StorefrontLayout";

import AdminLoginPage from "../pages/admin/AdminLoginPage";
import BannersPage from "../pages/admin/BannersPage";
import CategoriesPage from "../pages/admin/CategoriesPage";
import ContentPagesPage from "../pages/admin/ContentPagesPage";
import ContactInquiriesPage from "../pages/admin/ContactInquiriesPage";
import DashboardPage from "../pages/admin/DashboardPage";
import InventoryPage from "../pages/admin/InventoryPage";
import MediaPage from "../pages/admin/MediaPage";
import OrdersPage from "../pages/admin/OrdersPage";
import ProductsPage from "../pages/admin/ProductsPage";
import SettingsPage from "../pages/admin/SettingsPage";
import TestimonialsPage from "../pages/admin/TestimonialsPage";

import AccountPage from "../pages/account/AccountPage";
import LoginPage from "../pages/account/LoginPage";
import RegisterPage from "../pages/account/RegisterPage";
import WishlistPage from "../pages/account/WishlistPage";

import AboutPage from "../pages/storefront/AboutPage";
import CartPage from "../pages/storefront/CartPage";
import CollectionDetailPage from "../pages/storefront/CollectionDetailPage";
import CollectionsPage from "../pages/storefront/CollectionsPage";
import ContactPage from "../pages/storefront/ContactPage";
import HomePage from "../pages/storefront/HomePage";
import SearchPage from "../pages/storefront/SearchPage";

import ProductDetailPage from "../features/product-detail/ProductDetailPage";
import CheckoutPage from "../features/checkout/CheckoutPage";
import AccountOrdersPage from "../features/account/AccountOrdersPage";
import AccountOrderDetailsPage from "../features/account/AccountOrderDetailsPage";
import AccountAddressesPage from "../features/account/AccountAddressesPage";

import AdminContentPages from "../features/admin/AdminContentPages";
import AdminReviewsPage from "../features/admin/reviews/AdminReviewsPage";
import AdminOrdersPage from "../features/admin/orders/AdminOrdersPage";
import AdminRefundsPage from "../features/admin/refunds/AdminRefundsPage";
import AdminPricingPage from "../features/admin/pricing/AdminPricingPage";
import AdminStaffPage from "../features/admin/staff/AdminStaffPage";
import AdminReportsPage from "../features/admin/reports/AdminReportsPage";

import StaffRoute from "../features/staff/StaffRoute";
import StaffLayout from "../layouts/StaffLayout";
import StaffHomePage from "../features/staff/StaffHomePage";
import StaffOrdersPage from "../features/staff/StaffOrdersPage";
import StaffInventoryPage from "../features/staff/StaffInventoryPage";
import StaffModuleGuard from "./route-guards/StaffModuleGuard";
import CustomerAccountGuard from "../features/auth/CustomerAccountGuard";

import SEOManager from "../features/seo/SEOManager";
import DynamicContentPage from "../features/content/DynamicContentPage";

function InfoPage({ title }: { title: string }) {
  return (
    <main className="pj-container min-h-[55vh] py-20">
      <p className="text-[10px] tracking-[0.2em] text-[#8f6d3f]">
        PANDURANG JEWELLERS
      </p>
      <h1 className="pj-display mt-4 text-4xl">{title}</h1>
      <Link
        to="/"
        className="mt-8 inline-flex border-b border-[#b9915b] pb-2 text-xs tracking-[0.1em]"
      >
        RETURN HOME
      </Link>
    </main>
  );
}

function AdminNotFoundPage() {
  return <section className="p-8">Admin page not found.</section>;
}

export const router = createBrowserRouter([
  {
    element: <SEOManager />,
    children: [
      {
        path: "/admin/login",
        element: <AdminLoginPage />,
      },
      {
        path: "/admin",
        element: <AdminLayout />,
        children: [
          // Opening /admin directly should always land on the admin sign-in
          // screen. AdminLoginPage forwards an already signed-in admin onward.
          { index: true, element: <Navigate to="/admin/login" replace /> },
          { path: "dashboard", element: <DashboardPage /> },
          { path: "products", element: <ProductsPage /> },
          { path: "categories", element: <CategoriesPage /> },
          { path: "inventory", element: <InventoryPage /> },
          { path: "orders", element: <AdminOrdersPage /> },
          { path: "inquiries", element: <ContactInquiriesPage /> },
          { path: "legacy-orders", element: <OrdersPage /> },
          { path: "media", element: <MediaPage /> },
          { path: "banners", element: <BannersPage /> },
          { path: "testimonials", element: <TestimonialsPage /> },
          { path: "content", element: <AdminContentPages /> },
          { path: "content-pages", element: <ContentPagesPage /> },
          { path: "settings", element: <SettingsPage /> },
          { path: "reviews", element: <AdminReviewsPage /> },
          { path: "refunds", element: <AdminRefundsPage /> },
          { path: "pricing", element: <AdminPricingPage /> },
          { path: "staff", element: <AdminStaffPage /> },
          { path: "reports", element: <AdminReportsPage /> },
          { path: "*", element: <AdminNotFoundPage /> },
        ],
      },
      {
        element: <StaffRoute />,
        children: [
          {
            element: <StaffLayout />,
            children: [
              { path: "/staff", element: <StaffHomePage /> },
              {
                path: "/staff/orders",
                element: (
                  <StaffModuleGuard module="orders">
                    <StaffOrdersPage />
                  </StaffModuleGuard>
                ),
              },
              {
                path: "/staff/inventory",
                element: (
                  <StaffModuleGuard module="inventory">
                    <StaffInventoryPage />
                  </StaffModuleGuard>
                ),
              },
            ],
          },
        ],
      },
      {
        path: "/",
        element: <StorefrontLayout />,
        children: [
          { index: true, element: <HomePage /> },
          { path: "collections", element: <CollectionsPage /> },
          {
            path: "collections/:slug",
            element: <CollectionDetailPage />,
          },
          { path: "search", element: <SearchPage /> },
          { path: "product/:slug", element: <ProductDetailPage /> },
          { path: "about", element: <AboutPage /> },
          { path: "contact", element: <ContactPage /> },
          { path: "faq", element: <InfoPage title="Frequently asked questions" /> },
          { path: "shipping", element: <InfoPage title="Shipping information" /> },
          { path: "returns", element: <InfoPage title="Returns and refunds" /> },
          { path: "privacy", element: <InfoPage title="Privacy policy" /> },
          { path: "terms", element: <InfoPage title="Terms and conditions" /> },
          { path: "pages/:slug", element: <DynamicContentPage /> },
          { path: "cart", element: <CartPage /> },
          { path: "checkout", element: <CheckoutPage /> },
          { path: "login", element: <LoginPage /> },
          { path: "register", element: <RegisterPage /> },
          { path: "auth/sign-in", element: <LoginPage /> },
          { path: "auth/sign-up", element: <RegisterPage /> },
          { path: "auth/forgot-password", element: <LoginPage /> },
          {
            element: <CustomerAccountGuard />,
            children: [
              { path: "account", element: <AccountPage /> },
              { path: "account/orders", element: <AccountOrdersPage /> },
              { path: "account/orders/:orderId", element: <AccountOrderDetailsPage /> },
              { path: "account/addresses", element: <AccountAddressesPage /> },
              { path: "account/wishlist", element: <WishlistPage /> },
            ],
          },
          { path: "*", element: <InfoPage title="Page not found" /> },
        ],
      },
    ],
  },
]);
