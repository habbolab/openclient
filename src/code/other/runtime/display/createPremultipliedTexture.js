function createPremultipliedTexture(width, height, pixelBuffer) {
  let isCanvasRenderer = getApplicationRenderer()?.name === "canvas";
  let uint8Array = new Uint8Array(pixelBuffer);
  if (!isCanvasRenderer)
    for (let i = 0; i < uint8Array.length; i += 4) {
      let alphaScale = uint8Array[i + 3] / 255;
      uint8Array[i] = Math.round(uint8Array[i] * alphaScale);
      uint8Array[i + 1] = Math.round(uint8Array[i + 1] * alphaScale);
      uint8Array[i + 2] = Math.round(uint8Array[i + 2] * alphaScale);
    }
  let bufferImageSource = new BufferImageSource({
    resource: uint8Array,
    format: "rgba8unorm",
    width: Math.max(1, Math.trunc(width)),
    height: Math.max(1, Math.trunc(height)),
    alphaMode: isCanvasRenderer ? "no-premultiply-alpha" : "premultiplied-alpha",
    autoGarbageCollect: true,
  });
  return new Texture({ source: bufferImageSource });
}
__name(createPremultipliedTexture, "createPremultipliedTexture");
