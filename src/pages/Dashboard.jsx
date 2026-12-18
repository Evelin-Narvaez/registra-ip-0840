import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import Layout from "../components/Layout";
import { generarCertificado } from "../utils/generarCertificado";
import "./Dashboard.css";

const API_URL = "https://registra-ip-server-0840.onrender.com";

function Dashboard() {
  const navigate = useNavigate();

  const [usuario, setUsuario] = useState(null);
  const [obras, setObras] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [busqueda, setBusqueda] = useState("");
  const [categoria, setCategoria] = useState("Todas");
  const [obraSeleccionada, setObraSeleccionada] = useState(null);
  const [descargandoFolio, setDescargandoFolio] = useState(null);

  // Recuperar usuario y cargar obras desde el backend.
  useEffect(() => {
    try {
      const guardado = localStorage.getItem("registraIpUsuario");
      setUsuario(guardado ? JSON.parse(guardado) : null);
    } catch (err) {
      console.error("Error al recuperar el usuario:", err);
      setUsuario(null);
    }

    async function cargarObras() {
      try {
        setCargando(true);
        setError("");

        const respuesta = await fetch(`${API_URL}/obras`);

        if (!respuesta.ok) {
          throw new Error("No fue posible consultar las obras.");
        }

        const datos = await respuesta.json();

        setObras(
          Array.isArray(datos)
            ? datos
            : Array.isArray(datos.obras)
              ? datos.obras
              : []
        );
      } catch (err) {
        console.error(err);
        setError(err.message || "OcurriÃ³ un error al cargar las obras.");
      } finally {
        setCargando(false);
      }
    }

    cargarObras();
  }, []);

  const rolActual = usuario?.rol || "Creador";
  const obrasVisibles = useMemo(() => {
    if (!usuario || rolActual !== "Creador") return obras;
    return obras.filter((obra) =>
      (obra.correoPropietario || "").toLowerCase() === (usuario.correo || "").toLowerCase()
    );
  }, [obras, usuario, rolActual]);

  // Ordenar las obras de la mÃ¡s reciente a la mÃ¡s antigua.
  const obrasOrdenadas = useMemo(() => {
    return [...obrasVisibles].sort((a, b) => {
      const fechaA = new Date(a.fechaRegistro || 0).getTime();
      const fechaB = new Date(b.fechaRegistro || 0).getTime();
      return fechaB - fechaA;
    });
  }, [obrasVisibles]);

  // Obtener las categorÃ­as existentes.
  const categorias = useMemo(() => {
    const unicas = [
      ...new Set(obrasVisibles.map((obra) => obra.categoria).filter(Boolean))
    ];

    return ["Todas", ...unicas.sort((a, b) => a.localeCompare(b, "es"))];
  }, [obrasVisibles]);

  // Buscar por tÃ­tulo, folio, autor o categorÃ­a.
  const obrasFiltradas = useMemo(() => {
    const termino = busqueda.trim().toLowerCase();

    return obrasOrdenadas.filter((obra) => {
      const campos = [
        obra.titulo,
        obra.folio,
        obra.autor,
        obra.categoria
      ];

      const coincideBusqueda = campos
        .filter(Boolean)
        .some((campo) => String(campo).toLowerCase().includes(termino));

      const coincideCategoria =
        categoria === "Todas" || obra.categoria === categoria;

      return coincideBusqueda && coincideCategoria;
    });
  }, [obrasOrdenadas, busqueda, categoria]);

  const totalCategorias = new Set(
    obrasVisibles.map((obra) => obra.categoria).filter(Boolean)
  ).size;

  // Formatear fechas.
  function formatearFecha(fecha) {
    if (!fecha) return "Fecha no disponible";

    const valor = new Date(fecha);

    if (Number.isNaN(valor.getTime())) {
      return "Fecha no disponible";
    }

    return valor.toLocaleDateString("es-MX", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });
  }

  // Generar certificado PDF.
  async function descargarCertificado(obra) {
    if (!obra?.folio) {
      alert("No se encontrÃ³ el folio de esta obra.");
      return;
    }

    try {
      setDescargandoFolio(obra.folio);
      await generarCertificado(obra);
    } catch (err) {
      console.error("Error al generar el certificado:", err);
      alert("No fue posible generar el certificado.");
    } finally {
      setDescargandoFolio(null);
    }
  }

  function cerrarSesion() {
    localStorage.removeItem("registraIpUsuario");
    navigate("/");
  }

  function limpiarFiltros() {
    setBusqueda("");
    setCategoria("Todas");
  }

  // Cerrar modal con Escape.
  useEffect(() => {
    function manejarEscape(evento) {
      if (evento.key === "Escape") {
        setObraSeleccionada(null);
      }
    }

    window.addEventListener("keydown", manejarEscape);

    return () => {
      window.removeEventListener("keydown", manejarEscape);
    };
  }, []);

  const inicial = (usuario?.nombre || "C").charAt(0).toUpperCase();

  return (
    <Layout>
      <section className="dashboard-container">

        {/* BARRA LATERAL DEL PERFIL */}
        <aside className="dashboard-profile">

          <div className="profile-top">
            <div className="profile-avatar">{inicial}</div>

            <span className="profile-status">
              <span className="status-dot"></span>
              Cuenta activa
            </span>
          </div>

          <div className="profile-introduction">
            <span className="profile-welcome">Bienvenida a tu espacio</span>
            <h1>{usuario?.nombre || "Creador"}</h1>
            <p>
              Administra tus registros y mantÃ©n tus creaciones protegidas.
            </p>
          </div>

          <div className="profile-divider"></div>

          <div className="profile-section-title">MI CUENTA</div>

          <div className="profile-data">
            <span className="profile-data-icon">â™™</span>
            <div>
              <span>Nombre completo</span>
              <strong>{usuario?.nombre || "No disponible"}</strong>
            </div>
          </div>

          <div className="profile-data">
            <span className="profile-data-icon">âœ‰</span>
            <div>
              <span>Correo electrÃ³nico</span>
              <strong>{usuario?.correo || "No disponible"}</strong>
            </div>
          </div>

          <div className="profile-data">
            <span className="profile-data-icon">âœŽ</span>
            <div>
              <span>Tipo de creador</span>
              <strong>{usuario?.tipo || "No disponible"}</strong>
            </div>
          </div>

          <div className="profile-divider"></div>

          <div className="profile-data">
            <span className="profile-data-icon">â™§</span>
            <div><span>Rol asignado</span><strong>{rolActual}</strong></div>
          </div>

          <div className="profile-navigation">
            <button
              type="button"
              className="dashboard-btn dashboard-btn-primary"
              onClick={() => navigate("/registrar-obra")}
            >
              <span>ï¼‹</span>
              Registrar nueva obra
            </button>

            <button
              type="button"
              className="dashboard-btn dashboard-btn-secondary"
              onClick={() => navigate("/galeria")}
            >
              <span>â–¦</span>
              Ver galerÃ­a completa
            </button>

            <button
              type="button"
              className="dashboard-btn dashboard-btn-secondary"
              onClick={() => navigate("/notificaciones")}
            >
              <span>â™¢</span>
              Centro de notificaciones
            </button>

            {(rolActual === "Moderador" || rolActual === "Administrador") && (
              <button
                type="button"
                className="dashboard-btn dashboard-btn-secondary"
                onClick={() => navigate("/casos")}
              >
                <span>â–¦</span>
                GestiÃ³n de casos
              </button>
            )}

            {rolActual === "Administrador" && (
              <button
                type="button"
                className="dashboard-btn dashboard-btn-secondary"
                onClick={() => navigate("/usuarios")}
              >
                <span>â™™</span>
                GestiÃ³n de usuarios
              </button>
            )}

            <button
              type="button"
              className="dashboard-btn dashboard-btn-logout"
              onClick={cerrarSesion}
            >
              <span>â†ª</span>
              Cerrar sesiÃ³n
            </button>
          </div>

          <div className="profile-note">
            <span>âœ¦</span>
            <p>
              REGISTRA-IP
              <small>Tu creatividad, tu autorÃ­a.</small>
            </p>
          </div>

        </aside>

        {/* CONTENIDO PRINCIPAL */}
        <main className="dashboard-main">

          {/* ENCABEZADO */}
          <header className="dashboard-heading">
            <div>
              <span className="dashboard-eyebrow">
                REGISTRA-IP / ESPACIO PERSONAL
              </span>

              <h2>Panel de control</h2>

              <p>
                Bienvenida. AquÃ­ puedes administrar tus creaciones y
                consultar tus certificados de registro.
              </p>
            </div>

            <button
              type="button"
              className="heading-register-btn"
              onClick={() => navigate("/registrar-obra")}
            >
              <span>ï¼‹</span> Nueva obra
            </button>
          </header>

          {/* TARJETAS DE ESTADÃSTICAS */}
          <section className="dashboard-stats">

            <article className="stat-card stat-blue">
              <div className="stat-icon">â–§</div>
              <div className="stat-information">
                <span>Obras registradas</span>
                <strong>{cargando ? "â€”" : obrasVisibles.length}</strong>
                <small>Total de creaciones</small>
              </div>
            </article>

            <article className="stat-card stat-green">
              <div className="stat-icon">âœ“</div>
              <div className="stat-information">
                <span>Certificados disponibles</span>
                <strong>{cargando ? "â€”" : obrasVisibles.length}</strong>
                <small>Una descarga por obra</small>
              </div>
            </article>

            <article className="stat-card stat-orange">
              <div className="stat-icon">â—‡</div>
              <div className="stat-information">
                <span>CategorÃ­as utilizadas</span>
                <strong>{cargando ? "â€”" : totalCategorias}</strong>
                <small>Tipos de creaciÃ³n</small>
              </div>
            </article>

          </section>

          {/* PORTAFOLIO */}
          <section className="recent-works">

            <div className="recent-header">
              <div>
                <span className="dashboard-eyebrow">
                  TU COLECCIÃ“N PERSONAL
                </span>

                <h2>Mi portafolio</h2>

                <p>
                  {rolActual === "Creador"
                    ? "Consulta tus obras registradas y sus certificados."
                    : "Consulta y administra las obras registradas en la plataforma."}
                </p>
              </div>

              <button
                type="button"
                className="view-all-btn"
                onClick={() => navigate("/galeria")}
              >
                Explorar galerÃ­a <span>â†’</span>
              </button>
            </div>

            {/* BÃšSQUEDA Y FILTROS */}
            <div className="portfolio-filters">

              <label className="portfolio-search">
                <span>âŒ•</span>
                <input
                  type="search"
                  placeholder="Buscar por tÃ­tulo, folio, autor o categorÃ­a..."
                  value={busqueda}
                  onChange={(evento) => setBusqueda(evento.target.value)}
                  aria-label="Buscar obras"
                />
              </label>

              <label className="portfolio-category">
                <span className="filter-label">CategorÃ­a</span>
                <select
                  value={categoria}
                  onChange={(evento) => setCategoria(evento.target.value)}
                  aria-label="Filtrar por categorÃ­a"
                >
                  {categorias.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat === "Todas" ? "Todas las categorÃ­as" : cat}
                    </option>
                  ))}
                </select>
              </label>

            </div>

            <div className="portfolio-results">
              <span>
                {cargando
                  ? "Consultando colecciÃ³n..."
                  : `${obrasFiltradas.length} ${
                      obrasFiltradas.length === 1 ? "obra encontrada" : "obras encontradas"
                    }`}
              </span>

              {(busqueda || categoria !== "Todas") && (
                <button type="button" onClick={limpiarFiltros}>
                  Limpiar filtros Ã—
                </button>
              )}
            </div>

            {/* CARGANDO */}
            {cargando && (
              <div className="dashboard-message" role="status">
                <span className="loading-spinner"></span>
                <strong>Cargando tu colecciÃ³n</strong>
                <p>Estamos preparando tus obras registradas.</p>
              </div>
            )}

            {/* ERROR */}
            {!cargando && error && (
              <div className="dashboard-error" role="alert">
                <span>!</span>
                <h3>No pudimos cargar tus obras</h3>
                <p>{error}</p>
                <button
                  type="button"
                  onClick={() => window.location.reload()}
                >
                  Intentar nuevamente
                </button>
              </div>
            )}

            {/* SIN OBRAS */}
            {!cargando && !error && obrasVisibles.length === 0 && (
              <div className="dashboard-empty">
                <span className="empty-icon">â–§</span>
                <h3>Tu portafolio estÃ¡ vacÃ­o</h3>
                <p>
                  Registra tu primera creaciÃ³n para comenzar a construir
                  tu colecciÃ³n personal.
                </p>
                <button
                  type="button"
                  className="dashboard-btn dashboard-btn-primary"
                  onClick={() => navigate("/registrar-obra")}
                >
                  ï¼‹ Registrar mi primera obra
                </button>
              </div>
            )}

            {/* SIN RESULTADOS */}
            {!cargando && !error && obrasVisibles.length > 0 && obrasFiltradas.length === 0 && (
              <div className="dashboard-empty">
                <span className="empty-icon">âŒ•</span>
                <h3>No encontramos coincidencias</h3>
                <p>
                  Intenta cambiar las palabras de bÃºsqueda o la categorÃ­a.
                </p>
                <button
                  type="button"
                  className="dashboard-btn dashboard-btn-secondary"
                  onClick={limpiarFiltros}
                >
                  Limpiar bÃºsqueda
                </button>
              </div>
            )}

            {/* TARJETAS DE OBRAS */}
            {!cargando && !error && obrasFiltradas.length > 0 && (
              <div className="recent-grid">

                {obrasFiltradas.map((obra) => (
                  <article
                    className="recent-card"
                    key={obra.folio || obra.id}
                  >

                    <div className="recent-image">
                      {obra.archivo ? (
                        <img
                          src={`${API_URL}/uploads/${encodeURIComponent(obra.archivo)}`}
                          alt={`Imagen de ${obra.titulo || "la obra"}`}
                          loading="lazy"
                        />
                      ) : (
                        <div className="recent-image-placeholder">
                          <span>â–§</span>
                          <small>Sin imagen disponible</small>
                        </div>
                      )}

                      <span className="image-category">
                        {obra.categoria || "Sin categorÃ­a"}
                      </span>
                    </div>

                    <div className="recent-content">

                      <span className="category-badge">
                        {obra.categoria || "Sin categorÃ­a"}
                      </span>

                      <h3>{obra.titulo || "Obra sin tÃ­tulo"}</h3>

                      <p className="recent-author">
                        {obra.autor || usuario?.nombre || "Autor no disponible"}
                      </p>

                      <p className="recent-folio">
                        Folio <strong>{obra.folio || "No disponible"}</strong>
                      </p>

                      <p className="recent-date">
                        <span>â–¢</span>
                        {formatearFecha(obra.fechaRegistro)}
                      </p>

                      <div className="recent-actions">
                        <button
                          type="button"
                          className="recent-detail-btn"
                          onClick={() => setObraSeleccionada(obra)}
                        >
                          Ver detalles
                        </button>

                        <button
                          type="button"
                          className="recent-certificate-btn"
                          disabled={descargandoFolio === obra.folio}
                          onClick={() => descargarCertificado(obra)}
                        >
                          {descargandoFolio === obra.folio
                            ? "Generando PDF..."
                            : "â†“ Descargar certificado"}
                        </button>
                      </div>

                    </div>
                  </article>
                ))}

              </div>
            )}

          </section>

          {/* PIE DEL PANEL */}
          <footer className="dashboard-footer">
            <strong>REGISTRA-IP</strong>
            <span>Sistema de registro y verificaciÃ³n de autorÃ­a.</span>
          </footer>

        </main>
      </section>

      {/* MODAL DE DETALLES */}
      {obraSeleccionada && (
        <div
          className="detail-overlay"
          onClick={() => setObraSeleccionada(null)}
        >
          <section
            className="detail-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="detail-title"
            onClick={(evento) => evento.stopPropagation()}
          >

            <button
              type="button"
              className="detail-close"
              onClick={() => setObraSeleccionada(null)}
              aria-label="Cerrar detalles"
            >
              Ã—
            </button>

            <div className="detail-modal-heading">
              <span className="dashboard-eyebrow">
                INFORMACIÃ“N DEL REGISTRO
              </span>
              <span className="detail-folio">
                {obraSeleccionada.folio}
              </span>
            </div>

            <h2 id="detail-title">
              {obraSeleccionada.titulo || "Obra sin tÃ­tulo"}
            </h2>

            {obraSeleccionada.archivo && (
              <div className="detail-image-container">
                <img
                  className="detail-image"
                  src={`${API_URL}/uploads/${encodeURIComponent(obraSeleccionada.archivo)}`}
                  alt={`Vista previa de ${obraSeleccionada.titulo || "la obra"}`}
                />
              </div>
            )}

            <div className="detail-information">

              <div>
                <span>Autor</span>
                <strong>
                  {obraSeleccionada.autor || usuario?.nombre || "No disponible"}
                </strong>
              </div>

              <div>
                <span>CategorÃ­a</span>
                <strong>
                  {obraSeleccionada.categoria || "Sin categorÃ­a"}
                </strong>
              </div>

              <div>
                <span>Fecha de registro</span>
                <strong>{formatearFecha(obraSeleccionada.fechaRegistro)}</strong>
              </div>

              <div>
                <span>Folio de registro</span>
                <strong>{obraSeleccionada.folio || "No disponible"}</strong>
              </div>

              <div className="detail-description">
                <span>DescripciÃ³n de la obra</span>
                <p>
                  {obraSeleccionada.descripcion || "Sin descripciÃ³n disponible."}
                </p>
              </div>

              {obraSeleccionada.archivoOriginal && (
                <div className="detail-description">
                  <span>Archivo original</span>
                  <p>{obraSeleccionada.archivoOriginal}</p>
                </div>
              )}

            </div>

            <div className="detail-modal-actions">
              <button
                type="button"
                className="recent-detail-btn"
                onClick={() => setObraSeleccionada(null)}
              >
                Cerrar
              </button>

              <button
                type="button"
                className="recent-certificate-btn"
                disabled={descargandoFolio === obraSeleccionada.folio}
                onClick={() => descargarCertificado(obraSeleccionada)}
              >
                {descargandoFolio === obraSeleccionada.folio
                  ? "Generando PDF..."
                  : "â†“ Descargar certificado PDF"}
              </button>
            </div>

          </section>
        </div>
      )}

    </Layout>
  );
}

export default Dashboard;
