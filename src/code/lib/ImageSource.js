var ImageSource;
var initImageSource = __esm(() => {
  "use strict";

  initExtensions();
  initTextureSource();
  ImageSource = class extends TextureSourceRef {
    static {
      __name(this, "ImageSource");
    }
    constructor(options) {
      super(options);
      this.uploadMethodId = "image";
      this.autoGarbageCollect = true;
    }
    static test(resource) {
      return (
        (globalThis.HTMLImageElement && resource instanceof HTMLImageElement) ||
        (typeof ImageBitmap < "u" && resource instanceof ImageBitmap) ||
        (globalThis.VideoFrame && resource instanceof VideoFrame)
      );
    }
  };
  ImageSource.extension = ExtensionType.TextureSource;
});
