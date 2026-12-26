import Image from 'next/image';

/**
 * The opening animation itself, with no timing or state of its own: the
 * butterfly arrives as two gold halves that meet, the name settles under it in
 * silver, and one pass of light crosses the screen.
 *
 * Kept separate from Splash so the same animation can play both on a page load
 * and on a move back to the home page.
 */
export default function SplashVisual() {
  return (
    <div className="zc-splash" aria-hidden="true">
      <div className="zc-splash__sky" />

      <div className="zc-lockup">
        <div className="zc-wings">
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
