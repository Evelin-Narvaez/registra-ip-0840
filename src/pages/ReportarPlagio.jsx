import { useLocation, useNavigate } from "react-router-dom";
import { useState } from "react";
import Layout from "../components/Layout";
import "./ReportarPlagio.css";

function ReportarPlagio() {
  const navigate = useNavigate();
  const location = useLocation();

  const { folioOriginal, folioCoincidencia } = location.state || {};

  const [motivo, setMotivo] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [errores, setErrores] = useState([]);
  const [enviado, setEnviado] = useState(false);

  function manejarEnvio(evento) {
    evento.preventDefault();

    const nuevosErrores = [];

    if (!motivo) {
      nuevosErrores.push("Selecciona el motivo del reporte.");
    }

    if (descripcion.trim().length < 20) {
      nuevosErrores.push(
        "La descripción debe contener al menos 20 caracteres."
      );
    }

    setErrores(nuevosErrores);

    if (nuevosErrores.length > 0) return;

    const reporte = {
      id: `REP-${Date.now()}`,
      folioOriginal,
      folioCoincidencia,
      motivo,
      descripcion: descripcion.trim(),
      fecha: new Date().toISOString(),
      estado: "Pendiente de revisión"
    };

    const reportesGuardados = JSON.parse(
      localStorage.getItem("registraIpReportes") || "[]"
    );

    reportesGuardados.push(reporte);

    localStorage.setItem(
      "registraIpReportes",
      JSON.stringify(reportesGuardados)
    );

    setEnviado(true);
  }

  if (!folioOriginal || !folioCoincidencia) {
    return (
      <Layout>
        <main className="reporte-contenedor">
          <section className="reporte-card">
            <h1>No se encontró la información del reporte</h1>
            <p>
              Regresa al comparador y selecciona una obra para reportar.
            </p>

            <button
              type="button"
              className="reporte-btn-principal"
              onClick={() => navigate("/galeria")}
            >
              Volver a la galería
            </button>
          </section>
        </main>
      </Layout>
    );
  }

  return (
    <Layout>
      <main className="reporte-contenedor">
        <section className="reporte-card">

          {!enviado ? (
            <>
              <header className="reporte-encabezado">
                <span className="reporte-etiqueta">
                  REGISTRA-IP / VERIFICACIÓN
                </span>

                <h1>Reporte de posible plagio</h1>

                <p>
                  Completa la información para solicitar una revisión
                  de las obras seleccionadas.
                </p>
              </header>

              <div className="reporte-obras">
                <div>
                  <span>Obra original</span>
                  <strong>{folioOriginal}</strong>
                </div>

                <div>
                  <span>Obra comparada</span>
                  <strong>{folioCoincidencia}</strong>
                </div>
              </div>

              <form onSubmit={manejarEnvio} noValidate>

                <div className="reporte-campo">
                  <label htmlFor="motivo">
                    Motivo del reporte *
                  </label>

                  <select
                    id="motivo"
                    value={motivo}
                    onChange={(evento) => setMotivo(evento.target.value)}
                  >
                    <option value="">Selecciona un motivo</option>
                    <option value="Similitud en el título">
                      Similitud en el título
                    </option>
                    <option value="Similitud en la descripción">
                      Similitud en la descripción
                    </option>
                    <option value="Posible copia de contenido">
                      Posible copia de contenido
                    </option>
                    <option value="Otro">
                      Otro
                    </option>
                  </select>
                </div>

                <div className="reporte-campo">
                  <label htmlFor="descripcion">
                    Descripción del reporte *
                  </label>

                  <textarea
                    id="descripcion"
                    rows="5"
                    placeholder="Explica por qué consideras que existe una posible similitud indebida entre las obras..."
                    value={descripcion}
                    onChange={(evento) =>
                      setDescripcion(evento.target.value)
                    }
                  />

                  <small>
                    Mínimo 20 caracteres.
                  </small>
                </div>

                {errores.length > 0 && (
                  <div className="reporte-errores" role="alert">
                    {errores.map((error, index) => (
                      <p key={index}>{error}</p>
                    ))}
                  </div>
                )}

                <div className="reporte-acciones">
                  <button
                    type="button"
                    className="reporte-btn-secundario"
                    onClick={() =>
                      navigate(`/comparador/${folioOriginal}`)
                    }
                  >
                    Cancelar
                  </button>

                  <button
                    type="submit"
                    className="reporte-btn-principal"
                  >
                    Enviar reporte
                  </button>
                </div>

              </form>
            </>
          ) : (
            <div className="reporte-exito">
              <div className="reporte-exito-icono">✓</div>

              <h1>Reporte registrado</h1>

              <p>
                Tu reporte se guardó correctamente y quedó pendiente
                de revisión.
              </p>

              <button
                type="button"
                className="reporte-btn-principal"
                onClick={() => navigate("/galeria")}
              >
                Volver a la galería
              </button>
            </div>
          )}

        </section>
      </main>
    </Layout>
  );
}

export default ReportarPlagio;