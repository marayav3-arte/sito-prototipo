// =============================================================================
// MobileMapDrawer.js — Envoltorio abatible para el panel lateral del Mapa 3D
// En escritorio: renderiza children sin cambios.
// En movil/tablet: inicia CERRADO. Los botones flotantes y el drawer usan
// elementos HTML nativos (div) con position:fixed/zIndex:9999 para garantizar
// visibilidad real sobre el Canvas WebGL — StyleSheet RN no es suficiente aqui.
// =============================================================================
import React, { useState, useEffect } from "react";
import { Text, TouchableOpacity, StyleSheet } from "react-native";

export default function MobileMapDrawer({ children, label = "\u2630 PANEL", onBack, backLabel = "\u2190 VOLVER" }) {
  const [isMobile, setIsMobile] = useState(false);
  const [isOpen,   setIsOpen]   = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const hasTouch  = "ontouchstart" in window || navigator.maxTouchPoints > 0;
    const smallSide = Math.min(window.screen.width, window.screen.height);
    setIsMobile(hasTouch && smallSide <= 1024);
  }, []);

  // Escritorio: renderiza children tal cual, sin ningun envoltorio
  if (!isMobile) return children;

  // ── MOVIL / TABLET ──────────────────────────────────────────────────────────
  return (
    <>
      {/* ── BOTONES FLOTANTES (siempre visibles, esq. superior izquierda) ── */}
      <div style={css.fabCol}>
        {/* Toggle drawer */}
        <button style={css.fab} onClick={() => setIsOpen(o => !o)}>
          {isOpen ? "\u2715 CERRAR" : label}
        </button>
        {/* Volver */}
        {onBack && (
          <button style={{ ...css.fab, ...css.fabBack }} onClick={onBack}>
            {backLabel}
          </button>
        )}
      </div>

      {/* ── DRAWER FLOTANTE (solo cuando isOpen) ─────────────────────────── */}
      {isOpen && (
        <div style={css.drawer}>
          {/* Boton cerrar */}
          <button style={css.closeBtn} onClick={() => setIsOpen(false)}>
            \u2715 OCULTAR MENU
          </button>
          {/* Contenido del panel */}
          <div style={css.drawerContent}>
            {children}
          </div>
        </div>
      )}
    </>
  );
}

// ── ESTILOS CSS INLINE (web-native) — no StyleSheet para garantizar zIndex ──
const css = {
  fabCol: {
    position: "fixed",
    top: "12px",
    left: "12px",
    display: "flex",
    flexDirection: "column",
    gap: "8px",
    zIndex: 9999,
    pointerEvents: "auto",
  },
  fab: {
    backgroundColor: "rgba(5,13,26,0.93)",
    border: "1.5px solid #FFE000",
    borderRadius: "10px",
    color: "#FFE000",
    fontSize: "13px",
    fontWeight: "900",
    letterSpacing: "0.5px",
    padding: "11px 14px",
    minHeight: "46px",
    cursor: "pointer",
    whiteSpace: "nowrap",
  },
  fabBack: {
    borderColor: "#06B6D4",
    color: "#06B6D4",
  },
  drawer: {
    position: "fixed",
    top: "70px",
    left: "12px",
    width: "86vw",
    maxWidth: "340px",
    maxHeight: "72vh",
    overflowY: "auto",
    backgroundColor: "#0B0F17",
    border: "1px solid #F59E0B",
    borderRadius: "12px",
    padding: "0",
    zIndex: 9999,
    display: "flex",
    flexDirection: "column",
    boxShadow: "0 8px 32px rgba(0,0,0,0.6)",
  },
  closeBtn: {
    backgroundColor: "#06B6D4",
    color: "#000000",
    fontWeight: "900",
    fontSize: "13px",
    letterSpacing: "0.5px",
    border: "none",
    borderRadius: "10px 10px 0 0",
    padding: "12px 16px",
    cursor: "pointer",
    width: "100%",
    textAlign: "center",
    flexShrink: 0,
  },
  drawerContent: {
    flex: 1,
    overflowY: "auto",
    color: "#F8FAFC",
    width: "100%",
  },
};
