var cacheAsTextureMixin;
var initCacheAsTextureMixin = __esm(() => {
  "use strict";

  initDeprecation();
  cacheAsTextureMixin = {
    get isCachedAsTexture() {
      return !!this.renderGroup?.isCachedAsTexture;
    },
    cacheAsTexture(i) {
      if (typeof i == "boolean" && i === false) {
        this.disableRenderGroup();
      } else {
        this.enableRenderGroup();
        this.renderGroup.enableCacheAsTexture(i === true ? {} : i);
      }
    },
    updateCacheTexture() {
      this.renderGroup?.updateCacheTexture();
    },
    get cacheAsBitmap() {
      return this.isCachedAsTexture;
    },
    set cacheAsBitmap(i) {
      deprecation("v8.6.0", "cacheAsBitmap is deprecated, use cacheAsTexture instead.");
      this.cacheAsTexture(i);
    },
  };
});
