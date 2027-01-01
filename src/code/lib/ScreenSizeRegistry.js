function sortedUnique(values) {
  return values.filter((value, index) => values.indexOf(value) === index).sort((a, b) => a - b);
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
    set(key, pixelWidth, pixelHeight, resolution = 1) {
      let existing = this._screenSizes.get(key);
      return existing &&
        existing.pixelWidth === pixelWidth &&
        existing.pixelHeight === pixelHeight &&
        existing.resolution === resolution
        ? false
        : (this._screenSizes.set(key, { pixelWidth, pixelHeight, resolution }), this._update(), true);
    }
    remove(key) {
      return this._screenSizes.delete(key) ? (this._update(), true) : false;
    }
    getFittingWidth(width, resolution = 1) {
      return this._getFittingAxis(width, resolution, this._widths, this._logicalWidths);
    }
    getFittingHeight(height, resolution = 1) {
      return this._getFittingAxis(height, resolution, this._heights, this._logicalHeights);
    }
    hasWidth(width) {
      return this._widths.includes(width);
    }
    hasHeight(height) {
      return this._heights.includes(height);
    }
    _getFittingAxis(size, sizes, pixelSizes, logicalSizes) {
      let bestPixelSize;
      for (let i = 0; i < pixelSizes.length; i++)
        if (pixelSizes[i] >= size) {
          bestPixelSize = pixelSizes[i];
          break;
        }
      for (let i = 0; i < logicalSizes.length; i++) {
        let scaledSize = Math.ceil(logicalSizes[i] * sizes - 1e-6);
        if (scaledSize >= size) return bestPixelSize === void 0 ? scaledSize : Math.min(bestPixelSize, scaledSize);
      }
      return bestPixelSize;
    }
    _update() {
      let screenSizes = [...this._screenSizes.values()];
      this._widths = sortedUnique(screenSizes.map((screenSize) => screenSize.pixelWidth));
      this._heights = sortedUnique(screenSizes.map((first) => first.pixelHeight));
      this._logicalWidths = sortedUnique(
        screenSizes.map((screenSize) => screenSize.pixelWidth / screenSize.resolution),
      );
      this._logicalHeights = sortedUnique(screenSizes.map((first) => first.pixelHeight / first.resolution));
    }
  };
  __name(sortedUnique, "sortedUnique");
});
