import React from "react";

interface LogoProps {
  /** Tamaño del logo en píxeles (aplica al ancho; el alto se calcula proporcionalmente) */
  size?: number;
  /** Color de las piezas del logo. Por defecto usa el color del sistema (negro en claro, blanco en oscuro) */
  color?: string;
  /** Clase CSS adicional para el elemento raíz */
  className?: string;
  /** Estilos inline adicionales */
  style?: React.CSSProperties;
}

/**
 * Logo — cuatro piezas rectangulares redondeadas que forman la marca.
 *
 * Uso básico:
 *   import LogoLecunet from "@/components/LogoLecunet";
 *   <Logo />
 *
 * Con tamaño y color personalizados:
 *   <Logo size={48} color="#FF4500" />
 *
 * El color por defecto respeta el color-scheme del navegador
 * (negro en modo claro, blanco en modo oscuro).
 */
const LogoLecunet: React.FC<LogoProps> = ({
  size = 40,
  color,
  className,
  style,
}) => {
  // Dimensiones originales del viewBox
  const originalWidth = 202;
  const originalHeight = 242;

  // Escalar proporcionalmente basado en el ancho deseado
  const scale = size / originalWidth;
  const computedWidth = size;
  const computedHeight = originalHeight * scale;

  // Si no se pasa color, usar light-dark para respetar el color-scheme del sistema
  const fillColor = color ?? "currentColor";

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={computedWidth}
      height={computedHeight}
      viewBox="0 0 202 242"
      fill="none"
      aria-label="Logo"
      role="img"
      className={className}
      style={{
        display: "inline-block",
        flexShrink: 0,
        color: color ? color : undefined,
        ...style,
      }}
    >
      {/* Pieza 1 — barra horizontal inferior */}
      <rect
        x="0.5"
        y="200.5"
        width="150"
        height="40"
        rx="6"
        ry="6"
        fill={fillColor}
      />

      {/* Pieza 2 — barra vertical izquierda */}
      <rect
        x="-97"
        y="103"
        width="235"
        height="40"
        rx="6"
        ry="6"
        fill={fillColor}
        transform="rotate(90 20 122.5)"
      />

      {/* Pieza 3 — barra horizontal superior */}
      <rect
        x="50.5"
        y="0.5"
        width="150"
        height="40"
        rx="6"
        ry="6"
        fill={fillColor}
      />

      {/* Pieza 4 — barra vertical derecha */}
      <rect
        x="35.5"
        y="75.5"
        width="180"
        height="40"
        rx="6"
        ry="6"
        fill={fillColor}
        transform="rotate(90 125 95)"
      />
    </svg>
  );
};

export default LogoLecunet;