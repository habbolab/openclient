var ViewContainer;
var initViewContainer = __esm(() => {
  "use strict";

  initBounds();
  initContainer();
  ViewContainer = class extends Container {
    static {
      __name(this, "ViewContainer");
    }
    constructor(options) {
      super(options);
      this.canBundle = true;
      this.allowChildren = false;
      this._roundPixels = 0;
      this._lastUsed = -1;
      this._gpuData = Object.create(null);
      this.autoGarbageCollect = true;
      this._gcLastUsed = -1;
      this._bounds = new Bounds(0, 1, 0, 0);
      this._boundsDirty = true;
      this.autoGarbageCollect = options.autoGarbageCollect ?? true;
    }
    get bounds() {
      return this._boundsDirty ? (this.updateBounds(), (this._boundsDirty = false), this._bounds) : this._bounds;
    }
    get roundPixels() {
      return !!this._roundPixels;
    }
    set roundPixels(value) {
      this._roundPixels = value ? 1 : 0;
    }
    containsPoint(point) {
      let bounds = this.bounds;
      let { x, y } = point;
      return x >= bounds.minX && x <= bounds.maxX && y >= bounds.minY && y <= bounds.maxY;
    }
    onViewUpdate() {
      this._didViewChangeTick++;
      this._boundsDirty = true;
      if (this.didViewUpdate) return;
      this.didViewUpdate = true;
      let renderGroup = this.renderGroup || this.parentRenderGroup;
      if (renderGroup) {
        renderGroup.onChildViewUpdate(this);
      }
    }
    unload() {
      this.emit("unload", this);
      for (let key in this._gpuData) this._gpuData[key]?.destroy();
      this._gpuData = Object.create(null);
      this.onViewUpdate();
    }
    destroy(options) {
      this.unload();
      super.destroy(options);
      this._bounds = null;
    }
    collectRenderablesSimple(instructionSet, renderer, currentLayer) {
      let { renderPipes } = renderer;
      renderPipes.blendMode.pushBlendMode(this, this.groupBlendMode, instructionSet);
      let pipe = renderPipes[this.renderPipeId];
      if (pipe?.addRenderable) {
        pipe.addRenderable(this, instructionSet);
      }
      this.didViewUpdate = false;
      let children = this.children;
      let length = children.length;
      for (let i = 0; i < length; i++) children[i].collectRenderables(instructionSet, renderer, currentLayer);
      renderPipes.blendMode.popBlendMode(instructionSet);
    }
  };
});
