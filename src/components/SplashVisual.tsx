import Image from 'next/image';
import BeadStrand from './BeadStrand';

/**
 * The opening animation: a flat strand of onyx and gold coils into a
 * bracelet, the mark settles inside it, and the name arrives in silver.
 *
 * No timing or state of its own, so the same thing can play both on a page
 * load and on a move back to the home page.
 */
export default function SplashVisual() {
  return (
    <div className="zc-splash" aria-hidden="true">
      <div className="zc-splash__sky" />

      <div className="zc-lockup">
        <div className="zc-ring">
          <BeadStrand />

          <div className="zc-ring__core">
            <Image
              src="/brand/splash-wing-l.png"
              alt=""
              width={181}
              height={348}
              priority
              className="zc-wing zc-wing--l"
            />
            <Image
              src="/brand/splash-wing-r.png"
              alt=""
              width={181}
              height={348}
              priority
              className="zc-wing zc-wing--r"
            />
          </div>
        </div>

        <Image
          src="/brand/splash-word.png"
          alt=""
          width={578}
          height={56}
          priority
          className="zc-word"
        />
      </div>

      <span className="zc-sheen" />
      <p className="zc-line">HANDMADE WITH LOVE</p>
    </div>
  );
}
