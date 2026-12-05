import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Clock3,
  Expand,
  Gem,
  MapPin,
  Phone,
  Sparkles,
  X,
} from "lucide-react";
import { Link } from "react-router-dom";
import "./about-page.css";

const gallery = [
  {
    src: "/images/about/mangalsutra-display.webp",
    alt: "Gold mangalsutra designs displayed on a burgundy jewellery tray",
    title: "Mangalsutra collection",
    className: "about-gallery__item about-gallery__item--one",
    reveal: "left",
  },
  {
    src: "/images/about/mangalsutra-detail.webp",
    alt: "Traditional gold mangalsutra with detailed pendant",
    title: "Traditional mangalsutra",
    className: "about-gallery__item about-gallery__item--two",
    reveal: "right",
  },
  {
    src: "/images/about/traditional-necklaces.webp",
    alt: "Traditional gold necklace designs from the store",
    title: "Traditional jewellery",
    className: "about-gallery__item about-gallery__item--three",
    reveal: "right",
  },
  {
    src: "/images/about/necklace-set.webp",
    alt: "Gold necklace set arranged in a jewellery display box",
    title: "Necklace designs",
    className: "about-gallery__item about-gallery__item--four",
    reveal: "up",
  },
  {
    src: "/images/about/ring-detail.webp",
    alt: "Gold ring with a green stone",
    title: "Gemstone ring",
    className: "about-gallery__item about-gallery__item--five",
    reveal: "left",
  },
  {
    src: "/images/about/hand-jewellery.webp",
    alt: "Traditional gold rings worn on the hand",
    title: "Gold rings",
    className: "about-gallery__item about-gallery__item--six",
    reveal: "up",
  },
  {
    src: "/images/about/gold-chain.webp",
    alt: "Close-up of a gold chain pendant",
    title: "Gold chain",
    className: "about-gallery__item about-gallery__item--seven",
    reveal: "right",
  },
];

export default function AboutPage() {
  const [activeImageIndex, setActiveImageIndex] = useState<number | null>(null);
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    const root = document.querySelector<HTMLElement>(".pj-about-page");
    if (!root) return;

    const revealItems = new Set(root.querySelectorAll<HTMLElement>("[data-reveal]"));
    const textItems = root.querySelectorAll<HTMLElement>(
      "h1, h2, h3, p, a, button:not(.about-gallery__item), figcaption, figcaption span, .about-gallery__caption, .about-visit__detail, .about-visit__detail span",
    );
    textItems.forEach((item) => {
      item.dataset.textReveal = "up";
      revealItems.add(item);
    });

    const items = Array.from(revealItems);
    if (!items.length) return;

    root.classList.add("pj-about-page--animated");
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      items.forEach((item) => item.classList.add("is-visible"));
      return;
    }
    if (!("IntersectionObserver" in window)) {
      items.forEach((item) => item.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries, currentObserver) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            currentObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -35px 0px" },
    );

    items.forEach((item, index) => {
      const delay = `${Math.min(index % 5, 4) * 75}ms`;
      item.style.setProperty("--reveal-delay", delay);
      item.style.setProperty("--text-reveal-delay", delay);
      observer.observe(item);
    });

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (activeImageIndex === null) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setActiveImageIndex(null);
      if (event.key === "ArrowRight") {
        setActiveImageIndex((index) => index === null ? 0 : (index + 1) % gallery.length);
      }
      if (event.key === "ArrowLeft") {
        setActiveImageIndex((index) => index === null ? 0 : (index - 1 + gallery.length) % gallery.length);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [activeImageIndex]);

  const showPreviousImage = () => {
    setActiveImageIndex((index) => index === null ? 0 : (index - 1 + gallery.length) % gallery.length);
  };
  const showNextImage = () => {
    setActiveImageIndex((index) => index === null ? 0 : (index + 1) % gallery.length);
  };

  return (
    <main className="pj-about-page">
      <div className="pj-about-shell">
        <section className="about-story" aria-labelledby="about-title">
          <div className="about-story__copy">
            <p className="about-kicker" data-reveal="up">
              <span /> OUR STORY
            </p>
            <h1 id="about-title" className="about-title" data-reveal="up">
              Jewellery made to become <em>part of your story.</em>
            </h1>
            <p className="about-intro" data-reveal="up">
              Pandurang Jewellers is a family-run jewellery store in Hangal,
              Karnataka, offering a thoughtful selection of gold jewellery for
              life’s special moments.
            </p>

            <div className="about-care-card" data-reveal="up">
              <span className="about-care-card__icon" aria-hidden="true">
                <Sparkles size={25} strokeWidth={1.45} />
              </span>
              <div>
                <h2>Chosen with care</h2>
                <p>
                  A considered collection of traditional and everyday pieces,
                  selected to be treasured for years to come.
                </p>
              </div>
            </div>

            <div className="about-story-note" data-reveal="up">
              <div className="about-section-heading">
                <h2>Our Story</h2>
                <span />
              </div>
              <p>
                Rooted in family values, Pandurang Jewellers brings a personal,
                trustworthy and warm jewellery buying experience to our
                community in Hangal.
              </p>
            </div>
          </div>

          <figure className="about-owner" data-reveal="right">
            <img
              src="/images/about/store-owner-hd.webp"
              alt="Pandurang Jewellers proprietor at the Hangal showroom"
              loading="eager"
            />
            <figcaption>
              <Gem size={15} strokeWidth={1.5} />
              <span>PANDURANG JEWELLERS · HANGAL</span>
            </figcaption>
          </figure>
        </section>

        <section className="about-gallery-section" aria-labelledby="about-gallery-title">
          <div className="about-gallery-section__heading" data-reveal="up">
            <div>
              <p className="about-kicker"><span /> A CLOSER LOOK</p>
              <div className="about-section-heading">
                <h2 id="about-gallery-title">A glimpse of our jewellery</h2>
                <span />
              </div>
              <p className="about-gallery-section__intro">
                A few pieces from our collection, photographed at our store.
              </p>
            </div>
            <Link className="about-text-link" to="/collections">
              EXPLORE COLLECTION <ArrowUpRight size={15} />
            </Link>
          </div>

          <div className="about-gallery">
            {gallery.map((item, index) => (
              <button
                type="button"
                className={item.className}
                data-reveal={item.reveal}
                key={item.src}
                onClick={() => setActiveImageIndex(index)}
                aria-label={`View image: ${item.title}`}
              >
                <img src={item.src} alt={item.alt} loading="lazy" />
                <span className="about-gallery__caption">{item.title}</span>
                <span className="about-gallery__zoom" aria-hidden="true"><Expand size={15} /></span>
              </button>
            ))}
          </div>

          <p className="about-gallery-hint" data-reveal="up">
            Select a photograph to view the collection
          </p>
        </section>

        <section className="about-location" aria-labelledby="about-location-title">
          <figure className="about-location__visual" data-reveal="left">
            <img
              src="/images/about/store-front.webp"
              alt="Pandurang Jewellers shopfront in Hangal"
              loading="lazy"
            />
            <figcaption>
              <span>OUR SHOWROOM</span>
              <strong>Hangal, Karnataka</strong>
            </figcaption>
          </figure>

          <div className="about-location__content">
            <p className="about-kicker"><span /> VISIT OUR STORE</p>
            <h2 id="about-location-title" className="about-location__title">
              A warm welcome in <em>Hangal</em>
            </h2>
            <p className="about-location__intro">
              Visit Pandurang Jewellers and explore our collection in person.
              We’ll be happy to help you find a piece for your special moment.
            </p>

            <div className="about-location__details">
              <div className="about-location__detail about-location__detail--address" data-reveal="up">
                <span className="about-location__icon"><MapPin size={18} /></span>
                <div><span>OUR ADDRESS</span><p>Hangal, Karnataka 581104</p></div>
              </div>
              <a className="about-location__detail" href="tel:+919916451674" data-reveal="up">
                <span className="about-location__icon"><Phone size={17} /></span>
                <div><span>CALL US</span><p>+91 99164 51674</p></div>
              </a>
              <div className="about-location__detail" data-reveal="up">
                <span className="about-location__icon"><Clock3 size={18} /></span>
                <div><span>STORE HOURS</span><p>Daily, 11 AM – 9 PM</p></div>
              </div>
            </div>

            <div className="about-location__map" data-reveal="right">
              <iframe
                title="Map showing Pandurang Jewellers in Hangal, Karnataka"
                src="https://www.google.com/maps?q=Pandurang%20Jewellers%2C%20Hangal%2C%20Karnataka%20581104&output=embed"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
              <span className="about-location__map-label"><MapPin size={13} /> FIND US IN HANGAL</span>
            </div>

            <a
              className="about-location__button"
              href="https://www.google.com/maps/search/?api=1&query=Pandurang+Jewellers+Hangal+Karnataka+581104"
              target="_blank"
              rel="noreferrer"
              data-reveal="up"
            >
              GET DIRECTIONS <ArrowUpRight size={16} />
            </a>
          </div>
        </section>
      </div>

      {activeImageIndex !== null && (
        <div
          className="about-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label="Jewellery photo viewer"
          onClick={() => setActiveImageIndex(null)}
          onTouchStart={(event) => { touchStartX.current = event.touches[0]?.clientX ?? null; }}
          onTouchEnd={(event) => {
            const start = touchStartX.current;
            const end = event.changedTouches[0]?.clientX;
            if (start !== null && end !== undefined && Math.abs(end - start) > 55) {
              end < start ? showNextImage() : showPreviousImage();
            }
            touchStartX.current = null;
          }}
        >
          <button className="about-lightbox__close" type="button" onClick={() => setActiveImageIndex(null)} aria-label="Close image viewer"><X size={22} /></button>
          <button className="about-lightbox__arrow about-lightbox__arrow--left" type="button" onClick={(event) => { event.stopPropagation(); showPreviousImage(); }} aria-label="Previous image"><ArrowLeft size={22} /></button>
          <div className="about-lightbox__content" onClick={(event) => event.stopPropagation()}>
            <img src={gallery[activeImageIndex].src} alt={gallery[activeImageIndex].alt} />
            <div className="about-lightbox__meta">
              <span>{gallery[activeImageIndex].title}</span>
              <span>{String(activeImageIndex + 1).padStart(2, "0")} / {String(gallery.length).padStart(2, "0")}</span>
            </div>
          </div>
          <button className="about-lightbox__arrow about-lightbox__arrow--right" type="button" onClick={(event) => { event.stopPropagation(); showNextImage(); }} aria-label="Next image"><ArrowRight size={22} /></button>
        </div>
      )}
    </main>
  );
}
