import React, { useEffect, useRef, useState } from 'react';
import CUTS from './cutouts.json';
import { DEFAULT_PRODUCTS, LOGO_SRC, thumbOf } from './data.js';
import { addPiece } from './light.js';

const ORIGINAL = new Map(DEFAULT_PRODUCTS.map((p) => [p.id, p.image]));

/* Cut-outs exist only for the photos we shipped. If staff replace a photo in the console, theirs wins. */
export function cutOf(product) {
  const c = CUTS[product.id];
  if (!c || ORIGINAL.get(product.id) !== product.image) return null;
  return { src: `cutouts/${c[0]}.webp?v=1`, sm: `cutouts/${c[0]}-sm.webp?v=1`, pts: c.slice(1) };
}

/* A piece of jewellery lying on the velvet, with stones that answer the lamp. */
export function Piece({ product, big = false, dim = false, depth = 0, reach, eager = false, alt, className = '' }) {
  const box = useRef(null);
  const img = useRef(null);
  const cv = useRef(null);
  const cut = cutOf(product);
  const [ok, setOk] = useState(false);
  const src = cut ? (big ? cut.src : cut.sm) : big ? product.image : thumbOf(product.image);

  useEffect(() => {
    if (!cut) return undefined;
    return addPiece(box.current, img.current, cv.current, cut.pts, { dim, depth, big, reach });
  }, [product.id, product.image, big, dim, depth, reach]);

  useEffect(() => { if (img.current && img.current.complete) setOk(true); }, [src]);

  const under = big && !ok ? { backgroundImage: `url(${cut ? cut.sm : thumbOf(product.image)})` } : undefined;
  return (
    <span ref={box} className={`piece ${cut ? 'is-cut' : 'is-photo'} ${className}`}>
      {src ? (
        <img
          ref={img} src={src} alt={alt === undefined ? product.name : alt} style={under}
          width="440" height="440" loading={eager ? 'eager' : 'lazy'} decoding="async" draggable="false"
          onLoad={() => setOk(true)}
        />
      ) : <img ref={img} src={LOGO_SRC} alt="" className="piece-none" />}
      {cut && <canvas ref={cv} aria-hidden="true" />}
    </span>
  );
}
