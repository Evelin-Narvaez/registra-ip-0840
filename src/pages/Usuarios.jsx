
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Layout from "../components/Layout";
import "./Usuarios.css";

const API_URL = "https://registra-ip-server-0840.onrender.com";
const ROLES = ["Creador", "Moderador", "Administrador"];

function Usuarios() {
  const navigate = useNavigate();
  const admin = JSON.parse(localStorage.getItem("registraIpUsuario") || "{}");

  const [usuarios, setUsuarios] = useState([]);
  const [nombre, setNombre] = useState("");
  const [correo, setCorreo] = useState("");
  const [rol, setRol] = useState("Creador");
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [guardando, setGuardando] = useState(false);

  const cargar = useCallback(async () => {
    try {
      setError("");

      const respuesta = await fetch(`${API_URL}/usuarios`, {
        headers: { "x-rol": admin.rol || "Creador" }
      });

      const datos = await respuesta.json();

      if (!respuesta.ok) {
        throw new Error(datos.mensaje || "No se pudieron consultar los usuarios.");
      }

      setUsuarios(Array.isArray(datos) ? datos : []);
    } catch (err) {
      setError(err.message);
    }
  }, [admin.rol]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  async function guardar(e) {
    e.preventDefault();
    setError("");
    setMensaje("");
    setGuardando(true);

    try {
      const respuesta = await fetch(`${API_URL}/usuarios`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-rol": admin.rol || "Creador"
        },
        body: JSON.stringify({ nombre, correo, rol })
      });

      const datos = await respuesta.json();

      if (!respuesta.ok) {
        throw new Error(datos.mensaje || "No se pudo guardar el usuario.");
      }

      setMensaje(datos.mensaje || "Usuario registrado correctamente.");
      setNombre("");
      setCorreo("");
      setRol("Creador");

      await cargar();
    } catch (err) {
      setError(err.message);
    } finally {
      setGuardando(false);
    }
  }

  return (
    <Layout>
      <main className="usuarios-page">
        <header className="usuarios-header">
          <div>
            <span className="usuarios-eyebrow">
              REGISTRA-IP / ADMINISTRACIÃ“N
            </span>
            <h1>GestiÃ³n de usuarios</h1>
            <p>
              Administra los usuarios de prueba y asigna sus permisos
              dentro de la plataforma.
            </p>
          </div>

          <button
            type="button"
            className="usuarios-back"
            onClick={() => navigate("/dashboard")}
          >
            â† Volver al panel
          </button>
        </header>

        <section className="usuarios-stats">
          <div className="usuarios-stat-icon">â™™</div>
          <div>
            <span>Usuarios registrados</span>
            <strong>{usuarios.length}</strong>
          </div>
        </section>

        <section className="usuarios-card">
          <div className="usuarios-card-heading">
            <div>
              <span className="usuarios-section-label">NUEVO REGISTRO</span>
              <h2>Asignar usuario y rol</h2>
              <p>
                Completa los datos para registrar un usuario de prueba.
              </p>
            </div>
            <span className="usuarios-heading-icon">ï¼‹</span>
          </div>

          <form className="usuarios-form" onSubmit={guardar}>
            <label className="usuarios-field">
              <span>Nombre completo</span>
              <input
                type="text"
                placeholder="Ej. Nombre del usuario"
                value={nombre}
                onChange={e => setNombre(e.target.value)}
                required
              />
            </label>

            <label className="usuarios-field">
              <span>Correo electrÃ³nico</span>
              <input
                type="email"
                placeholder="usuario@correo.com"
                value={correo}
                onChange={e => setCorreo(e.target.value)}
                required
              />
            </label>

            <label className="usuarios-field">
              <span>Rol del usuario</span>
              <select
                value={rol}
                onChange={e => setRol(e.target.value)}
              >
                {ROLES.map(opcion => (
                  <option key={opcion} value={opcion}>
                    {opcion}
                  </option>
                ))}
              </select>
              <small>
                El rol determina las opciones y permisos disponibles.
              </small>
            </label>

            {mensaje && (
              <div className="usuarios-alert usuarios-success" role="status">
                âœ“ {mensaje}
              </div>
            )}

            {error && (
              <div className="usuarios-alert usuarios-error" role="alert">
                {error}
              </div>
            )}

            <div className="usuarios-form-actions">
              <button
                type="submit"
                className="usuarios-submit"
                disabled={guardando}
              >
                {guardando ? "Guardando..." : "Guardar usuario y rol"}
              </button>
            </div>
          </form>
        </section>

        <section className="usuarios-card usuarios-list-card">
          <div className="usuarios-card-heading">
            <div>
              <span className="usuarios-section-label">DIRECTORIO</span>
              <h2>Usuarios registrados</h2>
              <p>Listado de usuarios y roles asignados.</p>
            </div>
            <span className="usuarios-count">{usuarios.length}</span>
          </div>

          {usuarios.length === 0 ? (
            <div className="usuarios-empty">
              No hay usuarios registrados para mostrar.
            </div>
          ) : (
            <div className="usuarios-table-wrapper">
              <table className="usuarios-table">
                <thead>
                  <tr>
                    <th>Usuario</th>
                    <th>Correo electrÃ³nico</th>
                    <th>Rol asignado</th>
                  </tr>
                </thead>

                <tbody>
                  {usuarios.map((usuario, index) => (
                    <tr key={usuario.id || usuario.correo || index}>
                      <td className="usuarios-name">
                        {usuario.nombre}
                      </td>
                      <td>{usuario.correo}</td>
                      <td>
                        <span
                          className={`usuarios-role role-${String(
                            usuario.rol || "creador"
                          ).toLowerCase()}`}
                        >
                          {usuario.rol}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <footer className="usuarios-footer">
          REGISTRA-IP Â· AdministraciÃ³n de usuarios y permisos
        </footer>
      </main>
    </Layout>
  );
}

export default Usuarios;

