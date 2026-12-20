function isCanvasFilterCapable(i) {
  return typeof i.getCanvasFilterString == "function";
}
var CanvasFilterFrame;
var CanvasFilterSystem;
var initCanvasFilterSystem = __esm(() => {
  "use strict";

  initExtensions();
  initCanvasUtils();
  initCanvasPool();
  initBounds();
  initGetGlobalRenderableBounds();
  initGetPo2TextureFromSource();
  __name(isCanvasFilterCapable, "isCanvasFilterCapable");
  CanvasFilterFrame = class {
    static {
      __name(this, "CanvasFilterFrame");
    }
    constructor() {
      this.skip = false;
      this.useClip = false;
      this.filters = null;
      this.container = null;
      this.bounds = new Bounds();
      this.cssFilterString = "";
    }
  };
  CanvasFilterSystem = class {
    static {
      __name(this, "CanvasFilterSystem");
    }
    constructor(renderer) {
      this._filterStack = [];
      this._filterStackIndex = 0;
      this._savedStates = [];
      this._alphaMultiplier = 1;
      this._warnedFilterTypes = new Set();
      this.renderer = renderer;
    }
    push(e) {
      let t = this._pushFilterFrame();
      let filters = e.filterEffect.filters;
      t.skip = false;
      t.useClip = false;
      t.filters = filters;
      t.container = e.container;
      t.cssFilterString = "";
      if (filters.every((c) => !c.enabled)) {
        t.skip = true;
        return;
      }
      let a = [];
      let s = 1;
      for (let c of filters) {
        if (!c.enabled) continue;
        if (!isCanvasFilterCapable(c)) {
          this._warnUnsupportedFilter(c);
          continue;
        }
        let canvasFilterString = c.getCanvasFilterString();
        if (canvasFilterString === null) {
          this._warnUnsupportedFilter(c);
          continue;
        }
        if (canvasFilterString) {
          a.push(canvasFilterString);
        }
      }
      if (a.length === 0 && s === 1) {
        t.skip = true;
        return;
      }
      t.cssFilterString = a.join(" ");
      this._calculateFilterArea(e, t.bounds);
      t.useClip = !!e.filterEffect.filterArea;
      let activeContext = this.renderer.canvasContext.activeContext;
      let filter = activeContext.filter || "none";
      this._savedStates.push({ filter, alphaMultiplier: this._alphaMultiplier });
      if (
        t.useClip &&
        Number.isFinite(t.bounds.width) &&
        Number.isFinite(t.bounds.height) &&
        t.bounds.width > 0 &&
        t.bounds.height > 0
      ) {
        let activeResolution = this.renderer.canvasContext.activeResolution || 1;
        activeContext.save();
        activeContext.setTransform(1, 0, 0, 1, 0, 0);
        activeContext.beginPath();
        activeContext.rect(
          t.bounds.x * activeResolution,
          t.bounds.y * activeResolution,
          t.bounds.width * activeResolution,
          t.bounds.height * activeResolution,
        );
        activeContext.clip();
      } else t.useClip = false;
      if (s !== 1) {
        this._alphaMultiplier *= s;
      }
      if (t.cssFilterString) {
        activeContext.filter = filter !== "none" ? `${filter} ${t.cssFilterString}` : t.cssFilterString;
      }
    }
    pop() {
      let e = this._popFilterFrame();
      if (e.skip) return;
      let t = this._savedStates.pop();
      if (!t) return;
      let activeContext = this.renderer.canvasContext.activeContext;
      if (e.useClip) {
        activeContext.restore();
      } else {
        activeContext.filter = t.filter;
      }
      this._alphaMultiplier = t.alphaMultiplier;
    }
    generateFilteredTexture({ texture: e, filters: t }) {
      if (!t?.length || t.every((w) => !w.enabled)) return e;
      let r = [];
      let a = 1;
      for (let w of t) {
        if (!w.enabled) continue;
        if (!isCanvasFilterCapable(w)) {
          this._warnUnsupportedFilter(w);
          continue;
        }
        let canvasFilterString = w.getCanvasFilterString();
        if (canvasFilterString === null) {
          this._warnUnsupportedFilter(w);
          continue;
        }
        if (canvasFilterString) {
          r.push(canvasFilterString);
        }
      }
      if (r.length === 0 && a === 1) return e;
      let canvasSource = canvasUtils.getCanvasSource(e);
      if (!canvasSource) return e;
      let frame = e.frame;
      let resolution = e.source._resolution ?? e.source.resolution ?? 1;
      let width = frame.width;
      let height = frame.height;
      let optimalCanvasAndContext = CanvasPool.getOptimalCanvasAndContext(width, height, resolution);
      let { canvas: b, context: _ } = optimalCanvasAndContext;
      _.setTransform(1, 0, 0, 1, 0, 0);
      _.clearRect(0, 0, b.width, b.height);
      if (r.length) {
        _.filter = r.join(" ");
      }
      if (a !== 1) {
        _.globalAlpha = a;
      }
      let u = frame.x * resolution;
      let p = frame.y * resolution;
      let m = width * resolution;
      let v = height * resolution;
      _.drawImage(canvasSource, u, p, m, v, 0, 0, m, v);
      _.filter = "none";
      _.globalAlpha = 1;
      return getPo2TextureFromSource(b, width, height, resolution);
    }
    _calculateFilterArea(e, t) {
      if (e.renderables) {
        getGlobalRenderableBounds(e.renderables, t);
      } else {
        if (e.filterEffect.filterArea) {
          t.clear();
          t.addRect(e.filterEffect.filterArea);
          t.applyMatrix(e.container.worldTransform);
        } else {
          e.container.getFastGlobalBounds(true, t);
        }
      }
      if (e.container) {
        let cacheToLocalTransform = (e.container.renderGroup || e.container.parentRenderGroup)?.cacheToLocalTransform;
        if (cacheToLocalTransform) {
          t.applyMatrix(cacheToLocalTransform);
        }
      }
    }
    _warnUnsupportedFilter(e) {
      let name = e?.constructor?.name || "Filter";
      if (!this._warnedFilterTypes.has(name)) {
        this._warnedFilterTypes.add(name);
        console.warn(`CanvasRenderer: filter "${name}" is not supported in Canvas2D and will be skipped.`);
      }
    }
    get alphaMultiplier() {
      return this._alphaMultiplier;
    }
    _pushFilterFrame() {
      let e = this._filterStack[this._filterStackIndex];
      if (!e) {
        e = this._filterStack[this._filterStackIndex] = new CanvasFilterFrame();
      }
      this._filterStackIndex++;
      return e;
    }
    _popFilterFrame() {
      return this._filterStackIndex <= 0
        ? this._filterStack[0]
        : (this._filterStackIndex--, this._filterStack[this._filterStackIndex]);
    }
    destroy() {
      this._filterStack = null;
      this._savedStates = null;
      this._warnedFilterTypes = null;
      this._alphaMultiplier = 1;
    }
  };
  CanvasFilterSystem.extension = { type: [ExtensionType.CanvasSystem], name: "filter" };
});
