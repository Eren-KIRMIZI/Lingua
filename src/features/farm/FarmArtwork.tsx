/**
 * 2.5D Isometric FarmVille-style SVG assets.
 * Every building and prop uses 3/4 isometric projection (lit left plane,
 * shaded right plane, pitched roofs, volumetric gradients, and ground shadows)
 * with zero heavy SVG filter overhead for smooth 60fps mobile performance.
 */
export function FarmItemSvg({
  itemId,
  night = false,
  sunset = false,
}: {
  itemId: string;
  night?: boolean;
  sunset?: boolean;
}) {
  const sh = sunset ? 0.36 : night ? 0.42 : 0.26;
  const winFill = night ? '#FDE047' : sunset ? '#FDBA74' : '#7DD3FC';

  switch (itemId) {
    /* ================= 3D ISOMETRIC BUILDINGS ================= */
    case 'starter_cottage':
      return (
        <svg viewBox="0 0 100 100" className="farm-art-svg" aria-hidden>
          {/* Isometric ground shadow */}
          <polygon points="50,89 88,71 54,53 16,71" fill="#0F2417" opacity={sh} />
          {/* Stone foundation base */}
          <polygon points="20,68 50,83 50,79 20,64" fill="#94A3B8" />
          <polygon points="50,83 80,68 80,64 50,79" fill="#64748B" />
          {/* Left Front Wall (Lit) */}
          <polygon points="20,64 50,79 50,51 20,36" fill="#F5ECD7" stroke="#CBB994" strokeWidth="0.9" />
          {/* Right Side Wall (Shaded) */}
          <polygon points="50,79 80,64 80,36 50,51" fill="#DECBA8" stroke="#B6A17B" strokeWidth="0.9" />
          {/* Timber framing */}
          <line x1="35" y1="71.5" x2="35" y2="43.5" stroke="#85583A" strokeWidth="1.8" />
          <line x1="65" y1="71.5" x2="65" y2="43.5" stroke="#6E472D" strokeWidth="1.8" />
          {/* 3D Pitched Roof */}
          <polygon points="15,38 50,55 66,28 34,14" fill="#C94A32" stroke="#8F2E1C" strokeWidth="1" />
          <polygon points="50,55 85,38 66,28" fill="#9E3320" stroke="#752315" strokeWidth="0.9" />
          {/* Roof ridge beam */}
          <line x1="34" y1="14" x2="66" y2="28" stroke="#F4A261" strokeWidth="2.2" strokeLinecap="round" />
          {/* Shingle texture lines */}
          <line x1="25" y1="30" x2="55" y2="45" stroke="#A63824" strokeWidth="1" opacity="0.65" />
          <line x1="30" y1="22" x2="60" y2="36" stroke="#A63824" strokeWidth="1" opacity="0.65" />
          {/* Chimney + Smoke */}
          <polygon points="57,26 63,29 63,14 57,11" fill="#78716C" />
          <polygon points="63,29 68,26 68,11 63,14" fill="#57534E" />
          <polygon points="57,11 63,14 68,11 62,8" fill="#A8A29E" />
          <circle cx="62" cy="5" r="2.6" fill="#F1F5F9" opacity="0.7" className="farm-smoke" />
          <circle cx="66" cy="2" r="2" fill="#F8FAFC" opacity="0.5" className="farm-smoke-2" />
          {/* Isometric Wooden Door (Left wall) */}
          <polygon points="28,68 36,72 36,56 28,52" fill="#6F452B" stroke="#4A2C1A" strokeWidth="0.8" />
          <circle cx="34.2" cy="63" r="0.9" fill="#FBBF24" />
          {/* Isometric Windows */}
          <polygon points="40,66 47,69.5 47,60.5 40,57" fill={winFill} stroke="#6F452B" strokeWidth="1" />
          <polygon points="56,66 64,62 64,53 56,57" fill={winFill} stroke="#5C3822" strokeWidth="1" />
          <polygon points="69,59.5 76,56 76,47 69,50.5" fill={winFill} stroke="#5C3822" strokeWidth="1" />
          {night ? <ellipse cx="64" cy="66" rx="14" ry="7" fill="#FDE047" opacity="0.18" /> : null}
          {night ? <ellipse cx="40" cy="70" rx="10" ry="5" fill="#FDE047" opacity="0.16" /> : null}
        </svg>
      );

    case 'manor':
      return (
        <svg viewBox="0 0 112 112" className="farm-art-svg" aria-hidden>
          <polygon points="56,101 102,78 56,55 10,78" fill="#0F2417" opacity={sh} />
          {/* Stone plinth */}
          <polygon points="14,76 56,97 56,91 14,70" fill="#94A3B8" />
          <polygon points="56,97 98,76 98,70 56,91" fill="#64748B" />
          {/* Main Manor Left & Right Walls */}
          <polygon points="16,71 56,91 56,48 16,28" fill="#F8F1E1" stroke="#CBB994" strokeWidth="1" />
          <polygon points="56,91 96,71 96,28 56,48" fill="#DFD0B2" stroke="#B6A17B" strokeWidth="1" />
          {/* Upper Timber Belt */}
          <polygon points="16,49 56,69 56,65 16,45" fill="#6F452B" />
          <polygon points="56,69 96,49 96,45 56,65" fill="#52321E" />
          {/* Pitched Hip Roof */}
          <polygon points="10,30 56,53 74,23 32,7" fill="#1E4D3B" stroke="#133327" strokeWidth="1" />
          <polygon points="56,53 102,30 74,23" fill="#15382B" stroke="#0E261D" strokeWidth="1" />
          <line x1="32" y1="7" x2="74" y2="23" stroke="#D4AF37" strokeWidth="2.2" />
          {/* Veranda Porch */}
          <polygon points="23,75 45,86 45,67 23,56" fill="#EADBC0" opacity="0.45" />
          <polygon points="21,57 46,69.5 50,64 25,52" fill="#8C4E22" />
          {/* Tall Chimney */}
          <polygon points="75,24 83,28 83,8 75,4" fill="#64748B" />
          <polygon points="83,28 89,24 89,5 83,8" fill="#475569" />
          <circle cx="81" cy="2" r="3" fill="#F1F5F9" opacity="0.72" className="farm-smoke" />
          {/* Double Door & Windows */}
          <polygon points="30,78 40,83 40,67 30,62" fill="#5C341C" />
          {[
            [23, 39, 8, 9],
            [40, 48, 8, 9],
            [64, 52, 9, 9],
            [80, 44, 9, 9],
            [64, 72, 9, 9],
            [80, 64, 9, 9],
          ].map(([x, y, w, h], idx) => (
            <polygon
              key={idx}
              points={
                idx < 2
                  ? `${x},${y} ${x + w},${y + w * 0.5} ${x + w},${y + w * 0.5 + h} ${x},${y + h}`
                  : `${x},${y} ${x + w},${y - w * 0.5} ${x + w},${y - w * 0.5 + h} ${x},${y + h}`
              }
              fill={winFill}
              stroke="#5C341C"
              strokeWidth="1"
            />
          ))}
          {night ? <ellipse cx="56" cy="86" rx="28" ry="12" fill="#FDE047" opacity="0.16" /> : null}
        </svg>
      );

    case 'barn':
    case 'granary': {
      const isGranary = itemId === 'granary';
      const wallL = isGranary ? '#C8402E' : '#B97843';
      const wallR = isGranary ? '#9B2D1F' : '#8F592E';
      return (
        <svg viewBox="0 0 100 100" className="farm-art-svg" aria-hidden>
          <polygon points="50,89 90,69 50,49 10,69" fill="#0F2417" opacity={sh} />
          {/* Silo on granary */}
          {isGranary ? (
            <g>
              <rect x="67" y="21" width="16" height="47" rx="3" fill="#CBD5E1" stroke="#64748B" strokeWidth="1" />
              <rect x="75" y="21" width="8" height="47" rx="2" fill="#94A3B8" opacity="0.7" />
              <path d="M67 22 C67 11 83 11 83 22 Z" fill="#64748B" />
            </g>
          ) : null}
          {/* Left & Right Walls */}
          <polygon points="16,66 50,83 50,51 16,34" fill={wallL} stroke="#5C2D12" strokeWidth="0.9" />
          <polygon points="50,83 84,66 84,34 50,51" fill={wallR} stroke="#47220D" strokeWidth="0.9" />
          {/* Gambrel 3D Barn Roof */}
          <polygon points="12,35 33,18 67,18 50,51" fill="#475569" stroke="#334155" strokeWidth="1" />
          <polygon points="50,51 67,18 88,35" fill="#334155" stroke="#1E293B" strokeWidth="1" />
          <polygon points="24,25 50,38 50,51 16,34" fill={wallL} />
          {/* Crossed Barn Doors */}
          <polygon points="26,71 42,79 42,58 26,50" fill="#7C3415" stroke="#F8FAFC" strokeWidth="1.4" />
          <line x1="26" y1="50" x2="42" y2="79" stroke="#F8FAFC" strokeWidth="1.3" />
          <line x1="42" y1="58" x2="26" y2="71" stroke="#F8FAFC" strokeWidth="1.3" />
          {/* Hayloft Window */}
          <polygon points="31,42 38,45.5 38,37.5 31,34" fill={night ? '#FDE047' : '#1E293B'} stroke="#F8FAFC" strokeWidth="1.1" />
          {/* Isometric Hay Bale */}
          <polygon points="58,76 68,71 68,63 58,68" fill="#CA8A04" />
          <polygon points="50,72 58,76 58,68 50,64" fill="#EAB308" />
          <polygon points="50,64 60,59 68,63 58,68" fill="#FACC15" />
        </svg>
      );
    }

    case 'windmill':
      return (
        <svg viewBox="0 0 100 106" className="farm-art-svg" aria-hidden>
          <polygon points="50,95 84,78 50,61 16,78" fill="#0F2417" opacity={sh} />
          {/* 3D Octagonal Tapered Stone Tower */}
          <polygon points="31,82 47,90 45,35 35,30" fill="#EAE2D3" stroke="#A89F91" strokeWidth="0.9" />
          <polygon points="47,90 67,82 63,30 45,35" fill="#C9BFA9" stroke="#8C8373" strokeWidth="0.9" />
          {/* Timber Deck Balcony */}
          <polygon points="29,56 47,65 69,56 51,48" fill="#78350F" opacity="0.85" />
          {/* Conical 3D Roof */}
          <polygon points="32,33 49,13 66,33 46,38" fill="#9E3320" />
          {/* Door & Window */}
          <polygon points="36,84.5 43,88 43,75 36,71.5" fill="#5C341C" />
          <circle cx="55" cy="52" r="2.8" fill={winFill} />
          {/* Isometric Rotating Sails */}
          <g className="farm-windmill-sails" style={{ transformOrigin: '43px 35px' }}>
            <line x1="43" y1="6" x2="43" y2="64" stroke="#5C4033" strokeWidth="2.5" />
            <line x1="14" y1="35" x2="72" y2="35" stroke="#5C4033" strokeWidth="2.5" />
            <rect x="44" y="8" width="8" height="20" rx="1" fill="#FFFBEB" stroke="#CBBBA0" strokeWidth="1" />
            <rect x="34" y="42" width="8" height="20" rx="1" fill="#FFFBEB" stroke="#CBBBA0" strokeWidth="1" />
            <rect x="50" y="36" width="20" height="8" rx="1" fill="#FFFBEB" stroke="#CBBBA0" strokeWidth="1" />
            <rect x="16" y="26" width="20" height="8" rx="1" fill="#FFFBEB" stroke="#CBBBA0" strokeWidth="1" />
            <circle cx="43" cy="35" r="3.4" fill="#475569" />
          </g>
        </svg>
      );

    case 'greenhouse':
      return (
        <svg viewBox="0 0 100 100" className="farm-art-svg" aria-hidden>
          <polygon points="50,88 90,68 50,48 10,68" fill="#0F2417" opacity={sh} />
          {/* Interior Lush Beds */}
          <polygon points="24,66 50,79 76,66 50,53" fill="#15803D" opacity="0.65" />
          <circle cx="42" cy="64" r="5" fill="#22C55E" />
          <circle cx="58" cy="62" r="5" fill="#4ADE80" />
          {/* 3D Glass Walls */}
          <polygon points="18,65 50,81 50,52 18,36" fill="#BAE6FD" fillOpacity="0.62" stroke="#334155" strokeWidth="1.2" />
          <polygon points="50,81 82,65 82,36 50,52" fill="#7DD3FC" fillOpacity="0.52" stroke="#334155" strokeWidth="1.2" />
          {/* Glass Pitched Roof */}
          <polygon points="16,37 50,54 66,26 34,13" fill="#E0F2FE" fillOpacity="0.72" stroke="#475569" strokeWidth="1.2" />
          <polygon points="50,54 84,37 66,26" fill="#BAE6FD" fillOpacity="0.64" stroke="#475569" strokeWidth="1.2" />
          {/* Mullions */}
          <line x1="34" y1="73" x2="34" y2="44" stroke="#475569" strokeWidth="1.2" />
          <line x1="66" y1="73" x2="66" y2="44" stroke="#475569" strokeWidth="1.2" />
          {night ? <polygon points="18,65 50,81 82,65 50,49" fill="#FDE047" opacity="0.22" /> : null}
        </svg>
      );

    case 'well':
      return (
        <svg viewBox="0 0 80 80" className="farm-art-svg" aria-hidden>
          <ellipse cx="40" cy="65" rx="22" ry="9" fill="#0F2417" opacity={sh} />
          {/* 3D Stone Cylinder Base */}
          <path d="M22 48 L22 61 C22 68 58 68 58 61 L58 48 Z" fill="#94A3B8" stroke="#475569" strokeWidth="1.1" />
          <path d="M40 48 L40 66 C50 66 58 64 58 61 L58 48 Z" fill="#64748B" opacity="0.7" />
          <ellipse cx="40" cy="48" rx="18" ry="8" fill="#CBD5E1" stroke="#475569" strokeWidth="1.1" />
          <ellipse cx="40" cy="48" rx="13" ry="5.4" fill="#0284C7" />
          {/* Posts & 3D Roof */}
          <rect x="24" y="25" width="3" height="23" fill="#78350F" />
          <rect x="53" y="25" width="3" height="23" fill="#5C280A" />
          <polygon points="17,27 40,33 52,18 32,12" fill="#B45309" stroke="#78350F" strokeWidth="1" />
          <polygon points="40,33 63,27 52,18" fill="#92400E" />
        </svg>
      );

    case 'gazebo':
    case 'pavilion': {
      const isPavilion = itemId === 'pavilion';
      return (
        <svg viewBox="0 0 100 100" className="farm-art-svg" aria-hidden>
          <polygon points="50,90 88,71 50,52 12,71" fill="#0F2417" opacity={sh} />
          {/* Raised 3D Platform */}
          <polygon points="18,68 50,84 50,89 18,73" fill={isPavilion ? '#CBD5E1' : '#92400E'} />
          <polygon points="50,84 82,68 82,73 50,89" fill={isPavilion ? '#94A3B8' : '#78350F'} />
          <polygon points="18,68 50,52 82,68 50,84" fill={isPavilion ? '#F1F5F9' : '#B45309'} />
          {/* Pillars */}
          {[24, 50, 76].map((px, i) => (
            <rect key={px} x={px - 2} y={i === 1 ? 37 : 33} width="4" height={i === 1 ? 43 : 33} fill={isPavilion ? '#F8FAFC' : '#78350F'} />
          ))}
          {/* 3D Octagonal Roof */}
          <polygon points="14,36 50,50 66,24 34,14" fill={isPavilion ? '#1E3A8A' : '#1E6B48'} stroke={isPavilion ? '#FBBF24' : '#144D33'} strokeWidth="1.2" />
          <polygon points="50,50 86,36 66,24" fill={isPavilion ? '#172554' : '#144D33'} />
          <circle cx="50" cy="14" r="3.2" fill="#FACC15" />
          <circle cx="50" cy="54" r="3.5" fill={night ? '#FDE047' : '#FBBF24'} />
          {night ? <ellipse cx="50" cy="70" rx="22" ry="11" fill="#FDE047" opacity="0.22" /> : null}
        </svg>
      );
    }

    case 'pond':
      return (
        <svg viewBox="0 0 100 84" className="farm-art-svg farm-water" aria-hidden>
          <polygon points="50,76 92,55 50,34 8,55" fill="#475569" opacity="0.32" />
          {/* Isometric Stone Rim */}
          <ellipse cx="50" cy="49" rx="38" ry="20" fill="#94A3B8" stroke="#64748B" strokeWidth="1.4" />
          <ellipse cx="50" cy="48" rx="33" ry="16.5" fill="#0284C7" />
          <ellipse cx="47" cy="46" rx="24" ry="11" fill="#38BDF8" opacity="0.65" />
          <path d="M30 46 Q39 43 48 46 M54 51 Q62 49 70 51" stroke="#E0F2FE" strokeWidth="1.5" fill="none" strokeLinecap="round" />
          <circle cx="34" cy="49" r="5" fill="#22C55E" />
          <circle cx="64" cy="44" r="4.5" fill="#16A34A" />
          <circle cx="34" cy="47" r="2.8" fill="#F472B6" />
        </svg>
      );

    /* ================= 3D / VOLUMETRIC LIVING ANIMALS ================= */
    case 'dog':
      return (
        <svg viewBox="0 0 76 76" className="farm-art-svg farm-roam" aria-hidden>
          <ellipse cx="38" cy="64" rx="24" ry="8" fill="#0F2417" opacity={sh} />
          {/* Isometric Wooden Kennel */}
          <polygon points="12,56 26,63 26,46 12,39" fill="#B45309" stroke="#78350F" strokeWidth="0.9" />
          <polygon points="26,63 38,57 38,40 26,46" fill="#92400E" />
          <polygon points="9,40 26,48 31,32 18,26" fill="#DC2626" />
          <polygon points="26,48 41,40 31,32" fill="#991B1B" />
          <polygon points="16,58 22,61 22,50 16,47" fill="#451A03" />
          {/* Volumetric Farm Dog */}
          <g className="farm-bob">
            <ellipse cx="51" cy="54" rx="10" ry="6.5" fill="#D97706" />
            <ellipse cx="49" cy="52" rx="9" ry="5.5" fill="#F59E0B" />
            <rect x="42" y="55" width="3" height="7" rx="1.2" fill="#B45309" />
            <rect x="54" y="55" width="3" height="7" rx="1.2" fill="#B45309" />
            <circle cx="44" cy="43" r="6.2" fill="#FBBF24" />
            <ellipse cx="40" cy="44" rx="2.1" ry="4" fill="#B45309" />
            <ellipse cx="49" cy="43" rx="2.1" ry="4" fill="#D97706" />
            <circle cx="42.5" cy="42" r="1" fill="#1E293B" />
            <circle cx="46" cy="42" r="1" fill="#1E293B" />
            <ellipse cx="43.5" cy="45" rx="1.6" ry="1.1" fill="#1E293B" />
            <path d="M60 51 Q65 44 61 40" stroke="#F59E0B" strokeWidth="2.8" strokeLinecap="round" fill="none" />
          </g>
        </svg>
      );

    case 'cat':
      return (
        <svg viewBox="0 0 64 64" className="farm-art-svg farm-roam" aria-hidden>
          <ellipse cx="32" cy="53" rx="16" ry="6" fill="#0F2417" opacity={sh} />
          <g className="farm-bob">
            <ellipse cx="34" cy="44" rx="8.5" ry="6" fill="#EA580C" />
            <ellipse cx="32" cy="43" rx="8" ry="5.5" fill="#FB923C" />
            <circle cx="26" cy="34" r="6" fill="#FDBA74" />
            <path d="M21 31 L21 24 L25 28 Z" fill="#EA580C" />
            <path d="M31 31 L31 24 L27 28 Z" fill="#EA580C" />
            <circle cx="24" cy="33.5" r="0.9" fill="#1E293B" />
            <circle cx="28" cy="33.5" r="0.9" fill="#1E293B" />
            <path d="M41 43 Q48 37 45 30" stroke="#FB923C" strokeWidth="2.5" strokeLinecap="round" fill="none" />
          </g>
        </svg>
      );

    case 'cow':
      return (
        <svg viewBox="0 0 88 88" className="farm-art-svg farm-graze" aria-hidden>
          <ellipse cx="44" cy="72" rx="25" ry="9" fill="#0F2417" opacity={sh} />
          {/* Shading & Volumetric 3/4 Body */}
          <rect x="29" y="55" width="4.5" height="15" rx="1.5" fill="#CBD5E1" />
          <rect x="38" y="56" width="4.5" height="15" rx="1.5" fill="#94A3B8" />
          <rect x="52" y="55" width="4.5" height="15" rx="1.5" fill="#CBD5E1" />
          <rect x="59" y="54" width="4.5" height="15" rx="1.5" fill="#94A3B8" />
          <ellipse cx="47" cy="47" rx="20" ry="13.5" fill="#E2E8F0" />
          <ellipse cx="45" cy="45" rx="19" ry="12" fill="#FFFFFF" />
          <circle cx="40" cy="41" r="5.5" fill="#1E293B" />
          <circle cx="55" cy="46" r="4.8" fill="#1E293B" />
          <path d="M66 44 Q72 52 70 59" stroke="#94A3B8" strokeWidth="2.2" fill="none" strokeLinecap="round" />
          {/* Grazing Head */}
          <g className="farm-head-nod" style={{ transformOrigin: '27px 42px' }}>
            <ellipse cx="22" cy="44" rx="9" ry="8" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="0.9" />
            <ellipse cx="19" cy="49" rx="6.5" ry="4.2" fill="#FDA4AF" />
            <circle cx="19.5" cy="41" r="1.2" fill="#1E293B" />
            <circle cx="25" cy="41" r="1.2" fill="#1E293B" />
            <path d="M16 36 L13 32 M27 36 L30 32" stroke="#D6C7A9" strokeWidth="2.3" strokeLinecap="round" />
            <circle cx="26" cy="54" r="2.4" fill="#FACC15" />
          </g>
        </svg>
      );

    case 'sheep':
      return (
        <svg viewBox="0 0 74 74" className="farm-art-svg farm-graze" aria-hidden>
          <ellipse cx="37" cy="62" rx="20" ry="7" fill="#0F2417" opacity={sh} />
          <rect x="27" y="49" width="3.5" height="11" rx="1" fill="#334155" />
          <rect x="34" y="49" width="3.5" height="11" rx="1" fill="#1E293B" />
          <rect x="44" y="49" width="3.5" height="11" rx="1" fill="#334155" />
          <circle cx="38" cy="41" r="11.5" fill="#E2E8F0" />
          <circle cx="36" cy="39" r="11" fill="#FFFFFF" />
          <circle cx="28" cy="42" r="8" fill="#F8FAFC" />
          <circle cx="46" cy="42" r="8" fill="#F1F5F9" />
          <g className="farm-head-nod" style={{ transformOrigin: '24px 41px' }}>
            <ellipse cx="21" cy="41" rx="6" ry="5.2" fill="#334155" />
            <circle cx="19" cy="40" r="1.1" fill="#FFF" />
          </g>
        </svg>
      );

    case 'horse':
      return (
        <svg viewBox="0 0 92 92" className="farm-art-svg farm-graze" aria-hidden>
          <ellipse cx="46" cy="77" rx="27" ry="9" fill="#0F2417" opacity={sh} />
          <rect x="29" y="55" width="4.5" height="20" rx="1.5" fill="#7C2D12" />
          <rect x="37" y="56" width="4.5" height="20" rx="1.5" fill="#5C200C" />
          <rect x="55" y="55" width="4.5" height="20" rx="1.5" fill="#7C2D12" />
          <rect x="62" y="54" width="4.5" height="20" rx="1.5" fill="#5C200C" />
          <ellipse cx="49" cy="49" rx="21" ry="12" fill="#7C2D12" />
          <ellipse cx="47" cy="47" rx="20" ry="10.5" fill="#9A3412" />
          <path d="M69 46 Q76 56 73 65" stroke="#451A03" strokeWidth="4" fill="none" strokeLinecap="round" />
          <g className="farm-head-nod" style={{ transformOrigin: '29px 44px' }}>
            <path d="M30 48 L22 24 L31 22 L38 45 Z" fill="#9A3412" />
            <ellipse cx="20" cy="25" rx="7.5" ry="4.8" transform="rotate(-22 20 25)" fill="#9A3412" />
            <path d="M29 22 Q36 30 35 41" stroke="#451A03" strokeWidth="3.4" fill="none" strokeLinecap="round" />
            <circle cx="20.5" cy="23" r="1.2" fill="#1E293B" />
          </g>
        </svg>
      );

    case 'coop':
      return (
        <svg viewBox="0 0 84 84" className="farm-art-svg" aria-hidden>
          <polygon points="42,74 76,57 42,40 8,57" fill="#0F2417" opacity={sh} />
          <polygon points="14,54 34,64 34,44 14,34" fill="#D97706" stroke="#92400E" strokeWidth="0.9" />
          <polygon points="34,64 52,55 52,35 34,44" fill="#B45309" />
          <polygon points="10,36 34,47 43,27 23,19" fill="#9A3412" />
          <polygon points="34,47 55,36 43,27" fill="#7C2D12" />
          <polygon points="20,57 27,60.5 27,49 20,45.5" fill="#451A03" />
          <g className="farm-peck">
            <ellipse cx="61" cy="60" rx="7" ry="5" fill="#FFFBEB" />
            <circle cx="64" cy="54" r="3.8" fill="#FEF3C7" />
            <circle cx="64" cy="49.5" r="1.9" fill="#EF4444" />
            <polygon points="67,54 71,55 67,56" fill="#F59E0B" />
          </g>
        </svg>
      );

    case 'duck':
      return (
        <svg viewBox="0 0 60 60" className="farm-art-svg farm-roam" aria-hidden>
          <ellipse cx="30" cy="50" rx="14" ry="5" fill="#0F2417" opacity={sh} />
          <g className="farm-bob">
            <ellipse cx="32" cy="41" rx="8.5" ry="5.5" fill="#F8FAFC" />
            <circle cx="25" cy="31" r="5" fill="#15803D" />
            <polygon points="20,31 14,32.5 20,34" fill="#F59E0B" />
            <circle cx="24" cy="30" r="1" fill="#FFF" />
          </g>
        </svg>
      );

    case 'beehive':
      return (
        <svg viewBox="0 0 74 74" className="farm-art-svg" aria-hidden>
          <polygon points="37,65 62,53 37,41 12,53" fill="#0F2417" opacity={sh} />
          <polygon points="23,51 37,58 37,43 23,36" fill="#F59E0B" stroke="#B45309" strokeWidth="0.9" />
          <polygon points="37,58 51,51 51,36 37,43" fill="#D97706" />
          <polygon points="21,36 37,44 53,36 37,28" fill="#B45309" />
          <g className="farm-flutter">
            <circle cx="19" cy="24" r="2.2" fill="#FACC15" />
            <circle cx="53" cy="22" r="2.2" fill="#FACC15" />
          </g>
        </svg>
      );

    /* ================= VOLUMETRIC TREES & PLANTS ================= */
    case 'bush':
      return (
        <svg viewBox="0 0 64 64" className="farm-art-svg farm-sway" aria-hidden>
          <ellipse cx="32" cy="52" rx="19" ry="7" fill="#0F2417" opacity={sh} />
          <circle cx="23" cy="41" r="10" fill="#15803D" />
          <circle cx="41" cy="41" r="10" fill="#14532D" />
          <circle cx="32" cy="35" r="12" fill="#22C55E" />
          <circle cx="26" cy="37" r="1.8" fill="#F472B6" />
          <circle cx="37" cy="34" r="1.8" fill="#FBBF24" />
        </svg>
      );

    case 'appletree':
    case 'sakura':
    case 'golden_tree': {
      const cDark = itemId === 'sakura' ? '#BE185D' : itemId === 'golden_tree' ? '#B45309' : '#14532D';
      const cMid = itemId === 'sakura' ? '#EC4899' : itemId === 'golden_tree' ? '#D97706' : '#15803D';
      const cTop = itemId === 'sakura' ? '#F472B6' : itemId === 'golden_tree' ? '#FBBF24' : '#22C55E';
      const fruit = itemId === 'sakura' ? '#FFF1F2' : itemId === 'golden_tree' ? '#FFFBEB' : '#EF4444';
      return (
        <svg viewBox="0 0 88 94" className="farm-art-svg farm-sway" aria-hidden>
          <ellipse cx="44" cy="81" rx="26" ry="9" fill="#0F2417" opacity={sh} />
          <path d="M38 80 C40 65 41 54 41 44 L47 44 C47 54 48 65 50 80 Z" fill="#5D3E29" />
          <circle cx="28" cy="41" r="14" fill={cMid} />
          <circle cx="59" cy="41" r="14" fill={cDark} />
          <circle cx="44" cy="31" r="19" fill={cTop} />
          <circle cx="37" cy="21" r="10" fill="#FFFFFF" opacity="0.22" />
          <circle cx="31" cy="36" r="3" fill={fruit} />
          <circle cx="47" cy="24" r="3.1" fill={fruit} />
          <circle cx="56" cy="39" r="2.8" fill={fruit} />
        </svg>
      );
    }

    case 'sunflowers':
      return (
        <svg viewBox="0 0 72 72" className="farm-art-svg farm-sway" aria-hidden>
          <ellipse cx="36" cy="59" rx="24" ry="8" fill="#0F2417" opacity={sh} />
          {[
            [20, 31, 0.9],
            [36, 24, 1.08],
            [52, 33, 0.88],
          ].map(([cx, cy, sc], idx) => (
            <g key={idx}>
              <path d={`M${cx} 57 L${cx} ${cy + 5}`} stroke="#15803D" strokeWidth="2.6" strokeLinecap="round" />
              <circle cx={cx} cy={cy} r={8.5 * sc} fill="#FACC15" stroke="#EAB308" strokeWidth="1.5" strokeDasharray="3 1.5" />
              <circle cx={cx} cy={cy} r={4.4 * sc} fill="#713F12" />
            </g>
          ))}
        </svg>
      );

    case 'tulips':
      return (
        <svg viewBox="0 0 72 72" className="farm-art-svg" aria-hidden>
          <ellipse cx="36" cy="59" rx="24" ry="8" fill="#0F2417" opacity={sh} />
          {[
            [20, 36, '#EC4899'],
            [31, 30, '#F59E0B'],
            [43, 33, '#A855F7'],
            [53, 39, '#EF4444'],
          ].map(([x, y, col], i) => (
            <g key={i}>
              <path d={`M${x} 57 L${x} ${Number(y) + 4}`} stroke="#16A34A" strokeWidth="2.2" strokeLinecap="round" />
              <path d={`M${Number(x) - 4} ${y} C${Number(x) - 4} ${Number(y) + 7} ${Number(x) + 4} ${Number(y) + 7} ${Number(x) + 4} ${y} L${Number(x) + 2} ${Number(y) - 4} L${x} ${Number(y) - 1} L${Number(x) - 2} ${Number(y) - 4} Z`} fill={String(col)} />
            </g>
          ))}
        </svg>
      );

    case 'veggies':
      return (
        <svg viewBox="0 0 92 78" className="farm-art-svg" aria-hidden>
          <polygon points="46,70 84,51 46,32 8,51" fill="#0F2417" opacity={sh} />
          {/* 3D Isometric Raised Timber Bed */}
          <polygon points="12,51 46,68 46,62 12,45" fill="#78350F" />
          <polygon points="46,68 80,51 80,45 46,62" fill="#57260A" />
          <polygon points="12,45 46,28 80,45 46,62" fill="#5C2D12" stroke="#92400E" strokeWidth="1.5" />
          {[28, 42, 56].map((x, idx) => (
            <g key={x}>
              <path d={`M${x} ${42 + idx * 3} L${x - 3} ${34 + idx * 3} M${x} ${42 + idx * 3} L${x + 3} ${34 + idx * 3}`} stroke="#22C55E" strokeWidth="2" strokeLinecap="round" />
              <circle cx={x} cy={43 + idx * 3} r="2.8" fill="#F97316" />
            </g>
          ))}
          <circle cx="52" cy="41" r="5" fill="#4ADE80" />
        </svg>
      );

    /* ================= 3D ISOMETRIC DECOR ================= */
    case 'fence':
      return (
        <svg viewBox="0 0 72 60" className="farm-art-svg" aria-hidden>
          <polygon points="10,42 62,22 64,25 12,45" fill="#0F2417" opacity={sh} />
          <line x1="12" y1="30" x2="60" y2="14" stroke="#92400E" strokeWidth="3.5" />
          <line x1="12" y1="38" x2="60" y2="22" stroke="#78350F" strokeWidth="3.5" />
          {[
            [14, 24],
            [29, 19],
            [44, 14],
            [59, 9],
          ].map(([px, py]) => (
            <rect key={px} x={px} y={py} width="5" height="22" rx="1" fill="#D97706" stroke="#78350F" strokeWidth="0.9" />
          ))}
        </svg>
      );

    case 'stone_path':
      return (
        <svg viewBox="0 0 80 56" className="farm-art-svg" aria-hidden>
          <polygon points="14,38 30,30 40,35 24,43" fill="#94A3B8" stroke="#64748B" strokeWidth="0.9" />
          <polygon points="34,26 52,18 64,24 46,32" fill="#CBD5E1" stroke="#64748B" strokeWidth="0.9" />
          <polygon points="40,42 58,34 68,39 50,47" fill="#94A3B8" stroke="#64748B" strokeWidth="0.9" />
        </svg>
      );

    case 'lantern':
      return (
        <svg viewBox="0 0 64 76" className="farm-art-svg" aria-hidden>
          <ellipse cx="32" cy="66" rx="12" ry="5" fill="#0F2417" opacity={sh} />
          <rect x="30" y="25" width="4" height="40" rx="1" fill="#334155" />
          <polygon points="24,63 32,67 40,63 32,59" fill="#1E293B" />
          <polygon points="25,25 39,25 35,16 29,16" fill="#1E293B" />
          <rect x="26.5" y="25" width="11" height="10" rx="1.5" fill={night ? '#FEF08A' : '#FDE68A'} stroke="#334155" strokeWidth="1.2" />
          {night ? <circle cx="32" cy="30" r="18" fill="#FDE047" opacity="0.34" /> : null}
        </svg>
      );

    case 'bench':
      return (
        <svg viewBox="0 0 76 68" className="farm-art-svg" aria-hidden>
          <polygon points="38,59 64,46 38,33 12,46" fill="#0F2417" opacity={sh} />
          <polygon points="18,44 46,30 52,33 24,47" fill="#D97706" stroke="#78350F" strokeWidth="0.9" />
          <polygon points="18,36 46,22 46,29 18,43" fill="#B45309" stroke="#78350F" strokeWidth="0.9" />
          <rect x="22" y="45" width="3" height="8" fill="#334155" />
          <rect x="46" y="34" width="3" height="8" fill="#334155" />
        </svg>
      );

    case 'signpost':
      return (
        <svg viewBox="0 0 64 72" className="farm-art-svg" aria-hidden>
          <ellipse cx="32" cy="63" rx="12" ry="4.5" fill="#0F2417" opacity={sh} />
          <rect x="29.5" y="22" width="5" height="40" rx="1" fill="#78350F" />
          <polygon points="14,26 46,19 52,24 46,30 14,36" fill="#D97706" stroke="#78350F" strokeWidth="1.1" />
        </svg>
      );

    case 'flowerpot':
      return (
        <svg viewBox="0 0 56 64" className="farm-art-svg" aria-hidden>
          <ellipse cx="28" cy="54" rx="12" ry="4.5" fill="#0F2417" opacity={sh} />
          <path d="M18 37 L38 37 L34 52 L22 52 Z" fill="#C2410C" stroke="#7C2D12" strokeWidth="1" />
          <ellipse cx="28" cy="36" rx="11" ry="4" fill="#EA580C" />
          <circle cx="28" cy="27" r="9" fill="#22C55E" />
          <circle cx="23" cy="24" r="2.7" fill="#F472B6" />
          <circle cx="29" cy="21" r="2.9" fill="#FACC15" />
          <circle cx="33" cy="25" r="2.5" fill="#A855F7" />
        </svg>
      );

    case 'fountain':
      return (
        <svg viewBox="0 0 96 88" className="farm-art-svg farm-water" aria-hidden>
          <ellipse cx="48" cy="72" rx="34" ry="13" fill="#0F2417" opacity={sh} />
          <ellipse cx="48" cy="61" rx="30" ry="12" fill="#E2E8F0" stroke="#64748B" strokeWidth="1.3" />
          <ellipse cx="48" cy="59" rx="25" ry="9" fill="#38BDF8" />
          <rect x="44" y="34" width="8" height="24" rx="2" fill="#CBD5E1" />
          <ellipse cx="48" cy="36" rx="13" ry="5" fill="#F1F5F9" stroke="#64748B" strokeWidth="1.1" />
          <path d="M48 31 Q37 20 32 35 M48 31 Q59 20 64 35" stroke="#E0F2FE" strokeWidth="2.3" fill="none" strokeLinecap="round" />
          <circle cx="48" cy="24" r="2.8" fill="#FFFFFF" />
        </svg>
      );

    default:
      return null;
  }
}
