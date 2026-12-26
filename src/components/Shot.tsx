'use client';

import Image, { type ImageProps } from 'next/image';
import { useState } from 'react';

/**
 * A product photo with a shimmer under it until the file actually arrives.
 *
 * Product shots are the heaviest thing on the page and on a phone connection
 * they land last, so without this the card sits empty and the page reads as
 * broken rather than loading. The shimmer is removed on load, and also on
 * error, so a missing file leaves a plain tile instead of a pulse that never
 * stops.
 */
export default function Shot({ className = '', ...rest }: ImageProps) {
  const [settled, setSettled] = useState(false);

  return (
    <>
      {!settled && <span className="zc-skel" aria-hidden="true" />}
      <Image
        {...rest}
        onLoad={() => setSettled(true)}
        onError={() => setSettled(true)}
        className={`${className} transition-opacity duration-500 ${settled ? 'opacity-100' : 'opacity-0'}`}
      />
    </>
  );
}
