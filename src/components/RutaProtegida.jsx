import { Navigate } from "react-router-dom";

function RutaProtegida({ children, roles }) {
  let usuario = null;
  try {
    usuario = JSON.parse(localStorage.getItem("registraIpUsuario") || "null");
  } catch {
    usuario = null;
  }

  if (!usuario) return <Navigate to="/" replace />;
  if (roles && !roles.includes(usuario.rol || "Creador")) {
    return <Navigate to="/dashboard" replace />;
  }
  return children;
}

export default RutaProtegida;
