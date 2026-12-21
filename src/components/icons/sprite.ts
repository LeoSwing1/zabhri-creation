// Ornament sprite — gold line-art symbols used across the storefront.
// Authored in-house; rendered once per page and referenced with <use href="#id" />.

export const SPRITE = `<defs>
    <linearGradient id="gld" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#F0DCA4"/><stop offset=".5" stop-color="#C7A24B"/><stop offset="1" stop-color="#8E6F27"/>
    </linearGradient>
    <linearGradient id="slv" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#F2F4F7"/><stop offset=".5" stop-color="#B9C0CC"/><stop offset="1" stop-color="#7C848F"/>
    </linearGradient>
  </defs>

  <!-- seal / logo -->
  <symbol id="i-seal" viewBox="0 0 64 64">
    <circle cx="32" cy="32" r="29" fill="none" stroke="url(#gld)" stroke-width="2"/>
    <circle cx="32" cy="32" r="23.5" fill="none" stroke="url(#gld)" stroke-width="1" stroke-dasharray="2 3"/>
    <path d="M32 14v36M22 20l20 24M42 20L22 44" stroke="url(#gld)" stroke-width="1.4" opacity=".55"/>
    <circle cx="32" cy="32" r="11" fill="none" stroke="url(#gld)" stroke-width="2.4"/>
    <circle cx="32" cy="32" r="5.5" fill="none" stroke="url(#gld)" stroke-width="1.2"/>
  </symbol>

  <!-- kada (bangle) -->
  <symbol id="i-kada" viewBox="0 0 120 120">
    <circle cx="60" cy="60" r="38" fill="none" stroke="url(#gld)" stroke-width="9"/>
    <circle cx="60" cy="60" r="38" fill="none" stroke="#FFF3D0" stroke-width="1.2" opacity=".5"/>
    <circle cx="60" cy="60" r="29.5" fill="none" stroke="#8E6F27" stroke-width="1" opacity=".7"/>
    <g stroke="#3A2B07" stroke-width="1.6" opacity=".75">
      <path d="M60 25v-8M53 26l-3-7M67 26l3-7"/>
    </g>
    <circle cx="60" cy="22" r="5" fill="url(#gld)"/>
  </symbol>

  <!-- bangle jodi (pair) -->
  <symbol id="i-jodi" viewBox="0 0 120 120">
    <ellipse cx="46" cy="62" rx="30" ry="34" fill="none" stroke="url(#gld)" stroke-width="7"/>
    <ellipse cx="74" cy="58" rx="30" ry="34" fill="none" stroke="url(#gld)" stroke-width="7" opacity=".9"/>
    <ellipse cx="46" cy="62" rx="24" ry="28" fill="none" stroke="#8E6F27" stroke-width=".9"/>
    <ellipse cx="74" cy="58" rx="24" ry="28" fill="none" stroke="#8E6F27" stroke-width=".9"/>
    <path d="M60 24c4 4 4 8 0 12" stroke="#FFF3D0" stroke-width="1.6" fill="none" opacity=".6"/>
  </symbol>

  <!-- mukut (crown) -->
  <symbol id="i-mukut" viewBox="0 0 120 120">
    <path d="M26 84h68l-5-30-13 11-16-28-16 28-13-11z" fill="none" stroke="url(#gld)" stroke-width="5" stroke-linejoin="round"/>
    <path d="M22 84h76v9H22z" fill="url(#gld)"/>
    <circle cx="60" cy="33" r="5.5" fill="url(#gld)"/>
    <circle cx="36" cy="60" r="4" fill="url(#gld)"/>
    <circle cx="84" cy="60" r="4" fill="url(#gld)"/>
    <circle cx="60" cy="70" r="4.5" fill="none" stroke="#E2601B" stroke-width="2.4"/>
    <path d="M60 22v-7" stroke="url(#gld)" stroke-width="2.4"/>
  </symbol>

  <!-- chhatra (parasol) -->
  <symbol id="i-chhatra" viewBox="0 0 120 120">
    <path d="M16 58c0-24 20-40 44-40s44 16 44 40z" fill="none" stroke="url(#gld)" stroke-width="5"/>
    <path d="M16 58h88" stroke="url(#gld)" stroke-width="3"/>
    <path d="M38 58c0-22 10-40 22-40s22 18 22 40M60 18v-8" stroke="#8E6F27" stroke-width="1.6" fill="none"/>
    <path d="M60 58v44" stroke="url(#gld)" stroke-width="4"/>
    <path d="M22 60l6 10M44 60l4 10M76 60l-4 10M98 60l-6 10" stroke="url(#gld)" stroke-width="2.2"/>
    <circle cx="60" cy="9" r="4.5" fill="url(#gld)"/>
  </symbol>

  <!-- mor chhadi (peacock fan) -->
  <symbol id="i-chhadi" viewBox="0 0 120 120">
    <path d="M60 106V58" stroke="url(#gld)" stroke-width="5"/>
    <g fill="none" stroke="#16776B" stroke-width="3">
      <path d="M60 58C42 50 30 36 32 20c14 2 26 14 28 30"/>
      <path d="M60 58c18-8 30-22 28-38-14 2-26 14-28 30"/>
      <path d="M60 58c-6-12-6-28 0-40 6 12 6 28 0 40"/>
    </g>
    <circle cx="44" cy="30" r="4" fill="#C7A24B"/>
    <circle cx="76" cy="30" r="4" fill="#C7A24B"/>
    <circle cx="60" cy="22" r="4.5" fill="#C7A24B"/>
    <path d="M50 96h20" stroke="url(#gld)" stroke-width="3.5"/>
  </symbol>

  <!-- nishan (flag) -->
  <symbol id="i-nishan" viewBox="0 0 120 120">
    <path d="M38 108V14" stroke="url(#gld)" stroke-width="5"/>
    <path d="M38 20h50l-16 17 16 17H38z" fill="none" stroke="#E2601B" stroke-width="4.5" stroke-linejoin="round"/>
    <path d="M52 32h20M52 42h14" stroke="#E2601B" stroke-width="2.4" opacity=".7"/>
    <circle cx="38" cy="10" r="5" fill="url(#gld)"/>
    <path d="M26 108h24" stroke="url(#gld)" stroke-width="4"/>
  </symbol>

  <!-- locket + chain -->
  <symbol id="i-locket" viewBox="0 0 120 120">
    <path d="M24 22c0 34 16 50 36 50s36-16 36-50" fill="none" stroke="url(#gld)" stroke-width="3" stroke-dasharray="3 4"/>
    <circle cx="60" cy="84" r="20" fill="none" stroke="url(#gld)" stroke-width="5"/>
    <circle cx="60" cy="84" r="12.5" fill="none" stroke="#8E6F27" stroke-width="1.2"/>
    <path d="M54 78l6 12 6-12" stroke="#E2601B" stroke-width="2.6" fill="none"/>
    <path d="M60 64v-6" stroke="url(#gld)" stroke-width="3"/>
  </symbol>

  <!-- poshak (garment) -->
  <symbol id="i-poshak" viewBox="0 0 120 120">
    <path d="M44 24h32l14 14-10 10v54H40V48L30 38z" fill="none" stroke="url(#gld)" stroke-width="4.5" stroke-linejoin="round"/>
    <path d="M44 24c0 9 7 14 16 14s16-5 16-14" fill="none" stroke="#E2601B" stroke-width="2.8"/>
    <path d="M40 84h40M40 72h40" stroke="#8E6F27" stroke-width="1.6"/>
    <path d="M40 96h40" stroke="url(#gld)" stroke-width="4"/>
  </symbol>

  <!-- mala (beads) -->
  <symbol id="i-mala" viewBox="0 0 120 120">
    <circle cx="60" cy="52" r="31" fill="none" stroke="#8E6F27" stroke-width="2"/>
    <g fill="url(#gld)">
      <circle cx="60" cy="21" r="5.2"/><circle cx="82" cy="30" r="5.2"/><circle cx="91" cy="52" r="5.2"/>
      <circle cx="82" cy="74" r="5.2"/><circle cx="38" cy="74" r="5.2"/><circle cx="29" cy="52" r="5.2"/><circle cx="38" cy="30" r="5.2"/>
    </g>
    <circle cx="60" cy="83" r="7.5" fill="url(#gld)"/>
    <path d="M60 91v8" stroke="#8E6F27" stroke-width="2"/>
    <path d="M52 99h16l-4 13h-8z" fill="#E2601B"/>
    <path d="M56 103v8M60 103v9M64 103v8" stroke="#8E2F06" stroke-width="1" opacity=".55"/>
  </symbol>

  <!-- charan paduka -->
  <symbol id="i-paduka" viewBox="0 0 120 120">
    <path d="M30 86c-6-16-4-38 6-46 8-6 14 2 14 12 0 14-8 22-8 34z" fill="none" stroke="url(#gld)" stroke-width="4"/>
    <path d="M90 86c6-16 4-38-6-46-8-6-14 2-14 12 0 14 8 22 8 34z" fill="none" stroke="url(#gld)" stroke-width="4"/>
    <path d="M24 92h72" stroke="url(#gld)" stroke-width="5"/>
    <circle cx="42" cy="56" r="3.5" fill="#E2601B"/><circle cx="78" cy="56" r="3.5" fill="#E2601B"/>
  </symbol>

  <!-- gift / shringar set -->
  <symbol id="i-set" viewBox="0 0 120 120">
    <path d="M24 50h72v46H24z" fill="none" stroke="url(#gld)" stroke-width="4.5"/>
    <path d="M18 36h84v14H18z" fill="none" stroke="url(#gld)" stroke-width="4.5"/>
    <path d="M60 36v60" stroke="#E2601B" stroke-width="4"/>
    <path d="M60 36c-12 0-18-6-18-12s12-6 18 12c6-18 18-18 18-12s-6 12-18 12z" fill="none" stroke="url(#gld)" stroke-width="3.4"/>
  </symbol>

  <!-- basket -->
  <symbol id="i-basket" viewBox="0 0 24 24">
    <path d="M4 8h16l-1.6 11.2a2 2 0 0 1-2 1.8H7.6a2 2 0 0 1-2-1.8z" fill="none" stroke="currentColor" stroke-width="1.6"/>
    <path d="M9 8V5.5a3 3 0 0 1 6 0V8" fill="none" stroke="currentColor" stroke-width="1.6"/>
  </symbol>
  <symbol id="i-menu" viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" stroke-width="1.8"/></symbol>
  <symbol id="i-close" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="1.8"/></symbol>
  <symbol id="i-search" viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M16 16l4.5 4.5" stroke="currentColor" stroke-width="1.7"/></symbol>
  <symbol id="i-wa" viewBox="0 0 24 24"><path d="M12 3a9 9 0 0 0-7.7 13.6L3 21l4.5-1.2A9 9 0 1 0 12 3z" fill="none" stroke="#fff" stroke-width="1.7"/><path d="M8.8 8.6c0 3 2.4 5.6 5.4 6 .7.1 1.3-.4 1.4-1l.1-.8-2-.8-.8.9c-1-.5-1.8-1.3-2.3-2.3l.9-.8-.8-2-.8.1c-.6.1-1.1.6-1.1 1.3z" fill="#fff"/></symbol>`;
