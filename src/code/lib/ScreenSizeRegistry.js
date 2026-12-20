var ScreenSizeRegistry;
var initScreenSizeRegistry = __esm(() => {
  "use strict";

  ScreenSizeRegistry = class {
    static {
      __name(this, "ScreenSizeRegistry");
    }
    constructor() {
      this._screenSizes = new Map();
      this._widths = [];
      this._heights = [];
    }
    get size() {
      return this._screenSizes.size;
    }
    set(e, t, r) {
      let a = this._screenSizes.get(e);
      return a && a.pixelWidth === t && a.pixelHeight === r
        ? false
        : (this._screenSizes.set(e, { pixelWidth: t, pixelHeight: r }), this._update(), true);
    }
    remove(e) {
      return this._screenSizes.delete(e) ? (this._update(), true) : false;
    }
    getFittingWidth(e) {
      return this._getFittingAxis(e, this._widths);
    }
    getFittingHeight(e) {
      return this._getFittingAxis(e, this._heights);
    }
    hasWidth(width) {
      return this._widths.includes(width);
    }
    hasHeight(height) {
      return this._heights.includes(height);
    }
    _getFittingAxis(e, t) {
      for (let i = 0; i < t.length; i++) {
        let a = t[i];
        if (a >= e) return a;
      }
    }
    _update() {
      this._widths = [...this._screenSizes.values()]
        .map((e) => e.pixelWidth)
        .filter((e, t, r) => r.indexOf(e) === t)
        .sort((e, t) => e - t);
      this._heights = [...this._screenSizes.values()]
        .map((e) => e.pixelHeight)
        .filter((e, t, r) => r.indexOf(e) === t)
        .sort((e, t) => e - t);
    }
  };
});
