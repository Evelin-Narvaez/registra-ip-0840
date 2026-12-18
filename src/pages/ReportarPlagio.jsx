import { useLocation, useNavigate } from "react-router-dom";
import { useState } from "react";
import Layout from "../components/Layout";
import "./ReportarPlagio.css";

const API_URL = "https://registra-ip-server-0840.onrender.com";

function ReportarPlagio() {
  const navigate = useNavigate();
  const location = useLocation();

  const {
    folioOriginal,
    folioCoincidencia,
    porcentajeSimilitud
  } = location.state || {};

  const [motivo, setMotivo] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [errores, setErrores] = useState([]);
  const [enviado, setEnviado] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [folioCaso, setFolioCaso] = useState("");

  async function manejarEnvio(evento) {
    evento.preventDefault();

    const nuevosErrores = [];

    if (!motivo) {
      nuevosErrores.push("Selecciona el motivo del reporte.");
    }

    if (descripcion.trim().length < 20) {
      nuevosErrores.push(
        "La descripciÃ³n debe contener al menos 20 caracteres."
      );
    }

    if (
      typeof porcentajeSimilitud !== "number" ||
      porcentajeSimilitud < 0 ||
      porcentajeSimilitud > 100
    ) {
      nuevosErrores.push("El porcentaje de similitud no es vÃ¡lido.");
    }

    setErrores(nuevosErrores);

    if (nuevosErrores.length > 0) return;

    try {
      setEnviando(true);

      // Crear el expediente en el backend.
      const usuario = JSON.parse(localStorage.getItem("registraIpUsuario") || "{}");
      const respuesta = await fetch(`${API_URL}/casos`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          folioObraOriginal: folioOriginal,
          folioObraSospechosa: folioCoincidencia,
          porcentajeSimilitud,
          correoUsuario: usuario.correo || ""
        })
      });

      const datos = await respuesta.json();

      if (!respuesta.ok) {
        throw new Error(
          datos.mensaje || "No fue posible crear el expediente."
        );
      }

      // Conservar tambiÃ©n el reporte de la PrÃ¡ctica 6.
      const reporte = {
        id: `REP-${Date.now()}`,
        folioOriginal,
        folioCoincidencia,
        porcentajeSimilitud,
        motivo,
        descripcion: descripcion.trim(),
        fecha: new Date().toISOString(),
        estado: "Pendiente de revisiÃ³n",
        folioCaso: datos.folio
      };

      const reportesGuardados = JSON.parse(
        localStorage.getItem("registraIpReportes") || "[]"
      );

      reportesGuardados.push(reporte);

      localStorage.setItem(
        "registraIpReportes",
        JSON.stringify(reportesGuardados)
      );

      setFolioCaso(datos.caso?.folio || datos.folio);
      setEnviado(true);
    } catch (error) {
      setErrores([error.message]);
    } finally {
      setEnviando(false);
    }
  }

  if (!folioOriginal || !folioCoincidencia) {
    return (
      <Layout>
        <main className="reporte-contenedor">
          <section className="reporte-card">
            <h1>No se encontrÃ³ la informaciÃ³n del reporte</h1>
            <p>
              Regresa al comparador y selecciona una obra para reportar.
            </p>

            <button
              type="button"
              className="reporte-btn-principal"
              onClick={() => navigate("/galeria")}
            >
              Volver a la galerÃ­a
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
                  REGISTRA-IP / VERIFICACIÃ“N
                </span>

                <h1>Reporte de posible plagio</h1>

                <p>
                  Completa la informaciÃ³n para solicitar una revisiÃ³n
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

                <div>
                  <span>Porcentaje de similitud</span>
                  <strong>{porcentajeSimilitud}%</strong>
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
                    <option value="Similitud en el tÃ­tulo">
                      Similitud en el tÃ­tulo
                    </option>
                    <option value="Similitud en la descripciÃ³n">
                      Similitud en la descripciÃ³n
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
                    DescripciÃ³n del reporte *
                  </label>

                  <textarea
                    id="descripcion"
                    rows="5"
                    placeholder="Explica por quÃ© consideras que existe una posible similitud indebida entre las obras..."
                    value={descripcion}
                    onChange={(evento) =>
                      setDescripcion(evento.target.value)
                    }
                  />

                  <small>
                    MÃ­nimo 20 caracteres.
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
                    disabled={enviando}
                  >
                    Cancelar
                  </button>

                  <button
                    type="submit"
                    className="reporte-btn-principal"
                    disabled={enviando}
                  >
                    {enviando ? "Registrando..." : "Enviar reporte"}
                  </button>
                </div>

              </form>
            </>
          ) : (
            <div className="reporte-exito">
              <div className="reporte-exito-icono">âœ“</div>

              <h1>Reporte registrado</h1>

              <p>
                El expediente se creÃ³ correctamente y quedÃ³ en estado
                Reportado.
              </p>

              <p>
                <strong>Folio del caso: {folioCaso}</strong>
              </p>

              <button
                type="button"
                className="reporte-btn-principal"
                onClick={() => navigate("/casos")}
              >
                Ver expedientes de casos
              </button>
            </div>
          )}

        </section>
      </main>
    </Layout>
  );
}

export default ReportarPlagio;

