function normalizeDecodedPngPixels(decoded) {
  if (decoded.palette?.length)
    return {
      channels: decoded.palette[0]?.length ?? 4,
      data: convertIndexedToRgb({
        channels: decoded.channels ?? 1,
        data: decoded.data,
        depth: decoded.depth ?? 8,
        height: decoded.height,
        palette: decoded.palette,
        text: {},
        transparency: decoded.transparency,
        width: decoded.width,
      }),
    };
  if ((decoded.depth ?? 8) < 8 && (decoded.channels ?? 1) === 1) {
    let expandedGrayscale = expandPackedGrayscale(decoded.data, decoded.width, decoded.height, decoded.depth ?? 8);
    if ((decoded.transparency?.length ?? 0) === 1) {
      let maxSample = (1 << (decoded.depth ?? 8)) - 1;
      let transparentSample = decoded.transparency?.[0] ?? 0;
      let transparentAlpha = maxSample > 0 ? Math.round((transparentSample / maxSample) * 255) : transparentSample;
      return { channels: 2, data: addGrayscaleKeyAlpha(expandedGrayscale, transparentAlpha) };
    }
    return { channels: 1, data: expandedGrayscale };
  }
  return (decoded.transparency?.length ?? 0) > 0
    ? applyTransparencyKey(
        decoded.data,
        Math.max(1, decoded.channels ?? Math.round(decoded.data.length / (decoded.width * decoded.height))),
        decoded.transparency,
      )
    : {
        channels: Math.max(1, decoded.channels ?? Math.round(decoded.data.length / (decoded.width * decoded.height))),
        data: decoded.data,
      };
}
__name(normalizeDecodedPngPixels, "normalizeDecodedPngPixels");
