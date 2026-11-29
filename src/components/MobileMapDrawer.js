// =============================================================================
// MobileMapDrawer.js — Envoltorio abatible para el panel lateral del Mapa 3D
// En escritorio: renderiza children sin cambios.
// En movil/tablet: botones compactos EN FILA debajo del titulo (top:50px),
// drawer flotante en top:96px. Usa divs/buttons nativos con position:fixed.
// =============================================================================
import React, { useState, useEffect } from "react";

export default function MobileMapDrawer({ children, label = "\u2630 PANEL", onBack, backLabel = "\u2190 VOLVER" }) {
  const [isMobile, setIsMobile] = useState(false);
  const [isOpen,   setIsOpen]   = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const hasTouch  = "ontouchstart" in window || navigator.maxTouchPoints > 0;
    const smallSide = Math.min(window.screen.width, window.screen.height);
    setIsMobile(hasTouch && smallSide <= 1024);
  }, []);

  // Escritorio: renderiza children tal cual
  if (!isMobile) return children;

  // Cierra el drawer si el usuario toca un boton o tarjeta dentro del panel
  const handleDrawerClick = (e) => {
    if (e.target.closest("button") || e.target.closest("[data-asset]")) {
      setIsOpen(false);
    }
  };

  // ── MOVIL / TABLET ──────────────────────────────────────────────────────────
  return (
    <>
      {/* ── FILA DE BOTONES compactos debajo del titulo (top: 50px) ── */}
      <div style={css.fabRow}>
        <button style={css.fab} onClick={() => setIsOpen(o => !o)}>
          {isOpen ? "\u2715 CERRAR" : label}
        </button>
        {onBack && (
          <button style={{ ...css.fab, ...css.fabBack }} onClick={onBack}>
            {backLabel}
          </button>
        )}
      </div>

      {/* ── DRAWER (top: 96px, debajo de la fila de botones) ── */}
      {isOpen && (
        <div style={css.drawer}>
          {/* Contenido del panel — ancho completo, auto-cierre al tocar equipo */}
          <div style={css.drawerContent} onClick={handleDrawerClick}>
            {children}
          </div>
        </div>
      )}
    </>
  );
}

// ── ESTILOS CSS INLINE (position:fixed garantiza visibilidad sobre WebGL) ──
const css = {
  // Fila horizontal de botones — debajo del titulo, top:50px
  fabRow: {
    position: "fixed",
    top: "50px",
    left: "12px",
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    gap: "8px",
    zIndex: 9999,
    pointerEvents: "auto",
  },
  fab: {
    backgroundColor: "rgba(5,13,26,0.93)",
    border: "1.5px solid #FFE000",
    borderRadius: "8px",
    color: "#FFE000",
    fontSize: "12px",
    fontWeight: "900",
    letterSpacing: "0.4px",
    padding: "8px 12px",
    minHeight: "38px",
    cursor: "pointer",
    whiteSpace: "nowrap",
  },
  fabBack: {
    borderColor: "#06B6D4",
    color: "#06B6D4",
  },
  // Drawer — top:96px (debajo de titulo 44px + fila botones ~38px + gap 14px)
  drawer: {
    position: "fixed",
    top: "96px",
    left: "12px",
    width: "86vw",
    maxWidth: "340px",
    maxHeight: "72vh",
    overflowY: "auto",
    backgroundColor: "#0B0F17",
    border: "1px solid #F59E0B",
    borderRadius: "12px",
    zIndex: 9999,
    display: "flex",
    flexDirection: "column",
    boxShadow: "0 8px 32px rgba(0,0,0,0.6)",
    boxSizing: "border-box",
  },
  // Contenedor interno: ancho completo sin desbordes
  drawerContent: {
    width: "100%",
    maxWidth: "100%",
    minWidth: 0,
    boxSizing: "border-box",
    color: "#F8FAFC",
    overflowX: "hidden",
  },
};
