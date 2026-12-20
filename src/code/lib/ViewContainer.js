var ViewContainer;
var initViewContainer = __esm(() => {
  "use strict";

  initBounds();
  initContainer();
  ViewContainer = class extends Container {
    static {
      __name(this, "ViewContainer");
    }
    constructor(e) {
      super(e);
      this.canBundle = true;
      this.allowChildren = false;
      this._roundPixels = 0;
      this._lastUsed = -1;
      this._gpuData = Object.create(null);
      this.autoGarbageCollect = true;
      this._gcLastUsed = -1;
      this._bounds = new Bounds(0, 1, 0, 0);
      this._boundsDirty = true;
      this.autoGarbageCollect = e.autoGarbageCollect ?? true;
    }
    get bounds() {
      return this._boundsDirty ? (this.updateBounds(), (this._boundsDirty = false), this._bounds) : this._bounds;
    }
    get roundPixels() {
      return !!this._roundPixels;
    }
    set roundPixels(e) {
      this._roundPixels = e ? 1 : 0;
    }
    containsPoint(e) {
      let bounds = this.bounds;
      let { x: r, y: a } = e;
      return r >= bounds.minX && r <= bounds.maxX && a >= bounds.minY && a <= bounds.maxY;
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
      for (let e in this._gpuData) this._gpuData[e]?.destroy();
      this._gpuData = Object.create(null);
      this.onViewUpdate();
    }
    destroy(e) {
      this.unload();
      super.destroy(e);
      this._bounds = null;
    }
    collectRenderablesSimple(e, t, r) {
      let { renderPipes: a } = t;
      a.blendMode.pushBlendMode(this, this.groupBlendMode, e);
      let o = a[this.renderPipeId];
      if (o?.addRenderable) {
        o.addRenderable(this, e);
      }
      this.didViewUpdate = false;
      let children = this.children;
      let length = children.length;
      for (let i = 0; i < length; i++) children[i].collectRenderables(e, t, r);
      a.blendMode.popBlendMode(e);
    }
  };
});
