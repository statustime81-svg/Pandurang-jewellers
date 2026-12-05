import { RouterProvider } from "react-router-dom";
import { AuthProvider } from "../features/auth/AuthContext";
import { CartProvider } from "../features/cart/CartContext";
import { router } from "./router";
import SitePreloader from "../components/layout/SitePreloader";

export default function App() {
  return (
    <CartProvider>
      <AuthProvider>
        <>
          <RouterProvider router={router} />
          <SitePreloader />
        </>
      </AuthProvider>
    </CartProvider>
  );
}
