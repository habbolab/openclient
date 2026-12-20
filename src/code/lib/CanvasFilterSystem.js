function isCanvasFilterCapable(filter) {
  return typeof filter.getCanvasFilterString == "function";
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
    push(instruction) {
      let frame = this._pushFilterFrame();
      let filters = instruction.filterEffect.filters;
      frame.skip = false;
      frame.useClip = false;
      frame.filters = filters;
      frame.container = instruction.container;
      frame.cssFilterString = "";
      if (filters.every((currentFilter) => !currentFilter.enabled)) {
        frame.skip = true;
        return;
      }
      let cssFilters = [];
      let filterAlpha = 1;
      for (let currentFilter of filters) {
        if (!currentFilter.enabled) continue;
        if (!isCanvasFilterCapable(currentFilter)) {
          this._warnUnsupportedFilter(currentFilter);
          continue;
        }
        let canvasFilterString = currentFilter.getCanvasFilterString();
        if (canvasFilterString === null) {
          this._warnUnsupportedFilter(currentFilter);
          continue;
        }
        if (canvasFilterString) {
          cssFilters.push(canvasFilterString);
        }
      }
      if (cssFilters.length === 0 && filterAlpha === 1) {
        frame.skip = true;
        return;
      }
      frame.cssFilterString = cssFilters.join(" ");
      this._calculateFilterArea(instruction, frame.bounds);
      frame.useClip = !!instruction.filterEffect.filterArea;
      let activeContext = this.renderer.canvasContext.activeContext;
      let filter = activeContext.filter || "none";
      this._savedStates.push({ filter, alphaMultiplier: this._alphaMultiplier });
      if (
        frame.useClip &&
        Number.isFinite(frame.bounds.width) &&
        Number.isFinite(frame.bounds.height) &&
        frame.bounds.width > 0 &&
        frame.bounds.height > 0
      ) {
        let activeResolution = this.renderer.canvasContext.activeResolution || 1;
        activeContext.save();
        activeContext.setTransform(1, 0, 0, 1, 0, 0);
        activeContext.beginPath();
        activeContext.rect(
          frame.bounds.x * activeResolution,
          frame.bounds.y * activeResolution,
          frame.bounds.width * activeResolution,
          frame.bounds.height * activeResolution,
        );
        activeContext.clip();
      } else frame.useClip = false;
      if (filterAlpha !== 1) {
        this._alphaMultiplier *= filterAlpha;
      }
      if (frame.cssFilterString) {
        activeContext.filter = filter !== "none" ? `${filter} ${frame.cssFilterString}` : frame.cssFilterString;
      }
    }
    pop() {
      let frame = this._popFilterFrame();
      if (frame.skip) return;
      let savedState = this._savedStates.pop();
      if (!savedState) return;
      let activeContext = this.renderer.canvasContext.activeContext;
      if (frame.useClip) {
        activeContext.restore();
      } else {
        activeContext.filter = savedState.filter;
      }
      this._alphaMultiplier = savedState.alphaMultiplier;
    }
    generateFilteredTexture({ texture, filters }) {
      if (!filters?.length || filters.every((currentFilter) => !currentFilter.enabled)) return texture;
      let cssFilters = [];
      let alpha = 1;
      for (let currentFilter of filters) {
        if (!currentFilter.enabled) continue;
        if (!isCanvasFilterCapable(currentFilter)) {
          this._warnUnsupportedFilter(currentFilter);
          continue;
        }
        let canvasFilterString = currentFilter.getCanvasFilterString();
        if (canvasFilterString === null) {
          this._warnUnsupportedFilter(currentFilter);
          continue;
        }
        if (canvasFilterString) {
          cssFilters.push(canvasFilterString);
        }
      }
      if (cssFilters.length === 0 && alpha === 1) return texture;
      let canvasSource = canvasUtils.getCanvasSource(texture);
      if (!canvasSource) return texture;
      let frame = texture.frame;
      let resolution = texture.source._resolution ?? texture.source.resolution ?? 1;
      let width = frame.width;
      let height = frame.height;
      let optimalCanvasAndContext = CanvasPool.getOptimalCanvasAndContext(width, height, resolution);
      let { canvas, context } = optimalCanvasAndContext;
      context.setTransform(1, 0, 0, 1, 0, 0);
      context.clearRect(0, 0, canvas.width, canvas.height);
      if (cssFilters.length) {
        context.filter = cssFilters.join(" ");
      }
      if (alpha !== 1) {
        context.globalAlpha = alpha;
      }
      let sourceX = frame.x * resolution;
      let sourceY = frame.y * resolution;
      let sourceWidth = width * resolution;
      let sourceHeight = height * resolution;
      context.drawImage(canvasSource, sourceX, sourceY, sourceWidth, sourceHeight, 0, 0, sourceWidth, sourceHeight);
      context.filter = "none";
      context.globalAlpha = 1;
      return getPo2TextureFromSource(canvas, width, height, resolution);
    }
    _calculateFilterArea(instruction, bounds) {
      if (instruction.renderables) {
        getGlobalRenderableBounds(instruction.renderables, bounds);
      } else {
        if (instruction.filterEffect.filterArea) {
          bounds.clear();
          bounds.addRect(instruction.filterEffect.filterArea);
          bounds.applyMatrix(instruction.container.worldTransform);
        } else {
          instruction.container.getFastGlobalBounds(true, bounds);
        }
      }
      if (instruction.container) {
        let cacheToLocalTransform = (instruction.container.renderGroup || instruction.container.parentRenderGroup)
          ?.cacheToLocalTransform;
        if (cacheToLocalTransform) {
          bounds.applyMatrix(cacheToLocalTransform);
        }
      }
    }
    _warnUnsupportedFilter(filter) {
      let name = filter?.constructor?.name || "Filter";
      if (!this._warnedFilterTypes.has(name)) {
        this._warnedFilterTypes.add(name);
        console.warn(`CanvasRenderer: filter "${name}" is not supported in Canvas2D and will be skipped.`);
      }
    }
    get alphaMultiplier() {
      return this._alphaMultiplier;
    }
    _pushFilterFrame() {
      let frame = this._filterStack[this._filterStackIndex];
      if (!frame) {
        frame = this._filterStack[this._filterStackIndex] = new CanvasFilterFrame();
      }
      this._filterStackIndex++;
      return frame;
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
