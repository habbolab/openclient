function textureSourceFrom(i = {}) {
  let e = i && i.resource;
  let t = e ? i.resource : i;
  let r = e ? i : { resource: i };
  for (let a = 0; a < sources.length; a++) {
    let s = sources[a];
    if (s.test(t)) return new s(r);
  }
  throw new Error(`Could not find a source type for resource: ${r.resource}`);
}
function resourceToTexture(i = {}, e = false) {
  let t = i && i.resource;
  let r = t ? i.resource : i;
  let a = t ? i : { resource: i };
  if (!e && AssetCache.has(r)) return AssetCache.get(r);
  let s = new Texture({ source: textureSourceFrom(a) });
  s.on("destroy", () => {
    if (AssetCache.has(r)) {
      AssetCache.remove(r);
    }
  });
  if (!e) {
    AssetCache.set(r, s);
  }
  return s;
}
function textureFrom(i, e = false) {
  return typeof i == "string"
    ? AssetCache.get(i)
    : i instanceof TextureSourceRef
      ? new Texture({ source: i })
      : resourceToTexture(i, e);
}
var sources;
var initTextureFrom = __esm(() => {
  "use strict";

  initCache();
  initExtensions();
  initTextureSource();
  initTexture();
  sources = [];
  extensions.handleByList(ExtensionType.TextureSource, sources);
  __name(textureSourceFrom, "textureSourceFrom");
  __name(resourceToTexture, "resourceToTexture");
  __name(textureFrom, "textureFrom");
  Texture.from = textureFrom;
  TextureSourceRef.from = textureSourceFrom;
});
