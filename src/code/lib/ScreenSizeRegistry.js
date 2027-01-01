function sortedUnique(i) {
  return i.filter((e, t) => i.indexOf(e) === t).sort((e, t) => e - t);
}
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
      this._logicalWidths = [];
      this._logicalHeights = [];
    }
    get size() {
      return this._screenSizes.size;
    }
    set(key, pixelWidth, pixelHeight, a = 1) {
      let existing = this._screenSizes.get(key);
      return existing &&
        existing.pixelWidth === pixelWidth &&
        existing.pixelHeight === pixelHeight &&
        existing.resolution === a
        ? false
        : (this._screenSizes.set(key, { pixelWidth, pixelHeight, resolution: a }), this._update(), true);
    }
    remove(key) {
      return this._screenSizes.delete(key) ? (this._update(), true) : false;
    }
    getFittingWidth(width, t = 1) {
      return this._getFittingAxis(width, t, this._widths, this._logicalWidths);
    }
    getFittingHeight(height, t = 1) {
      return this._getFittingAxis(height, t, this._heights, this._logicalHeights);
    }
    hasWidth(width) {
      return this._widths.includes(width);
    }
    hasHeight(height) {
      return this._heights.includes(height);
    }
    _getFittingAxis(size, sizes, r, a) {
      let n;
      for (let i = 0; i < r.length; i++)
        if (r[i] >= size) {
          n = r[i];
          break;
        }
      for (let i = 0; i < a.length; i++) {
        let d = Math.ceil(a[i] * sizes - 1e-6);
        if (d >= size) return n === void 0 ? d : Math.min(n, d);
      }
      return n;
    }
    _update() {
      let e = [...this._screenSizes.values()];
      this._widths = sortedUnique(e.map((screenSize) => screenSize.pixelWidth));
      this._heights = sortedUnique(e.map((first) => first.pixelHeight));
      this._logicalWidths = sortedUnique(e.map((screenSize) => screenSize.pixelWidth / screenSize.resolution));
      this._logicalHeights = sortedUnique(e.map((first) => first.pixelHeight / first.resolution));
    }
  };
  __name(sortedUnique, "sortedUnique");
});
