function decodePngAlphaHitMask(i) {
  try {
    let e = decodePng(i);
    let t = normalizeDecodedPngPixels({
      channels: e.channels,
      data: e.data,
      depth: e.depth,
      height: e.height,
      palette: e.palette,
      transparency: e.transparency,
      width: e.width,
    });
    return buildAlphaHitMaskFromChannels(t.data, t.channels, e.width, e.height);
  } catch {
    return null;
  }
}
__name(decodePngAlphaHitMask, "decodePngAlphaHitMask");
