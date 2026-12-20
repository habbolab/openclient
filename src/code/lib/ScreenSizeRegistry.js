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
    set(key, pixelWidth, pixelHeight) {
      let existing = this._screenSizes.get(key);
      return existing && existing.pixelWidth === pixelWidth && existing.pixelHeight === pixelHeight
        ? false
        : (this._screenSizes.set(key, { pixelWidth, pixelHeight }), this._update(), true);
    }
    remove(key) {
      return this._screenSizes.delete(key) ? (this._update(), true) : false;
    }
    getFittingWidth(width) {
      return this._getFittingAxis(width, this._widths);
    }
    getFittingHeight(height) {
      return this._getFittingAxis(height, this._heights);
    }
    hasWidth(width) {
      return this._widths.includes(width);
    }
    hasHeight(height) {
      return this._heights.includes(height);
    }
    _getFittingAxis(size, sizes) {
      for (let i = 0; i < sizes.length; i++) {
        let candidate = sizes[i];
        if (candidate >= size) return candidate;
      }
    }
    _update() {
      this._widths = [...this._screenSizes.values()]
        .map((screenSize) => screenSize.pixelWidth)
        .filter((value, index, array) => array.indexOf(value) === index)
        .sort((first, second) => first - second);
      this._heights = [...this._screenSizes.values()]
        .map((screenSize) => screenSize.pixelHeight)
        .filter((value, index, array) => array.indexOf(value) === index)
        .sort((first, second) => first - second);
    }
  };
});
