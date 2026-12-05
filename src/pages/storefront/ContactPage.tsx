import { Link } from "react-router-dom";

export default function ContactPage() {
  return (
    <main className="pj-container min-h-[60vh] py-16 sm:py-24">
      <p className="text-[10px] tracking-[0.22em] text-[#8f6d3f]">GET IN TOUCH</p>
      <h1 className="pj-display mt-4 text-4xl sm:text-5xl">How can we help?</h1>
      <p className="mt-4 max-w-xl text-sm leading-7 text-[#777168]">
        For questions about a product, an order, or store information, please
        contact Pandurang Jewellers using the contact details shown in the
        website footer.
      </p>
      <Link to="/collections" className="mt-8 inline-flex border-b border-[#b9915b] pb-2 text-xs tracking-[0.1em]">
        BROWSE THE COLLECTION
      </Link>
    </main>
  );
}
