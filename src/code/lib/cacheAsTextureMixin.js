var cacheAsTextureMixin;
var initCacheAsTextureMixin = __esm(() => {
  "use strict";

  initDeprecation();
  cacheAsTextureMixin = {
    get isCachedAsTexture() {
      return !!this.renderGroup?.isCachedAsTexture;
    },
    cacheAsTexture(options) {
      if (typeof options == "boolean" && options === false) {
        this.disableRenderGroup();
      } else {
        this.enableRenderGroup();
        this.renderGroup.enableCacheAsTexture(options === true ? {} : options);
      }
    },
    updateCacheTexture() {
      this.renderGroup?.updateCacheTexture();
    },
    get cacheAsBitmap() {
      return this.isCachedAsTexture;
    },
    set cacheAsBitmap(value) {
      deprecation("v8.6.0", "cacheAsBitmap is deprecated, use cacheAsTexture instead.");
      this.cacheAsTexture(value);
    },
  };
});
