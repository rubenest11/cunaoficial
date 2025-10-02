
import type { RouteObject } from "react-router-dom";
import NotFound from "../pages/NotFound";
import Home from "../pages/home/page";
import Registro from "../pages/registro/page";
import Noticias from "../pages/noticias/page";
import Calendario from "../pages/calendario/page";
import Sedes from "../pages/sedes/page";
import Patrocinios from "../pages/patrocinios/page";
import Admin from "../pages/admin/page";

const routes: RouteObject[] = [
  {
    path: "/",
    element: <Home />,
  },
  {
    path: "/registro",
    element: <Registro />,
  },
  {
    path: "/noticias",
    element: <Noticias />,
  },
  {
    path: "/calendario",
    element: <Calendario />,
  },
  {
    path: "/sedes",
    element: <Sedes />,
  },
  {
    path: "/patrocinios",
    element: <Patrocinios />,
  },
  {
    path: "/admin",
    element: <Admin />,
  },
  {
    path: "*",
    element: <NotFound />,
  },
];

export default routes;
