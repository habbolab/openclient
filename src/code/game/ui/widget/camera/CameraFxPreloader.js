var CameraFxPreloader = class CameraFxPreloader {
  static {
    __name(this, "CameraFxPreloader");
  }
  static _assets = new Map();
  static _instance = null;
  static _pendingFxImageNames = [];
  static _baseUrl = "";
  _fxPreloadFinished = false;
  static init(baseUrl, fxImageNames) {
    if (this._instance == null) {
      this._assets = new Map();
      this._baseUrl = baseUrl;
      this._pendingFxImageNames = [...fxImageNames];
      this._instance = new CameraFxPreloader();
    }
  }
  static preloadFinished() {
    return this._instance?._fxPreloadFinished ?? false;
  }
  static getImage(name) {
    return this._assets.get(name) ?? null;
  }
  constructor() {
    this.loadNextFxImage();
  }
  async loadNextFxImage() {
    // patch 073-camera-effects-at-once
    let fxImageNames = CameraFxPreloader._pendingFxImageNames.splice(0);
    await Promise.all(
      fxImageNames.map(async (fxImageName) => {
        try {
          let bitmapDataFromUrl = await this.loadBitmapDataFromUrl(
            `${CameraFxPreloader._baseUrl}Habbo-Stories/${fxImageName}.png`,
          );
          if (bitmapDataFromUrl != null) {
            CameraFxPreloader._assets.set(fxImageName, bitmapDataFromUrl);
          }
        } catch {}
      }),
    );
    this._fxPreloadFinished = true;
    // end patch 073-camera-effects-at-once
  }
  async loadBitmapDataFromUrl(url) {
    let lastError = null;
    if (typeof fetch == "function" && typeof createImageBitmap == "function")
      try {
        let response = await fetch(url);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        let imageBitmap = await createImageBitmap(await response.blob());
        try {
          return this.imageSourceToBitmapData(imageBitmap, imageBitmap.width, imageBitmap.height);
        } finally {
          imageBitmap.close();
        }
      } catch (error) {
        lastError = error instanceof Error ? error : new Error(String(error));
      }
    if (typeof Image < "u")
      try {
        let image = await this.loadImage(url);
        return this.imageSourceToBitmapData(
          image,
          image.naturalWidth || image.width,
          image.naturalHeight || image.height,
        );
      } catch (error) {
        lastError = error instanceof Error ? error : new Error(String(error));
      }
    if (lastError != null) throw lastError;
    return null;
  }
  loadImage(url) {
    return new Promise((resolve, reject) => {
      if (typeof Image > "u") {
        reject(new Error("Image is unavailable"));
        return;
      }
      let image = new Image();
      image.crossOrigin = "anonymous";
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error(`Failed to load ${url}`));
      image.src = url;
    });
  }
  imageSourceToBitmapData(source, sourceWidth, sourceHeight) {
    let width = Math.max(1, Math.ceil(sourceWidth));
    let height = Math.max(1, Math.ceil(sourceHeight));
    let canvas =
      typeof OffscreenCanvas < "u"
        ? new OffscreenCanvas(width, height)
        : typeof document < "u"
          ? document.createElement("canvas")
          : null;
    if (canvas == null) throw new Error("Missing canvas support");
    canvas.width = width;
    canvas.height = height;
    let context = canvas.getContext("2d", { willReadFrequently: true });
    if (context == null) throw new Error("Missing 2D context");
    context.drawImage(source, 0, 0, width, height);
    let imageData = context.getImageData(0, 0, width, height);
    return BitmapData.fromRgbaBytes(width, height, imageData.data);
  }
};
