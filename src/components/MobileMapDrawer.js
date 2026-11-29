// =============================================================================
// MobileMapDrawer.js — Envoltorio abatible para el panel lateral del Mapa 3D
// En escritorio: renderiza children sin cambios.
// En movil/tablet: botones compactos EN FILA, drawer lateral en landscape,
// drawer flotante en portrait. Llama onOpenChange(isOpen, isLandscape) para
// que el padre (SitoTacticalMap) desplace el mapa a la derecha.
// SIN transform:rotate — el Canvas WebGL no se rompe.
// =============================================================================
import React, { useState, useEffect, useCallback } from "react";

export default function MobileMapDrawer({
  children,
  label         = "\u2630 PANEL",
  onBack,
  backLabel     = "\u2190 VOLVER",
  onOpenChange,   // callback(isOpen: bool, isLandscape: bool)
}) {
  const [isMobile,    setIsMobile]    = useState(false);
  const [isOpen,      setIsOpen]      = useState(false);
  const [isLandscape, setIsLandscape] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const hasTouch  = "ontouchstart" in window || navigator.maxTouchPoints > 0;
    const smallSide = Math.min(window.screen.width, window.screen.height);
    setIsMobile(hasTouch && smallSide <= 1024);

    const checkOri = () => setIsLandscape(window.innerWidth > window.innerHeight);
    checkOri();
    window.addEventListener("resize",            checkOri);
    window.addEventListener("orientationchange", checkOri);
    return () => {
      window.removeEventListener("resize",            checkOri);
      window.removeEventListener("orientationchange", checkOri);
    };
  }, []);

  // Notificar al padre cuando cambia el estado relevante para el offset del mapa
  useEffect(() => {
    if (onOpenChange) onOpenChange(isOpen, isLandscape);
  }, [isOpen, isLandscape, onOpenChange]);

  // Auto-cierre al tocar un boton o tarjeta dentro del panel
  const handleDrawerClick = (e) => {
    if (e.target.closest("button") || e.target.closest("[data-asset]")) {
      setIsOpen(false);
    }
  };

  // Toggle drawer + orientacion nativa landscape (sin rotate CSS)
  const handleToggleDrawer = async () => {
    const next = !isOpen;
    setIsOpen(next);
    if (next) {
      try {
        if (document.documentElement.requestFullscreen && !document.fullscreenElement)
          await document.documentElement.requestFullscreen();
        if (window.screen?.orientation?.lock)
          await window.screen.orientation.lock("landscape");
      } catch (e) { /* no-op */ }
    } else {
      try {
        if (window.screen?.orientation?.unlock) window.screen.orientation.unlock();
        if (document.fullscreenElement && document.exitFullscreen) await document.exitFullscreen();
      } catch (e) { /* no-op */ }
    }
  };

  // Escritorio: renderiza children tal cual
  if (!isMobile) return children;

  // ── POSICIONES DINAMICAS segun orientacion ─────────────────────────────────
  const fabTop  = isLandscape ? "40px" : "50px";
  const fabSize = isLandscape
    ? { padding: "5px 10px", fontSize: "11px", minHeight: "32px" }
    : {};

  const drawerStyle = isLandscape
    ? {   // Columna lateral fija — el mapa se desplaza a la derecha (via padre)
        position:        "fixed",
        top:             "80px",
        left:            "12px",
        bottom:          "54px",
        width:           "36vw",
        minWidth:        "260px",
        maxWidth:        "330px",
        maxHeight:       "none",
        overflowY:       "auto",
        backgroundColor: "#0B0F17",
        border:          "1px solid #F59E0B",
        borderRadius:    "12px",
        zIndex:          90,
        display:         "flex",
        flexDirection:   "column",
        boxShadow:       "0 8px 32px rgba(0,0,0,0.6)",
        boxSizing:       "border-box",
      }
    : {   // Drawer flotante portrait
        position:        "fixed",
        top:             "86px",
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
      {/* FILA DE BOTONES */}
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

      {/* DRAWER */}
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

const css = {
  fabRow: {
    position:      "fixed",
    left:          "12px",
    display:       "flex",
    flexDirection: "row",
    alignItems:    "center",
    gap:           "8px",
    zIndex:        9999,
    pointerEvents: "auto",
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
  fabBack: { borderColor: "#06B6D4", color: "#06B6D4" },
  drawerContent: {
    width:     "100%",
    maxWidth:  "100%",
    minWidth:  0,
    boxSizing: "border-box",
    color:     "#F8FAFC",
    overflowX: "hidden",
  },
};
