interface CraftArtworkSVGProps {
  variant: 'chandbali' | 'mojari' | 'lehenga';
}

export default function CraftArtworkSVG({ variant }: CraftArtworkSVGProps) {
  if (variant === 'lehenga') {
    return (
      <svg
        viewBox="0 0 400 300"
        className="w-full h-full object-cover"
        aria-label="Rajwada Crimson Zardozi Bridal Lehenga editorial illustration"
      >
        <defs>
          <radialGradient id="lehengaBg" cx="50%" cy="40%" r="70%">
            <stop offset="0%" stopColor="#3c1b1d" />
            <stop offset="100%" stopColor="#160c0e" />
          </radialGradient>
          <linearGradient id="crimsonSilk" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#b93e2e" />
            <stop offset="55%" stopColor="#8d241b" />
            <stop offset="100%" stopColor="#581410" />
          </linearGradient>
          <linearGradient id="bridalZari" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#f8e3a3" />
            <stop offset="50%" stopColor="#d1a243" />
            <stop offset="100%" stopColor="#8d6219" />
          </linearGradient>
        </defs>
        <rect width="400" height="300" fill="url(#lehengaBg)" />

        {/* Carved Mehrab Arch Backdrop */}
        <path
          d="M78 282 V112 C78 60 138 30 200 24 C262 30 322 60 322 112 V282"
          fill="none"
          stroke="url(#bridalZari)"
          strokeOpacity="0.34"
          strokeWidth="1.6"
        />
        <path
          d="M94 282 V118 C94 76 144 48 200 42 C256 48 306 76 306 118 V282"
          fill="none"
          stroke="url(#bridalZari)"
          strokeOpacity="0.16"
          strokeWidth="1"
        />

        {/* Sheer Veil Halo */}
        <path
          d="M158 70 C105 92 84 176 92 246 C112 242 132 224 146 205"
          fill="#f7d8b5"
          fillOpacity="0.12"
          stroke="url(#bridalZari)"
          strokeOpacity="0.5"
          strokeWidth="1.2"
        />

        {/* Sculpted Zardozi Choli */}
        <path
          d="M168 62 L232 62 L222 106 L178 106 Z"
          fill="url(#crimsonSilk)"
          stroke="url(#bridalZari)"
          strokeWidth="1.8"
        />
        <path
          d="M180 62 Q200 84 220 62"
          fill="none"
          stroke="url(#bridalZari)"
          strokeWidth="2.4"
        />

        {/* Broad Zardozi Kamarbandh Waistband */}
        <rect
          x="173"
          y="107"
          width="54"
          height="11"
          rx="2"
          fill="url(#bridalZari)"
        />

        {/* Flared Can-Can Kalidar Skirt */}
        <path
          d="M174 118 L112 264 Q200 280 288 264 L226 118 Z"
          fill="url(#crimsonSilk)"
          stroke="url(#bridalZari)"
          strokeWidth="1.6"
        />

        {/* Kali vertical golden flutes */}
        {[-36, -18, 0, 18, 36].map((dx) => (
          <line
            key={dx}
            x1={200 + dx * 0.48}
            y1="120"
            x2={200 + dx * 1.95}
            y2="258"
            stroke="url(#bridalZari)"
            strokeOpacity="0.48"
            strokeWidth="1.2"
          />
        ))}

        {/* Deep Zardozi Hem Border */}
        <path
          d="M120 245 Q200 262 280 245 L288 264 Q200 280 112 264 Z"
          fill="url(#bridalZari)"
          fillOpacity="0.88"
        />

        {/* Latkan Tassel Drops */}
        <line x1="230" y1="118" x2="246" y2="154" stroke="url(#bridalZari)" strokeWidth="1.5" />
        <circle cx="246" cy="158" r="4" fill="url(#bridalZari)" />
        <line x1="230" y1="118" x2="238" y2="164" stroke="url(#bridalZari)" strokeWidth="1.2" />
        <circle cx="238" cy="168" r="3" fill="#faf2e2" />
      </svg>
    );
  }

  if (variant === 'chandbali') {
    return (
      <svg
        viewBox="0 0 400 300"
        className="w-full h-full object-cover"
        aria-label="Chandbali and Kundan filigree jewelry editorial illustration"
      >
        <defs>
          <radialGradient id="chandBg" cx="50%" cy="42%" r="65%">
            <stop offset="0%" stopColor="#35293f" />
            <stop offset="100%" stopColor="#16121b" />
          </radialGradient>
          <linearGradient id="goldLeaf" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#f5de9c" />
            <stop offset="50%" stopColor="#c99c38" />
            <stop offset="100%" stopColor="#8b6216" />
          </linearGradient>
        </defs>
        <rect width="400" height="300" fill="url(#chandBg)" />
        {/* Arch frame */}
        <path
          d="M70 280 V120 C70 58 130 32 200 32 C270 32 330 58 330 120 V280"
          fill="none"
          stroke="url(#goldLeaf)"
          strokeOpacity="0.28"
          strokeWidth="1.5"
        />
        {/* Crescent Chandbali Choker Silhouette */}
        <path
          d="M115 110 C125 190 275 190 285 110"
          fill="none"
          stroke="url(#goldLeaf)"
          strokeWidth="12"
          strokeLinecap="round"
        />
        <path
          d="M126 116 C136 178 264 178 274 116"
          fill="none"
          stroke="#f8f2e4"
          strokeWidth="2"
          strokeDasharray="3 8"
        />
        {/* Emerald center drop */}
        <polygon
          points="200,175 214,195 200,222 186,195"
          fill="#0f6c48"
          stroke="url(#goldLeaf)"
          strokeWidth="2.5"
        />
        {/* Flanking ruby stones */}
        <circle cx="155" cy="166" r="7" fill="#9a1929" stroke="url(#goldLeaf)" strokeWidth="2" />
        <circle cx="245" cy="166" r="7" fill="#9a1929" stroke="url(#goldLeaf)" strokeWidth="2" />
        {/* Twin Jhumka bells */}
        {[95, 305].map((cx) => (
          <g key={cx} transform={`translate(${cx}, 135)`}>
            <circle cx="0" cy="-18" r="10" fill="none" stroke="url(#goldLeaf)" strokeWidth="4" />
            <path d="M-16 28 Q0 -6 16 28 Z" fill="url(#goldLeaf)" />
            {[-12, -6, 0, 6, 12].map((dx) => (
              <circle key={dx} cx={dx} cy="34" r="2.6" fill="#f7f2e8" />
            ))}
          </g>
        ))}
        {/* Pearl drops along choker */}
        {[140, 160, 180, 220, 240, 260].map((px, i) => (
          <circle
            key={px}
            cx={px}
            cy={172 + (i === 2 || i === 3 ? 11 : i === 1 || i === 4 ? 6 : 0)}
            r="3.2"
            fill="#faf4e8"
          />
        ))}
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 400 300"
      className="w-full h-full object-cover"
      aria-label="Zardozi Velvet Mojari and Potli editorial illustration"
    >
      <defs>
        <radialGradient id="mojariBg" cx="50%" cy="45%" r="65%">
          <stop offset="0%" stopColor="#efe2d4" />
          <stop offset="100%" stopColor="#dac5b1" />
        </radialGradient>
        <linearGradient id="crimsonVelvet" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#b14131" />
          <stop offset="100%" stopColor="#722118" />
        </linearGradient>
        <linearGradient id="zariGold" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#e8c771" />
          <stop offset="100%" stopColor="#a77b24" />
        </linearGradient>
      </defs>
      <rect width="400" height="300" fill="url(#mojariBg)" />
      {/* Sandstone plinth */}
      <ellipse cx="200" cy="235" rx="135" ry="22" fill="#c7ad94" />
      <ellipse cx="200" cy="228" rx="135" ry="20" fill="#e5d4c2" />

      {/* Pleated Potli bag */}
      <g transform="translate(245, 92)">
        <path
          d="M-24 22 C-24 2 24 2 24 22"
          fill="none"
          stroke="url(#zariGold)"
          strokeWidth="4"
        />
        <path
          d="M-16 26 L-36 92 C-38 118 38 118 36 92 L16 26 Z"
          fill="url(#crimsonVelvet)"
          stroke="url(#zariGold)"
          strokeWidth="2"
        />
        <path
          d="M-20 34 Q0 42 20 34"
          fill="none"
          stroke="#f9f3e8"
          strokeWidth="3"
          strokeDasharray="2 5"
        />
        <line x1="-12" y1="44" x2="-18" y2="105" stroke="url(#zariGold)" strokeOpacity="0.6" strokeWidth="1.5" />
        <line x1="0" y1="44" x2="0" y2="108" stroke="url(#zariGold)" strokeOpacity="0.6" strokeWidth="1.5" />
        <line x1="12" y1="44" x2="18" y2="105" stroke="url(#zariGold)" strokeOpacity="0.6" strokeWidth="1.5" />
      </g>

      {/* Upturned-toe Mojari */}
      <g transform="translate(95, 168)">
        <path
          d="M8 38 C10 12 42 10 62 22 C86 32 104 20 116 4 C118 26 98 52 62 52 L14 52 C8 52 6 46 8 38 Z"
          fill="url(#crimsonVelvet)"
          stroke="url(#zariGold)"
          strokeWidth="2.2"
        />
        <path
          d="M12 52 L92 52"
          stroke="#4b2f1f"
          strokeWidth="5"
          strokeLinecap="round"
        />
        <circle cx="52" cy="34" r="4" fill="url(#zariGold)" />
        <circle cx="68" cy="36" r="3" fill="url(#zariGold)" />
        <circle cx="38" cy="33" r="3" fill="url(#zariGold)" />
      </g>
    </svg>
  );
}
