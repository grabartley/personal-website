const RING_SIZE = 380;
const PHOTO_SIZE = 356;

const box = (style, children) => ({ type: 'div', props: { style: { display: 'flex', ...style }, children } });
const circle = (size, style, children) => box({ flexShrink: 0, width: size, height: size, borderRadius: '50%', ...style }, children);

export function socialCardMarkup({ name, portrait, colors }) {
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

  return box({ boxSizing: 'border-box', width: '100%', height: '100%', padding: '0 72px', background: colors.bg, color: colors.ink }, [
    box({ flex: 1, alignItems: 'center', justifyContent: 'space-between', borderTop: `8px solid ${colors.ink}` }, [
      box({ flexDirection: 'column', fontSize: 172, lineHeight: 0.9, letterSpacing: '-0.035em' }, words),
      circle(RING_SIZE, { alignItems: 'center', justifyContent: 'center', border: `1px solid ${colors.ink}` }, [
        circle(PHOTO_SIZE, { alignItems: 'flex-start', overflow: 'hidden', background: colors.panel }, [photo]),
      ]),
    ]),
  ]);
}
