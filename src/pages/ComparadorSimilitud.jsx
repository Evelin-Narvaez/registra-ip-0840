import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Layout from "../components/Layout";
import "./ComparadorSimilitud.css";

const API_URL = "https://registra-ip-server-0840.onrender.com";

function ComparadorSimilitud() {
  const { folio } = useParams();
  const navigate = useNavigate();

  const [obraOriginal, setObraOriginal] = useState(null);
  const [obrasSimilares, setObrasSimilares] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const obtenerSimilares = async () => {
      try {
        setCargando(true);
        setError("");

        const respuesta = await fetch(
          `${API_URL}/obras/${encodeURIComponent(folio)}/similares`
        );

        if (!respuesta.ok) {
          throw new Error("No fue posible obtener las obras similares.");
        }

        const datos = await respuesta.json();

        setObraOriginal(datos.obraOriginal);
        setObrasSimilares(datos.similares || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setCargando(false);
      }
    };

    obtenerSimilares();
  }, [folio]);

  const obtenerColor = (similitud) => {
    if (similitud < 40) return "verde";
    if (similitud <= 70) return "amarillo";
    return "rojo";
  };

const reportarPlagio = (obra) => {
  navigate("/reportar-plagio", {
    state: {
      folioOriginal: obraOriginal.folio,
      folioCoincidencia: obra.folio,
      porcentajeSimilitud: obra.similitud
    }
  });
};

  const formatearFecha = (fecha) => {
    if (!fecha) return "No disponible";

    const fechaFormateada = new Date(fecha);

    if (Number.isNaN(fechaFormateada.getTime())) {
      return fecha;
    }

    return fechaFormateada.toLocaleDateString("es-MX");
  };

  const TarjetaObra = ({ obra, original = false }) => (
    <article className={`comparador-tarjeta ${original ? "obra-original" : ""}`}>
      <div className="comparador-etiqueta">
        {original ? "OBRA ORIGINAL" : "OBRA COMPARADA"}
      </div>

      <h3>{obra.titulo}</h3>

      <p className="comparador-folio">{obra.folio}</p>

      <p><strong>Autor:</strong> {obra.autor || "No disponible"}</p>
      <p><strong>CategorÃ­a:</strong> {obra.categoria || "No disponible"}</p>
      <p><strong>Fecha:</strong> {formatearFecha(obra.fechaRegistro)}</p>

      <p className="comparador-descripcion">
        <strong>DescripciÃ³n:</strong><br />
        {obra.descripcion || "Sin descripciÃ³n"}
      </p>

      {obra.archivo && (
        <a
          className="comparador-archivo"
          href={`${API_URL}/uploads/${encodeURIComponent(obra.archivo)}`}
          target="_blank"
          rel="noreferrer"
        >
          Ver archivo adjunto
        </a>
      )}
    </article>
  );

  return (
    <Layout>
      <main className="comparador-contenedor">
        <header className="comparador-encabezado">
          <div>
            <p className="comparador-superior">ANÃLISIS DE OBRAS</p>
            <h1>Comparador de similitud</h1>
            <p>
              Revisa las coincidencias de texto entre la obra seleccionada
              y otras obras registradas.
            </p>
          </div>

          <button
            className="comparador-volver"
            onClick={() => navigate("/galeria")}
          >
            Volver a la galerÃ­a
          </button>
        </header>

        {cargando && (
          <p className="comparador-mensaje">
            Analizando obras...
          </p>
        )}

        {!cargando && error && (
          <p className="comparador-error">{error}</p>
        )}

        {!cargando && !error && obraOriginal && (
          <>
            <section className="comparador-original">
              <h2>Obra seleccionada</h2>
              <TarjetaObra obra={obraOriginal} original />
            </section>

            <section className="comparador-resultados">
              <h2>Obras con mayor similitud</h2>

              {/* NUEVA LEYENDA DE NIVELES DE SIMILITUD */}
              <div className="comparador-leyenda">
                <h3>GuÃ­a de niveles de similitud</h3>

                <div className="comparador-leyenda-items">
                  <div className="comparador-leyenda-item">
                    <span className="leyenda-indicador verde"></span>
                    <div>
                      <strong>Similitud baja</strong>
                      <p>Menos del 40%</p>
                    </div>
                  </div>

                  <div className="comparador-leyenda-item">
                    <span className="leyenda-indicador amarillo"></span>
                    <div>
                      <strong>Similitud moderada</strong>
                      <p>Del 40% al 70%</p>
                    </div>
                  </div>

                  <div className="comparador-leyenda-item">
                    <span className="leyenda-indicador rojo"></span>
                    <div>
                      <strong>Similitud alta</strong>
                      <p>MÃ¡s del 70%</p>
                    </div>
                  </div>
                </div>
              </div>

              {obrasSimilares.length === 0 ? (
                <p>No hay otras obras registradas para comparar.</p>
              ) : (
                obrasSimilares.map((obra) => {
                  const color = obtenerColor(obra.similitud);

                  return (
                    <article
                      className="comparador-resultado"
                      key={obra.folio}
                    >
                      <div className="comparador-dos-columnas">
                        <TarjetaObra obra={obra} />

                        <div className={`comparador-medidor ${color}`}>
                          <span className="medidor-etiqueta">
                            Similitud textual
                          </span>

                          <strong className="medidor-porcentaje">
                            {obra.similitud}%
                          </strong>

                          <div
                            className="medidor-fondo"
                            role="progressbar"
                            aria-label={`Similitud textual: ${obra.similitud}%`}
                            aria-valuenow={obra.similitud}
                            aria-valuemin="0"
                            aria-valuemax="100"
                          >
                            <div
                              className="medidor-progreso"
                              style={{ width: `${obra.similitud}%` }}
                            />
                          </div>

                          <span className="medidor-estado">
                            {color === "verde"
                              ? "Similitud baja"
                              : color === "amarillo"
                              ? "Similitud moderada"
                              : "Similitud alta"}
                          </span>

                          {obra.similitud > 70 && (
                            <button
                              className="comparador-reportar"
                              onClick={() => reportarPlagio(obra)}
                            >
                              Reportar como plagio
                            </button>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })
              )}
            </section>

            <p className="comparador-nota">
              Nota: este comparador utiliza una simulaciÃ³n educativa de
              similitud textual. Sus resultados no constituyen una
              determinaciÃ³n profesional de plagio.
            </p>
          </>
        )}
      </main>
    </Layout>
  );
}

export default ComparadorSimilitud;
