

import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Layout from "../components/Layout";
import "../components/CentroNotificaciones.css";

const API_URL = "https://registra-ip-server-0840.onrender.com";

function CentroNotificaciones() {
  const navigate = useNavigate();

  const usuario = JSON.parse(
    localStorage.getItem("registraIpUsuario") || "{}"
  );

  const [notificaciones, setNotificaciones] = useState([]);
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(true);

  const cargar = useCallback(async () => {
    if (!usuario.correo) {
      setCargando(false);
      return;
    }

    try {
      const respuesta = await fetch(
        `${API_URL}/notificaciones?correo=${encodeURIComponent(usuario.correo)}`
      );

      const datos = await respuesta.json();

      if (!respuesta.ok) {
        throw new Error(
          datos.mensaje || "No se pudieron cargar las notificaciones."
        );
      }

      setNotificaciones(Array.isArray(datos) ? datos : []);
      setError("");
    } catch (e) {
      setError(e.message);
    } finally {
      setCargando(false);
    }
  }, [usuario.correo]);

  useEffect(() => {
    cargar();

    const intervalo = setInterval(cargar, 10000);

    return () => clearInterval(intervalo);
  }, [cargar]);

  async function marcarLeida(id) {
    try {
      const respuesta = await fetch(
        `${API_URL}/notificaciones/${encodeURIComponent(id)}/leida`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            correo: usuario.correo
          })
        }
      );

      const datos = await respuesta.json();

      if (!respuesta.ok) {
        throw new Error(datos.mensaje || "No se pudo actualizar.");
      }

      setNotificaciones(actuales =>
        actuales.map(n =>
          n.id === id ? { ...n, leida: true } : n
        )
      );

      setError("");
    } catch (e) {
      setError(e.message);
    }
  }

  const pendientes = notificaciones.filter(n => !n.leida).length;

  const formatearFecha = fecha => {
    if (!fecha) return "Fecha no disponible";

    const fechaValida = new Date(fecha);

    if (Number.isNaN(fechaValida.getTime())) {
      return "Fecha no disponible";
    }

    return fechaValida.toLocaleString("es-MX", {
      dateStyle: "medium",
      timeStyle: "short"
    });
  };

  return (
    <Layout>
      <main className="notificaciones-contenedor">

        <header className="notificaciones-encabezado">
          <div>
            <span className="notificaciones-superior">
              ACTIVIDAD DE TU CUENTA
            </span>

            <h1>Centro de notificaciones</h1>

            <p>
              Consulta las alertas y actualizaciones relacionadas con tus obras.
            </p>
          </div>

          <button
            className="notificaciones-volver"
            onClick={() => navigate("/dashboard")}
          >
            â† Volver al panel
          </button>
        </header>

        <section className="notificaciones-resumen">
          <div className="notificaciones-icono">
            <span>â™¢</span>
          </div>

          <div className="notificaciones-resumen-texto">
            <span>Notificaciones pendientes</span>
            <strong>{pendientes}</strong>
          </div>

          <div className="notificaciones-actualizacion">
            <span className="notificaciones-punto"></span>
            ActualizaciÃ³n automÃ¡tica cada 10 segundos
          </div>
        </section>

        {error && (
          <div className="notificaciones-error" role="alert">
            {error}
          </div>
        )}

        <section className="notificaciones-listado">
          <div className="notificaciones-listado-encabezado">
            <div>
              <h2>Tus notificaciones</h2>
              <p>
                {notificaciones.length} notificaciÃ³n(es) recibida(s)
              </p>
            </div>
          </div>

          {cargando ? (
            <div className="notificaciones-vacio">
              <span className="notificaciones-cargando"></span>
              <p>Cargando notificaciones...</p>
            </div>
          ) : notificaciones.length === 0 ? (
            <div className="notificaciones-vacio">
              <div className="notificaciones-vacio-icono">â™§</div>
              <h3>No tienes notificaciones todavÃ­a</h3>
              <p>
                AquÃ­ aparecerÃ¡n las alertas sobre coincidencias y cambios
                en el estado de tus casos.
              </p>
            </div>
          ) : (
            <div className="notificaciones-lista">
              {notificaciones.map(n => (
                <article
                  key={n.id}
                  className={`notificacion-tarjeta ${
                    n.leida ? "notificacion-leida" : "notificacion-pendiente"
                  }`}
                >
                  <div className="notificacion-icono">
                    {n.tipo === "cambio_estado" ? "â†»" : "!"}
                  </div>

                  <div className="notificacion-contenido">
                    <div className="notificacion-titulo-fila">
                      <h3>
                        {n.tipo === "cambio_estado"
                          ? "ActualizaciÃ³n de expediente"
                          : "Nueva coincidencia reportada"}
                      </h3>

                      {!n.leida && (
                        <span className="notificacion-etiqueta">
                          NUEVA
                        </span>
                      )}
                    </div>

                    <p>{n.mensaje}</p>

                    <span className="notificacion-fecha">
                      â—· {formatearFecha(n.fecha)}
                    </span>
                  </div>

                  {!n.leida && (
                    <button
                      className="notificacion-marcar"
                      onClick={() => marcarLeida(n.id)}
                    >
                      Marcar como leÃ­da
                    </button>
                  )}

                  {n.leida && (
                    <span className="notificacion-estado-leida">
                      âœ“ LeÃ­da
                    </span>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>

      </main>
    </Layout>
  );
}

export default CentroNotificaciones;

