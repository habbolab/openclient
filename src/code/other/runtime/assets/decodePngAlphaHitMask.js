function decodePngAlphaHitMask(pngBytes) {
  try {
    let png = decodePng(pngBytes);
    let pixels = normalizeDecodedPngPixels({
      channels: png.channels,
      data: png.data,
      depth: png.depth,
      height: png.height,
      palette: png.palette,
      transparency: png.transparency,
      width: png.width,
    });
    return buildAlphaHitMaskFromChannels(pixels.data, pixels.channels, png.width, png.height);
  } catch {
    return null;
  }
}
__name(decodePngAlphaHitMask, "decodePngAlphaHitMask");
