
import { useCallback, useEffect, useState } from "react";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";
import { useNavigate } from "react-router-dom";
import Layout from "../components/Layout";
import "./Casos.css";

const API_URL = "http://localhost:4000";

const ESTADOS = [
  { id: "Reportado", titulo: "Reportados", color: "reportado" },
  { id: "En revisión", titulo: "En revisión", color: "revision" },
  { id: "Resuelto", titulo: "Resueltos", color: "resuelto" }
];

function tiempoEnEstado(fecha) {
  if (!fecha) return "Tiempo no disponible";

  const minutos = Math.max(0, Math.floor(
    (Date.now() - new Date(fecha).getTime()) / 60000
  ));

  if (minutos < 60) return `${minutos} min en este estado`;

  const horas = Math.floor(minutos / 60);
  if (horas < 24) return `${horas} h en este estado`;

  const dias = Math.floor(horas / 24);
  return `${dias} dÃ­as en este estado`;
}

function Casos() {
  const navigate = useNavigate();
  const [casos, setCasos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  const cargarCasos = useCallback(async () => {
    try {
      setCargando(true);
      setError("");

      const respuesta = await fetch(`${API_URL}/casos`);
      if (!respuesta.ok) throw new Error("No se pudieron cargar los casos.");

      const datos = await respuesta.json();
      setCasos(Array.isArray(datos) ? datos : []);
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    cargarCasos();
  }, [cargarCasos]);

  async function cambiarEstado(resultado) {
    if (!resultado.destination) return;

    const caso = casos.find(item => item.folio === resultado.draggableId);
    if (!caso) return;

    const nuevoEstado = resultado.destination.droppableId;
    if (caso.estado === nuevoEstado) return;

    try {
      const respuesta = await fetch(
        `${API_URL}/casos/${caso.folio}/estado`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json; charset=utf-8" },
          body: JSON.stringify({ estado: nuevoEstado })
        }
      );

      const datos = await respuesta.json();

      if (!respuesta.ok) {
        throw new Error(datos.mensaje || "No se pudo cambiar el estado.");
      }

      setCasos(actuales =>
        actuales.map(item =>
          item.folio === caso.folio ? datos.caso : item
        )
      );
    } catch (err) {
      alert(err.message);
      cargarCasos();
    }
  }

  return (
    <Layout>
      <section className="casos-page">
        <header className="casos-header">
          <div>
            <span className="casos-eyebrow">REGISTRA-IP / SEGUIMIENTO</span>
            <h1>Expedientes de plagio</h1>
            <p>Administra y da seguimiento a los reportes de posibles plagios.</p>
          </div>

          <button
            className="casos-back"
            onClick={() => navigate("/dashboard")}
          >
            Volver al panel
          </button>
        </header>

        <div className="casos-summary">
          <strong>{casos.length}</strong>
          <span>Expedientes registrados</span>
        </div>

        {cargando && <p className="casos-message">Cargando expedientes...</p>}

        {error && (
          <div className="casos-error">
            {error}
            <button onClick={cargarCasos}>Reintentar</button>
          </div>
        )}

        {!cargando && !error && (
          <DragDropContext onDragEnd={cambiarEstado}>
            <div className="casos-board">
              {ESTADOS.map((estado) => {
                const lista = casos.filter(caso => caso.estado === estado.id);

                return (
                  <section className="casos-column" key={estado.id}>
                    <header className={`casos-column-header ${estado.color}`}>
                      <h2>{estado.titulo}</h2>
                      <span>{lista.length}</span>
                    </header>

                    <Droppable droppableId={estado.id}>
                      {(provided, snapshot) => (
                        <div
                          className={`casos-dropzone ${snapshot.isDraggingOver ? "drag-over" : ""}`}
                          ref={provided.innerRef}
                          {...provided.droppableProps}
                        >
                          {lista.map((caso, index) => (
                            <Draggable
                              key={caso.folio}
                              draggableId={caso.folio}
                              index={index}
                            >
                              {(dragProvided, dragSnapshot) => (
                                <article
                                  className={`caso-card ${dragSnapshot.isDragging ? "caso-dragging" : ""}`}
                                  ref={dragProvided.innerRef}
                                  {...dragProvided.draggableProps}
                                  {...dragProvided.dragHandleProps}
                                >
                                  <span className="caso-folio">{caso.folio}</span>
                                  <strong className="caso-similitud">
                                    {caso.porcentajeSimilitud}% similitud
                                  </strong>

                                  <div className="caso-details">
                                    <p>Obra original</p>
                                    <strong>{caso.folioObraOriginal}</strong>
                                    <p>Obra sospechosa</p>
                                    <strong>{caso.folioObraSospechosa}</strong>
                                  </div>

                                  <div className="caso-time">
                                    {tiempoEnEstado(caso.fechaCambioEstado)}
                                  </div>
                                </article>
                              )}
                            </Draggable>
                          ))}

                          {provided.placeholder}

                          {lista.length === 0 && (
                            <p className="casos-empty">Arrastra aquÃ­ un expediente.</p>
                          )}
                        </div>
                      )}
                    </Droppable>
                  </section>
                );
              })}
            </div>
          </DragDropContext>
        )}

        <footer className="casos-footer">
          REGISTRA-IP Â· GestiÃ³n y seguimiento de casos
        </footer>
      </section>
    </Layout>
  );
}

export default Casos;

