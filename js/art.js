// Monster art. Each monster has three part groups: mhead, mbody, mtail (left, middle, right zones).
// Elements with class 'whole' show while the part is intact; class 'crack' shows once it breaks.
const ART={};
ART.cinder=`
<g id="mtail">
      <path class="skin whole" d="M350 100 Q400 98 425 72 Q440 56 446 64 Q440 96 408 116 Q380 128 348 124 Z" fill="#c2412a"/>
      <path class="skin crack" d="M350 100 Q385 99 402 88 L409 95 L403 101 L411 107 Q392 120 348 124 Z" fill="#c2412a"/>
      <path class="crack" d="M402 88 L409 95 L403 101 L411 107" stroke="#f0a35a" stroke-width="4" fill="none"/>
      <path d="M392 102 l6 -14 l6 12" fill="#3a1d14" stroke="#3a1d14" stroke-width="3"/>
      <path class="whole" d="M414 86 l8 -12 l4 14" fill="#3a1d14" stroke="#3a1d14" stroke-width="3"/>
      <path class="crack" d="M418 150 Q426 132 444 128 Q454 134 442 142 Q432 150 418 150 Z" fill="#7a2c1e"/>
      <path class="crack" d="M418 150 Q421 142 426 136" stroke="#f0a35a" stroke-width="3" fill="none"/>
      <path class="crack" d="M400 98 l6 8 l-4 6 l8 6" stroke="#ffc65c" stroke-width="2.5" fill="none"/>
    </g>
    <g id="mbody">
      <rect x="236" y="120" width="16" height="30" rx="5" fill="#8e2f20"/>
      <rect x="320" y="120" width="16" height="30" rx="5" fill="#8e2f20"/>
      <ellipse class="skin" cx="288" cy="104" rx="78" ry="38" fill="#d0492f"/>
      <path class="whole" d="M236 74 l10 -18 l8 16 l10 -20 l8 18 l10 -20 l8 20 l10 -18 l8 18 l10 -14 l6 16" fill="#3a1d14"/>
      <path class="crack" d="M236 74 l6 -7 l4 3 l3 -5 l5 6 l10 -20 l8 18 l5 -6 l4 4 l4 -5 l5 7 l4 -6 l6 4 l3 -5 l5 6 l10 -14 l6 16" fill="#3a1d14"/>
      <path class="crack" d="M262 148 l6 -12 l5 12 Z M300 149 l5 -10 l6 10 Z M336 148 l4 -9 l5 9 Z" fill="#3a1d14"/>
      <ellipse cx="290" cy="118" rx="52" ry="16" fill="#f0a35a" opacity=".55"/>
      <path class="crack" d="M270 88 l10 10 l-6 8 l12 10 l-4 8" stroke="#ffc65c" stroke-width="2.5" fill="none"/>
    </g>
    <g id="mhead">
      <path class="skin" d="M226 86 Q214 62 186 64 Q160 66 150 86 Q142 100 156 112 Q176 124 206 118 Q232 112 230 96 Z" fill="#d85636"/>
      <path class="whole" d="M190 64 Q200 40 220 38 Q206 50 204 66 Z" fill="#3a1d14"/>
      <path class="crack" d="M190 64 L194 54 L198 58 L201 51 L204 66 Z" fill="#3a1d14"/>
      <path class="whole" d="M158 106 Q144 112 138 128 Q152 120 166 114 Z" fill="#f4ead8"/>
      <path class="crack" d="M158 106 Q151 109 148 114 L152 112 L154 116 L166 114 Z" fill="#f4ead8"/>
      <path class="crack" d="M150 149 Q158 132 176 130 Q164 138 162 149 Z" fill="#3a1d14"/>
      <path class="crack" d="M124 150 Q128 141 138 139 L136 150 Z" fill="#f4ead8"/>
      <path d="M176 116 Q170 126 172 138 Q180 128 186 118 Z" fill="#f4ead8"/>
      <path d="M150 98 Q166 104 190 102" stroke="#3a1d14" stroke-width="3" fill="none"/>
      <circle cx="178" cy="80" r="6" fill="#ffd34d"/><circle cx="176" cy="80" r="2.5" fill="#1a0d08"/>
      <path class="crack" d="M196 70 l-6 10 l8 6 l-6 10" stroke="#ffc65c" stroke-width="2.5" fill="none"/>
    </g>
`;
ART.rime=`
    <g id="mtail">
      <path d="M352 112 Q400 118 444 140 Q432 146 400 134 Q374 128 350 126 Z" fill="#3c76a6"/>
      <path class="skin whole" d="M318 92 L356 18 L374 50 L402 14 L418 54 L448 34 L432 100 Q382 112 330 106 Z" fill="#5d9fd0"/>
      <path class="whole" d="M356 18 L346 98 M402 14 L386 102 M448 34 L418 102" stroke="#2b5a80" stroke-width="3" fill="none"/>
      <path class="skin crack" d="M318 92 L356 18 L368 42 L360 58 L378 66 L372 104 Q350 108 330 106 Z" fill="#5d9fd0"/>
      <path class="crack" d="M368 42 L360 58 L378 66 L372 104" stroke="#bfe9ff" stroke-width="3" fill="none"/>
      <path class="crack" d="M396 150 L410 128 L432 136 L444 124 L440 150 Z" fill="#2b5a80"/>
    </g>
    <g id="mbody">
      <rect x="240" y="120" width="15" height="30" rx="5" fill="#2b5a80"/>
      <rect x="318" y="120" width="15" height="30" rx="5" fill="#2b5a80"/>
      <ellipse class="skin" cx="288" cy="106" rx="72" ry="34" fill="#5aa0d6"/>
      <path class="whole" d="M244 80 l6 -22 l8 18 l8 -26 l8 24 l8 -26 l8 24 l8 -22 l8 20 l8 -16 l6 18" fill="#dff4ff"/>
      <path class="crack" d="M244 80 l5 -8 l4 4 l5 -6 l6 8 l8 -26 l8 24 l4 -6 l4 4 l5 -7 l6 9 l8 -22 l8 20 l4 -5 l6 7" fill="#dff4ff"/>
      <path class="crack" d="M262 149 l5 -11 l5 11 Z M302 150 l4 -9 l5 9 Z" fill="#dff4ff"/>
      <ellipse cx="290" cy="120" rx="48" ry="13" fill="#d8f0ff" opacity=".6"/>
      <path class="crack" d="M272 92 l10 10 l-6 8 l12 10" stroke="#bfe9ff" stroke-width="2.5" fill="none"/>
    </g>
    <g id="mhead">
      <path class="skin" d="M232 90 Q222 66 194 66 Q168 66 152 84 Q140 98 152 110 Q172 122 204 118 Q232 112 232 96 Z" fill="#6aaee0"/>
      <path class="whole" d="M192 68 L182 34 L200 60 Z M206 66 L214 28 L218 62 Z M220 72 L238 44 L230 76 Z" fill="#e8f8ff"/>
      <path class="crack" d="M192 68 L188 56 L194 60 L200 60 Z M206 66 L208 54 L213 58 L218 62 Z M220 72 L238 44 L230 76 Z" fill="#e8f8ff"/>
      <path class="crack" d="M168 150 L176 132 L184 150 Z M140 150 L150 140 L156 150 Z" fill="#e8f8ff"/>
      <path d="M152 104 l6 10 l4 -9 l5 11 l4 -11 l5 9" fill="#ffffff"/>
      <path d="M150 100 Q170 106 196 104" stroke="#1d3d5a" stroke-width="3" fill="none"/>
      <circle cx="178" cy="84" r="6" fill="#bff3ff"/><circle cx="176" cy="84" r="2.5" fill="#0d2233"/>
      <path class="crack" d="M206 76 l-6 10 l8 6 l-6 10" stroke="#bfe9ff" stroke-width="2.5" fill="none"/>
    </g>
`;
