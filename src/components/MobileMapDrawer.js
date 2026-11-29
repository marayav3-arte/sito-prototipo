// =============================================================================
// MobileMapDrawer.js — Envoltorio abatible para el panel lateral del Mapa 3D
// forwardRef + useImperativeHandle expone toggle() al padre (SitoTacticalMap).
// En landscape: boton integrado en la barra superior (hideToggleBtn=true).
// Al cerrar o desmontar: fuerza retorno a vista vertical (portrait).
// SIN transform:rotate — el Canvas WebGL no se rompe.
// =============================================================================
import React, { useState, useEffect, useImperativeHandle, forwardRef } from "react";

// Regresa a portrait y sale de fullscreen (sin CSS rotate)
const forceReturnToPortrait = async () => {
  try {
    if (window.screen?.orientation?.lock) {
      await window.screen.orientation.lock("portrait");
    }
  } catch (e) {}
  try {
    if (window.screen?.orientation?.unlock) {
      window.screen.orientation.unlock();
    }
    if (document.fullscreenElement && document.exitFullscreen) {
      await document.exitFullscreen();
    }
  } catch (e) {}
};

const MobileMapDrawer = forwardRef(function MobileMapDrawer(
  {
    children,
    label         = "\u2630 PANEL",
    onBack,
    backLabel     = "\u2190 VOLVER",
    onOpenChange,   // callback(isOpen, isLandscape)
    hideToggleBtn = false,
  },
  ref
) {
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

  // Retorno a portrait al desmontar (cambio de pestana sin cerrar el drawer)
  useEffect(() => {
    return () => { forceReturnToPortrait(); };
  }, []);

  // Notificar al padre cuando cambia estado
  useEffect(() => {
    if (onOpenChange) onOpenChange(isOpen, isLandscape);
  }, [isOpen, isLandscape, onOpenChange]);

  // Exponer toggle() y close() al padre via ref
  useImperativeHandle(ref, () => ({
    toggle: () => {
      setIsOpen(o => {
        const next = !o;
        if (!next) forceReturnToPortrait();
        return next;
      });
    },
    close: () => {
      setIsOpen(false);
      forceReturnToPortrait();
    },
    isOpen,
  }), [isOpen]);

  // Auto-cierre al tocar elemento interno
  const handleDrawerClick = (e) => {
    if (e.target.closest("button") || e.target.closest("[data-asset]")) {
      setIsOpen(false);
      forceReturnToPortrait();
    }
  };

  // Toggle + orientacion landscape al abrir / portrait al cerrar
  const doToggle = async () => {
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
      await forceReturnToPortrait();
    }
  };

  // Escritorio: renderiza children tal cual
  if (!isMobile) return children;

  // ── POSICIONES segun orientacion ──────────────────────────────────────────
  const drawerStyle = isLandscape
    ? {   // Columna lateral — boton toggle en la barra superior (hideToggleBtn)
        position:        "fixed",
        top:             "8px",
        left:            "12px",
        bottom:          "8px",   // tab bar oculto en landscape → columna llega al borde
        width:           "36vw",
        minWidth:        "260px",
        maxWidth:        "330px",
        maxHeight:       "none",
        overflowY:       "auto",
        backgroundColor: "#0B0F17",
        border:          "1px solid #F59E0B",
        borderRadius:    "12px",
        zIndex:          95,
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

  return (
    <>
      {/* FAB buttons — solo si el padre NO los maneja en la barra superior */}
      {!hideToggleBtn && (
        <div style={{ ...css.fabRow, top: isLandscape ? "40px" : "50px" }}>
          <button
            style={{ ...css.fab, ...(isLandscape ? css.fabCompact : {}) }}
            onClick={doToggle}
          >
            {isOpen ? "\u2715 CERRAR" : label}
          </button>
          {onBack && (
            <button
              style={{ ...css.fab, ...css.fabBack, ...(isLandscape ? css.fabCompact : {}) }}
              onClick={onBack}
            >
              {backLabel}
            </button>
          )}
        </div>
      )}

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
});

export default MobileMapDrawer;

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
  fabCompact: {
    padding:   "5px 12px",
    fontSize:  "11px",
    minHeight: "30px",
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
