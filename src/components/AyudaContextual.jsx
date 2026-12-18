import React, { useState } from "react";
import "./AyudaContextual.css";

export default function AyudaContextual({ titulo = "¿Necesitas ayuda?", children }) {
  const [abierta, setAbierta] = useState(false);

  return (
    <section className="ayuda-contextual">
      <button
        type="button"
        className="ayuda-contextual__boton"
        onClick={() => setAbierta(!abierta)}
        aria-expanded={abierta}
      >
        <span className="ayuda-contextual__icono" aria-hidden="true">?</span>
        <span>{titulo}</span>
        <span aria-hidden="true">{abierta ? "−" : "+"}</span>
      </button>

      {abierta && (
        <div className="ayuda-contextual__contenido">
          {children}
        </div>
      )}
    </section>
  );
}
