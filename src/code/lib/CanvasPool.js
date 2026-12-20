function canvasPoolBucketKey(i, e) {
  return (i << 17) + (e << 2);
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
    constructor(e) {
      this._buckets = new Map();
      this._screens = new ScreenSizeRegistry();
      this._enableFullScreen = false;
      this.canvasOptions = e || {};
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
    _createCanvasAndContext(e, t) {
      let canvas = DOMAdapter.get().createCanvas();
      canvas.width = e;
      canvas.height = t;
      let context = canvas.getContext("2d");
      return { canvas, context };
    }
    getOptimalCanvasAndContext(e, t, r = 1) {
      let { width: optimalSize, height: optimalSize2 } = this.getOptimalSize(e, t, r);
      if (optimalSize > maxCanvasPoolKeySize || optimalSize2 > maxCanvasPoolKeySize) {
        warn(
          `CanvasPool: ${optimalSize}x${optimalSize2} is larger than the ${maxCanvasPoolKeySize}px pool key limit, canvases of this size may be pooled together`,
        );
      }
      let o = canvasPoolBucketKey(optimalSize, optimalSize2);
      let d = this._buckets.get(o);
      if (!d) {
        d = [];
        this._buckets.set(o, d);
      }
      let c = d.pop();
      if (!c) {
        c = this._createCanvasAndContext(optimalSize, optimalSize2);
      }
      return c;
    }
    getOptimalSize(e, t, r = 1) {
      let a = Math.ceil(e * r - 1e-6);
      let s = Math.ceil(t * r - 1e-6);
      let o = nextPow2(a);
      let fittingWidth = this._screens.getFittingWidth(a);
      let c = nextPow2(s);
      let fittingHeight = this._screens.getFittingHeight(s);
      return {
        width: fittingWidth !== void 0 ? Math.min(fittingWidth, o) : o,
        height: fittingHeight !== void 0 ? Math.min(fittingHeight, c) : c,
      };
    }
    returnCanvasAndContext(e) {
      let canvas = e.canvas;
      let { width: r, height: a } = canvas;
      let s = this._buckets.get(canvasPoolBucketKey(r, a));
      if (s) {
        e.context.resetTransform();
        e.context.clearRect(0, 0, r, a);
        s.push(e);
      }
    }
    setScreenSize(e, t, r) {
      if (this._screens.set(e, t, r)) {
        this._pruneScreenCanvases();
      }
    }
    removeScreen(e) {
      if (this._screens.remove(e)) {
        this._pruneScreenCanvases();
      }
    }
    clear() {
      this._buckets.clear();
    }
    _pruneScreenCanvases() {
      for (let [e] of this._buckets) {
        let t = e >>> 17;
        let r = (e >>> 2) & 32767;
        if (!((isPow2(t) || this._screens.hasWidth(t)) && (isPow2(r) || this._screens.hasHeight(r)))) {
          this._buckets.delete(e);
        }
      }
    }
  };
  CanvasPool = new CanvasPoolClass();
  GlobalResourceRegistry.register(CanvasPool);
});
