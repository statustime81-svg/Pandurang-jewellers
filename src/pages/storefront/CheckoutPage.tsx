import { useState, type ChangeEvent, type FormEvent } from "react";
import { ArrowLeft, LockKeyhole } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../../features/cart/CartContext";
import { formatPrice } from "../../features/products/demoData";

type CustomerDetails = {
  fullName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
};

export default function CheckoutPage() {
  const { items, subtotal, clearCart } = useCart();
  const navigate = useNavigate();
  const [customer, setCustomer] = useState<CustomerDetails>({
    fullName: "", email: "", phone: "", address: "", city: "", state: "", pincode: "",
  });

  function updateField(event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    setCustomer((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  function submitOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (items.length === 0) return;

    const orderId = "PJ-" + Date.now().toString().slice(-8);
    const order = {
      orderId,
      customer,
      items: items.map(({ product, quantity }) => ({
        productId: product.id,
        name: product.name,
        quantity,
        price: product.price,
        image: product.image,
      })),
      subtotal,
      createdAt: new Date().toISOString(),
    };

    sessionStorage.setItem("pandurang-last-demo-order", JSON.stringify(order));
    clearCart();
    navigate("/order-confirmation/" + orderId, { state: { order } });
  }

  if (items.length === 0) {
    return (
      <main className="pj-container min-h-[60vh] py-20">
        <h1 className="pj-display text-4xl">Your bag is empty</h1>
        <Link to="/collections" className="mt-7 inline-flex items-center gap-2 border-b border-[#b9915b] pb-2 text-xs tracking-[0.1em]"><ArrowLeft size={14} /> SHOP COLLECTIONS</Link>
      </main>
    );
  }

  const fieldClass = "mt-1 w-full border border-[#d9d0c3] bg-[#fbf9f5] px-3 py-3 text-sm outline-none focus:border-[#8f6d3f]";

  return (
    <main className="pj-container min-h-[65vh] py-12 sm:py-16">
      <p className="text-[10px] tracking-[0.22em] text-[#8f6d3f]">SECURE CHECKOUT</p>
      <h1 className="pj-display mt-3 text-4xl sm:text-5xl">Delivery details</h1>
      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_360px]">
        <form onSubmit={submitOrder} className="space-y-8">
          <section>
            <h2 className="pj-display mb-5 text-2xl">Contact information</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="text-xs">Full name<input className={fieldClass} name="fullName" value={customer.fullName} onChange={updateField} autoComplete="name" required /></label>
              <label className="text-xs">Email address<input className={fieldClass} name="email" type="email" value={customer.email} onChange={updateField} autoComplete="email" required /></label>
              <label className="text-xs sm:col-span-2">Phone number<input className={fieldClass} name="phone" type="tel" inputMode="tel" pattern="[0-9+ ()-]{8,18}" value={customer.phone} onChange={updateField} autoComplete="tel" required /></label>
            </div>
          </section>

          <section>
            <h2 className="pj-display mb-5 text-2xl">Shipping address</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="text-xs sm:col-span-2">Street address<textarea className={fieldClass + " min-h-24 resize-y"} name="address" value={customer.address} onChange={updateField} autoComplete="street-address" required /></label>
              <label className="text-xs">City<input className={fieldClass} name="city" value={customer.city} onChange={updateField} autoComplete="address-level2" required /></label>
              <label className="text-xs">State<input className={fieldClass} name="state" value={customer.state} onChange={updateField} autoComplete="address-level1" required /></label>
              <label className="text-xs">PIN code<input className={fieldClass} name="pincode" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} value={customer.pincode} onChange={updateField} autoComplete="postal-code" required /></label>
            </div>
          </section>

          <section className="border border-[#e8e0d4] bg-[#f7f3ec] p-5">
            <h2 className="pj-display text-2xl">Payment</h2>
            <p className="mt-2 text-xs leading-6 text-[#777168]">Razorpay test-mode payment will be connected after the secure backend and payment verification endpoints are ready.</p>
            <div className="mt-4 flex items-center gap-2 text-xs"><LockKeyhole size={15} className="text-[#8f6d3f]" /> No payment will be taken in this demo checkout.</div>
          </section>

          <button type="submit" className="w-full bg-[#302d29] px-5 py-4 text-[10px] tracking-[0.16em] text-white hover:bg-[#8f6d3f]">PLACE DEMO ORDER · {formatPrice(subtotal)}</button>
          <p className="text-[10px] leading-5 text-[#777168]">This demo checkout does not create a production order or charge a payment method.</p>
        </form>

        <aside className="h-fit border border-[#e8e0d4] bg-[#f7f3ec] p-6">
          <h2 className="pj-display text-2xl">Your order</h2>
          <div className="mt-5 divide-y divide-[#e2d9ca]">
            {items.map(({ product, quantity }) => (
              <div key={product.id} className="flex justify-between gap-4 py-3 text-xs">
                <span>{product.name} <span className="text-[#777168]">× {quantity}</span></span>
                <span className="shrink-0">{formatPrice(product.price * quantity)}</span>
              </div>
            ))}
          </div>
          <div className="mt-2 flex justify-between border-t border-[#e2d9ca] pt-4 text-sm font-medium"><span>Subtotal</span><span>{formatPrice(subtotal)}</span></div>
          <p className="mt-3 text-[10px] leading-5 text-[#777168]">Final shipping, tax, and payable amount will be validated by the backend in the full checkout flow.</p>
        </aside>
      </div>
    </main>
  );
}
