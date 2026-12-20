function canvasPoolBucketKey(width, height) {
  return (width << 17) + (height << 2);
}
var maxCanvasPoolKeySize;
var CanvasPoolClass;
var CanvasPool;
var initCanvasPool = __esm(() => {
  "use strict";

  initDOMAdapter();
  initPow2();
  initDeprecation();
  initWarn();
  initGlobalResourceRegistry();
  initScreenSizeRegistry();
  maxCanvasPoolKeySize = 32767;
  __name(canvasPoolBucketKey, "bucketKey");
  CanvasPoolClass = class {
    static {
      __name(this, "CanvasPoolClass");
    }
    constructor(canvasOptions) {
      this._buckets = new Map();
      this._screens = new ScreenSizeRegistry();
      this._enableFullScreen = false;
      this.canvasOptions = canvasOptions || {};
    }
    get enableFullScreen() {
      deprecation(
        v8_21_0,
        "CanvasPool.enableFullScreen is no longer used, the pool sizes canvases to the screens registered with setScreenSize.",
      );
      return this._enableFullScreen;
    }
    set enableFullScreen(enableFullScreen) {
      deprecation(
        v8_21_0,
        "CanvasPool.enableFullScreen is no longer used, the pool sizes canvases to the screens registered with setScreenSize.",
      );
      this._enableFullScreen = enableFullScreen;
    }
    _createCanvasAndContext(width, height) {
      let canvas = DOMAdapter.get().createCanvas();
      canvas.width = width;
      canvas.height = height;
      let context = canvas.getContext("2d");
      return { canvas, context };
    }
    getOptimalCanvasAndContext(width, height, resolution = 1) {
      let { width: optimalWidth, height: optimalHeight } = this.getOptimalSize(width, height, resolution);
      if (optimalWidth > maxCanvasPoolKeySize || optimalHeight > maxCanvasPoolKeySize) {
        warn(
          `CanvasPool: ${optimalWidth}x${optimalHeight} is larger than the ${maxCanvasPoolKeySize}px pool key limit, canvases of this size may be pooled together`,
        );
      }
      let bucketKey = canvasPoolBucketKey(optimalWidth, optimalHeight);
      let bucket = this._buckets.get(bucketKey);
      if (!bucket) {
        bucket = [];
        this._buckets.set(bucketKey, bucket);
      }
      let canvasAndContext = bucket.pop();
      if (!canvasAndContext) {
        canvasAndContext = this._createCanvasAndContext(optimalWidth, optimalHeight);
      }
      return canvasAndContext;
    }
    getOptimalSize(width, height, resolution = 1) {
      let pixelWidth = Math.ceil(width * resolution - 1e-6);
      let pixelHeight = Math.ceil(height * resolution - 1e-6);
      let pow2Width = nextPow2(pixelWidth);
      let fittingWidth = this._screens.getFittingWidth(pixelWidth);
      let pow2Height = nextPow2(pixelHeight);
      let fittingHeight = this._screens.getFittingHeight(pixelHeight);
      return {
        width: fittingWidth !== void 0 ? Math.min(fittingWidth, pow2Width) : pow2Width,
        height: fittingHeight !== void 0 ? Math.min(fittingHeight, pow2Height) : pow2Height,
      };
    }
    returnCanvasAndContext(canvasAndContext) {
      let canvas = canvasAndContext.canvas;
      let { width, height } = canvas;
      let bucket = this._buckets.get(canvasPoolBucketKey(width, height));
      if (bucket) {
        canvasAndContext.context.resetTransform();
        canvasAndContext.context.clearRect(0, 0, width, height);
        bucket.push(canvasAndContext);
      }
    }
    setScreenSize(id, pixelWidth, pixelHeight) {
      if (this._screens.set(id, pixelWidth, pixelHeight)) {
        this._pruneScreenCanvases();
      }
    }
    removeScreen(id) {
      if (this._screens.remove(id)) {
        this._pruneScreenCanvases();
      }
    }
    clear() {
      this._buckets.clear();
    }
    _pruneScreenCanvases() {
      for (let [key] of this._buckets) {
        let width = key >>> 17;
        let height = (key >>> 2) & 32767;
        if (!(
          (isPow2(width) || this._screens.hasWidth(width)) &&
          (isPow2(height) || this._screens.hasHeight(height))
        )) {
          this._buckets.delete(key);
        }
      }
    }
  };
  CanvasPool = new CanvasPoolClass();
  GlobalResourceRegistry.register(CanvasPool);
});
