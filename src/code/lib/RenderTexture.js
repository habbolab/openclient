var RenderTexture;
var initRenderTexture = __esm(() => {
  "use strict";

  initTextureSource();
  initTexture();
  RenderTexture = class RenderTexture extends Texture {
    static {
      __name(this, "RenderTexture");
    }
    static create(e) {
      let { dynamic: t, textureOptions: r, ...a } = e;
      return new RenderTexture({ ...r, source: new TextureSourceRef(a), dynamic: t ?? false });
    }
    resize(e, t, r) {
      this.source.resize(e, t, r);
      return this;
    }
  };
});
