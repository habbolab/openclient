function createPremultipliedTexture(i, e, t) {
  let r = getApplicationRenderer()?.name === "canvas";
  let a = new Uint8Array(t);
  if (!r)
    for (let o = 0; o < a.length; o += 4) {
      let d = a[o + 3] / 255;
      a[o] = Math.round(a[o] * d);
      a[o + 1] = Math.round(a[o + 1] * d);
      a[o + 2] = Math.round(a[o + 2] * d);
    }
  let s = new BufferImageSource({
    resource: a,
    format: "rgba8unorm",
    width: Math.max(1, Math.trunc(i)),
    height: Math.max(1, Math.trunc(e)),
    alphaMode: r ? "no-premultiply-alpha" : "premultiplied-alpha",
    autoGarbageCollect: true,
  });
  return new Texture({ source: s });
}
__name(createPremultipliedTexture, "createPremultipliedTexture");
