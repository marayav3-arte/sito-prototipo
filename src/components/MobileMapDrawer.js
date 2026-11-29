// =============================================================================
// MobileMapDrawer.js — Envoltorio abatible para el panel lateral del Mapa 3D
// En escritorio: renderiza children sin cambios.
// En movil/tablet: inicia CERRADO, muestra boton flotante y abre drawer
// superpuesto SIN transform:rotate (que rompe el Canvas WebGL/Three.js).
// =============================================================================
import React, { useState, useEffect } from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";

export default function MobileMapDrawer({ children, label = "☰ PANEL", onBack, backLabel = "← VOLVER" }) {
  const [isMobile, setIsMobile] = useState(false);
  const [isOpen,   setIsOpen]   = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const hasTouch  = "ontouchstart" in window || navigator.maxTouchPoints > 0;
    const smallSide = Math.min(window.screen.width, window.screen.height);
    setIsMobile(hasTouch && smallSide <= 1024);
  }, []);

  // Escritorio: sin cambios
  if (!isMobile) return children;

  // Movil/tablet: FAB + drawer superpuesto
  return (
    <View style={dr.wrapper} pointerEvents="box-none">
      {/* Botones flotantes siempre visibles */}
      <View style={dr.fabRow} pointerEvents="box-none">
        <TouchableOpacity style={dr.fab} onPress={() => setIsOpen(o => !o)} activeOpacity={0.85}>
          <Text style={dr.fabText}>{isOpen ? "✕ CERRAR" : label}</Text>
        </TouchableOpacity>
        {onBack && (
          <TouchableOpacity style={[dr.fab, dr.fabBack]} onPress={onBack} activeOpacity={0.85}>
            <Text style={[dr.fabText, { color: "#06B6D4" }]}>{backLabel}</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Drawer superpuesto - solo cuando isOpen */}
      {isOpen && (
        <View style={dr.drawer}>
          <TouchableOpacity style={dr.drawerClose} onPress={() => setIsOpen(false)} activeOpacity={0.85}>
            <Text style={dr.drawerCloseText}>✕ OCULTAR MENU</Text>
          </TouchableOpacity>
          <View style={dr.drawerContent}>{children}</View>
        </View>
      )}
    </View>
  );
}

const dr = StyleSheet.create({
  wrapper: {
    position: "absolute",
    top: 0, left: 0, bottom: 0,
    zIndex: 100,
    pointerEvents: "box-none",
  },
  fabRow: {
    position: "absolute",
    top: 12, left: 12,
    zIndex: 110,
    flexDirection: "column",
    gap: 8,
  },
  fab: {
    backgroundColor: "rgba(5,13,26,0.92)",
    borderWidth: 1.5,
    borderColor: "#FFE000",
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 11,
    minHeight: 46,
    alignItems: "center",
    justifyContent: "center",
  },
  fabBack: { borderColor: "#06B6D4" },
  fabText: {
    color: "#FFE000",
    fontSize: 13,
    fontWeight: "900",
    letterSpacing: 0.5,
  },
  drawer: {
    position: "absolute",
    top: 0, left: 0, bottom: 0,
    width: "85%",
    maxWidth: 330,
    backgroundColor: "#0B0F17",
    zIndex: 120,
    overflowY: "auto",
    borderRightWidth: 2,
    borderRightColor: "#06B6D4",
  },
  drawerClose: {
    backgroundColor: "#06B6D4",
    paddingVertical: 12,
    paddingHorizontal: 16,
    alignItems: "center",
    marginBottom: 4,
  },
  drawerCloseText: {
    color: "#000000",
    fontWeight: "900",
    fontSize: 13,
    letterSpacing: 0.5,
  },
  drawerContent: { flex: 1 },
});
