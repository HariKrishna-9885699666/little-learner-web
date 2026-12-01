import { useState } from 'react';
import { Eye, EyeOff, Volume2 } from 'lucide-react';
import { isSpeechSupported, speakText } from '../../../lib/speech';
import type { DiagramCallout, ScienceTopic } from '../data/inquiryTopics';

interface PointerSpec {
  id: string;
  labelX: number;
  labelY: number;
  targetX: number;
  targetY: number;
  side: 'left' | 'right';
}

const POINTERS: Record<ScienceTopic['id'], PointerSpec[]> = {
  'human-body': [
    // Left column (6 callouts matching reference image)
    { id: 'head', labelX: 162, labelY: 54, targetX: 342, targetY: 74, side: 'left' },
    { id: 'eye', labelX: 162, labelY: 118, targetX: 342, targetY: 120, side: 'left' },
    { id: 'ear', labelX: 162, labelY: 182, targetX: 318, targetY: 136, side: 'left' },
    { id: 'arm', labelX: 162, labelY: 246, targetX: 316, targetY: 238, side: 'left' },
    { id: 'hand', labelX: 162, labelY: 310, targetX: 294, targetY: 296, side: 'left' },
    { id: 'leg', labelX: 162, labelY: 374, targetX: 345, targetY: 356, side: 'left' },
    // Right column (6 callouts matching reference image)
    { id: 'eyebrow', labelX: 558, labelY: 54, targetX: 382, targetY: 102, side: 'right' },
    { id: 'nose', labelX: 558, labelY: 118, targetX: 363, targetY: 132, side: 'right' },
    { id: 'lip', labelX: 558, labelY: 182, targetX: 374, targetY: 147, side: 'right' },
    { id: 'mouth', labelX: 558, labelY: 246, targetX: 362, targetY: 155, side: 'right' },
    { id: 'tongue', labelX: 558, labelY: 310, targetX: 362, targetY: 161, side: 'right' },
    { id: 'foot', labelX: 558, labelY: 374, targetX: 388, targetY: 404, side: 'right' },
  ],
  plants: [
    { id: 'flower', labelX: 162, labelY: 78, targetX: 334, targetY: 96, side: 'left' },
    { id: 'leaf', labelX: 162, labelY: 170, targetX: 300, targetY: 186, side: 'left' },
    { id: 'stem', labelX: 162, labelY: 262, targetX: 356, targetY: 248, side: 'left' },
    { id: 'roots', labelX: 162, labelY: 354, targetX: 332, targetY: 352, side: 'left' },
    { id: 'sunlight', labelX: 558, labelY: 78, targetX: 468, targetY: 64, side: 'right' },
    { id: 'bud', labelX: 558, labelY: 170, targetX: 416, targetY: 148, side: 'right' },
    { id: 'fruit', labelX: 558, labelY: 262, targetX: 410, targetY: 224, side: 'right' },
    { id: 'soil', labelX: 558, labelY: 354, targetX: 432, targetY: 332, side: 'right' },
  ],
  animals: [
    { id: 'eye', labelX: 162, labelY: 82, targetX: 256, targetY: 194, side: 'left' },
    { id: 'mouth', labelX: 162, labelY: 172, targetX: 222, targetY: 224, side: 'left' },
    { id: 'gills', labelX: 162, labelY: 262, targetX: 292, targetY: 218, side: 'left' },
    { id: 'pectoral-fin', labelX: 162, labelY: 352, targetX: 310, targetY: 258, side: 'left' },
    { id: 'dorsal-fin', labelX: 558, labelY: 82, targetX: 372, targetY: 132, side: 'right' },
    { id: 'scales', labelX: 558, labelY: 172, targetX: 376, targetY: 204, side: 'right' },
    { id: 'tail-fin', labelX: 558, labelY: 262, targetX: 486, targetY: 214, side: 'right' },
    { id: 'ventral-fin', labelX: 558, labelY: 352, targetX: 384, targetY: 284, side: 'right' },
  ],
  matter: [
    { id: 'solid', labelX: 168, labelY: 96, targetX: 274, targetY: 118, side: 'left' },
    { id: 'melting', labelX: 168, labelY: 212, targetX: 326, targetY: 176, side: 'left' },
    { id: 'freezing', labelX: 168, labelY: 332, targetX: 294, targetY: 238, side: 'left' },
    { id: 'liquid', labelX: 552, labelY: 96, targetX: 422, targetY: 196, side: 'right' },
    { id: 'evaporation', labelX: 552, labelY: 212, targetX: 438, targetY: 282, side: 'right' },
    { id: 'gas', labelX: 552, labelY: 332, targetX: 374, targetY: 342, side: 'right' },
  ],
  'earth-space': [
    { id: 'sun', labelX: 162, labelY: 56, targetX: 214, targetY: 82, side: 'left' },
    { id: 'mercury', labelX: 162, labelY: 132, targetX: 256, targetY: 130, side: 'left' },
    { id: 'venus', labelX: 162, labelY: 208, targetX: 262, targetY: 164, side: 'left' },
    { id: 'earth', labelX: 162, labelY: 284, targetX: 270, targetY: 198, side: 'left' },
    { id: 'mars', labelX: 162, labelY: 360, targetX: 284, targetY: 234, side: 'left' },
    { id: 'jupiter', labelX: 558, labelY: 82, targetX: 444, targetY: 128, side: 'right' },
    { id: 'saturn', labelX: 558, labelY: 172, targetX: 462, targetY: 192, side: 'right' },
    { id: 'uranus', labelX: 558, labelY: 262, targetX: 448, targetY: 264, side: 'right' },
    { id: 'neptune', labelX: 558, labelY: 352, targetX: 420, targetY: 334, side: 'right' },
  ],
  measurement: [
    { id: 'km-m', labelX: 162, labelY: 78, targetX: 248, targetY: 88, side: 'left' },
    { id: 'm-cm', labelX: 162, labelY: 170, targetX: 244, targetY: 172, side: 'left' },
    { id: 'cm-mm', labelX: 162, labelY: 262, targetX: 264, targetY: 214, side: 'left' },
    { id: 'hr-min', labelX: 162, labelY: 354, targetX: 268, targetY: 332, side: 'left' },
    { id: 'kg-g', labelX: 558, labelY: 78, targetX: 454, targetY: 102, side: 'right' },
    { id: 'half-kg', labelX: 558, labelY: 170, targetX: 472, targetY: 146, side: 'right' },
    { id: 'l-ml', labelX: 558, labelY: 262, targetX: 456, targetY: 262, side: 'right' },
    { id: 'temp-c', labelX: 558, labelY: 354, targetX: 458, targetY: 348, side: 'right' },
  ],
  'water-cycle': [
    { id: 'wc-sun', labelX: 162, labelY: 78, targetX: 256, targetY: 82, side: 'left' },
    { id: 'wc-evap', labelX: 162, labelY: 170, targetX: 268, targetY: 238, side: 'left' },
    { id: 'wc-vapour', labelX: 162, labelY: 262, targetX: 294, targetY: 178, side: 'left' },
    { id: 'wc-ocean', labelX: 162, labelY: 354, targetX: 274, targetY: 344, side: 'left' },
    { id: 'wc-cond', labelX: 558, labelY: 78, targetX: 432, targetY: 98, side: 'right' },
    { id: 'wc-clouds', labelX: 558, labelY: 170, targetX: 456, targetY: 132, side: 'right' },
    { id: 'wc-rain', labelX: 558, labelY: 262, targetX: 446, targetY: 218, side: 'right' },
    { id: 'wc-ground', labelX: 558, labelY: 354, targetX: 446, targetY: 312, side: 'right' },
  ],
  'force-energy': [
    { id: 'fe-push', labelX: 162, labelY: 78, targetX: 256, targetY: 102, side: 'left' },
    { id: 'fe-pull', labelX: 162, labelY: 170, targetX: 256, targetY: 184, side: 'left' },
    { id: 'fe-gravity', labelX: 162, labelY: 262, targetX: 276, targetY: 268, side: 'left' },
    { id: 'fe-friction', labelX: 162, labelY: 354, targetX: 274, targetY: 350, side: 'left' },
    { id: 'fe-pulley', labelX: 558, labelY: 78, targetX: 442, targetY: 92, side: 'right' },
    { id: 'fe-lever', labelX: 558, labelY: 170, targetX: 448, targetY: 192, side: 'right' },
    { id: 'fe-ramp', labelX: 558, labelY: 262, targetX: 452, targetY: 278, side: 'right' },
    { id: 'fe-wheel', labelX: 558, labelY: 354, targetX: 444, targetY: 350, side: 'right' },
  ],
  'earth-layers': [
    { id: 'el-crust', labelX: 162, labelY: 78, targetX: 248, targetY: 164, side: 'left' },
    { id: 'el-mantle', labelX: 162, labelY: 170, targetX: 276, targetY: 204, side: 'left' },
    { id: 'el-outer', labelX: 162, labelY: 262, targetX: 306, targetY: 238, side: 'left' },
    { id: 'el-inner', labelX: 162, labelY: 354, targetX: 352, targetY: 236, side: 'left' },
    { id: 'el-land', labelX: 558, labelY: 78, targetX: 406, targetY: 120, side: 'right' },
    { id: 'el-ocean', labelX: 558, labelY: 170, targetX: 456, targetY: 184, side: 'right' },
    { id: 'el-volcano', labelX: 558, labelY: 262, targetX: 360, targetY: 76, side: 'right' },
    { id: 'el-plates', labelX: 558, labelY: 354, targetX: 438, targetY: 298, side: 'right' },
  ],
  atmosphere: [
    { id: 'at-exo', labelX: 162, labelY: 74, targetX: 248, targetY: 66, side: 'left' },
    { id: 'at-thermo', labelX: 162, labelY: 158, targetX: 248, targetY: 132, side: 'left' },
    { id: 'at-meso', labelX: 162, labelY: 242, targetX: 248, targetY: 198, side: 'left' },
    { id: 'at-strato', labelX: 162, labelY: 326, targetX: 248, targetY: 268, side: 'left' },
    { id: 'at-sat', labelX: 558, labelY: 74, targetX: 454, targetY: 70, side: 'right' },
    { id: 'at-meteor', labelX: 558, labelY: 158, targetX: 450, targetY: 194, side: 'right' },
    { id: 'at-ozone', labelX: 558, labelY: 242, targetX: 468, targetY: 256, side: 'right' },
    { id: 'at-tropo', labelX: 558, labelY: 344, targetX: 456, targetY: 332, side: 'right' },
  ],
  'india-capitals': [
    { id: 'in-rj', labelX: 162, labelY: 78, targetX: 298, targetY: 166, side: 'left' },
    { id: 'in-mh', labelX: 162, labelY: 170, targetX: 300, targetY: 244, side: 'left' },
    { id: 'in-ka', labelX: 162, labelY: 262, targetX: 328, targetY: 294, side: 'left' },
    { id: 'in-kl', labelX: 162, labelY: 354, targetX: 332, targetY: 352, side: 'left' },
    { id: 'in-dl', labelX: 558, labelY: 78, targetX: 342, targetY: 144, side: 'right' },
    { id: 'in-wb', labelX: 558, labelY: 170, targetX: 424, targetY: 206, side: 'right' },
    { id: 'in-tg', labelX: 558, labelY: 262, targetX: 356, targetY: 264, side: 'right' },
    { id: 'in-tn', labelX: 558, labelY: 354, targetX: 364, targetY: 332, side: 'right' },
  ],
  'world-capitals': [
    { id: 'wd-us', labelX: 162, labelY: 78, targetX: 268, targetY: 152, side: 'left' },
    { id: 'wd-uk', labelX: 162, labelY: 170, targetX: 342, targetY: 132, side: 'left' },
    { id: 'wd-fr', labelX: 162, labelY: 262, targetX: 352, targetY: 152, side: 'left' },
    { id: 'wd-br', labelX: 162, labelY: 354, targetX: 296, targetY: 274, side: 'left' },
    { id: 'wd-eg', labelX: 558, labelY: 78, targetX: 378, targetY: 186, side: 'right' },
    { id: 'wd-in', labelX: 558, labelY: 170, targetX: 422, targetY: 196, side: 'right' },
    { id: 'wd-jp', labelX: 558, labelY: 262, targetX: 478, targetY: 162, side: 'right' },
    { id: 'wd-au', labelX: 558, labelY: 354, targetX: 468, targetY: 296, side: 'right' },
  ],
  'computer-parts': [
    { id: 'cp-monitor', labelX: 162, labelY: 78, targetX: 282, targetY: 130, side: 'left' },
    { id: 'cp-speakers', labelX: 162, labelY: 170, targetX: 232, targetY: 182, side: 'left' },
    { id: 'cp-keyboard', labelX: 162, labelY: 262, targetX: 282, targetY: 274, side: 'left' },
    { id: 'cp-printer', labelX: 162, labelY: 354, targetX: 264, targetY: 352, side: 'left' },
    { id: 'cp-webcam', labelX: 558, labelY: 78, targetX: 352, targetY: 74, side: 'right' },
    { id: 'cp-cpu', labelX: 558, labelY: 170, targetX: 454, targetY: 174, side: 'right' },
    { id: 'cp-mouse', labelX: 558, labelY: 262, targetX: 432, targetY: 274, side: 'right' },
    { id: 'cp-mic', labelX: 558, labelY: 354, targetX: 456, targetY: 350, side: 'right' },
  ],
  'how-ac-works': [
    { id: 'ac-warm-in', labelX: 162, labelY: 78, targetX: 282, targetY: 94, side: 'left' },
    { id: 'ac-indoor', labelX: 162, labelY: 170, targetX: 244, targetY: 162, side: 'left' },
    { id: 'ac-coils', labelX: 162, labelY: 262, targetX: 284, targetY: 184, side: 'left' },
    { id: 'ac-cool-out', labelX: 162, labelY: 354, targetX: 282, targetY: 276, side: 'left' },
    { id: 'ac-pipes', labelX: 558, labelY: 78, targetX: 374, targetY: 172, side: 'right' },
    { id: 'ac-outdoor', labelX: 558, labelY: 170, targetX: 448, targetY: 192, side: 'right' },
    { id: 'ac-hot-out', labelX: 558, labelY: 262, targetX: 486, targetY: 238, side: 'right' },
    { id: 'ac-drain', labelX: 558, labelY: 354, targetX: 422, targetY: 326, side: 'right' },
  ],
};

function renderIllustration(topicId: ScienceTopic['id']) {
  switch (topicId) {
    case 'human-body':
      return (
        <g>
          {/* Soft floor shadow */}
          <ellipse cx="360" cy="414" rx="68" ry="12" fill="#d8e0ef" />
          {/* Legs */}
          <rect x="334" y="318" width="20" height="82" rx="9" fill="#f7c8a4" stroke="#5b3a29" strokeWidth="2.5" />
          <rect x="366" y="318" width="20" height="82" rx="9" fill="#f7c8a4" stroke="#5b3a29" strokeWidth="2.5" />
          {/* Feet */}
          <ellipse cx="336" cy="404" rx="18" ry="9" fill="#f7c8a4" stroke="#5b3a29" strokeWidth="2.5" />
          <ellipse cx="384" cy="404" rx="18" ry="9" fill="#f7c8a4" stroke="#5b3a29" strokeWidth="2.5" />
          {/* Shorts */}
          <path
            d="M326 286 H394 L390 330 H364 L360 314 L356 330 H330 Z"
            fill="#148f77"
            stroke="#0e5a4b"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          {/* Left arm (bent on hip) */}
          <path
            d="M328 206 L296 248 L302 288"
            fill="none"
            stroke="#5b3a29"
            strokeWidth="22"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M328 206 L296 248 L302 288"
            fill="none"
            stroke="#f7c8a4"
            strokeWidth="17"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Left hand */}
          <circle cx="298" cy="296" r="11" fill="#f7c8a4" stroke="#5b3a29" strokeWidth="2.2" />
          {/* Right arm (waving) */}
          <path
            d="M392 206 L432 184 L446 158"
            fill="none"
            stroke="#5b3a29"
            strokeWidth="22"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M392 206 L432 184 L446 158"
            fill="none"
            stroke="#f7c8a4"
            strokeWidth="17"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Right waving hand */}
          <circle cx="448" cy="152" r="11" fill="#f7c8a4" stroke="#5b3a29" strokeWidth="2.2" />
          {/* Tank top / torso */}
          <path
            d="M332 194 H388 L394 288 H326 Z"
            fill="#7cc7f4"
            stroke="#2f5f82"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          {/* Neck */}
          <rect x="348" y="170" width="24" height="28" rx="8" fill="#f7c8a4" stroke="#5b3a29" strokeWidth="2.2" />
          {/* Ears */}
          <ellipse cx="314" cy="134" rx="10" ry="13" fill="#f7c8a4" stroke="#5b3a29" strokeWidth="2.4" />
          <ellipse cx="406" cy="134" rx="10" ry="13" fill="#f7c8a4" stroke="#5b3a29" strokeWidth="2.4" />
          {/* Head */}
          <ellipse cx="360" cy="126" rx="46" ry="50" fill="#fbd4b4" stroke="#5b3a29" strokeWidth="2.6" />
          {/* Hair */}
          <path
            d="M312 118 C312 72, 408 72, 408 118 C398 96, 384 94, 370 100 C356 88, 336 92, 326 106 Z"
            fill="#b86b1b"
            stroke="#5b3a29"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          {/* Eyebrows */}
          <path d="M332 104 Q344 97 354 103" fill="none" stroke="#5b3a29" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M366 103 Q376 97 388 104" fill="none" stroke="#5b3a29" strokeWidth="3.2" strokeLinecap="round" />
          {/* Eyes */}
          <ellipse cx="344" cy="120" rx="8.5" ry="9.5" fill="#fff" stroke="#5b3a29" strokeWidth="2" />
          <circle cx="345" cy="121" r="4.8" fill="#3b2618" />
          <circle cx="347" cy="119" r="1.6" fill="#fff" />
          <ellipse cx="376" cy="120" rx="8.5" ry="9.5" fill="#fff" stroke="#5b3a29" strokeWidth="2" />
          <circle cx="375" cy="121" r="4.8" fill="#3b2618" />
          <circle cx="377" cy="119" r="1.6" fill="#fff" />
          {/* Nose */}
          <path d="M360 126 Q366 134 358 138" fill="none" stroke="#8a5638" strokeWidth="2.4" strokeLinecap="round" />
          {/* Mouth + Lip + Tongue */}
          <path d="M343 147 Q360 172 377 147 Z" fill="#b42336" stroke="#5b3a29" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M343 147 Q360 152 377 147" fill="none" stroke="#e0586d" strokeWidth="3" strokeLinecap="round" />
          <ellipse cx="360" cy="160" rx="9" ry="5" fill="#f78da7" />
        </g>
      );

    case 'plants':
      return (
        <g>
          {/* Sky sun */}
          <circle cx="468" cy="64" r="24" fill="#fbbf24" stroke="#d97706" strokeWidth="2.5" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
            const rad = (deg * Math.PI) / 180;
            return (
              <line
                key={deg}
                x1={468 + Math.cos(rad) * 29}
                y1={64 + Math.sin(rad) * 29}
                x2={468 + Math.cos(rad) * 38}
                y2={64 + Math.sin(rad) * 38}
                stroke="#f59e0b"
                strokeWidth="3"
                strokeLinecap="round"
              />
            );
          })}
          {/* Soil band */}
          <rect x="236" y="308" width="248" height="92" rx="16" fill="#8d5a34" stroke="#5b3a20" strokeWidth="2.5" />
          <path d="M236 320 Q298 308 360 320 T484 320" fill="none" stroke="#6d4323" strokeWidth="3" />
          {/* Water drops in soil */}
          <circle cx="430" cy="340" r="6" fill="#60a5fa" />
          <circle cx="446" cy="356" r="5" fill="#60a5fa" />
          {/* Roots */}
          <g stroke="#e6c39c" strokeWidth="4.5" strokeLinecap="round" fill="none">
            <path d="M360 310 C356 336, 338 352, 316 376" />
            <path d="M360 310 C362 342, 360 364, 358 388" />
            <path d="M360 310 C368 338, 386 356, 408 378" />
            <path d="M344 344 L322 348" />
            <path d="M376 348 L398 352" />
          </g>
          {/* Main stem */}
          <path d="M360 310 C358 248, 362 184, 360 116" fill="none" stroke="#2f855a" strokeWidth="10" strokeLinecap="round" />
          {/* Leaves */}
          <path d="M356 206 C320 174, 286 180, 282 204 C298 224, 332 222, 356 206 Z" fill="#38a169" stroke="#22543d" strokeWidth="2.5" />
          <path d="M294 202 L348 206" stroke="#c6f6d5" strokeWidth="2" />
          <path d="M364 248 C400 218, 434 226, 438 250 C420 268, 388 264, 364 248 Z" fill="#38a169" stroke="#22543d" strokeWidth="2.5" />
          {/* Bud branch */}
          <path d="M362 164 Q392 156 410 148" fill="none" stroke="#2f855a" strokeWidth="4.5" strokeLinecap="round" />
          <ellipse cx="416" cy="144" rx="11" ry="15" transform="rotate(28 416 144)" fill="#f472b6" stroke="#9d174d" strokeWidth="2.2" />
          {/* Fruit (red tomato/berry) */}
          <path d="M364 218 Q392 214 404 222" fill="none" stroke="#2f855a" strokeWidth="4" strokeLinecap="round" />
          <circle cx="408" cy="226" r="15" fill="#ef4444" stroke="#991b1b" strokeWidth="2.4" />
          <circle cx="403" cy="220" r="4" fill="#fca5a5" />
          {/* Flower at top */}
          {[0, 60, 120, 180, 240, 300].map((deg) => {
            const rad = (deg * Math.PI) / 180;
            return (
              <ellipse
                key={deg}
                cx={360 + Math.cos(rad) * 26}
                cy={96 + Math.sin(rad) * 26}
                rx="16"
                ry="12"
                transform={`rotate(${deg} ${360 + Math.cos(rad) * 26} ${96 + Math.sin(rad) * 26})`}
                fill="#f472b6"
                stroke="#9d174d"
                strokeWidth="2.2"
              />
            );
          })}
          <circle cx="360" cy="96" r="15" fill="#facc15" stroke="#b45309" strokeWidth="2.4" />
        </g>
      );

    case 'animals':
      return (
        <g>
          {/* Water bubbles */}
          <circle cx="238" cy="134" r="9" fill="#bae6fd" stroke="#38bdf8" strokeWidth="2" />
          <circle cx="256" cy="112" r="6" fill="#bae6fd" stroke="#38bdf8" strokeWidth="2" />
          <circle cx="476" cy="126" r="8" fill="#bae6fd" stroke="#38bdf8" strokeWidth="2" />
          {/* Dorsal fin */}
          <path d="M322 154 C350 110, 404 114, 424 162 Z" fill="#f59e0b" stroke="#92400e" strokeWidth="2.6" strokeLinejoin="round" />
          {/* Tail fin */}
          <path d="M446 210 L506 156 C496 196, 496 226, 506 266 L446 212 Z" fill="#f59e0b" stroke="#92400e" strokeWidth="2.6" strokeLinejoin="round" />
          {/* Pelvic / ventral fin */}
          <path d="M356 264 L394 294 L408 258 Z" fill="#fbbf24" stroke="#92400e" strokeWidth="2.4" strokeLinejoin="round" />
          {/* Fish body */}
          <path
            d="M214 214 C236 146, 366 138, 456 210 C366 284, 236 276, 214 214 Z"
            fill="#fb923c"
            stroke="#9a3412"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          {/* Scales arcs */}
          <g fill="none" stroke="#c2410c" strokeWidth="2.2" opacity="0.7">
            <path d="M332 184 Q344 196 332 208" />
            <path d="M356 178 Q368 192 356 206" />
            <path d="M356 212 Q368 226 356 240" />
            <path d="M380 186 Q392 200 380 214" />
            <path d="M380 216 Q392 230 380 244" />
            <path d="M404 196 Q416 210 404 224" />
          </g>
          {/* Gill cover */}
          <path d="M294 176 C280 202, 280 226, 296 250" fill="none" stroke="#7c2d12" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M304 186 C294 206, 294 224, 305 242" fill="none" stroke="#9a3412" strokeWidth="2" strokeLinecap="round" />
          {/* Pectoral fin */}
          <path d="M300 228 C294 258, 326 272, 344 252 C332 236, 316 228, 300 228 Z" fill="#fde047" stroke="#92400e" strokeWidth="2.4" />
          {/* Eye */}
          <circle cx="256" cy="194" r="13" fill="#fff" stroke="#7c2d12" strokeWidth="2.4" />
          <circle cx="254" cy="194" r="6.5" fill="#1e293b" />
          <circle cx="251" cy="191" r="2.2" fill="#fff" />
          {/* Mouth */}
          <path d="M216 216 Q230 226 242 222" fill="none" stroke="#7c2d12" strokeWidth="2.8" strokeLinecap="round" />
        </g>
      );

    case 'matter':
      return (
        <g>
          {/* SOLID: Ice Cube */}
          <g transform="translate(262, 74)">
            <polygon points="36,0 78,18 78,66 36,84 0,66 0,18" fill="#bae6fd" stroke="#0369a1" strokeWidth="2.6" strokeLinejoin="round" />
            <polygon points="36,0 78,18 36,36 0,18" fill="#e0f2fe" stroke="#0369a1" strokeWidth="2.2" strokeLinejoin="round" />
            <line x1="36" y1="36" x2="36" y2="84" stroke="#0369a1" strokeWidth="2.2" />
            {/* Tightly packed particles */}
            <circle cx="18" cy="44" r="4" fill="#0284c7" />
            <circle cx="28" cy="50" r="4" fill="#0284c7" />
            <circle cx="18" cy="58" r="4" fill="#0284c7" />
            <circle cx="52" cy="48" r="4" fill="#0284c7" />
            <circle cx="62" cy="42" r="4" fill="#0284c7" />
          </g>

          {/* LIQUID: Glass of Water */}
          <g transform="translate(384, 152)">
            <path d="M8,0 H76 L68,84 H16 Z" fill="#e0f2fe" stroke="#0369a1" strokeWidth="2.6" strokeLinejoin="round" />
            <path d="M12,26 Q28,20 42,26 T72,26 L67,82 H17 Z" fill="#38bdf8" />
            <circle cx="30" cy="46" r="4" fill="#0369a1" />
            <circle cx="50" cy="56" r="4" fill="#0369a1" />
            <circle cx="38" cy="68" r="4" fill="#0369a1" />
          </g>

          {/* GAS: Steam / Cloud */}
          <g transform="translate(296, 294)">
            <path
              d="M28,64 C12,64 4,52 10,40 C6,26 20,14 36,20 C44,6 70,6 78,22 C94,20 106,34 100,48 C104,58 94,64 82,64 Z"
              fill="#f1f5f9"
              stroke="#64748b"
              strokeWidth="2.6"
            />
            <circle cx="32" cy="44" r="4" fill="#475569" />
            <circle cx="58" cy="34" r="4" fill="#475569" />
            <circle cx="78" cy="48" r="4" fill="#475569" />
          </g>

          {/* Curved state-change arrows */}
          <path d="M348 128 Q390 130 404 148" fill="none" stroke="#ef4444" strokeWidth="3.2" strokeLinecap="round" markerEnd="url(#sci-arrow-red)" />
          <path d="M380 212 Q328 216 306 168" fill="none" stroke="#2563eb" strokeWidth="3.2" strokeLinecap="round" markerEnd="url(#sci-arrow-blue)" />
          <path d="M432 246 Q430 296 404 316" fill="none" stroke="#f97316" strokeWidth="3.2" strokeLinecap="round" markerEnd="url(#sci-arrow-red)" />
        </g>
      );

    case 'earth-space':
      return (
        <g>
          {/* Deep space stage */}
          <rect x="196" y="34" width="328" height="362" rx="22" fill="#0f172a" stroke="#334155" strokeWidth="2.5" />
          <defs>
            <clipPath id="space-clip">
              <rect x="198" y="36" width="324" height="358" rx="20" />
            </clipPath>
          </defs>
          {/* Twinkling stars */}
          {[
            [316, 58], [384, 52], [462, 64], [496, 114], [494, 298],
            [232, 344], [308, 366], [472, 364], [224, 274], [362, 358],
          ].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r={i % 2 === 0 ? 2 : 1.4} fill="#fef08a" opacity="0.85" />
          ))}
          {/* Concentric circular orbits centered on Sun (234, 86) */}
          {[54, 84, 118, 154, 194, 234, 268, 300].map((r) => (
            <circle
              key={r}
              cx="234"
              cy="86"
              r={r}
              fill="none"
              stroke="rgba(148, 163, 184, 0.32)"
              strokeWidth="1.4"
              strokeDasharray="4 4"
              clipPath="url(#space-clip)"
            />
          ))}
          {/* Sun */}
          <circle cx="234" cy="86" r="25" fill="#fbbf24" stroke="#f97316" strokeWidth="3" />
          {/* 1. Mercury */}
          <circle cx="265" cy="130" r="6.5" fill="#94a3b8" stroke="#cbd5e1" strokeWidth="1" />
          {/* 2. Venus */}
          <circle cx="273" cy="160" r="9.5" fill="#fdba74" stroke="#fb923c" strokeWidth="1.2" />
          {/* 3. Earth */}
          <circle cx="284" cy="193" r="12" fill="#38bdf8" stroke="#0284c7" strokeWidth="1.4" />
          <path d="M279 187 Q285 184 290 190 Q288 198 280 199 Z" fill="#22c55e" />
          {/* 4. Mars */}
          <circle cx="294" cy="228" r="9.5" fill="#ef4444" stroke="#fca5a5" strokeWidth="1" />
          {/* 5. Jupiter */}
          <circle cx="422" cy="133" r="19" fill="#f59e0b" />
          <path d="M405 127 H439 M404 135 H440 M407 142 H437" stroke="#b45309" strokeWidth="2.4" opacity="0.68" />
          {/* 6. Saturn + rings */}
          <ellipse cx="441" cy="196" rx="23" ry="6.5" transform="rotate(-18 441 196)" fill="none" stroke="#fde68a" strokeWidth="3.2" />
          <circle cx="441" cy="196" r="13" fill="#eab308" />
          {/* 7. Uranus + faint tilted ring */}
          <ellipse cx="433" cy="265" rx="17" ry="4.5" transform="rotate(72 433 265)" fill="none" stroke="#bae6fd" strokeWidth="1.8" opacity="0.75" />
          <circle cx="433" cy="265" r="11.5" fill="#67e8f9" stroke="#06b6d4" strokeWidth="1.4" />
          {/* 8. Neptune */}
          <circle cx="406" cy="332" r="11.5" fill="#3b82f6" stroke="#1d4ed8" strokeWidth="1.4" />
          <path d="M398 329 Q406 326 414 330" fill="none" stroke="#93c5fd" strokeWidth="1.6" opacity="0.8" />
        </g>
      );

    case 'measurement':
      return (
        <g>
          {/* 4-quadrant crisp measurement board */}
          <rect x="206" y="38" width="308" height="354" rx="20" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="2.2" />
          {/* Top-left: Road + Ruler (Length: km, m, cm, mm) */}
          <g>
            <rect x="220" y="54" width="134" height="68" rx="12" fill="#e0f2fe" stroke="#0284c7" strokeWidth="2" />
            <path d="M234 108 L268 70 H306 L340 108 Z" fill="#475569" />
            <line x1="287" y1="74" x2="287" y2="104" stroke="#facc15" strokeWidth="2.5" strokeDasharray="5 4" />
            <text x="287" y="68" textAnchor="middle" fontSize="11" fontWeight="800" fill="#0369a1">LENGTH (km)</text>
          </g>
          {/* Ruler (m / cm / mm) */}
          <g transform="translate(220, 140)">
            <rect x="0" y="0" width="134" height="84" rx="12" fill="#fef9c3" stroke="#ca8a04" strokeWidth="2" />
            <text x="67" y="20" textAnchor="middle" fontSize="11" fontWeight="800" fill="#854d0e">RULER (m · cm · mm)</text>
            <rect x="10" y="32" width="114" height="34" rx="4" fill="#fde047" stroke="#a16207" strokeWidth="1.8" />
            {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((t) => (
              <line
                key={t}
                x1={17 + t * 10}
                y1="32"
                x2={17 + t * 10}
                y2={t % 5 === 0 ? 48 : 42}
                stroke="#713f12"
                strokeWidth={t % 5 === 0 ? 2 : 1.3}
              />
            ))}
            <text x="17" y="60" textAnchor="middle" fontSize="9" fontWeight="800" fill="#713f12">0</text>
            <text x="67" y="60" textAnchor="middle" fontSize="9" fontWeight="800" fill="#713f12">5 cm</text>
            <text x="115" y="60" textAnchor="middle" fontSize="9" fontWeight="800" fill="#713f12">10</text>
          </g>
          {/* Bottom-left: Clock (Time: hr, min) */}
          <g transform="translate(220, 246)">
            <rect x="0" y="0" width="134" height="130" rx="12" fill="#ede9fe" stroke="#7c3aed" strokeWidth="2" />
            <text x="67" y="20" textAnchor="middle" fontSize="11" fontWeight="800" fill="#5b21b6">TIME (hr · min)</text>
            <circle cx="67" cy="76" r="40" fill="#ffffff" stroke="#6d28d9" strokeWidth="3" />
            <text x="67" y="48" textAnchor="middle" fontSize="10" fontWeight="800" fill="#4c1d95">12</text>
            <text x="96" y="80" textAnchor="middle" fontSize="10" fontWeight="800" fill="#4c1d95">3</text>
            <text x="67" y="111" textAnchor="middle" fontSize="10" fontWeight="800" fill="#4c1d95">6</text>
            <text x="38" y="80" textAnchor="middle" fontSize="10" fontWeight="800" fill="#4c1d95">9</text>
            <line x1="67" y1="76" x2="67" y2="52" stroke="#4c1d95" strokeWidth="3" strokeLinecap="round" />
            <line x1="67" y1="76" x2="88" y2="76" stroke="#7c3aed" strokeWidth="2.5" strokeLinecap="round" />
            <circle cx="67" cy="76" r="3.5" fill="#4c1d95" />
          </g>
          {/* Top-right: Balance Scale (Mass: kg, g) */}
          <g transform="translate(366, 54)">
            <rect x="0" y="0" width="134" height="134" rx="12" fill="#ffedd5" stroke="#ea580c" strokeWidth="2" />
            <text x="67" y="20" textAnchor="middle" fontSize="11" fontWeight="800" fill="#9a3412">MASS (kg · g)</text>
            <line x1="67" y1="36" x2="67" y2="112" stroke="#7c2d12" strokeWidth="4" />
            <rect x="44" y="110" width="46" height="10" rx="4" fill="#9a3412" />
            <line x1="24" y1="54" x2="110" y2="54" stroke="#7c2d12" strokeWidth="3.5" strokeLinecap="round" />
            <path d="M14 82 Q28 96 42 82 Z" fill="#fb923c" stroke="#9a3412" strokeWidth="1.8" />
            <path d="M92 82 Q106 96 120 82 Z" fill="#fb923c" stroke="#9a3412" strokeWidth="1.8" />
            <line x1="28" y1="54" x2="28" y2="82" stroke="#9a3412" strokeWidth="1.6" />
            <line x1="106" y1="54" x2="106" y2="82" stroke="#9a3412" strokeWidth="1.6" />
            <rect x="18" y="64" width="20" height="18" rx="3" fill="#475569" />
            <text x="28" y="76" textAnchor="middle" fontSize="8" fontWeight="800" fill="#fff">1 kg</text>
            <rect x="94" y="68" width="24" height="14" rx="3" fill="#64748b" />
            <text x="106" y="78" textAnchor="middle" fontSize="7.5" fontWeight="800" fill="#fff">500g</text>
          </g>
          {/* Bottom-right: Measuring Jug + Thermometer (L, mL, °C) */}
          <g transform="translate(366, 202)">
            <rect x="0" y="0" width="134" height="174" rx="12" fill="#ccfbf1" stroke="#0d9488" strokeWidth="2" />
            <text x="67" y="20" textAnchor="middle" fontSize="11" fontWeight="800" fill="#115e59">CAPACITY &amp; TEMP</text>
            {/* Measuring Jug */}
            <path d="M22 36 H74 L68 112 H28 Z" fill="#ffffff" stroke="#0f766e" strokeWidth="2.4" strokeLinejoin="round" />
            <path d="M26 62 H70 L66 110 H30 Z" fill="#38bdf8" opacity="0.85" />
            <path d="M74 48 C88 48, 88 86, 70 86" fill="none" stroke="#0f766e" strokeWidth="3.5" />
            <text x="48" y="88" textAnchor="middle" fontSize="10" fontWeight="800" fill="#0c4a6e">1 L</text>
            {/* Thermometer */}
            <rect x="98" y="38" width="12" height="92" rx="6" fill="#ffffff" stroke="#b91c1c" strokeWidth="2" />
            <rect x="101" y="72" width="6" height="58" rx="3" fill="#ef4444" />
            <circle cx="104" cy="134" r="10" fill="#ef4444" stroke="#b91c1c" strokeWidth="2" />
            <text x="67" y="160" textAnchor="middle" fontSize="10" fontWeight="800" fill="#115e59">1 L = 1000 mL · °C</text>
          </g>
        </g>
      );

    case 'water-cycle':
      return (
        <g>
          {/* Sky & landscape frame */}
          <rect x="206" y="38" width="308" height="354" rx="20" fill="#e0f2fe" stroke="#7dd3fc" strokeWidth="2.2" />
          {/* Sun */}
          <circle cx="256" cy="82" r="24" fill="#fbbf24" stroke="#f59e0b" strokeWidth="2.5" />
          {/* Mountains on right */}
          <path d="M352 316 L432 192 L514 316 Z" fill="#86efac" stroke="#15803d" strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M408 230 L432 192 L456 230 L442 222 L432 232 L420 222 Z" fill="#ffffff" />
          {/* Ocean / Sea on bottom-left */}
          <path d="M206 312 Q260 300 314 312 T420 312 L514 312 V372 Q514 392 494 392 H226 Q206 392 206 372 Z" fill="#0284c7" />
          <path d="M220 338 Q260 328 300 338 T380 338" fill="none" stroke="#7dd3fc" strokeWidth="2.5" strokeLinecap="round" />
          {/* Runoff stream down mountain */}
          <path d="M438 258 Q432 288 446 312" fill="none" stroke="#38bdf8" strokeWidth="5" strokeLinecap="round" />
          {/* Evaporation wavy upward arrows */}
          {[256, 286, 314].map((x) => (
            <path
              key={x}
              d={`M${x} 296 Q${x - 8} 258 ${x} 222 Q${x + 8} 188 ${x} 156`}
              fill="none"
              stroke="#0284c7"
              strokeWidth="2.6"
              strokeDasharray="5 4"
              markerEnd="url(#sci-arrow-blue)"
            />
          ))}
          {/* Clouds (Condensation) */}
          <path
            d="M366 138 C350 138 342 126 348 114 C346 100 360 88 378 94 C388 78 418 78 428 96 C446 92 464 106 458 122 C464 134 452 140 438 140 Z"
            fill="#cbd5e1"
            stroke="#475569"
            strokeWidth="2.4"
          />
          <path
            d="M412 152 C398 152 392 142 396 132 C394 120 408 110 424 114 C432 102 456 102 464 116 C480 114 492 126 488 138 C492 148 482 152 468 152 Z"
            fill="#94a3b8"
            stroke="#334155"
            strokeWidth="2.4"
          />
          {/* Raindrops (Precipitation) */}
          {[
            [420, 174], [442, 184], [464, 174],
            [430, 206], [454, 214], [474, 202],
            [442, 236], [466, 240],
          ].map(([x, y], i) => (
            <line
              key={i}
              x1={x}
              y1={y}
              x2={x - 5}
              y2={y + 14}
              stroke="#2563eb"
              strokeWidth="2.8"
              strokeLinecap="round"
            />
          ))}
        </g>
      );

    case 'force-energy':
      return (
        <g>
          {/* Clean workshop/playground grid */}
          <rect x="206" y="38" width="308" height="354" rx="20" fill="#fff1f2" stroke="#fda4af" strokeWidth="2.2" />
          {/* 1. Push box */}
          <g transform="translate(220, 56)">
            <rect x="0" y="0" width="134" height="76" rx="12" fill="#ffffff" stroke="#e11d48" strokeWidth="2" />
            <rect x="66" y="24" width="42" height="34" rx="5" fill="#fb7185" stroke="#9f1239" strokeWidth="2" />
            <line x1="20" y1="41" x2="58" y2="41" stroke="#e11d48" strokeWidth="4" markerEnd="url(#sci-arrow-red)" />
            <text x="67" y="17" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#9f1239">PUSH</text>
          </g>
          {/* 2. Pull wagon */}
          <g transform="translate(220, 144)">
            <rect x="0" y="0" width="134" height="76" rx="12" fill="#ffffff" stroke="#2563eb" strokeWidth="2" />
            <rect x="62" y="26" width="44" height="28" rx="5" fill="#60a5fa" stroke="#1d4ed8" strokeWidth="2" />
            <line x1="62" y1="40" x2="22" y2="40" stroke="#2563eb" strokeWidth="4" markerEnd="url(#sci-arrow-blue)" />
            <text x="67" y="17" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#1e40af">PULL</text>
          </g>
          {/* 3. Gravity apple */}
          <g transform="translate(220, 232)">
            <rect x="0" y="0" width="134" height="68" rx="12" fill="#ffffff" stroke="#16a34a" strokeWidth="2" />
            <circle cx="67" cy="24" r="10" fill="#ef4444" stroke="#991b1b" strokeWidth="2" />
            <line x1="67" y1="36" x2="67" y2="58" stroke="#dc2626" strokeWidth="3.2" markerEnd="url(#sci-arrow-red)" />
            <text x="104" y="42" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#166534">DOWN</text>
          </g>
          {/* 4. Friction rough surface */}
          <g transform="translate(220, 312)">
            <rect x="0" y="0" width="134" height="64" rx="12" fill="#ffffff" stroke="#d97706" strokeWidth="2" />
            <rect x="46" y="14" width="42" height="22" rx="4" fill="#fbbf24" stroke="#92400e" strokeWidth="2" />
            <path d="M18 44 L26 38 L34 44 L42 38 L50 44 L58 38 L66 44 L74 38 L82 44 L90 38 L98 44 L106 38 L114 44" fill="none" stroke="#92400e" strokeWidth="2.4" />
            <text x="67" y="58" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#92400e">GRIP &amp; FRICTION</text>
          </g>
          {/* 5. Pulley */}
          <g transform="translate(366, 56)">
            <rect x="0" y="0" width="134" height="76" rx="12" fill="#ffffff" stroke="#7c3aed" strokeWidth="2" />
            <circle cx="67" cy="26" r="14" fill="#ddd6fe" stroke="#5b21b6" strokeWidth="2.5" />
            <circle cx="67" cy="26" r="4" fill="#5b21b6" />
            <line x1="53" y1="26" x2="53" y2="62" stroke="#5b21b6" strokeWidth="2.5" />
            <line x1="81" y1="26" x2="81" y2="50" stroke="#5b21b6" strokeWidth="2.5" />
            <rect x="71" y="50" width="20" height="16" rx="3" fill="#a78bfa" stroke="#4c1d95" strokeWidth="1.8" />
          </g>
          {/* 6. Lever (Seesaw) */}
          <g transform="translate(366, 144)">
            <rect x="0" y="0" width="134" height="76" rx="12" fill="#ffffff" stroke="#0891b2" strokeWidth="2" />
            <polygon points="67,38 52,64 82,64" fill="#06b6d4" stroke="#155e75" strokeWidth="2" />
            <line x1="22" y1="48" x2="112" y2="28" stroke="#0e7490" strokeWidth="5" strokeLinecap="round" />
            <circle cx="28" cy="38" r="8" fill="#fb7185" />
            <circle cx="106" cy="20" r="8" fill="#38bdf8" />
          </g>
          {/* 7. Inclined Plane (Ramp) */}
          <g transform="translate(366, 232)">
            <rect x="0" y="0" width="134" height="68" rx="12" fill="#ffffff" stroke="#ea580c" strokeWidth="2" />
            <polygon points="22,58 112,58 112,18" fill="#fed7aa" stroke="#c2410c" strokeWidth="2.4" strokeLinejoin="round" />
            <rect x="58" y="20" width="20" height="16" rx="3" transform="rotate(-24 68 28)" fill="#fb923c" stroke="#9a3412" strokeWidth="1.8" />
          </g>
          {/* 8. Wheel & Axle */}
          <g transform="translate(366, 312)">
            <rect x="0" y="0" width="134" height="64" rx="12" fill="#ffffff" stroke="#0d9488" strokeWidth="2" />
            <circle cx="67" cy="32" r="22" fill="#99f6e4" stroke="#0f766e" strokeWidth="3.5" />
            <circle cx="67" cy="32" r="6" fill="#0f766e" />
            <line x1="47" y1="32" x2="87" y2="32" stroke="#0f766e" strokeWidth="2" />
            <line x1="67" y1="12" x2="67" y2="52" stroke="#0f766e" strokeWidth="2" />
          </g>
        </g>
      );

    case 'earth-layers':
      return (
        <g>
          {/* Outer planet globe (right half surface, left half cut-away layers) */}
          {/* Full Earth ocean sphere */}
          <circle cx="360" cy="222" r="142" fill="#38bdf8" stroke="#0369a1" strokeWidth="3" />
          {/* Continents on right half */}
          <path d="M364 98 C406 102, 434 124, 444 152 C422 162, 400 156, 386 144 C372 132, 366 116, 364 98 Z" fill="#22c55e" stroke="#15803d" strokeWidth="1.6" />
          <path d="M398 206 C434 202, 464 228, 458 268 C440 296, 412 316, 388 308 C394 274, 384 240, 398 206 Z" fill="#22c55e" stroke="#15803d" strokeWidth="1.6" />
          {/* Small volcano on top crust */}
          <polygon points="346,84 360,58 374,84" fill="#78350f" stroke="#451a03" strokeWidth="2" />
          <path d="M356 64 Q360 48 366 56" fill="none" stroke="#f97316" strokeWidth="3.5" strokeLinecap="round" />
          {/* Cut-away concentric layers (left hemisphere) */}
          <defs>
            <clipPath id="earth-cut-left">
              <rect x="200" y="70" width="160" height="304" />
            </clipPath>
          </defs>
          <g clipPath="url(#earth-cut-left)">
            {/* Crust ring */}
            <circle cx="360" cy="222" r="142" fill="#92400e" stroke="#451a03" strokeWidth="2.5" />
            {/* Mantle */}
            <circle cx="360" cy="222" r="126" fill="#ea580c" stroke="#9a3412" strokeWidth="2" />
            {/* Outer Core */}
            <circle cx="360" cy="222" r="76" fill="#facc15" stroke="#ca8a04" strokeWidth="2" />
            {/* Inner Core */}
            <circle cx="360" cy="222" r="38" fill="#fef9c3" stroke="#eab308" strokeWidth="2.4" />
          </g>
          {/* Crisp dividing line down the center */}
          <line x1="360" y1="80" x2="360" y2="364" stroke="#451a03" strokeWidth="2.4" />
        </g>
      );

    case 'atmosphere':
      return (
        <g>
          <defs>
            <clipPath id="atmo-clip">
              <rect x="214" y="34" width="292" height="362" rx="20" />
            </clipPath>
          </defs>
          <g clipPath="url(#atmo-clip)">
            {/* 5. Exosphere (top, space) */}
            <rect x="214" y="34" width="292" height="66" fill="#0f172a" />
            {/* 4. Thermosphere */}
            <rect x="214" y="100" width="292" height="66" fill="#1e3a8a" />
            {/* 3. Mesosphere */}
            <rect x="214" y="166" width="292" height="66" fill="#2563eb" />
            {/* 2. Stratosphere */}
            <rect x="214" y="232" width="292" height="72" fill="#38bdf8" />
            {/* Ozone band */}
            <rect x="214" y="248" width="292" height="16" fill="#a855f7" opacity="0.48" />
            {/* 1. Troposphere */}
            <rect x="214" y="304" width="292" height="64" fill="#bae6fd" />
            {/* Earth surface at bottom */}
            <path d="M214 366 Q360 344 506 366 V396 H214 Z" fill="#22c55e" stroke="#15803d" strokeWidth="2" />
            {/* Stars + Satellite in Exosphere */}
            <circle cx="242" cy="54" r="1.8" fill="#fef08a" />
            <circle cx="312" cy="48" r="1.6" fill="#fef08a" />
            <circle cx="386" cy="58" r="1.8" fill="#fef08a" />
            <g transform="translate(432, 56)">
              <rect x="10" y="6" width="16" height="12" rx="2" fill="#e2e8f0" stroke="#64748b" strokeWidth="1.5" />
              <rect x="0" y="8" width="10" height="8" fill="#38bdf8" />
              <rect x="26" y="8" width="10" height="8" fill="#38bdf8" />
            </g>
            {/* Aurora wave in Thermosphere */}
            <path d="M268 134 Q312 114 358 132 T448 126" fill="none" stroke="#4ade80" strokeWidth="4" opacity="0.7" strokeLinecap="round" />
            {/* Shooting star / meteor in Mesosphere */}
            <line x1="406" y1="180" x2="452" y2="196" stroke="#fde047" strokeWidth="3.5" strokeLinecap="round" />
            <circle cx="454" cy="197" r="4" fill="#f97316" />
            {/* Airplane in Stratosphere */}
            <path d="M326 286 H356 L364 280 L356 286 L342 276 L346 286 L342 294 L346 286" fill="#ffffff" stroke="#1e293b" strokeWidth="1.8" strokeLinejoin="round" />
            {/* Clouds in Troposphere */}
            <path d="M268 338 C258 338 254 330 260 324 C262 316 276 314 282 320 C292 314 306 320 304 330 C310 334 304 338 296 338 Z" fill="#ffffff" stroke="#94a3b8" strokeWidth="1.6" />
            <path d="M402 340 C392 340 388 332 394 326 C396 318 410 316 416 322 C426 316 440 322 438 332 C444 336 438 340 430 340 Z" fill="#ffffff" stroke="#94a3b8" strokeWidth="1.6" />
            {/* Subtle layer dividers */}
            {[100, 166, 232, 304].map((y) => (
              <line key={y} x1="214" y1={y} x2="506" y2={y} stroke="rgba(255,255,255,0.38)" strokeWidth="1.4" strokeDasharray="5 4" />
            ))}
          </g>
          <rect x="214" y="34" width="292" height="362" rx="20" fill="none" stroke="#334155" strokeWidth="2.4" />
        </g>
      );

    case 'india-capitals':
      return (
        <g>
          {/* Ocean backdrop */}
          <rect x="206" y="36" width="308" height="358" rx="20" fill="#e0f2fe" stroke="#7dd3fc" strokeWidth="2.2" />
          {/* Stylized India silhouette */}
          <path
            d="M346 58 L374 74 L366 104 L394 126 L422 142 L456 138 L478 158 L466 184 L444 178 L434 210 L404 238 L384 286 L364 352 L344 374 L326 346 L310 294 L292 248 L272 222 L254 202 L274 184 L268 158 L302 132 L322 102 L320 74 Z"
            fill="#fed7aa"
            stroke="#c2410c"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          {/* Subtle compass & sea labels */}
          <text x="248" y="330" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#0369a1" opacity="0.8">Arabian Sea</text>
          <text x="458" y="320" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#0369a1" opacity="0.8">Bay of Bengal</text>
          {/* City pins */}
          {[
            [342, 144, true],  // New Delhi
            [298, 166, false], // Jaipur
            [424, 206, false], // Kolkata
            [300, 244, false], // Mumbai
            [356, 264, false], // Hyderabad
            [328, 294, false], // Bengaluru
            [364, 332, false], // Chennai
            [332, 352, false], // Thiruvananthapuram
          ].map(([cx, cy, isCapital], idx) => (
            <circle
              key={idx}
              cx={cx as number}
              cy={cy as number}
              r={isCapital ? 6.5 : 4.8}
              fill={isCapital ? '#dc2626' : '#ea580c'}
              stroke="#ffffff"
              strokeWidth="2"
            />
          ))}
        </g>
      );

    case 'world-capitals':
      return (
        <g>
          {/* Ocean stage */}
          <rect x="206" y="42" width="308" height="346" rx="20" fill="#dbeafe" stroke="#60a5fa" strokeWidth="2.2" />
          {/* Equator line */}
          <line x1="208" y1="224" x2="512" y2="224" stroke="#93c5fd" strokeWidth="1.5" strokeDasharray="5 4" />
          {/* North America */}
          <path d="M222 106 L284 96 L296 140 L276 178 L252 184 L232 154 Z" fill="#86efac" stroke="#15803d" strokeWidth="2" strokeLinejoin="round" />
          {/* South America */}
          <path d="M276 218 L312 232 L318 278 L294 334 L276 312 L268 256 Z" fill="#4ade80" stroke="#15803d" strokeWidth="2" strokeLinejoin="round" />
          {/* Europe */}
          <path d="M336 106 L388 102 L392 146 L342 158 L332 134 Z" fill="#fde047" stroke="#a16207" strokeWidth="2" strokeLinejoin="round" />
          {/* Africa */}
          <path d="M338 172 L392 174 L404 222 L378 296 L354 282 L334 222 Z" fill="#fdba74" stroke="#c2410c" strokeWidth="2" strokeLinejoin="round" />
          {/* Asia */}
          <path d="M392 104 L488 108 L494 176 L448 214 L414 212 L394 166 Z" fill="#c4b5fd" stroke="#5b21b6" strokeWidth="2" strokeLinejoin="round" />
          {/* Japan island */}
          <ellipse cx="480" cy="162" rx="7" ry="13" transform="rotate(20 480 162)" fill="#a78bfa" stroke="#5b21b6" strokeWidth="1.8" />
          {/* Australia */}
          <path d="M440 274 L492 272 L498 312 L462 324 L436 302 Z" fill="#fca5a5" stroke="#b91c1c" strokeWidth="2" strokeLinejoin="round" />
          {/* Capital pins */}
          {[
            [268, 152], // USA
            [296, 274], // Brazil
            [342, 132], // UK
            [352, 152], // France
            [378, 186], // Egypt
            [422, 196], // India
            [478, 162], // Japan
            [468, 296], // Australia
          ].map(([cx, cy], idx) => (
            <circle key={idx} cx={cx} cy={cy} r="5" fill="#4f46e5" stroke="#ffffff" strokeWidth="2" />
          ))}
        </g>
      );

    case 'computer-parts':
      return (
        <g>
          {/* Desk backdrop */}
          <rect x="206" y="42" width="308" height="350" rx="20" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="2.2" />
          {/* Desk surface line */}
          <rect x="214" y="242" width="292" height="62" rx="10" fill="#e2e8f0" />

          {/* Webcam on top of monitor */}
          <rect x="334" y="64" width="26" height="16" rx="6" fill="#334155" stroke="#0f172a" strokeWidth="2" />
          <circle cx="347" cy="72" r="4.5" fill="#38bdf8" stroke="#0f172a" strokeWidth="1.5" />

          {/* Monitor */}
          <rect x="272" y="82" width="148" height="106" rx="10" fill="#1e293b" stroke="#0f172a" strokeWidth="2.6" />
          <rect x="282" y="92" width="128" height="84" rx="5" fill="#38bdf8" />
          {/* Cute desktop window on screen */}
          <rect x="294" y="104" width="66" height="44" rx="4" fill="#ffffff" opacity="0.92" />
          <rect x="294" y="104" width="66" height="10" rx="3" fill="#0ea5e9" />
          <circle cx="384" cy="126" r="14" fill="#fde047" />
          {/* Monitor stand */}
          <rect x="334" y="188" width="24" height="24" fill="#475569" />
          <rect x="314" y="210" width="64" height="10" rx="5" fill="#334155" />

          {/* Left Speaker */}
          <rect x="220" y="144" width="38" height="74" rx="8" fill="#334155" stroke="#0f172a" strokeWidth="2.2" />
          <circle cx="239" cy="166" r="9" fill="#64748b" stroke="#0f172a" strokeWidth="1.8" />
          <circle cx="239" cy="194" r="13" fill="#475569" stroke="#0f172a" strokeWidth="1.8" />
          <circle cx="239" cy="194" r="5" fill="#94a3b8" />

          {/* CPU Tower */}
          <rect x="434" y="96" width="66" height="128" rx="9" fill="#334155" stroke="#0f172a" strokeWidth="2.5" />
          <rect x="444" y="110" width="46" height="10" rx="3" fill="#64748b" />
          <rect x="444" y="128" width="46" height="8" rx="3" fill="#64748b" />
          <circle cx="467" cy="162" r="8" fill="#22c55e" stroke="#14532d" strokeWidth="2" />
          <rect x="448" y="186" width="38" height="24" rx="4" fill="#1e293b" />
          <line x1="454" y1="194" x2="480" y2="194" stroke="#64748b" strokeWidth="2" />
          <line x1="454" y1="202" x2="480" y2="202" stroke="#64748b" strokeWidth="2" />

          {/* Keyboard */}
          <rect x="252" y="254" width="144" height="40" rx="7" fill="#334155" stroke="#0f172a" strokeWidth="2.2" />
          {[0, 1, 2].map((row) =>
            [0, 1, 2, 3, 4, 5, 6, 7, 8].map((col) => (
              <rect
                key={`${row}-${col}`}
                x={261 + col * 14}
                y={261 + row * 10}
                width="10"
                height="6.5"
                rx="1.5"
                fill="#cbd5e1"
              />
            )),
          )}

          {/* Mouse */}
          <rect x="416" y="254" width="30" height="42" rx="15" fill="#475569" stroke="#0f172a" strokeWidth="2.2" />
          <line x1="431" y1="254" x2="431" y2="274" stroke="#cbd5e1" strokeWidth="1.8" />
          <rect x="428.5" y="260" width="5" height="9" rx="2.5" fill="#38bdf8" />

          {/* Printer (bottom-left) */}
          <g transform="translate(226, 314)">
            <rect x="18" y="0" width="54" height="22" rx="3" fill="#ffffff" stroke="#64748b" strokeWidth="1.8" />
            <rect x="4" y="18" width="82" height="36" rx="7" fill="#475569" stroke="#0f172a" strokeWidth="2.2" />
            <rect x="20" y="42" width="50" height="20" rx="2" fill="#ffffff" stroke="#64748b" strokeWidth="1.8" />
            <line x1="28" y1="49" x2="62" y2="49" stroke="#94a3b8" strokeWidth="2" />
            <line x1="28" y1="55" x2="54" y2="55" stroke="#94a3b8" strokeWidth="2" />
            <circle cx="74" cy="28" r="3.5" fill="#22c55e" />
          </g>

          {/* Microphone (bottom-right) */}
          <g transform="translate(426, 314)">
            <rect x="16" y="4" width="24" height="34" rx="12" fill="#0f766e" stroke="#0f172a" strokeWidth="2.2" />
            <line x1="20" y1="14" x2="36" y2="14" stroke="#99f6e4" strokeWidth="2" />
            <line x1="20" y1="21" x2="36" y2="21" stroke="#99f6e4" strokeWidth="2" />
            <line x1="20" y1="28" x2="36" y2="28" stroke="#99f6e4" strokeWidth="2" />
            <path d="M10 26 C10 44, 46 44, 46 26" fill="none" stroke="#334155" strokeWidth="3" strokeLinecap="round" />
            <line x1="28" y1="42" x2="28" y2="56" stroke="#334155" strokeWidth="3.5" />
            <rect x="12" y="54" width="32" height="7" rx="3.5" fill="#334155" />
          </g>
        </g>
      );

    case 'how-ac-works':
      return (
        <g>
          {/* Room (left) vs Outdoor (right) split scene */}
          <rect x="206" y="42" width="154" height="348" rx="16" fill="#eff6ff" stroke="#93c5fd" strokeWidth="2" />
          <rect x="368" y="42" width="146" height="348" rx="16" fill="#fff7ed" stroke="#fdba74" strokeWidth="2" />
          {/* Dividing Wall */}
          <rect x="356" y="42" width="16" height="348" fill="#94a3b8" stroke="#475569" strokeWidth="2" />
          {/* Labels: INSIDE ROOM / OUTSIDE */}
          <text x="282" y="64" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#1d4ed8">INSIDE ROOM</text>
          <text x="442" y="64" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#c2410c">OUTSIDE</text>

          {/* Warm room air going IN top of indoor unit */}
          {[258, 282, 306].map((x) => (
            <path
              key={x}
              d={`M${x} 84 Q${x + 6} 102 ${x} 122`}
              fill="none"
              stroke="#f97316"
              strokeWidth="2.8"
              strokeLinecap="round"
              markerEnd="url(#sci-arrow-red)"
            />
          ))}

          {/* Indoor Split AC Unit */}
          <rect x="226" y="132" width="116" height="68" rx="12" fill="#ffffff" stroke="#334155" strokeWidth="2.5" />
          <rect x="236" y="142" width="96" height="10" rx="4" fill="#cbd5e1" />
          {/* Cold Cooling Coils inside */}
          <path
            d="M244 166 Q256 158 268 166 T292 166 T316 166"
            fill="none"
            stroke="#0284c7"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <rect x="236" y="182" width="96" height="10" rx="4" fill="#0ea5e9" opacity="0.3" />
          <text x="322" y="150" fontSize="8" fontWeight="800" fill="#0284c7">24°</text>

          {/* Cool air blowing OUT into room */}
          {[254, 282, 310].map((x) => (
            <path
              key={x}
              d={`M${x} 206 Q${x - 8} 236 ${x} 266 Q${x + 8} 290 ${x} 314`}
              fill="none"
              stroke="#0284c7"
              strokeWidth="3"
              strokeLinecap="round"
              markerEnd="url(#sci-arrow-blue)"
            />
          ))}
          {/* Little snowflakes in cool air */}
          <text x="236" y="294" fontSize="15" fill="#38bdf8">❄</text>
          <text x="318" y="336" fontSize="15" fill="#38bdf8">❄</text>

          {/* Copper Heat Pipes passing through the wall */}
          <path d="M342 168 H402" fill="none" stroke="#ea580c" strokeWidth="6" strokeLinecap="round" />
          <path d="M342 180 H402" fill="none" stroke="#38bdf8" strokeWidth="5" strokeLinecap="round" />

          {/* Outdoor Condenser / Compressor Unit */}
          <rect x="402" y="144" width="84" height="114" rx="10" fill="#e2e8f0" stroke="#334155" strokeWidth="2.5" />
          {/* Big outdoor fan grille */}
          <circle cx="444" cy="196" r="28" fill="#cbd5e1" stroke="#475569" strokeWidth="2.4" />
          <path d="M444 170 L452 196 L444 222 L436 196 Z" fill="#475569" />
          <path d="M418 196 L444 188 L470 196 L444 204 Z" fill="#475569" />
          <circle cx="444" cy="196" r="6" fill="#0f172a" />

          {/* Hot air blowing OUT from outdoor unit */}
          {[178, 200, 222].map((y) => (
            <path
              key={y}
              d={`M486 ${y} Q498 ${y - 6} 508 ${y}`}
              fill="none"
              stroke="#ef4444"
              strokeWidth="2.8"
              strokeLinecap="round"
              markerEnd="url(#sci-arrow-red)"
            />
          ))}

          {/* Water drain pipe + condensing droplets */}
          <path d="M342 194 H384 V308 L412 318" fill="none" stroke="#64748b" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="422" cy="328" r="5" fill="#38bdf8" stroke="#0284c7" strokeWidth="1.5" />
          <circle cx="426" cy="346" r="4" fill="#38bdf8" stroke="#0284c7" strokeWidth="1.5" />
          <ellipse cx="424" cy="364" rx="16" ry="5" fill="#bae6fd" stroke="#38bdf8" strokeWidth="1.5" />
        </g>
      );
  }
}

export function ScienceDiagram({ topic }: { topic: ScienceTopic }) {
  const [selectedId, setSelectedId] = useState<string>(topic.callouts[0]?.id ?? '');
  const [quizMode, setQuizMode] = useState(false);
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});
  const canSpeak = isSpeechSupported();

  const pointers = POINTERS[topic.id];
  const calloutMap = new Map<string, DiagramCallout>(topic.callouts.map((c) => [c.id, c]));
  const activeCallout = calloutMap.get(selectedId) ?? topic.callouts[0];

  const handleSelect = (id: string) => {
    setSelectedId(id);
    if (quizMode) {
      setRevealedIds((prev) => ({ ...prev, [id]: true }));
    }
  };

  const toggleQuizMode = () => {
    setQuizMode((prev) => !prev);
    setRevealedIds({});
  };

  return (
    <div className="science-diagram-card">
      <div className="science-diagram-card__head">
        <div>
          <h2 className="science-diagram-card__title">{topic.diagramTitle}</h2>
          <p className="muted" style={{ fontSize: '0.86rem' }}>
            {topic.diagramSubtitle}
          </p>
        </div>
        <button
          type="button"
          className={`btn btn--sm ${quizMode ? 'btn--primary' : 'btn--ghost'}`}
          onClick={toggleQuizMode}
        >
          {quizMode ? <Eye size={15} aria-hidden="true" /> : <EyeOff size={15} aria-hidden="true" />}
          {quizMode ? 'Show All Labels' : 'Hide Labels (Quiz Me)'}
        </button>
      </div>

      <div className="science-diagram-stage">
        <svg
          viewBox="0 0 720 430"
          className="science-diagram-svg"
          role="img"
          aria-label={topic.diagramTitle}
        >
          <defs>
            <marker
              id="sci-arrow-default"
              viewBox="0 0 10 10"
              refX="8.5"
              refY="5"
              markerWidth="6.5"
              markerHeight="6.5"
              orient="auto-start-reverse"
            >
              <path d="M 0 1.2 L 9 5 L 0 8.8 z" fill="#475569" />
            </marker>
            <marker
              id="sci-arrow-active"
              viewBox="0 0 10 10"
              refX="8.5"
              refY="5"
              markerWidth="7"
              markerHeight="7"
              orient="auto-start-reverse"
            >
              <path d="M 0 1.2 L 9 5 L 0 8.8 z" fill={topic.accent} />
            </marker>
            <marker
              id="sci-arrow-red"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto"
            >
              <path d="M 0 1 L 9 5 L 0 9 z" fill="#ef4444" />
            </marker>
            <marker
              id="sci-arrow-blue"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto"
            >
              <path d="M 0 1 L 9 5 L 0 9 z" fill="#2563eb" />
            </marker>
          </defs>

          {/* Center illustration */}
          {renderIllustration(topic.id)}

          {/* Pointer arrows + label pills */}
          {pointers.map((pt) => {
            const callout = calloutMap.get(pt.id);
            if (!callout) return null;
            const isActive = pt.id === selectedId;
            const isMasked = quizMode && !revealedIds[pt.id];
            const twoLineParts = !isMasked && callout.label.includes(' · ') ? callout.label.split(' · ') : null;
            const pillW = 156;
            const pillH = twoLineParts ? 44 : 38;
            const pillX = pt.side === 'left' ? pt.labelX - pillW : pt.labelX;
            const pillY = pt.labelY - pillH / 2;
            const lineStartX = pt.side === 'left' ? pt.labelX : pt.labelX;

            return (
              <g
                key={pt.id}
                className="science-callout-group"
                onClick={() => handleSelect(pt.id)}
                role="button"
                tabIndex={0}
                aria-label={isMasked ? 'Hidden diagram label, tap to reveal' : callout.label}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleSelect(pt.id);
                  }
                }}
              >
                {/* Pointer arrow line */}
                <line
                  x1={lineStartX}
                  y1={pt.labelY}
                  x2={pt.targetX}
                  y2={pt.targetY}
                  stroke={isActive ? topic.accent : '#475569'}
                  strokeWidth={isActive ? 3 : 2}
                  markerEnd={isActive ? 'url(#sci-arrow-active)' : 'url(#sci-arrow-default)'}
                />
                {/* Target dot */}
                <circle
                  cx={pt.targetX}
                  cy={pt.targetY}
                  r={isActive ? 5.5 : 3.5}
                  fill={isActive ? topic.accent : '#fff'}
                  stroke={isActive ? '#fff' : '#475569'}
                  strokeWidth="1.8"
                />
                {/* Label pill */}
                <rect
                  x={pillX}
                  y={pillY}
                  width={pillW}
                  height={pillH}
                  rx={pillH / 2}
                  fill={isActive ? topic.accent : '#eef2ff'}
                  stroke={isActive ? topic.accent : '#64748b'}
                  strokeWidth={isActive ? 2.4 : 1.6}
                />
                {twoLineParts ? (
                  <>
                    <text
                      x={pillX + pillW / 2}
                      y={pt.labelY - 3}
                      textAnchor="middle"
                      fontSize="10.5"
                      fontWeight="800"
                      letterSpacing="0.04em"
                      fill={isActive ? '#ffffff' : '#1e293b'}
                    >
                      {twoLineParts[0]}
                    </text>
                    <text
                      x={pillX + pillW / 2}
                      y={pt.labelY + 12}
                      textAnchor="middle"
                      fontSize={twoLineParts[1].length > 14 ? '8.5' : '10'}
                      fontWeight="700"
                      letterSpacing="0.03em"
                      fill={isActive ? 'rgba(255,255,255,0.92)' : '#475569'}
                    >
                      {twoLineParts[1]}
                    </text>
                  </>
                ) : (
                  <text
                    x={pillX + pillW / 2}
                    y={pt.labelY + 5}
                    textAnchor="middle"
                    fontSize={callout.label.length > 13 ? '11.5' : '13'}
                    fontWeight="800"
                    letterSpacing="0.04em"
                    fill={isActive ? '#ffffff' : '#1e293b'}
                  >
                    {isMasked ? 'Tap to reveal ?' : callout.label}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      {activeCallout ? (
        <div className="science-fact-bar" style={{ borderColor: topic.accent }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div className="science-fact-bar__label" style={{ color: topic.accent }}>
              {activeCallout.label}
            </div>
            <p className="science-fact-bar__text">{activeCallout.fact}</p>
          </div>
          {canSpeak ? (
            <button
              type="button"
              className="btn btn--ghost btn--sm"
              onClick={() => speakText(`${activeCallout.label}. ${activeCallout.fact}`)}
              aria-label={`Listen to fact about ${activeCallout.label}`}
            >
              <Volume2 size={16} aria-hidden="true" />
              Listen
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
