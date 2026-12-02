import CarouselProducts from "../Carousel/Carousel.jsx";
import CakeList from "../Carousel/CakeList.jsx";
import "./publicity.css";
import Spinner from "react-bootstrap/Spinner";

export default function Publicity({
  isLoggedIn,
  cakes = [],
  loading = true,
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
      <section className="publicity-intro" aria-labelledby="publicity-title">
        <p className="publicity-eyebrow">Pastelería artesanal</p>
        <h1 id="publicity-title" className="publicity-title">
          Hecho con dedicación, pensado para disfrutar.
        </h1>
        <p className="publicity-description">
          Descubrí nuestras preparaciones y elegí algo rico para compartir.
        </p>
      </section>

      <section
        className="carousel-container"
        aria-label="Productos destacados"
      >
        {loading ? (
          <div className="publicity-loading" role="status">
            <Spinner animation="border" />
            <span className="visually-hidden">Cargando productos...</span>
          </div>
        ) : (
          <CarouselProducts TORTAS={carouselCakes} />
        )}
      </section>

      <section className="resumen-productos-container">
        <h2 className="publicity-subtitle">Nuestros productos</h2>
        <p className="publicity-section-description">
          Conocé algunas de nuestras preparaciones.
        </p>

        {loading ? (
          <div className="publicity-loading" role="status">
            <Spinner animation="border" />
            <span className="visually-hidden">Cargando productos...</span>
          </div>
        ) : (
          <CakeList cakes={products} isLoggedIn={isLoggedIn} />
        )}
      </section>

      {!loading && oferCakes.length > 0 && (
        <section className="resumen-productos-container">
          <h2 className="publicity-subtitle">Ofertas</h2>
          <p className="publicity-section-description">
            Aprovechá estas opciones especiales.
          </p>
          <CakeList cakes={oferCakes} isLoggedIn={isLoggedIn} />
        </section>
      )}

      {!loading && outstandingCakes.length > 0 && (
        <section className="resumen-productos-container">
          <h2 className="publicity-subtitle">Productos destacados</h2>
          <p className="publicity-section-description">
            Algunas de las preparaciones que queremos recomendarte.
          </p>
          <CakeList
            cakes={outstandingCakes}
            isLoggedIn={isLoggedIn}
          />
        </section>
      )}
    </main>
  );
}