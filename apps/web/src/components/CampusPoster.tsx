import { MapPin, Navigation } from 'lucide-react';

/** Original illustrated map poster — no external assets. */
export function CampusPoster({ className }: { className?: string }) {
  return (
    <div className={className}>
      <div className="relative border-2 border-ink bg-[#EFE7D2] p-2 shadow-brut-lg">
        <div className="relative overflow-hidden border-2 border-ink bg-[#F7F1E3]">
          <svg viewBox="0 0 600 430" className="block h-auto w-full" role="img" aria-label="Illustrated sample CMUL Life campus map">
            <defs>
              <pattern id="posterdots" width="18" height="18" patternUnits="userSpaceOnUse">
                <circle cx="1.5" cy="1.5" r="1" fill="#10130F" opacity=".1" />
              </pattern>
              <pattern id="roof" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                <rect width="6" height="12" fill="#10130F" opacity=".08" />
              </pattern>
            </defs>
            <rect width="600" height="430" fill="#F7F1E3" />
            <rect width="600" height="430" fill="url(#posterdots)" />
            {/* green spaces */}
            <path d="M0 0 H230 Q210 80 150 96 Q40 120 0 90Z" fill="#B9D9A8" opacity=".55" />
            <path d="M600 430 H400 Q420 360 500 350 Q570 340 600 360Z" fill="#B9D9A8" opacity=".5" />
            {/* roads */}
            <rect x="0" y="300" width="600" height="46" fill="#3B3A34" />
            <rect x="0" y="300" width="600" height="3" fill="#F7C53D" opacity=".6" />
            <rect x="0" y="343" width="600" height="3" fill="#F7C53D" opacity=".6" />
            <rect x="252" y="0" width="40" height="300" fill="#47463F" />
            <rect x="252" y="0" width="2" height="300" fill="#F7F1E3" strokeDasharray="8 8" opacity=".6" />
            <rect x="80" y="190" width="420" height="30" fill="#47463F" />
            <rect x="400" y="220" width="32" height="80" fill="#47463F" />
            {/* buildings */}
            <g stroke="#10130F" strokeWidth="2.5">
              <rect x="34" y="42" width="88" height="64" fill="#0B3D2E" />
              <rect x="34" y="42" width="88" height="64" fill="url(#roof)" />
              <rect x="144" y="42" width="78" height="64" fill="#0B3D2E" />
              <rect x="144" y="42" width="78" height="64" fill="url(#roof)" />
              <rect x="34" y="130" width="90" height="56" fill="#7C3AED" />
              <rect x="34" y="130" width="90" height="56" fill="url(#roof)" />
              <rect x="144" y="130" width="76" height="56" fill="#0EA5E9" />
              <rect x="144" y="130" width="76" height="56" fill="url(#roof)" />
              <rect x="326" y="42" width="100" height="76" fill="#D7263D" />
              <rect x="326" y="42" width="100" height="76" fill="url(#roof)" />
              <rect x="450" y="42" width="116" height="76" fill="#1D4ED8" />
              <rect x="450" y="42" width="116" height="76" fill="url(#roof)" />
              <rect x="34" y="238" width="114" height="48" fill="#1D4ED8" />
              <rect x="170" y="238" width="64" height="48" fill="#A16207" />
              <rect x="326" y="238" width="70" height="48" fill="#F59E0B" />
              <rect x="420" y="238" width="146" height="48" fill="#2F9E44" />
              <rect x="310" y="342" width="108" height="56" fill="#FFC53D" />
              <rect x="450" y="342" width="114" height="56" fill="#F7F1E3" />
            </g>
            {/* trees */}
            {[
              [10, 105], [230, 95], [286, 230], [242, 62], [456, 145], [298, 360], [410, 158], [500, 330], [20, 355],
            ].map(([x, y], index) => (
              <g key={index}>
                <circle cx={x + 2} cy={y + 3} r="10" fill="#10130F" opacity=".14" />
                <circle cx={x} cy={y} r="10" fill="#2F9E44" stroke="#10130F" strokeWidth="1.5" />
              </g>
            ))}
            {/* route */}
            <path
              d="M300 402 L300 323 L300 313 L270 313 L270 246 L392 246 L392 204 L500 204 L500 156 L540 156"
              fill="none"
              stroke="#F7F1E3"
              strokeWidth="10"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M300 402 L300 323 L300 313 L270 313 L270 246 L392 246 L392 204 L500 204 L500 156 L540 156"
              fill="none"
              stroke="#D7FF3F"
              strokeWidth="5"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray="10 9"
            />
            <circle cx="300" cy="402" r="12" fill="#FFC53D" stroke="#10130F" strokeWidth="3" />
            <circle cx="270" cy="313" r="9" fill="#D7FF3F" stroke="#10130F" strokeWidth="3" />
            <circle cx="392" cy="246" r="9" fill="#D7FF3F" stroke="#10130F" strokeWidth="3" />
            <circle cx="540" cy="156" r="13" fill="#FF5A36" stroke="#10130F" strokeWidth="3" />
            <text x="556" y="160" fontFamily="Space Grotesk, sans-serif" fontSize="11" fontWeight="700" fill="#10130F">CLINIC</text>
            <text x="318" y="404" fontFamily="Space Grotesk, sans-serif" fontSize="11" fontWeight="700" fill="#10130F">GATE</text>
            <text x="278" y="333" fontFamily="Space Grotesk, sans-serif" fontSize="9" fill="#F7F1E3">CAMPUS WAY</text>
            <text x="20" y="330" fontFamily="Space Grotesk, sans-serif" fontSize="9" fill="#F7F1E3">IDI-ARABA ROAD</text>
            {/* labels */}
            <text x="44" y="80" fontFamily="Space Grotesk, sans-serif" fontSize="10" fontWeight="700" fill="#F7F1E3">LT 1</text>
            <text x="154" y="80" fontFamily="Space Grotesk, sans-serif" fontSize="10" fontWeight="700" fill="#F7F1E3">LT 2</text>
            <text x="44" y="162" fontFamily="Space Grotesk, sans-serif" fontSize="9" fontWeight="700" fill="#F7F1E3">DISSECTION</text>
            <text x="154" y="162" fontFamily="Space Grotesk, sans-serif" fontSize="9" fontWeight="700" fill="#F7F1E3">PHYSIO</text>
            <text x="336" y="82" fontFamily="Space Grotesk, sans-serif" fontSize="10" fontWeight="700" fill="#F7F1E3">A&amp;E</text>
            <text x="460" y="82" fontFamily="Space Grotesk, sans-serif" fontSize="10" fontWeight="700" fill="#F7F1E3">OUTPATIENTS</text>
            <text x="44" y="266" fontFamily="Space Grotesk, sans-serif" fontSize="9" fontWeight="700" fill="#F7F1E3">LIBRARY</text>
            <text x="178" y="266" fontFamily="Space Grotesk, sans-serif" fontSize="9" fontWeight="700" fill="#F7F1E3">HOSTEL</text>
            <text x="334" y="266" fontFamily="Space Grotesk, sans-serif" fontSize="9" fontWeight="700" fill="#10130F">RECORDS</text>
            <text x="428" y="266" fontFamily="Space Grotesk, sans-serif" fontSize="9" fontWeight="700" fill="#F7F1E3">PHARMACY</text>
            <text x="320" y="374" fontFamily="Space Grotesk, sans-serif" fontSize="9" fontWeight="700" fill="#10130F">FOOD</text>
            <text x="462" y="374" fontFamily="Space Grotesk, sans-serif" fontSize="9" fontWeight="700" fill="#10130F">INFO</text>
            {/* compass */}
            <g transform="translate(548 28)">
              <circle r="20" fill="#F7F1E3" stroke="#10130F" strokeWidth="2" />
              <path d="M0 -13 L5 4 L0 1 L-5 4Z" fill="#FF5A36" stroke="#10130F" strokeWidth="1" />
              <text x="-3" y="15" fontSize="7" fontFamily="IBM Plex Mono" fill="#10130F">N</text>
            </g>
          </svg>
          <div className="absolute left-2 top-2 rotate-[-2deg] border-2 border-ink bg-lime px-2 py-1 font-display text-[8px] uppercase tracking-wider">
            Sample layout · verify signs
          </div>
        </div>
        <div className="flex items-center justify-between gap-2 border-x-2 border-b-2 border-ink bg-forest px-3 py-2 text-cream">
          <span className="font-mono text-[8px] uppercase tracking-[0.2em]">Idi-Araba · 06°31′N</span>
          <span className="flex items-center gap-1 font-mono text-[8px] uppercase tracking-wider text-lime">
            <Navigation className="h-3 w-3" /> 39 sample stops
          </span>
        </div>
      </div>
      <div className="absolute -right-3 -top-3 rotate-3 border-2 border-ink bg-orange px-2 py-1 font-display text-[9px] uppercase shadow-brut-sm">
        Not medical advice
      </div>
    </div>
  );
}

export function PosterPin() {
  return (
    <div className="absolute -left-4 bottom-10 -rotate-6 border-2 border-ink bg-paper px-2 py-1.5 shadow-brut-sm">
      <p className="flex items-center gap-1 font-mono text-[8px] font-bold uppercase tracking-wider">
        <MapPin className="h-3 w-3 text-orange" /> Lost? Ask the info desk.
      </p>
    </div>
  );
}
