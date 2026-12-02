
import "./sobremi.css";
import FotoPerfil from "../../assets/gisecv.jpeg";

export default function SobreMi() {
  return (
    <main className="sobremi-page">
      <article className="sobremi-container">
        <header className="sobremi-header">
          <span className="sobremi-eyebrow">Conocé nuestra historia</span>
          <h1 className="sobremi-title">Gisela Inés Breska</h1>
          <p className="sobremi-subtitle">
            Una pasión por la pastelería convertida en un emprendimiento.
          </p>
        </header>

        <section className="sobremi-intro">
          <div className="sobremi-image-container">
            <img
              src={FotoPerfil}
              alt="Gisela Inés Breska"
              className="sobremi-image"
            />
          </div>

          <div className="sobremi-intro-text">
            <h2>¡Bienvenidos a mi mundo dulce!</h2>
            <p>
              Mi nombre es Gisela Inés Breska, y soy una apasionada amante de
              la pastelería y la panadería. Desde muy joven, descubrí que la
              magia de crear delicias dulces era mi verdadera vocación. Hoy,
              me complace compartir mi amor por la repostería con todos
              ustedes a través de mi emprendimiento.
            </p>
          </div>
        </section>

        <div className="sobremi-content">
          <section className="sobremi-section">
            <h2>Mi pasión por la pastelería</h2>
            <p>
              Cada día, me despierto emocionada por la oportunidad de crear
              obras maestras en forma de budines, tortas, galletas, pan dulce
              y pastafrolas. Cada receta que elaboro es una expresión de mi
              amor y dedicación a este arte. Cada bocado que prueban mis
              clientes lleva consigo la esencia de mi pasión por la
              pastelería.
            </p>
          </section>

          <section className="sobremi-section">
            <h2>Experiencia y formación</h2>
            <p>
              Actualmente, estoy en constante aprendizaje para perfeccionar
              mis habilidades. Estoy participando en cursos especializados,
              como "Bordes Filosos", "Galletas de la Fortuna", "Tortas
              Decoradas" y "Decoración". Esto me permite estar a la
              vanguardia de las tendencias y garantizar la más alta calidad
              en cada creación que sale de mi cocina.
            </p>
          </section>

          <section className="sobremi-section">
            <h2>Nuestra filosofía</h2>
            <p>
              En mi emprendimiento, no solo creamos delicias para el paladar,
              sino que también construimos confianza. Cada producto que
              ofrezco es una muestra de mi compromiso con la excelencia y
              la satisfacción de mis clientes. Cada dulce que sale de mi
              horno está impregnado con amor y dedicación.
            </p>
          </section>

          <section className="sobremi-section">
            <h2>Confía en mí</h2>
            <p>
              Puedes confiar en que cada dulce que compres en mi tienda es
              el resultado de años de experiencia, formación continua y una
              verdadera pasión por la pastelería. Mi objetivo es que cada
              bocado te transporte a un mundo de sabores y emociones.
            </p>
          </section>

          <section className="sobremi-section sobremi-thanks">
            <h2>¡Gracias por ser parte de esta dulce aventura!</h2>
            <p>
              Estoy emocionada de compartir mi amor por la pastelería contigo
              y espero que disfrutes de cada creación tanto como yo disfruto
              haciéndolas.
            </p>
            <p>
              Si tienes alguna pregunta o solicitud especial, no dudes en
              contactarme. Estoy aquí para hacer que tus momentos dulces
              sean aún más especiales.
            </p>
          </section>
        </div>

        <footer className="sobremi-signature">
          <p>Con amor y azúcar,</p>
          <span className="sobremi-heart" aria-label="corazón">
            ♥
          </span>
          <strong>Gisela Inés Breska</strong>
        </footer>
      </article>
    </main>
  );
}
