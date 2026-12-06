
import { Link } from "react-router-dom";
import CarouselProducts from "../Carousel/Carousel.jsx";
import CakeList from "../Carousel/CakeList.jsx";
import Spinner from "react-bootstrap/Spinner";
import { buildWhatsAppUrl } from "../../config/business.js";
import "./publicity.css";

const LOGO_URL = "https://i.imgur.com/FS05DJJ.jpg";

export default function Publicity({
  isLoggedIn,
  cakes = [],
  loading = true,
  loadError = "",
}) {
  const products = Array.isArray(cakes) ? cakes : [];

  const oferCakes = products.filter((cake) => cake.ofer === true);

  const outstandingCakes = products.filter(
    (cake) => cake.outstanding === true
  );

  const carouselCakes = products.filter(
    (cake) => cake.carousel === true
  );

  return (
    <main className="publicity-container">

      {/* PORTADA */}
      <section
        className="publicity-hero"
        aria-labelledby="publicity-title"
      >
        <div className="publicity-hero-content">

          <img
            src={LOGO_URL}
            alt="Logo oficial de Breskitchen"
            className="publicity-logo"
          />

          <p className="publicity-eyebrow">
            Pastelería artesanal
          </p>

          <h1
            id="publicity-title"
            className="publicity-title"
          >
            Pequeños momentos, grandes sabores.
          </h1>

          <p className="publicity-description">
            Elaboramos productos artesanales con dedicación,
            cuidando cada detalle para que disfrutes algo rico
            en cada ocasión.
          </p>

          <div className="publicity-hero-actions">

            <Link
              to="/productos"
              className="publicity-primary-cta"
            >
              Descubrir productos
            </Link>

            <a
              href={buildWhatsAppUrl(
                "Hola Breskitchen, quisiera hacer un pedido."
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="publicity-secondary-cta"
            >
              Hacer un pedido
            </a>

          </div>

          <p className="publicity-hero-note">
            Hecho artesanalmente, pensado para compartir.
          </p>

        </div>
      </section>

      {/* COMO COMPRAR */}
      <section
        className="publicity-order-section"
        aria-label="Cómo realizar un pedido"
      >
        <div className="publicity-order-step">
          <span className="publicity-step-number">01</span>
          <div>
            <h2>Elegí tus productos</h2>
            <p>
              Explorá nuestro catálogo y descubrí nuestras
              preparaciones.
            </p>
          </div>
        </div>

        <div className="publicity-order-step">
          <span className="publicity-step-number">02</span>
          <div>
            <h2>Armá tu pedido</h2>
            <p>
              Seleccioná lo que más te guste y agregalo al carrito.
            </p>
          </div>
        </div>

        <div className="publicity-order-step">
          <span className="publicity-step-number">03</span>
          <div>
            <h2>Contactanos</h2>
            <p>
              Coordiná tu pedido directamente con nosotros.
            </p>
          </div>
        </div>
      </section>

      {/* CARRUSEL */}
      {(loading || carouselCakes.length > 0) && (
        <section
          className="carousel-container"
          aria-label="Productos destacados"
        >
          {loading ? (
            <div className="publicity-loading" role="status">
              <Spinner animation="border" />
              <span>Cargando productos destacados...</span>
            </div>
          ) : (
            <CarouselProducts TORTAS={carouselCakes} />
          )}
        </section>
      )}

      {/* CATÁLOGO */}
      <section className="resumen-productos-container">

        <div className="publicity-section-heading">
          <p className="publicity-eyebrow">
            Nuestras preparaciones
          </p>

          <h2 className="publicity-subtitle">
            Un poquito de dulzura
          </h2>

          <p className="publicity-section-description">
            Descubrí nuestras opciones y encontrá tu próximo
            favorito.
          </p>
        </div>

        {loading ? (
          <div className="publicity-loading" role="status">
            <Spinner animation="border" />
            <span>Cargando catálogo...</span>
          </div>
        ) : loadError ? (
          <div className="publicity-catalog-message" role="alert">
            <h2>No pudimos cargar los productos</h2>
            <p>
              En este momento no podemos conectar con nuestro
              catálogo. Por favor, intentá nuevamente más tarde.
            </p>
          </div>
        ) : products.length > 0 ? (
          <>
            <CakeList
              cakes={products}
              isLoggedIn={isLoggedIn}
            />

            <div className="publicity-section-action">
              <Link
                to="/productos"
                className="publicity-outline-cta"
              >
                Ver todos los productos
              </Link>
            </div>
          </>
        ) : (
          <div className="publicity-catalog-message">
            <h2>Estamos preparando algo rico</h2>
            <p>
              Próximamente vas a poder descubrir nuestras
              preparaciones.
            </p>
          </div>
        )}

      </section>

      {/* OFERTAS */}
      {!loading && !loadError && oferCakes.length > 0 && (
        <section className="resumen-productos-container">

          <div className="publicity-section-heading">
            <p className="publicity-eyebrow">
              Oportunidades especiales
            </p>

            <h2 className="publicity-subtitle">
              Nuestras ofertas
            </h2>

            <p className="publicity-section-description">
              Aprovechá estas opciones especiales.
            </p>
          </div>

          <CakeList
            cakes={oferCakes}
            isLoggedIn={isLoggedIn}
          />

          <div className="publicity-section-action">
            <Link
              to="/ofertas"
              className="publicity-outline-cta"
            >
              Ver todas las ofertas
            </Link>
          </div>

        </section>
      )}

      {/* DESTACADOS */}
      {!loading && !loadError && outstandingCakes.length > 0 && (
        <section className="resumen-productos-container">

          <div className="publicity-section-heading">
            <p className="publicity-eyebrow">
              Selección Breskitchen
            </p>

            <h2 className="publicity-subtitle">
              Nuestros favoritos
            </h2>

            <p className="publicity-section-description">
              Algunas de las preparaciones que queremos
              recomendarte.
            </p>
          </div>

          <CakeList
            cakes={outstandingCakes}
            isLoggedIn={isLoggedIn}
          />

        </section>
      )}

      {/* CTA FINAL */}
      <section className="publicity-final-cta">

        <div>
          <p className="publicity-eyebrow">
            Estamos para ayudarte
          </p>

          <h2>¿Tenés ganas de algo rico?</h2>

          <p>
            Contactanos y coordinemos tu próximo pedido.
          </p>
        </div>

        <a
          href={buildWhatsAppUrl(
            "Hola Breskitchen, quisiera consultar por sus productos."
          )}
          target="_blank"
          rel="noopener noreferrer"
          className="publicity-primary-cta"
        >
          Contactar por WhatsApp
        </a>

      </section>

    </main>
  );
}
