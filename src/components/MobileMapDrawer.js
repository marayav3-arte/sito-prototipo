// =============================================================================
// MobileMapDrawer.js — Envoltorio abatible para el panel lateral del Mapa 3D
// En escritorio: renderiza children sin cambios.
// En movil/tablet: detecta landscape/portrait y ajusta posiciones dinamicamente.
// SIN transform:rotate — el Canvas WebGL no se rompe.
// =============================================================================
import React, { useState, useEffect } from "react";

export default function MobileMapDrawer({ children, label = "\u2630 PANEL", onBack, backLabel = "\u2190 VOLVER" }) {
  const [isMobile,    setIsMobile]    = useState(false);
  const [isOpen,      setIsOpen]      = useState(false);
  const [isLandscape, setIsLandscape] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const hasTouch  = "ontouchstart" in window || navigator.maxTouchPoints > 0;
    const smallSide = Math.min(window.screen.width, window.screen.height);
    const mobile    = hasTouch && smallSide <= 1024;
    setIsMobile(mobile);

    const checkOrientation = () => setIsLandscape(window.innerWidth > window.innerHeight);
    checkOrientation();

    window.addEventListener("resize",            checkOrientation);
    window.addEventListener("orientationchange", checkOrientation);
    return () => {
      window.removeEventListener("resize",            checkOrientation);
      window.removeEventListener("orientationchange", checkOrientation);
    };
  }, []);

  // Auto-cierre al tocar un boton o tarjeta dentro del panel
  const handleDrawerClick = (e) => {
    if (e.target.closest("button") || e.target.closest("[data-asset]")) {
      setIsOpen(false);
    }
  };

  // Abre/cierra drawer + solicita orientacion landscape nativa (sin rotate CSS)
  const handleToggleDrawer = async () => {
    if (!isOpen) {
      setIsOpen(true);
      try {
        if (document.documentElement.requestFullscreen && !document.fullscreenElement) {
          await document.documentElement.requestFullscreen();
        }
        if (window.screen?.orientation?.lock) {
          await window.screen.orientation.lock("landscape");
        }
      } catch (e) { /* dispositivo no soporta — no-op */ }
    } else {
      setIsOpen(false);
      try {
        if (window.screen?.orientation?.unlock) window.screen.orientation.unlock();
        if (document.fullscreenElement && document.exitFullscreen) await document.exitFullscreen();
      } catch (e) { /* no-op */ }
    }
  };

  // Escritorio: renderiza children sin envoltorio
  if (!isMobile) return children;

  // ── POSICIONES DINAMICAS segun orientacion ─────────────────────────────────
  const fabTop   = isLandscape ? "40px"  : "50px";
  const fabSize  = isLandscape ? { padding: "5px 10px", fontSize: "11px", minHeight: "32px" } : {};

  const drawerStyle = isLandscape
    ? {
        position:        "fixed",
        top:             "78px",
        left:            "12px",
        bottom:          "56px",
        width:           "44vw",
        maxWidth:        "360px",
        maxHeight:       "none",
        overflowY:       "auto",
        backgroundColor: "#0B0F17",
        border:          "1px solid #F59E0B",
        borderRadius:    "12px",
        zIndex:          9999,
        display:         "flex",
        flexDirection:   "column",
        boxShadow:       "0 8px 32px rgba(0,0,0,0.6)",
        boxSizing:       "border-box",
      }
    : {
        position:        "fixed",
        top:             "96px",
        left:            "12px",
        width:           "calc(100vw - 24px)",
        maxWidth:        "400px",
        maxHeight:       "65vh",
        overflowY:       "auto",
        backgroundColor: "#0B0F17",
        border:          "1px solid #F59E0B",
        borderRadius:    "12px",
        zIndex:          9999,
        display:         "flex",
        flexDirection:   "column",
        boxShadow:       "0 8px 32px rgba(0,0,0,0.6)",
        boxSizing:       "border-box",
      };

  // ── RENDER MOVIL / TABLET ──────────────────────────────────────────────────
  return (
    <>
      {/* ── FILA DE BOTONES compactos ── */}
      <div style={{ ...css.fabRow, top: fabTop }}>
        <button style={{ ...css.fab, ...fabSize }} onClick={handleToggleDrawer}>
          {isOpen ? "\u2715 CERRAR" : label}
        </button>
        {onBack && (
          <button style={{ ...css.fab, ...css.fabBack, ...fabSize }} onClick={onBack}>
            {backLabel}
          </button>
        )}
      </div>

      {/* ── DRAWER (posicion depende de orientacion) ── */}
      {isOpen && (
        <div style={drawerStyle}>
          <div style={css.drawerContent} onClick={handleDrawerClick}>
            {children}
          </div>
        </div>
      )}
    </>
  );
}

// Estilos base (position:fixed garantiza visibilidad sobre Canvas WebGL)
const css = {
  fabRow: {
    position:       "fixed",
    left:           "12px",
    display:        "flex",
    flexDirection:  "row",
    alignItems:     "center",
    gap:            "8px",
    zIndex:         9999,
    pointerEvents:  "auto",
  },
  fab: {
    backgroundColor: "rgba(5,13,26,0.93)",
    border:          "1.5px solid #FFE000",
    borderRadius:    "8px",
    color:           "#FFE000",
    fontSize:        "12px",
    fontWeight:      "900",
    letterSpacing:   "0.4px",
    padding:         "8px 12px",
    minHeight:       "38px",
    cursor:          "pointer",
    whiteSpace:      "nowrap",
  },
  fabBack: {
    borderColor: "#06B6D4",
    color:       "#06B6D4",
  },
  drawerContent: {
    width:      "100%",
    maxWidth:   "100%",
    minWidth:   0,
    boxSizing:  "border-box",
    color:      "#F8FAFC",
    overflowX:  "hidden",
  },
};
