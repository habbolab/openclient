var RenderTexture;
var initRenderTexture = __esm(() => {
  "use strict";

  initTextureSource();
  initTexture();
  RenderTexture = class RenderTexture extends Texture {
    static {
      __name(this, "RenderTexture");
    }
    static create(options) {
      let { dynamic, textureOptions, ...sourceOptions } = options;
      return new RenderTexture({
        ...textureOptions,
        source: new TextureSourceRef(sourceOptions),
        dynamic: dynamic ?? false,
      });
    }
    resize(width, height, resolution) {
      this.source.resize(width, height, resolution);
      return this;
    }
  };
});
