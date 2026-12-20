function createPremultipliedTexture(i, e, t) {
  let r = getApplicationRenderer()?.name === "canvas";
  let uint8Array = new Uint8Array(t);
  if (!r)
    for (let i = 0; i < uint8Array.length; i += 4) {
      let d = uint8Array[i + 3] / 255;
      uint8Array[i] = Math.round(uint8Array[i] * d);
      uint8Array[i + 1] = Math.round(uint8Array[i + 1] * d);
      uint8Array[i + 2] = Math.round(uint8Array[i + 2] * d);
    }
  let bufferImageSource = new BufferImageSource({
    resource: uint8Array,
    format: "rgba8unorm",
    width: Math.max(1, Math.trunc(i)),
    height: Math.max(1, Math.trunc(e)),
    alphaMode: r ? "no-premultiply-alpha" : "premultiplied-alpha",
    autoGarbageCollect: true,
  });
  return new Texture({ source: bufferImageSource });
}
__name(createPremultipliedTexture, "createPremultipliedTexture");
