import "./App.css";

import {
  BrowserRouter,
  Routes,
  Route,
  Navigate
} from "react-router-dom";

import Registro from "./pages/Registro";
import Dashboard from "./pages/Dashboard";
import RegistrarObra from "./pages/RegistrarObra";
import RutaProtegida from "./components/RutaProtegida";
import Galeria from "./pages/Galeria";
import ComparadorSimilitud from "./pages/ComparadorSimilitud";
import ReportarPlagio from "./pages/ReportarPlagio";
import Casos from "./pages/Casos";
import CentroNotificaciones from "./pages/CentroNotificaciones";
import Usuarios from "./pages/Usuarios";

function App() {
  return (
    <BrowserRouter>
      <Routes>

        <Route
          path="/"
          element={<Registro />}
        />

        <Route
          path="/dashboard"
          element={
            <RutaProtegida>
              <Dashboard />
            </RutaProtegida>
          }
        />

        <Route
          path="/registrar-obra"
          element={
            <RutaProtegida>
              <RegistrarObra />
            </RutaProtegida>
          }
        />

          <Route
            path="/galeria"
            element={
              <RutaProtegida>
                <Galeria />
              </RutaProtegida>
            }
          />

            <Route
              path="/comparador/:folio"
              element={
                <RutaProtegida>
                  <ComparadorSimilitud />
                </RutaProtegida>
              }
            />

            <Route
              path="/reportar-plagio"
              element={
                <RutaProtegida>
                  <ReportarPlagio />
                </RutaProtegida>
              }
            />

            <Route
  path="/casos"
  element={
    <RutaProtegida>
      <Casos />
    </RutaProtegida>
  }
/>

        <Route path="/notificaciones" element={<RutaProtegida><CentroNotificaciones /></RutaProtegida>} />
        <Route path="/usuarios" element={<RutaProtegida roles={["Administrador"]}><Usuarios /></RutaProtegida>} />

        <Route
          path="*"
          element={<Navigate to="/" replace />}
        />

      </Routes>
    </BrowserRouter>
  );
}

export default App;
