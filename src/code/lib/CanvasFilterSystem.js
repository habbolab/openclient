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
    constructor(e) {
      this._filterStack = [];
      this._filterStackIndex = 0;
      this._savedStates = [];
      this._alphaMultiplier = 1;
      this._warnedFilterTypes = new Set();
      this.renderer = e;
    }
    push(e) {
      let t = this._pushFilterFrame();
      let r = e.filterEffect.filters;
      t.skip = false;
      t.useClip = false;
      t.filters = r;
      t.container = e.container;
      t.cssFilterString = "";
      if (r.every((c) => !c.enabled)) {
        t.skip = true;
        return;
      }
      let a = [];
      let s = 1;
      for (let c of r) {
        if (!c.enabled) continue;
        if (!isCanvasFilterCapable(c)) {
          this._warnUnsupportedFilter(c);
          continue;
        }
        let f = c.getCanvasFilterString();
        if (f === null) {
          this._warnUnsupportedFilter(c);
          continue;
        }
        if (f) {
          a.push(f);
        }
      }
      if (a.length === 0 && s === 1) {
        t.skip = true;
        return;
      }
      t.cssFilterString = a.join(" ");
      this._calculateFilterArea(e, t.bounds);
      t.useClip = !!e.filterEffect.filterArea;
      let o = this.renderer.canvasContext.activeContext;
      let d = o.filter || "none";
      this._savedStates.push({ filter: d, alphaMultiplier: this._alphaMultiplier });
      if (
        t.useClip &&
        Number.isFinite(t.bounds.width) &&
        Number.isFinite(t.bounds.height) &&
        t.bounds.width > 0 &&
        t.bounds.height > 0
      ) {
        let c = this.renderer.canvasContext.activeResolution || 1;
        o.save();
        o.setTransform(1, 0, 0, 1, 0, 0);
        o.beginPath();
        o.rect(t.bounds.x * c, t.bounds.y * c, t.bounds.width * c, t.bounds.height * c);
        o.clip();
      } else t.useClip = false;
      if (s !== 1) {
        this._alphaMultiplier *= s;
      }
      if (t.cssFilterString) {
        o.filter = d !== "none" ? `${d} ${t.cssFilterString}` : t.cssFilterString;
      }
    }
    pop() {
      let e = this._popFilterFrame();
      if (e.skip) return;
      let t = this._savedStates.pop();
      if (!t) return;
      let r = this.renderer.canvasContext.activeContext;
      if (e.useClip) {
        r.restore();
      } else {
        r.filter = t.filter;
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
        let I = w.getCanvasFilterString();
        if (I === null) {
          this._warnUnsupportedFilter(w);
          continue;
        }
        if (I) {
          r.push(I);
        }
      }
      if (r.length === 0 && a === 1) return e;
      let s = canvasUtils.getCanvasSource(e);
      if (!s) return e;
      let o = e.frame;
      let d = e.source._resolution ?? e.source.resolution ?? 1;
      let c = o.width;
      let f = o.height;
      let l = CanvasPool.getOptimalCanvasAndContext(c, f, d);
      let { canvas: b, context: _ } = l;
      _.setTransform(1, 0, 0, 1, 0, 0);
      _.clearRect(0, 0, b.width, b.height);
      if (r.length) {
        _.filter = r.join(" ");
      }
      if (a !== 1) {
        _.globalAlpha = a;
      }
      let u = o.x * d;
      let p = o.y * d;
      let m = c * d;
      let v = f * d;
      _.drawImage(s, u, p, m, v, 0, 0, m, v);
      _.filter = "none";
      _.globalAlpha = 1;
      return getPo2TextureFromSource(b, c, f, d);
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
        let a = (e.container.renderGroup || e.container.parentRenderGroup)?.cacheToLocalTransform;
        if (a) {
          t.applyMatrix(a);
        }
      }
    }
    _warnUnsupportedFilter(e) {
      let t = e?.constructor?.name || "Filter";
      if (!this._warnedFilterTypes.has(t)) {
        this._warnedFilterTypes.add(t);
        console.warn(`CanvasRenderer: filter "${t}" is not supported in Canvas2D and will be skipped.`);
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
