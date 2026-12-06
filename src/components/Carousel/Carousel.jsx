import "./carousel.css";
import Carousel from "react-bootstrap/Carousel";

function CarouselProducts({ TORTAS = [] }) {
  if (!Array.isArray(TORTAS) || TORTAS.length === 0) return null;

  return (
    <Carousel className="carousel" interval={5000} pause="hover">
      {TORTAS.map((torta) => (
        <Carousel.Item key={torta._id}>
          <img
            src={torta.image}
            alt={torta.name || "Producto destacado de Breskitchen"}
            loading="lazy"
          />
          {(torta.name || torta.description) && (
            <Carousel.Caption>
              <div className="carousel-info">
                {torta.name && <h3 className="carousel-title">{torta.name}</h3>}
                {torta.description && (
                  <p className="carousel-description">{torta.description}</p>
                )}
              </div>
            </Carousel.Caption>
          )}
        </Carousel.Item>
      ))}
    </Carousel>
  );
}

export default CarouselProducts;
