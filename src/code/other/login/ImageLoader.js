var ImageLoader = class ImageLoader extends EventDispatcher {
  constructor(t, r) {
    super();
    this._loader = t;
    this._url = r;
    this.load();
  }
  static {
    __name(this, "ImageLoader");
  }
  static createLoader(t, r, a) {
    let s = new ImageLoader(t, r);
    s.addEventListener(FlashEvent.COMPLETE, a);
    return s;
  }
  static async loadBitmapDataFromUrl(t) {
    return loadImageUrlAsBitmapData(t);
  }
  async load() {
    try {
      let t = await loadImageUrlAsBitmapData(this._url);
      if (t == null) throw new Error("IOError: Missing runtime image loader");
      this._loader.bitmapData = t;
      this.dispatchEvent(new ImageLoaderEvent(FlashEvent.COMPLETE, this._loader, this._url));
    } catch (t) {
      let r = t instanceof Error ? t.message : String(t);
      this.dispatchEvent(new FlashErrorEvent(FlashErrorEvent.ERROR, false, false, r));
    }
  }
};
