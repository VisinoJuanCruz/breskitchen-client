import { useEffect, useRef, useState } from "react";
import Container from "react-bootstrap/Container";
import Nav from "react-bootstrap/Nav";
import Navbar from "react-bootstrap/Navbar";
import NavDropdown from "react-bootstrap/NavDropdown";
import { Link, useNavigate } from "react-router-dom";

import "./header.css";

function Header({ onLogout, isLoggedIn, isAdmin = false, cakesInOfer = [] }) {
  const navigate = useNavigate();
  const [expanded, setExpanded] = useState(false);

  const handleLogoutClick = async () => {
    await onLogout();
    navigate("/");
  };

  const navbarRef = useRef(null);

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (
        expanded &&
        navbarRef.current &&
        !navbarRef.current.contains(event.target)
      ) {
        setExpanded(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, [expanded]);

  return (
    <Navbar
      ref={navbarRef}
      expanded={expanded}
      onToggle={setExpanded}
      collapseOnSelect
      expand="lg"
      className="site-navbar"
    >
      <Container className="header-container">
        <Navbar.Brand
          className="header-brand"
          as={Link}
          to="/"
          aria-label="Breskitchen - Inicio"
        >
          <span className="header-logo-container">
            <img
              className="img-logo"
              src="https://i.imgur.com/FS05DJJ.jpg"
              alt=""
            />
          </span>

          <span className="header-brand-name">Breskitchen</span>
        </Navbar.Brand>

        <Navbar.Toggle
          aria-controls="basic-navbar-nav"
          aria-label="Abrir menú de navegación"
        />

        <Navbar.Collapse id="basic-navbar-nav">
          <Nav className="ms-auto header-nav">
            <Nav.Link as={Link} to="/">
              Inicio
            </Nav.Link>

            <Nav.Link as={Link} to="/productos">
              Productos
            </Nav.Link>

            {cakesInOfer.length > 0 && (
              <Nav.Link as={Link} to="/ofertas">
                Ofertas
              </Nav.Link>
            )}

            <Nav.Link as={Link} to="/price-list">
              Lista de precios
            </Nav.Link>

            <Nav.Link as={Link} to="/cart">
              Mi carrito
            </Nav.Link>

            <Nav.Link as={Link} to="/sobre-mi">
              Sobre mí
            </Nav.Link>

            {isAdmin ? (
              <NavDropdown
                title="Mi emprendimiento"
                id="basic-nav-dropdown"
                className="header-dropdown"
              >
                <NavDropdown.Item as={Link} to="/catalog-admin">
  Administrar catálogo
</NavDropdown.Item>
                <NavDropdown.Item as={Link} to="/customers">
                  Clientes
                </NavDropdown.Item>
                <NavDropdown.Item as={Link} to="/stock">
                  Mis ingredientes
                </NavDropdown.Item>

                <NavDropdown.Item as={Link} to="/add-ingredient">
                  Agregar ingrediente
                </NavDropdown.Item>

                <NavDropdown.Item as={Link} to="/recipes">
                  Mis recetas
                </NavDropdown.Item>

                <NavDropdown.Item as={Link} to="/add-recipe">
                  Agregar receta
                </NavDropdown.Item>

                <NavDropdown.Divider />

                <NavDropdown.Item onClick={handleLogoutClick}>
                  Cerrar sesión
                </NavDropdown.Item>
              </NavDropdown>
            ) : isLoggedIn ? (
              <Nav.Link onClick={handleLogoutClick}>
                Cerrar sesión
              </Nav.Link>
            ) : (
              <Nav.Link as={Link} to="/login">
                Iniciar sesión
              </Nav.Link>
            )}
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}

export default Header;
