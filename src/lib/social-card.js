const BACKGROUND = '#f6e4d8';
const INK = '#4a1220';
const PANEL = '#edd0c0';
const RING_SIZE = 380;
const PHOTO_SIZE = 356;

const box = (style, children) => ({ type: 'div', props: { style: { display: 'flex', ...style }, children } });
const circle = (size, style, children) => box({ flexShrink: 0, width: size, height: size, borderRadius: '50%', ...style }, children);

export function socialCardMarkup({ name, portrait }) {
  const words = name.split(' ').map((word) => box({}, word));
  const photo = {
    type: 'img',
    props: {
      src: portrait.src,
      width: PHOTO_SIZE,
      height: Math.round((PHOTO_SIZE * portrait.height) / portrait.width),
      style: { marginTop: Math.round(PHOTO_SIZE * 0.07) },
    },
  };

  return box({ boxSizing: 'border-box', width: '100%', height: '100%', padding: '0 72px', background: BACKGROUND, color: INK }, [
    box({ flex: 1, alignItems: 'center', justifyContent: 'space-between', borderTop: `8px solid ${INK}` }, [
      box({ flexDirection: 'column', fontSize: 172, lineHeight: 0.9, letterSpacing: '-0.035em' }, words),
      circle(RING_SIZE, { alignItems: 'center', justifyContent: 'center', border: `1px solid ${INK}` }, [
        circle(PHOTO_SIZE, { alignItems: 'flex-start', overflow: 'hidden', background: PANEL }, [photo]),
      ]),
    ]),
  ]);
}
