import { Outlet } from "react-router-dom";
import StorefrontHeader from "./StorefrontHeader";
import StorefrontFooter from "./StorefrontFooter";

export default function StorefrontLayout() {
  return (
    <div className="pj-storefront min-h-screen bg-[#fbf9f5] text-[#302d29]">
      <StorefrontHeader />
      <Outlet />
      <StorefrontFooter />
    </div>
  );
}
