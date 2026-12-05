import { useEffect, useMemo, useState, type ChangeEvent, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, Check, LockKeyhole, MapPin, PackageCheck, UserRound } from "lucide-react";
import { useAuth } from "../../hooks/useAuth";
import { clearCart, getCartItems, type CartEntry } from "../../services/cartStorage";
import BrandLoadingState from "../../components/layout/BrandLoadingState";
import CheckoutPaymentSection from "./CheckoutPaymentSection";
import CouponCodeField from "./CouponCodeField";
import AppliedCoupon from "./AppliedCoupon";
import CheckoutTotals from "./CheckoutTotals";
import { useCoupon } from "./useCoupon";
import { toCheckoutPaymentInput } from "./checkoutPayload";
import type { CheckoutAddress, CheckoutCustomer, CheckoutLine } from "./paymentTypes";

const currency = (amount: number) => new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
}).format(amount);

type FormState = {
  fullName: string;
  email: string;
  phone: string;
  address: string;
  addressLine2: string;
  city: string;
  state: string;
  pincode: string;
};

const empty: FormState = {
  fullName: "", email: "", phone: "", address: "", addressLine2: "", city: "", state: "", pincode: "",
};

const fieldClass = "mt-2 min-h-12 w-full border border-[#ded6ca] bg-[#fffdfa] px-4 py-3 text-sm text-[#302d29] outline-none transition duration-200 placeholder:text-[#aaa196] hover:border-[#b9a47e] focus:border-[#8f6d3f] focus:ring-2 focus:ring-[#c6a46b]/15";
const labelClass = "block text-[11px] font-medium tracking-[0.04em] text-[#625b52]";

function CheckoutStep({ number, label, active, complete }: { number: number; label: string; active?: boolean; complete?: boolean }) {
  return (
    <div className={`flex items-center gap-2 ${active ? "text-[#641b2a]" : complete ? "text-[#8f6d3f]" : "text-[#9b958b]"}`}>
      <span className={`grid h-7 w-7 place-items-center rounded-full border ${active ? "border-[#641b2a] bg-[#641b2a] text-white" : complete ? "border-[#b9915b] bg-[#f5eddf]" : "border-[#d9d2c7] bg-[#fbf9f5]"}`}>
        {complete ? <Check size={13} /> : <span className="text-[10px]">{number}</span>}
      </span>
      <span className="text-[9px] font-medium uppercase tracking-[0.13em] sm:text-[10px]">{label}</span>
    </div>
  );
}

export default function CheckoutPage() {
  const { user, loading: authLoading } = useAuth();
  const [items, setItems] = useState<CartEntry[]>(() => getCartItems());
  const [form, setForm] = useState<FormState>(() => ({
    ...empty,
    email: user?.email ?? "",
    fullName: user?.user_metadata?.full_name ?? "",
  }));
  const [ready, setReady] = useState<{
    customer: CheckoutCustomer;
    address: CheckoutAddress;
    items: CheckoutLine[];
    couponCode: string | null;
  } | null>(null);
  const [error, setError] = useState("");
  const [completedOrderId, setCompletedOrderId] = useState<string | null>(null);

  useEffect(() => {
    const refresh = () => setItems(getCartItems());
    window.addEventListener("pandurang-cart-updated", refresh);
    return () => window.removeEventListener("pandurang-cart-updated", refresh);
  }, []);

  useEffect(() => {
    setForm((current) => ({
      ...current,
      email: current.email || user?.email || "",
      fullName: current.fullName || user?.user_metadata?.full_name || "",
    }));
  }, [user?.id]);

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + Number(item.product.price) * item.quantity, 0),
    [items],
  );
  const checkoutLines = useMemo(
    () => items.map((item) => ({ productId: item.product.id, variantId: item.variantId ?? null, quantity: item.quantity })),
    [items],
  );
  const coupon = useCoupon(checkoutLines);

  function update(event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  function prepare(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (coupon.code && coupon.status !== "applied") {
      setError("Apply the coupon or remove it before continuing.");
      return;
    }
    try {
      const input = toCheckoutPaymentInput(form, checkoutLines);
      setReady({ ...input, couponCode: coupon.status === "applied" ? coupon.code : null });
    } catch (issue) {
      setError(issue instanceof Error ? issue.message : "Check your delivery details and try again.");
    }
  }

  if (authLoading) {
    return (
      <main className="mx-auto min-h-[55vh] max-w-[1320px] px-5 sm:px-8">
        <BrandLoadingState label="Preparing secure checkout" variant="page" />
      </main>
    );
  }

  if (completedOrderId) {
    return (
      <main className="mx-auto flex min-h-[60vh] max-w-3xl flex-col items-center justify-center px-5 py-20 text-center">
        <span className="grid h-14 w-14 place-items-center rounded-full border border-[#c6a46b] bg-[#f6efdf] text-[#8f6d3f]"><Check size={24} /></span>
        <p className="mt-6 text-[10px] uppercase tracking-[0.22em] text-[#8f6d3f]">Payment verified</p>
        <h1 className="pj-display mt-3 text-4xl text-[#641b2a]">Thank you for your order</h1>
        <p className="mt-4 text-sm text-[#777168]">Your order is confirmed. Reference: {completedOrderId}</p>
        <Link className="mt-7 inline-flex items-center gap-2 bg-[#641b2a] px-6 py-3 text-[10px] uppercase tracking-[0.14em] text-white transition hover:bg-[#4c1320]" to="/account/orders">View order history <ArrowRight size={14} /></Link>
      </main>
    );
  }

  if (items.length === 0) {
    return (
      <main className="mx-auto min-h-[60vh] max-w-[1180px] px-5 py-20 text-center">
        <p className="text-[10px] uppercase tracking-[0.2em] text-[#8f6d3f]">Your selection</p>
        <h1 className="pj-display mt-3 text-4xl text-[#641b2a]">Your bag is empty</h1>
        <Link className="mt-7 inline-flex items-center gap-2 border-b border-[#b9915b] pb-1 text-[10px] uppercase tracking-[0.12em]" to="/collections"><ArrowLeft size={14} /> Browse collections</Link>
      </main>
    );
  }

  return (
    <main className="mx-auto min-h-[65vh] max-w-[1320px] px-5 py-9 sm:px-8 sm:py-12 lg:px-10">
      <div className="mb-8 flex flex-col gap-6 border-b border-[#e8e0d4] pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[9px] uppercase tracking-[0.22em] text-[#987748]">Pandurang Jewellers · Secure checkout</p>
          <h1 className="pj-display mt-2 text-4xl text-[#641b2a] sm:text-5xl">Delivery details</h1>
          <p className="mt-2 max-w-xl text-xs leading-5 text-[#777168]">A few details and your chosen pieces will be on their way to you.</p>
        </div>
        <nav aria-label="Checkout progress" className="flex items-center gap-3 self-start sm:self-auto sm:gap-5">
          <CheckoutStep number={1} label="Delivery" active />
          <span className="h-px w-5 bg-[#d8c9a9] sm:w-10" />
          <CheckoutStep number={2} label="Payment" />
          <span className="h-px w-5 bg-[#d8c9a9] sm:w-10" />
          <CheckoutStep number={3} label="Confirm" />
        </nav>
      </div>

      <div className="grid items-start gap-7 lg:grid-cols-[minmax(0,1fr)_390px] xl:gap-10">
        <div className="space-y-5">
          {!ready ? (
            <form onSubmit={prepare} className="overflow-hidden border border-[#e6ded2] bg-white shadow-[0_12px_35px_rgba(47,34,20,0.045)]">
              <section className="p-5 sm:p-8">
                <div className="mb-6 flex items-center gap-3">
                  <span className="grid h-10 w-10 place-items-center rounded-full bg-[#f6f0e6] text-[#8f6d3f]"><UserRound size={17} strokeWidth={1.5} /></span>
                  <div><p className="text-[9px] uppercase tracking-[0.18em] text-[#987748]">01 · Your details</p><h2 className="pj-display mt-1 text-2xl text-[#302d29]">Contact information</h2></div>
                </div>
                <div className="grid gap-x-5 gap-y-4 sm:grid-cols-2">
                  <label className={labelClass}>Full name<input className={fieldClass} name="fullName" value={form.fullName} onChange={update} autoComplete="name" placeholder="Name on your order" required /></label>
                  <label className={labelClass}>Email address<input className={fieldClass} name="email" type="email" value={form.email} onChange={update} autoComplete="email" placeholder="you@example.com" required /></label>
                  <label className={`${labelClass} sm:col-span-2`}>Phone number<input className={fieldClass} name="phone" type="tel" inputMode="tel" value={form.phone} onChange={update} autoComplete="tel" placeholder="10-digit mobile number" required /></label>
                </div>
              </section>

              <section className="border-t border-[#eee8df] p-5 sm:p-8">
                <div className="mb-6 flex items-center gap-3">
                  <span className="grid h-10 w-10 place-items-center rounded-full bg-[#f6f0e6] text-[#8f6d3f]"><MapPin size={17} strokeWidth={1.5} /></span>
                  <div><p className="text-[9px] uppercase tracking-[0.18em] text-[#987748]">02 · Where to deliver</p><h2 className="pj-display mt-1 text-2xl text-[#302d29]">Shipping address</h2></div>
                </div>
                <div className="grid gap-x-5 gap-y-4 sm:grid-cols-2">
                  <label className={`${labelClass} sm:col-span-2`}>Address line 1<textarea className={`${fieldClass} min-h-20 resize-y`} name="address" value={form.address} onChange={update} autoComplete="address-line1" placeholder="House number, street, area" required /></label>
                  <label className={`${labelClass} sm:col-span-2`}>Address line 2 <span className="font-normal text-[#9a9389]">(optional)</span><input className={fieldClass} name="addressLine2" value={form.addressLine2} onChange={update} autoComplete="address-line2" placeholder="Landmark, apartment, floor" /></label>
                  <label className={labelClass}>City<input className={fieldClass} name="city" value={form.city} onChange={update} autoComplete="address-level2" placeholder="Your city" required /></label>
                  <label className={labelClass}>State<input className={fieldClass} name="state" value={form.state} onChange={update} autoComplete="address-level1" placeholder="Your state" required /></label>
                  <label className={labelClass}>PIN code<input className={fieldClass} name="pincode" value={form.pincode} onChange={(event) => setForm((current) => ({ ...current, pincode: event.target.value.replace(/\D/g, "").slice(0, 6) }))} inputMode="numeric" autoComplete="postal-code" placeholder="6-digit PIN" required /></label>
                </div>
              </section>

              <div className="border-t border-[#eee8df] bg-[#fcfaf6] p-5 sm:px-8 sm:py-6">
                {error && <p role="alert" className="mb-4 border border-[#e5c7c5] bg-[#fff5f3] px-4 py-3 text-xs text-[#8b302c]">{error}</p>}
                <button className="group flex min-h-14 w-full items-center justify-center gap-3 bg-[#641b2a] px-5 py-4 text-[10px] font-medium uppercase tracking-[0.16em] text-white shadow-[0_7px_18px_rgba(100,27,42,0.16)] transition duration-300 hover:-translate-y-0.5 hover:bg-[#4c1320] hover:shadow-[0_12px_24px_rgba(100,27,42,0.22)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b9915b]">
                  Continue to secure payment <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" />
                </button>
                <p className="mt-4 flex items-center justify-center gap-2 text-[10px] text-[#777168]"><LockKeyhole size={13} className="text-[#8f6d3f]" /> Your payment details are protected by Razorpay</p>
              </div>
            </form>
          ) : (
            <div className="space-y-4">
              <section className="flex items-start justify-between gap-4 border border-[#e6ded2] bg-white p-5 shadow-[0_8px_24px_rgba(47,34,20,0.035)] sm:p-6">
                <div className="flex gap-3">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#f6f0e6] text-[#8f6d3f]"><Check size={16} /></span>
                  <div><p className="text-[9px] uppercase tracking-[0.17em] text-[#987748]">Delivery address saved</p><h2 className="pj-display mt-1 text-xl text-[#302d29]">{ready.customer.name}</h2><p className="mt-2 text-xs leading-5 text-[#777168]">{ready.customer.phone}<br />{ready.address.address_line1}{ready.address.address_line2 ? `, ${ready.address.address_line2}` : ""}, {ready.address.city}, {ready.address.state} {ready.address.pincode}</p></div>
                </div>
                <button type="button" onClick={() => setReady(null)} className="shrink-0 text-[9px] uppercase tracking-[0.12em] text-[#641b2a] underline underline-offset-4 hover:text-[#987748]">Edit</button>
              </section>
              <CheckoutPaymentSection customer={ready.customer} address={ready.address} items={ready.items} couponCode={ready.couponCode} subtotal={coupon.quote?.subtotal ?? subtotal} quote={coupon.quote} onSuccess={(orderId) => { setCompletedOrderId(orderId); clearCart(); setItems([]); }} />
            </div>
          )}

          {!ready && <div className="space-y-3"><CouponCodeField state={coupon} onCodeChange={coupon.setCode} onApply={() => void coupon.apply()} onRemove={coupon.remove} />{coupon.quote && <AppliedCoupon quote={coupon.quote} />}</div>}
        </div>

        <aside className="h-fit overflow-hidden border border-[#e4d9c8] bg-[#f7f1e7] shadow-[0_12px_35px_rgba(47,34,20,0.06)] lg:sticky lg:top-28">
          <div className="bg-[#641b2a] px-5 py-5 text-white sm:px-6">
            <p className="text-[9px] uppercase tracking-[0.2em] text-[#e9d6b4]">Your selection</p>
            <h2 className="pj-display mt-1 text-2xl">Order summary</h2>
          </div>
          <div className="p-5 sm:p-6">
            <p className="mb-3 text-[9px] uppercase tracking-[0.16em] text-[#8b806e]">{items.length} {items.length === 1 ? "piece" : "pieces"} in your bag</p>
            <div className="divide-y divide-[#e4dacb]">
              {items.map((item, index) => (
                <div key={`${item.product.id}-${item.selectedSize ?? ""}-${index}`} className="flex gap-3 py-4 first:pt-1">
                  <div className="relative h-[76px] w-[68px] shrink-0 overflow-hidden bg-[#eee6d9]">
                    <img src={item.product.image} alt={item.product.name} className="h-full w-full object-cover transition duration-500 hover:scale-110" />
                    <span className="absolute right-1 top-1 grid h-5 min-w-5 place-items-center rounded-full bg-[#641b2a] px-1 text-[9px] text-white">{item.quantity}</span>
                  </div>
                  <div className="flex min-w-0 flex-1 items-start justify-between gap-3 pt-1">
                    <div className="min-w-0"><p className="line-clamp-2 text-xs font-medium leading-5 text-[#302d29]">{item.product.name}</p><p className="mt-1 text-[10px] text-[#81796f]">Qty {item.quantity}{item.selectedSize ? ` · ${item.selectedSize}` : ""}</p></div>
                    <p className="shrink-0 text-xs font-medium text-[#641b2a]">{currency(Number(item.product.price) * item.quantity)}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-2 border-t border-[#dcd0bd] pt-4"><CheckoutTotals subtotal={subtotal} quote={coupon.quote} /></div>
            <div className="mt-5 flex items-center gap-2 border-t border-[#e4dacb] pt-4 text-[9px] leading-4 text-[#777168]"><PackageCheck size={14} className="shrink-0 text-[#8f6d3f]" /> Shipping details are confirmed before payment.</div>
            <Link to="/cart" className="mt-5 inline-flex items-center gap-2 text-[9px] uppercase tracking-[0.12em] text-[#641b2a] transition hover:text-[#987748]"><ArrowLeft size={13} /> Return to bag</Link>
          </div>
        </aside>
      </div>
    </main>
  );
}
