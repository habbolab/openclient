function normalizeDecodedPngPixels(i) {
  if (i.palette?.length)
    return {
      channels: i.palette[0]?.length ?? 4,
      data: convertIndexedToRgb({
        channels: i.channels ?? 1,
        data: i.data,
        depth: i.depth ?? 8,
        height: i.height,
        palette: i.palette,
        text: {},
        transparency: i.transparency,
        width: i.width,
      }),
    };
  if ((i.depth ?? 8) < 8 && (i.channels ?? 1) === 1) {
    let e = expandPackedGrayscale(i.data, i.width, i.height, i.depth ?? 8);
    if ((i.transparency?.length ?? 0) === 1) {
      let t = (1 << (i.depth ?? 8)) - 1;
      let r = i.transparency?.[0] ?? 0;
      let a = t > 0 ? Math.round((r / t) * 255) : r;
      return { channels: 2, data: addGrayscaleKeyAlpha(e, a) };
    }
    return { channels: 1, data: e };
  }
  return (i.transparency?.length ?? 0) > 0
    ? applyTransparencyKey(
        i.data,
        Math.max(1, i.channels ?? Math.round(i.data.length / (i.width * i.height))),
        i.transparency,
      )
    : { channels: Math.max(1, i.channels ?? Math.round(i.data.length / (i.width * i.height))), data: i.data };
}
__name(normalizeDecodedPngPixels, "normalizeDecodedPngPixels");
