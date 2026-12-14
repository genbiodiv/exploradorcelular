import React from 'react';
import type { MissionRelic } from '../data/rewardsTrove';

interface RelicEmblemProps {
  relic: Pick<MissionRelic, 'id' | 'accentColor' | 'shape'>;
  size?: number;
  unlocked?: boolean;
  className?: string;
}

/**
 * High-craft bespoke illustrated SVG museum trophy emblem for each molecular relic.
 * Each mission trophy renders as an iconic, instantly memorable physical keepsake
 * matching its 3D sculpture in relicBuilder.ts.
 */
export const RelicEmblem: React.FC<RelicEmblemProps> = ({
  relic,
  size = 44,
  unlocked = true,
  className = '',
}) => {
  const accent = unlocked ? relic.accentColor : '#537381';
  const gold = unlocked ? '#fbbf24' : '#4a6875';
  const goldLight = unlocked ? '#fef08a' : '#64818e';
  const glow = unlocked ? `${relic.accentColor}30` : 'rgba(30,52,64,0.28)';
  const ink = unlocked ? '#071a24' : '#0a1c26';
  const gradId = `relic-bg-${relic.id}-${size}`;

  const renderObject = () => {
    switch (relic.id) {
      case 'relic_acetyl_histone_key':
        // Ornate Double-Helix Skeleton Key with 3 golden acetyl jewels
        return (
          <g>
            {/* Ornate bow ring */}
            <circle cx="24" cy="14" r="7.5" fill={glow} stroke={gold} strokeWidth="2.4" />
            <circle cx="24" cy="14" r="3.4" fill={accent} stroke={goldLight} strokeWidth="1.2" />
            {/* Twisted DNA shaft */}
            <line x1="24" y1="21.5" x2="24" y2="41" stroke={gold} strokeWidth="2.6" strokeLinecap="round" />
            <path d="M21 24c6 2.5 6 5.5 0 8s-6 5 0 7" stroke={accent} strokeWidth="1.6" fill="none" strokeLinecap="round" />
            {/* 3 golden key teeth tipped with acetyl gems */}
            <path d="M24 30h8M24 34.5h10M24 39h7" stroke={gold} strokeWidth="2.2" strokeLinecap="round" />
            <circle cx="33" cy="30" r="1.8" fill={accent} />
            <circle cx="35" cy="34.5" r="2" fill={goldLight} />
            <circle cx="32" cy="39" r="1.8" fill={accent} />
          </g>
        );

      case 'relic_mrnp_export_seal':
        // Royal Wax-Stamped Nuclear Passport Scroll + cascading poly-A gold beads
        return (
          <g>
            <rect x="9" y="13" width="30" height="17" rx="3" fill={glow} stroke={gold} strokeWidth="2" />
            <rect x="7" y="11" width="4.5" height="21" rx="2" fill={gold} />
            <rect x="36.5" y="11" width="4.5" height="21" rx="2" fill={gold} />
            <path d="M15 18h18M15 22.5h14" stroke={goldLight} strokeWidth="1.3" opacity="0.7" />
            {/* Octagonal wax stamp seal */}
            <polygon
              points="24,18 29,20 31,25 29,30 24,32 19,30 17,25 19,20"
              fill={accent}
              stroke={goldLight}
              strokeWidth="1.6"
            />
            <circle cx="24" cy="25" r="2.8" fill={ink} stroke={goldLight} strokeWidth="1.2" />
            {/* Poly-A ribbon tassels */}
            <path d="M21 32l-3 8M24 32v9M27 32l3 8" stroke={gold} strokeWidth="1.6" strokeLinecap="round" />
            <circle cx="18" cy="40" r="1.6" fill={goldLight} />
            <circle cx="24" cy="41" r="1.8" fill={accent} />
            <circle cx="30" cy="40" r="1.6" fill={goldLight} />
          </g>
        );

      case 'relic_80s_peptidyl_forge':
        // Alchemist's Ribosomal Blacksmith Anvil with rising glowing peptide ribbon
        return (
          <g>
            {/* Molten peptide ribbon rising from forge */}
            <path
              d="M23 23c-4-4 5-7 0-11s6-5 2-7"
              stroke={goldLight}
              strokeWidth="2.2"
              fill="none"
              strokeLinecap="round"
            />
            <circle cx="25" cy="7" r="2.1" fill={accent} />
            {/* Horned anvil body */}
            <path
              d="M11 23h21l9 2.5-9 4.5H15l-4-3v-4z"
              fill={accent}
              stroke={gold}
              strokeWidth="2"
              strokeLinejoin="round"
            />
            {/* Anvil waist & base */}
            <path d="M18 30h12l2 6H16l2-6z" fill={glow} stroke={gold} strokeWidth="1.8" />
            <rect x="12" y="36" width="24" height="4.5" rx="1.5" fill={gold} />
          </g>
        );

      case 'relic_zipcode_compass':
        // Brass Mariner's 3-Ring Astrolabe Compass
        return (
          <g>
            <circle cx="24" cy="23" r="14.5" fill={glow} stroke={gold} strokeWidth="2.2" />
            <ellipse cx="24" cy="23" rx="14.5" ry="6" fill="none" stroke={goldLight} strokeWidth="1.4" transform="rotate(-28 24 23)" />
            <ellipse cx="24" cy="23" rx="6" ry="14.5" fill="none" stroke={accent} strokeWidth="1.4" transform="rotate(-28 24 23)" />
            {/* Jeweled 4-point compass needle */}
            <polygon points="24,10 27,23 24,36 21,23" fill={accent} stroke={goldLight} strokeWidth="1.2" />
            <polygon points="12,23 24,20.5 36,23 24,25.5" fill={gold} opacity="0.85" />
            <circle cx="24" cy="23" r="2.6" fill={ink} stroke={goldLight} strokeWidth="1.4" />
            <path d="M18 40h12" stroke={gold} strokeWidth="2.4" strokeLinecap="round" />
          </g>
        );

      case 'relic_bip_chaperone_cage':
        // Golden Origami Temple Lantern with folded origami bird inside
        return (
          <g>
            {/* Pagoda roof & finial */}
            <path d="M12 16L24 8l12 8H12z" fill={gold} stroke={goldLight} strokeWidth="1.4" strokeLinejoin="round" />
            <circle cx="24" cy="6.5" r="2" fill={accent} />
            {/* Filigree lantern glass body */}
            <rect x="14.5" y="16" width="19" height="19" rx="2" fill={glow} stroke={gold} strokeWidth="2" />
            <line x1="20.5" y1="16" x2="20.5" y2="35" stroke={gold} strokeWidth="1.1" opacity="0.7" />
            <line x1="27.5" y1="16" x2="27.5" y2="35" stroke={gold} strokeWidth="1.1" opacity="0.7" />
            {/* Origami folded bird inside */}
            <polygon points="24,20 30,27 24,25.5 18,27" fill={accent} stroke={goldLight} strokeWidth="1.1" />
            <polygon points="24,25.5 27,31 21,31" fill={goldLight} opacity="0.9" />
            {/* Base */}
            <rect x="13" y="35" width="22" height="4" rx="1.5" fill={gold} />
          </g>
        );

      case 'relic_snare_fusion_beacon':
        // Nautical Secretory Lighthouse Tower with radiating beam
        return (
          <g>
            {/* Radiating beacon rays */}
            <path d="M9 15l7 1M39 15l-7 1M11 10l6 4M37 10l-6 4" stroke={goldLight} strokeWidth="1.5" strokeLinecap="round" />
            {/* Lantern dome */}
            <path d="M19 13c0-3 2.2-5 5-5s5 2 5 5H19z" fill={accent} stroke={gold} strokeWidth="1.5" />
            <rect x="19.5" y="13" width="9" height="6" fill={goldLight} stroke={gold} strokeWidth="1.4" />
            {/* Gallery deck */}
            <rect x="16.5" y="19" width="15" height="2.8" rx="1" fill={gold} />
            {/* Braided SNARE tower */}
            <path d="M18.5 22L15 39h18l-3.5-17H18.5z" fill={glow} stroke={gold} strokeWidth="2" />
            <path d="M18 26l12 4M17 32l14 4M30 26l-12 4" stroke={accent} strokeWidth="1.8" strokeLinecap="round" />
            <rect x="12" y="38.5" width="24" height="3.2" rx="1.2" fill={gold} />
          </g>
        );

      case 'relic_camp_amplifier_vial':
        // Winged Alchemist's Potion Amphora
        return (
          <g>
            {/* Twin golden hormone wings */}
            <path d="M19 15c-6-4-11-3-12 1 3 1 7 2 11 1M29 15c6-4 11-3 12 1-3 1-7 2-11 1" fill={gold} stroke={goldLight} strokeWidth="1" />
            {/* Stopper & neck */}
            <polygon points="24,6 27.5,11 20.5,11" fill={goldLight} stroke={gold} strokeWidth="1.2" />
            <rect x="20.5" y="11" width="7" height="6.5" rx="1" fill={glow} stroke={gold} strokeWidth="1.8" />
            {/* Curved glass flask */}
            <path
              d="M20.5 17.5c-6.5 3.5-8.5 10-7.5 15.5 1 5 5.5 7.5 11 7.5s10-2.5 11-7.5c1-5.5-1-12-7.5-15.5"
              fill={glow}
              stroke={gold}
              strokeWidth="2.1"
            />
            {/* Glowing cAMP sapphire-gold elixir */}
            <path
              d="M15.5 28c2.5 1.8 6 1.8 8.5 0s6-1.8 8.5 0c0.4 5-3.2 9.5-8.5 9.5s-8.9-4.5-8.5-9.5z"
              fill={accent}
            />
            <circle cx="21" cy="31" r="1.5" fill={goldLight} />
            <circle cx="27" cy="33" r="1.8" fill={goldLight} />
          </g>
        );

      case 'relic_clathrin_lattice':
        // Geodesic Clathrin Orrery Dome
        return (
          <g>
            {/* Brass crescent orrery cradle */}
            <path d="M15 35c-7-5-7-18 1-24" fill="none" stroke={gold} strokeWidth="2.2" strokeLinecap="round" />
            {/* Faceted geodesic hexagon/triskelion dome */}
            <polygon points="24,8 36,15 36,28 24,35 12,28 12,15" fill={glow} stroke={gold} strokeWidth="2" />
            <path d="M24 8v13.5M36 15l-12 6.5M12 15l12 6.5M24 21.5L36 28M24 21.5L12 28M24 21.5V35" stroke={goldLight} strokeWidth="1.2" opacity="0.8" />
            {/* Luminous receptor pearl inside */}
            <circle cx="24" cy="21.5" r="5" fill={accent} stroke={goldLight} strokeWidth="1.5" />
            <path d="M17 39.5h14M24 35v4.5" stroke={gold} strokeWidth="2.2" strokeLinecap="round" />
          </g>
        );

      case 'relic_proteasome_seal':
        // Gilded Recycling Hourglass with Ub4 chain rings
        return (
          <g>
            <rect x="12" y="8" width="24" height="3.5" rx="1.5" fill={gold} />
            <rect x="12" y="37" width="24" height="3.5" rx="1.5" fill={gold} />
            <line x1="15" y1="11.5" x2="15" y2="37" stroke={gold} strokeWidth="1.6" />
            <line x1="33" y1="11.5" x2="33" y2="37" stroke={gold} strokeWidth="1.6" />
            {/* Twin hourglass bulbs */}
            <path d="M17 11.5h14l-5.5 12.5L31 37H17l5.5-13L17 11.5z" fill={glow} stroke={goldLight} strokeWidth="1.7" strokeLinejoin="round" />
            {/* Falling ubiquitin sand */}
            <polygon points="20,14 28,14 24,20.5" fill={accent} opacity="0.85" />
            <polygon points="24,29 29,36 19,36" fill={accent} />
            <line x1="24" y1="22" x2="24" y2="30" stroke={goldLight} strokeWidth="1.4" strokeDasharray="2 2" />
            {/* 4 Ub chain gems */}
            <circle cx="15" cy="18" r="2" fill={accent} stroke={goldLight} strokeWidth="0.9" />
            <circle cx="15" cy="24" r="2" fill={accent} stroke={goldLight} strokeWidth="0.9" />
            <circle cx="33" cy="24" r="2" fill={accent} stroke={goldLight} strokeWidth="0.9" />
            <circle cx="33" cy="30" r="2" fill={accent} stroke={goldLight} strokeWidth="0.9" />
          </g>
        );

      case 'relic_atp_rotor_crown':
        // Solar Dynamo Turbine & Golden Laurel Crown
        return (
          <g>
            {/* Solar turbine blades */}
            <circle cx="24" cy="21" r="11" fill={glow} stroke={gold} strokeWidth="2" />
            <path
              d="M24 7v6M24 29v6M10 21h6M32 21h6M14 11l4.5 4.5M29.5 26.5L34 31M34 11l-4.5 4.5M18.5 26.5L14 31"
              stroke={goldLight}
              strokeWidth="2.1"
              strokeLinecap="round"
            />
            <circle cx="24" cy="21" r="4.8" fill={accent} stroke={goldLight} strokeWidth="1.5" />
            {/* Royal laurel crown base */}
            <path d="M13 39l2.5-7 4.5 3.5 4-4.5 4 4.5 4.5-3.5L35 39H13z" fill={gold} stroke={goldLight} strokeWidth="1.2" strokeLinejoin="round" />
          </g>
        );

      case 'relic_escrt_bilayer_patch':
        // Heraldic Membrane Shield with Golden Spiral ESCRT-III Clasp
        return (
          <g>
            <path
              d="M24 7l13 5v11c0 9-5.5 14.5-13 18-7.5-3.5-13-9-13-18V12l13-5z"
              fill={glow}
              stroke={gold}
              strokeWidth="2.3"
              strokeLinejoin="round"
            />
            {/* Archimedes golden spiral buckle */}
            <path
              d="M24 22c1.5 0 2.5 1.2 2.2 2.6-.4 2-2.8 3-4.6 2-2.6-1.3-3.2-4.8-1.6-7.2 2-3 6.3-3.4 9-1.2 3.1 2.6 3.1 7.5 0 10.6"
              fill="none"
              stroke={accent}
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            <circle cx="24" cy="22" r="2.2" fill={goldLight} />
            <circle cx="16.5" cy="14.5" r="1.4" fill={goldLight} />
            <circle cx="31.5" cy="14.5" r="1.4" fill={goldLight} />
          </g>
        );

      case 'relic_p53_guardian_sigil':
        // Tetrameric Guardian Crown & Scales of Justice
        return (
          <g>
            {/* Central pillar & tetramer crown */}
            <line x1="24" y1="14" x2="24" y2="39" stroke={gold} strokeWidth="2.4" strokeLinecap="round" />
            <path d="M17 13l2.5-5 4.5 3.5L28.5 8 31 13H17z" fill={accent} stroke={goldLight} strokeWidth="1.3" strokeLinejoin="round" />
            {/* Balance beam */}
            <line x1="10" y1="18" x2="38" y2="18" stroke={gold} strokeWidth="2.2" strokeLinecap="round" />
            {/* Left & Right balance pans */}
            <path d="M12 18l-3.5 9h7L12 18zM36 18l-3.5 9h7L36 18z" fill="none" stroke={goldLight} strokeWidth="1.3" />
            <path d="M7.5 27c0 3 2 5 4.5 5s4.5-2 4.5-5H7.5zM31.5 27c0 3 2 5 4.5 5s4.5-2 4.5-5h-9z" fill={accent} stroke={gold} strokeWidth="1.4" />
            <path d="M17 39h14" stroke={gold} strokeWidth="2.6" strokeLinecap="round" />
          </g>
        );

      case 'relic_signal_loop_core':
      default:
        // Golden Signal Scepter & Closed-Loop Relay Medallion
        return (
          <g>
            {/* Twin closed-loop feedback arcs */}
            <ellipse cx="24" cy="20" rx="13" ry="8" fill="none" stroke={gold} strokeWidth="1.9" transform="rotate(35 24 20)" />
            <ellipse cx="24" cy="20" rx="13" ry="8" fill="none" stroke={accent} strokeWidth="1.9" transform="rotate(-35 24 20)" />
            {/* Faceted receptor diamond */}
            <polygon points="24,10 31,20 24,30 17,20" fill={accent} stroke={goldLight} strokeWidth="1.7" />
            <polygon points="24,14.5 27.5,20 24,25.5 20.5,20" fill={goldLight} opacity="0.85" />
            {/* Scepter stem & chalice pedestal */}
            <line x1="24" y1="30" x2="24" y2="39" stroke={gold} strokeWidth="2.6" strokeLinecap="round" />
            <path d="M16 39.5h16" stroke={gold} strokeWidth="2.8" strokeLinecap="round" />
          </g>
        );
    }
  };

  return (
    <svg
      viewBox="0 0 48 48"
      width={size}
      height={size}
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <radialGradient id={gradId} cx="50%" cy="40%" r="58%">
          <stop offset="0%" stopColor={unlocked ? relic.accentColor : '#334d59'} stopOpacity={unlocked ? '0.28' : '0.16'} />
          <stop offset="100%" stopColor="#05131c" stopOpacity="0.02" />
        </radialGradient>
      </defs>
      <circle cx="24" cy="24" r="22" fill={`url(#${gradId})`} stroke={unlocked ? `${relic.accentColor}44` : 'rgba(92,214,200,0.14)'} strokeWidth="1.1" />
      {renderObject()}
    </svg>
  );
};
