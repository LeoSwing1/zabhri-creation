'use client';

/**
 * The little flight from the product to the basket.
 *
 * It answers the click — it shows where the thing went — so it runs on action,
 * not on load. Anyone who asked for less motion gets the badge pulse alone.
 * Everything is wrapped: if the Web Animations API or the target is missing,
 * the add still happened and nothing here can break it.
 */

const TARGET_ID = 'cart-button';

const calm = () =>
  typeof window !== 'undefined' &&
  window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

function pulse(target: HTMLElement) {
  try {
    target.animate(
      [
        { transform: 'scale(1)' },
        { transform: 'scale(1.18)' },
        { transform: 'scale(0.96)' },
        { transform: 'scale(1)' },
      ],
      { duration: 420, easing: 'cubic-bezier(.34,1.56,.64,1)' }
    );
  } catch {
    /* ignore */
  }
}

export function flyToCart(source: HTMLElement | null | undefined) {
  if (typeof window === 'undefined') return;

  const target = document.getElementById(TARGET_ID);
  if (!target) return;

  if (!source || calm() || typeof source.animate !== 'function') {
    pulse(target);
    return;
  }

  try {
    const from = source.getBoundingClientRect();
    const to = target.getBoundingClientRect();
    if (!from.width || !to.width) {
      pulse(target);
      return;
    }

    // A round token: the product photo if there is one, otherwise a bead.
    const img = source.querySelector('img');
    const flyer = document.createElement('div');
    const size = Math.min(from.width, from.height, 150);

    flyer.style.cssText = [
      'position:fixed',
      `left:${from.left + from.width / 2 - size / 2}px`,
      `top:${from.top + from.height / 2 - size / 2}px`,
      `width:${size}px`,
      `height:${size}px`,
      'border-radius:50%',
      'overflow:hidden',
      'pointer-events:none',
      'z-index:300',
      'box-shadow:0 10px 30px rgba(12,17,39,.35)',
      'background:#141B38',
    ].join(';');

    if (img?.currentSrc || img?.src) {
      const clone = document.createElement('img');
      clone.src = img.currentSrc || img.src;
      clone.alt = '';
      clone.style.cssText = 'width:100%;height:100%;object-fit:cover;display:block';
      flyer.appendChild(clone);
    } else {
      flyer.style.background =
        'radial-gradient(circle at 38% 34%, #E8CE87, #C7A24B 55%, #8E6F27)';
    }

    document.body.appendChild(flyer);

    const dx = to.left + to.width / 2 - (from.left + from.width / 2);
    const dy = to.top + to.height / 2 - (from.top + from.height / 2);

    const anim = flyer.animate(
      [
        { transform: 'translate(0,0) scale(1)', opacity: 1 },
        {
          // lift slightly before it drops into the basket
          transform: `translate(${dx * 0.55}px, ${dy * 0.35 - 60}px) scale(0.6)`,
          opacity: 0.95,
          offset: 0.55,
        },
        { transform: `translate(${dx}px, ${dy}px) scale(0.12)`, opacity: 0.3 },
      ],
      { duration: 720, easing: 'cubic-bezier(.55,.06,.3,1)', fill: 'forwards' }
    );

    let settled = false;
    const done = () => {
      if (settled) return;
      settled = true;
      flyer.remove();
      pulse(target);
    };

    anim.addEventListener('finish', done);
    anim.addEventListener('cancel', done);
    // belt and braces: never leave a stray node on the page
    window.setTimeout(done, 1200);
  } catch {
    pulse(target);
  }
}
