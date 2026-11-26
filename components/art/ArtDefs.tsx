/**
 * Shared gradient defs for the ported preview illustrations.
 * Rendered once in the root layout; every art component references these ids.
 */
export default function ArtDefs() {
  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
      <defs>
        <linearGradient id="lg1" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#F0282C" />
          <stop offset=".55" stopColor="#D9141B" />
          <stop offset="1" stopColor="#A80C12" />
        </linearGradient>
        <linearGradient id="gTeal" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3D8C93" />
          <stop offset="1" stopColor="#0E4A52" />
        </linearGradient>
        <linearGradient id="gTealL" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7FB5B4" />
          <stop offset="1" stopColor="#3D8C93" />
        </linearGradient>
        <linearGradient id="gSoft" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset="1" stopColor="#B9D6D2" />
        </linearGradient>
        <linearGradient id="gSand" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#F2D7BF" />
          <stop offset="1" stopColor="#D9AD8A" />
        </linearGradient>
        <linearGradient id="gRed" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FF6A64" />
          <stop offset="1" stopColor="#B8121A" />
        </linearGradient>
        <linearGradient id="gGround" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#C6DDD9" />
          <stop offset="1" stopColor="#E3EEEC" />
        </linearGradient>
        <linearGradient id="gCoat" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset="1" stopColor="#DCE7E5" />
        </linearGradient>
        <linearGradient id="gScreen" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0B3A40" />
          <stop offset="1" stopColor="#06252A" />
        </linearGradient>
        <radialGradient id="gGlow">
          <stop offset="0" stopColor="#FF4D4F" stopOpacity=".6" />
          <stop offset="1" stopColor="#FF4D4F" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="gHalo">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity=".9" />
          <stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
        </radialGradient>
      </defs>
    </svg>
  );
}
