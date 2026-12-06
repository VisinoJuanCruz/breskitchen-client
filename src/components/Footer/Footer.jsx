
import { useEffect, useRef, useState } from "react";
import "./footer.css";
import { buildWhatsAppUrl } from "../../config/business.js";

const INSTAGRAM_URL = "https://www.instagram.com/breskitchenn";

function InstagramIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="21"
      height="21"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r=".8" fill="currentColor" />
    </svg>
  );
}

function WhatsAppIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="21"
      height="21"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M20.5 11.7a8.5 8.5 0 0 1-12.6 7.5L3 21l1.8-4.7A8.5 8.5 0 1 1 20.5 11.7Z" />
      <path d="M8.5 8.5c.4 2.5 2.5 4.6 5 5" />
      <path d="M8.5 8.5l1.5-.5 1 2-1 1" />
      <path d="m13.5 13.5 1-1 2 1-.5 1.5" />
    </svg>
  );
}

export default function Footer() {
  const [footerVisible, setFooterVisible] = useState(false);
  const footerRef = useRef(null);

  const whatsappUrl = buildWhatsAppUrl(
    "Hola Breskitchen, quisiera hacer una consulta."
  );

  useEffect(() => {
    const footer = footerRef.current;

    if (!footer || !("IntersectionObserver" in window)) {
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        setFooterVisible(entry.isIntersecting);
      },
      { threshold: 0.1 }
    );

    observer.observe(footer);

    return () => observer.disconnect();
  }, []);

  return (
    <>
      {/* BARRA FLOTANTE */}

      <nav
        className={`footer-contact-bar ${
          footerVisible ? "footer-contact-bar-hidden" : ""
        }`}
        aria-label="Contacto rápido"
      >
        <a
          href={INSTAGRAM_URL}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Visitar Instagram de Breskitchen"
          className="contact-bar-instagram"
        >
          <InstagramIcon />
          <span>Instagram</span>
        </a>

        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Contactar por WhatsApp"
          className="contact-bar-whatsapp"
        >
          <WhatsAppIcon />
          <span>Contacto</span>
        </a>
      </nav>

      {/* FOOTER */}

      <footer className="footer-container" ref={footerRef}>
        <div className="footer-content">

          <div className="footer-brand">
            <span className="footer-brand-name">
              Breskitchen
            </span>

            <p>
              Pastelería artesanal hecha con dedicación.
            </p>
          </div>

          <div className="footer-social">

            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="footer-social-link instagram"
              aria-label="Instagram de Breskitchen"
            >
              <InstagramIcon />
              <span>Instagram</span>
            </a>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="footer-social-link whatsapp"
              aria-label="WhatsApp de Breskitchen"
            >
              <WhatsAppIcon />
              <span>Contacto</span>
            </a>

          </div>

        </div>

        <div className="footer-bottom">
          © {new Date().getFullYear()} Breskitchen.
          Todos los derechos reservados.
        </div>
      </footer>
    </>
  );
}
