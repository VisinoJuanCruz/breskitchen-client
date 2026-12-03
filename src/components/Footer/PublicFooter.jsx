
import { useLocation } from "react-router-dom";
import Footer from "./Footer";

export default function PublicFooter() {
  const location = useLocation();

  const publicRoutes = [
    "/",
    "/productos",
    "/ofertas",
    "/price-list",
    "/cart",
    "/sobre-mi",
  ];

  const showFooter = publicRoutes.includes(location.pathname);

  return showFooter ? <Footer /> : null;
}
