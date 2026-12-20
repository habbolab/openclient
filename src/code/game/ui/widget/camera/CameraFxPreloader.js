var CameraFxPreloader = class CameraFxPreloader {
  static {
    __name(this, "CameraFxPreloader");
  }
  static _assets = new Map();
  static _instance = null;
  static _pendingFxImageNames = [];
  static _baseUrl = "";
  _fxPreloadFinished = false;
  static init(baseUrl, t) {
    if (this._instance == null) {
      this._assets = new Map();
      this._baseUrl = baseUrl;
      this._pendingFxImageNames = [...t];
      this._instance = new CameraFxPreloader();
    }
  }
  static preloadFinished() {
    return this._instance?._fxPreloadFinished ?? false;
  }
  static getImage(e) {
    return this._assets.get(e) ?? null;
  }
  constructor() {
    this.loadNextFxImage();
  }
  async loadNextFxImage() {
    // patch 073-camera-effects-at-once
    let e = CameraFxPreloader._pendingFxImageNames.splice(0);
    await Promise.all(
      e.map(async (t) => {
        try {
          let bitmapDataFromUrl = await this.loadBitmapDataFromUrl(
            `${CameraFxPreloader._baseUrl}Habbo-Stories/${t}.png`,
          );
          if (bitmapDataFromUrl != null) {
            CameraFxPreloader._assets.set(t, bitmapDataFromUrl);
          }
        } catch {}
      }),
    );
    this._fxPreloadFinished = true;
    // end patch 073-camera-effects-at-once
  }
  async loadBitmapDataFromUrl(e) {
    let t = null;
    if (typeof fetch == "function" && typeof createImageBitmap == "function")
      try {
        let r = await fetch(e);
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        let imageBitmap = await createImageBitmap(await r.blob());
        try {
          return this.imageSourceToBitmapData(imageBitmap, imageBitmap.width, imageBitmap.height);
        } finally {
          imageBitmap.close();
        }
      } catch (error) {
        t = error instanceof Error ? error : new Error(String(error));
      }
    if (typeof Image < "u")
      try {
        let image = await this.loadImage(e);
        return this.imageSourceToBitmapData(
          image,
          image.naturalWidth || image.width,
          image.naturalHeight || image.height,
        );
      } catch (error) {
        t = error instanceof Error ? error : new Error(String(error));
      }
    if (t != null) throw t;
    return null;
  }
  loadImage(e) {
    return new Promise((t, r) => {
      if (typeof Image > "u") {
        r(new Error("Image is unavailable"));
        return;
      }
      let image = new Image();
      image.crossOrigin = "anonymous";
      image.onload = () => t(image);
      image.onerror = () => r(new Error(`Failed to load ${e}`));
      image.src = e;
    });
  }
  imageSourceToBitmapData(e, t, r) {
    let a = Math.max(1, Math.ceil(t));
    let s = Math.max(1, Math.ceil(r));
    let o =
      typeof OffscreenCanvas < "u"
        ? new OffscreenCanvas(a, s)
        : typeof document < "u"
          ? document.createElement("canvas")
          : null;
    if (o == null) throw new Error("Missing canvas support");
    o.width = a;
    o.height = s;
    let context = o.getContext("2d", { willReadFrequently: true });
    if (context == null) throw new Error("Missing 2D context");
    context.drawImage(e, 0, 0, a, s);
    let imageData = context.getImageData(0, 0, a, s);
    return BitmapData.fromRgbaBytes(a, s, imageData.data);
  }
};
