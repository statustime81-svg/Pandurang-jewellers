import { useMemo } from "react";
import { Check } from "lucide-react";
import { Link, useLocation, useParams } from "react-router-dom";
import { formatPrice } from "../../features/products/demoData";

type DemoOrder = {
  orderId: string;
  customer: { fullName: string };
  items: { productId: string; name: string; quantity: number; price: number }[];
  subtotal: number;
};

export default function OrderConfirmationPage() {
  const { orderId } = useParams();
  const location = useLocation();

  const order = useMemo(() => {
    const stateOrder = (location.state as { order?: DemoOrder } | null)?.order;
    if (stateOrder) return stateOrder;
    try {
      return JSON.parse(sessionStorage.getItem("pandurang-last-demo-order") || "null") as DemoOrder | null;
    } catch {
      return null;
    }
  }, [location.state]);

  return (
    <main className="pj-container min-h-[65vh] py-14 sm:py-20">
      <div className="mx-auto max-w-2xl text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#e9efdf] text-[#425a32]"><Check size={25} strokeWidth={1.6} /></div>
        <p className="mt-6 text-[10px] tracking-[0.22em] text-[#8f6d3f]">DEMO ORDER RECEIVED</p>
        <h1 className="pj-display mt-3 text-4xl sm:text-5xl">Thank you{order?.customer?.fullName ? ", " + order.customer.fullName.split(" ")[0] : ""}</h1>
        <p className="mx-auto mt-4 max-w-lg text-sm leading-7 text-[#777168]">
          This is a frontend demonstration. The order has not been sent to the store and no payment was taken.
        </p>
        {order && (
          <div className="mt-8 border-y border-[#e8e0d4] py-5 text-left">
            <div className="flex justify-between gap-4 text-xs"><span className="text-[#777168]">Reference</span><span>{orderId || order.orderId}</span></div>
            <div className="mt-4 flex justify-between gap-4 text-xs"><span className="text-[#777168]">Demo subtotal</span><span>{formatPrice(order.subtotal)}</span></div>
            <div className="mt-4 space-y-2 border-t border-[#e8e0d4] pt-4">
              {order.items.map((item) => <div key={item.productId} className="flex justify-between gap-4 text-xs"><span>{item.name} × {item.quantity}</span><span>{formatPrice(item.price * item.quantity)}</span></div>)}
            </div>
          </div>
        )}
        <Link to="/collections" className="mt-8 inline-flex bg-[#302d29] px-6 py-4 text-[10px] tracking-[0.15em] text-white hover:bg-[#8f6d3f]">CONTINUE EXPLORING</Link>
      </div>
    </main>
  );
}
