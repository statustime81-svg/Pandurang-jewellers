import { FaInstagram } from "react-icons/fa";
import { Link } from "react-router-dom";

export default function StorefrontFooter() {
  return (
    <footer className="pj-footer-enter border-t border-[#b99a5b] bg-[#fbf7f0] text-[#302d29]">
      <div className="pj-container grid gap-x-8 gap-y-10 py-11 sm:grid-cols-2 sm:py-14 lg:grid-cols-[1.2fr_0.82fr_1.08fr_1fr] lg:gap-x-12 lg:py-[4.25rem]">
        <div className="sm:col-span-2 lg:col-span-1">
          <Link to="/" aria-label="Pandurang Jewellers home" className="group inline-flex flex-col items-center text-center transition-transform duration-300 hover:scale-[1.02]">
            <svg aria-hidden="true" viewBox="0 0 84 54" className="mb-2 h-11 w-[68px] text-[#b99a5b] transition-transform duration-500 group-hover:-translate-y-1">
              <path d="M42 46c-2-12-2-25 0-39 2 14 2 27 0 39ZM39 43C27 35 20 26 16 15c12 5 20 14 23 28ZM45 43c12-8 19-17 23-28-12 5-20 14-23 28ZM36 45C23 45 13 40 5 31c12-2 23 2 32 12ZM48 45c13 0 23-5 31-14-12-2-23 2-32 12Z" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span className="font-sans text-[1.65rem] leading-none tracking-[0.17em] text-[#541820] sm:text-[1.8rem]">PANDURANG</span>
            <span className="mt-2 flex w-full items-center justify-center gap-2 text-[0.72rem] tracking-[0.38em] text-[#8f6d3f]">
              <span className="h-px w-8 bg-[#b99a5b]" />JEWELLERS<span className="h-px w-8 bg-[#b99a5b]" />
            </span>
          </Link>
          <p className="mt-5 max-w-[270px] text-sm leading-7 text-[#655e56] sm:text-[15px]">
            Jewellery made for the moments, memories, and milestones that matter.
          </p>
          <a href="#" aria-label="Instagram" className="mt-4 inline-flex text-[#541820] transition-all duration-300 hover:-translate-y-1 hover:scale-110 hover:text-[#a98147]"><FaInstagram size={19} /></a>
        </div>

        <div>
          <h2 className="mb-5 border-b border-[#b99a5b] pb-3 font-sans text-[11px] font-semibold tracking-[0.17em] text-[#541820]">EXPLORE</h2>
          <div className="flex flex-col items-start gap-3.5 text-sm text-[#514b44]">
            <Link className="pj-footer-navlink" to="/collections">Collections</Link>
            <Link className="pj-footer-navlink" to="/about">Our story</Link>
            <Link className="pj-footer-navlink" to="/contact">Contact us</Link>
          </div>
        </div>

        <div>
          <h2 className="mb-5 border-b border-[#b99a5b] pb-3 font-sans text-[11px] font-semibold tracking-[0.17em] text-[#541820]">CUSTOMER CARE</h2>
          <div className="flex flex-col items-start gap-3.5 text-sm text-[#514b44]">
            <Link className="pj-footer-navlink" to="/faq">FAQs</Link>
            <Link className="pj-footer-navlink" to="/shipping">Shipping information</Link>
            <Link className="pj-footer-navlink" to="/returns">Returns and refunds</Link>
          </div>
        </div>

        <div>
          <h2 className="mb-5 border-b border-[#b99a5b] pb-3 font-sans text-[11px] font-semibold tracking-[0.17em] text-[#541820]">GET IN TOUCH</h2>
          <p className="max-w-[290px] text-sm italic leading-7 text-[#514b44]">
            Contact details will be added once the store information is confirmed.
          </p>
          <Link to="/contact" style={{ color: "#ffffff" }} className="mt-4 inline-flex min-h-11 items-center justify-center rounded-sm bg-[#641c27] px-6 text-[11px] font-semibold tracking-[0.13em] !text-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:bg-[#4a151d] hover:!text-white hover:shadow-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#b99a5b]">
            CONTACT OUR TEAM
          </Link>
        </div>
      </div>

      <div className="border-t border-[#b99a5b] py-4 sm:py-5">
        <div className="pj-container grid items-center gap-3 text-[9px] tracking-[0.1em] text-[#655e56] sm:grid-cols-[1fr_auto_1fr] sm:text-[10px]">
          <span className="text-center sm:text-left">© 2026 PANDURANG JEWELLERS. ALL RIGHTS RESERVED.</span>
          <span aria-hidden="true" className="hidden items-center gap-3 text-[#b99a5b] sm:flex">
            <span className="h-px w-12 bg-[#b99a5b]" />
            <svg viewBox="0 0 84 54" className="h-7 w-11" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
              <path d="M42 47c-2-12-2-25 0-39 2 14 2 27 0 39ZM39 44C27 36 20 27 16 16c12 5 20 14 23 28ZM45 44c12-8 19-17 23-28-12 5-20 14-23 28ZM36 46C23 46 13 41 5 32c12-2 23 2 32 12ZM48 46c13 0 23-5 31-14-12-2-23 2-32 12Z" />
            </svg>
            <span className="h-px w-12 bg-[#b99a5b]" />
          </span>
          <span className="text-center tracking-[0.16em] sm:text-right">CRAFTED WITH CARE</span>
        </div>
      </div>
    </footer>
  );
}
