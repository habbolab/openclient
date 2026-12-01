var ImageSource;
var initImageSource = __esm(() => {
  "use strict";

  initExtensions();
  initTextureSource();
  ImageSource = class extends TextureSourceRef {
    static {
      __name(this, "ImageSource");
    }
    constructor(e) {
      super(e);
      this.uploadMethodId = "image";
      this.autoGarbageCollect = true;
    }
    static test(e) {
      return (
        (globalThis.HTMLImageElement && e instanceof HTMLImageElement) ||
        (typeof ImageBitmap < "u" && e instanceof ImageBitmap) ||
        (globalThis.VideoFrame && e instanceof VideoFrame)
      );
    }
  };
  ImageSource.extension = ExtensionType.TextureSource;
});
