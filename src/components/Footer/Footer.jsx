import React, { useEffect, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import "./footer.css";

export default function Footer() {
  const [footerVisible, setFooterVisible] = useState(false);

  useEffect(() => {
    const footer = document.querySelector(".footer-container");

    if (!footer) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setFooterVisible(entry.isIntersecting);
      },
      { threshold: 0.1 },
    );

    observer.observe(footer);

    return () => observer.disconnect();
  }, []);

  return (
    <>
      <div
        className={`footer-contact-bar ${
          footerVisible ? "footer-contact-bar-hidden" : ""
        }`}
      >
        <a
          href="https://www.instagram.com/breskitchenn"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Instagram de Breskitchen"
        >
          <i className="fa-brands fa-instagram" />
          <span>Instagram</span>
        </a>

        <a
          href="https://wa.me/2215113411"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Contactar por WhatsApp"
        >
          <i className="fa-brands fa-whatsapp" />
          <span>Contacto</span>
        </a>
      </div>

      <footer className="footer-container">
        <div className="footer-content">
          <div className="footer-brand">
            <span className="footer-brand-name">Breskitchen</span>
            <p>Pastelería artesanal hecha con dedicación.</p>
          </div>

          <div className="footer-social">
            <a
              href="https://www.instagram.com/breskitchenn"
              target="_blank"
              rel="noopener noreferrer"
              className="footer-social-link instagram"
            >
              <i className="fa-brands fa-instagram" />
              Instagram
            </a>

            <a
              href="https://wa.me/2215113411"
              target="_blank"
              rel="noopener noreferrer"
              className="footer-social-link whatsapp"
            >
              <i className="fa-brands fa-whatsapp" />
              Contacto
            </a>
          </div>
        </div>

        <div className="footer-bottom">
          © {new Date().getFullYear()} Breskitchen. Todos los derechos
          reservados.
        </div>
      </footer>
    </>
  );
}
