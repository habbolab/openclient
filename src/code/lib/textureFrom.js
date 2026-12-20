function textureSourceFrom(options = {}) {
  let hasResource = options && options.resource;
  let resource = hasResource ? options.resource : options;
  let sourceOptions = hasResource ? options : { resource: options };
  for (let i = 0; i < sources.length; i++) {
    let SourceClass = sources[i];
    if (SourceClass.test(resource)) return new SourceClass(sourceOptions);
  }
  throw new Error(`Could not find a source type for resource: ${sourceOptions.resource}`);
}
function resourceToTexture(options = {}, skipCache = false) {
  let hasResource = options && options.resource;
  let resource = hasResource ? options.resource : options;
  let sourceOptions = hasResource ? options : { resource: options };
  if (!skipCache && AssetCache.has(resource)) return AssetCache.get(resource);
  let texture = new Texture({ source: textureSourceFrom(sourceOptions) });
  texture.on("destroy", () => {
    if (AssetCache.has(resource)) {
      AssetCache.remove(resource);
    }
  });
  if (!skipCache) {
    AssetCache.set(resource, texture);
  }
  return texture;
}
function textureFrom(resource, skipCache = false) {
  return typeof resource == "string"
    ? AssetCache.get(resource)
    : resource instanceof TextureSourceRef
      ? new Texture({ source: resource })
      : resourceToTexture(resource, skipCache);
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
