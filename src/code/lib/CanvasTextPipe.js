var CanvasTextPipe = class {
  static {
    __name(this, "CanvasTextPipe");
  }
  constructor(renderer) {
    this._renderer = renderer;
    renderer.runners.resolutionChange.add(this);
    renderer.runners.contextChange.add(this);
    this._managedTexts = new GCManagedHash({
      renderer,
      type: "renderable",
      onUnload: this.onTextUnload.bind(this),
      name: "canvasText",
    });
  }
  resolutionChange() {
    for (let e in this._managedTexts.items) {
      let t = this._managedTexts.items[e];
      if (t?._autoResolution) {
        t.onViewUpdate();
      }
    }
  }
  contextChange() {
    for (let e in this._managedTexts.items) this._managedTexts.items[e]?.unload();
  }
  validateRenderable(e) {
    let t = this._getGpuText(e);
    let styleKey = e.styleKey;
    return t.currentKey !== styleKey ? true : e._didTextUpdate;
  }
  addRenderable(e, t) {
    let r = this._getGpuText(e);
    if (e._didTextUpdate || r.currentKey !== e.styleKey) {
      let a = e._autoResolution ? this._renderer.resolution : e.resolution;
      if (r.currentKey !== e.styleKey || e._resolution !== a) {
        this._updateGpuText(e);
      }
      e._didTextUpdate = false;
      updateTextBounds(r, e);
    }
    this._renderer.renderPipes.batch.addToBatch(r, t);
  }
  updateRenderable(e) {
    let t = this._getGpuText(e);
    t._batcher.updateElement(t);
  }
  _updateGpuText(e) {
    let t = this._getGpuText(e);
    if (t.texture) {
      this._renderer.canvasText.decreaseReferenceCount(t.currentKey);
    }
    e._resolution = e._autoResolution ? this._renderer.resolution : e.resolution;
    t.texture = this._renderer.canvasText.getManagedTexture(e);
    t.currentKey = e.styleKey;
  }
  _getGpuText(e) {
    return e._gpuData[this._renderer.uid] || this.initGpuText(e);
  }
  initGpuText(e) {
    let batchableText = new BatchableText();
    batchableText.currentKey = "--";
    batchableText.renderable = e;
    batchableText.transform = e.groupTransform;
    batchableText.bounds = { minX: 0, maxX: 1, minY: 0, maxY: 0 };
    batchableText.roundPixels = this._renderer._roundPixels | e._roundPixels;
    e._gpuData[this._renderer.uid] = batchableText;
    this._managedTexts.add(e);
    return batchableText;
  }
  onTextUnload(event) {
    let t = event._gpuData[this._renderer.uid];
    if (!t) return;
    let { canvasText: renderer } = this._renderer;
    if (renderer.getReferenceCount(t.currentKey) > 0) {
      renderer.decreaseReferenceCount(t.currentKey);
    } else {
      if (t.texture) {
        renderer.returnTexture(t.texture);
      }
    }
  }
  destroy() {
    this._managedTexts.destroy();
    this._renderer = null;
  }
};
CanvasTextPipe.extension = {
  type: [ExtensionType.WebGLPipes, ExtensionType.WebGPUPipes, ExtensionType.CanvasPipes],
  name: "text",
};
initExtensions();
initTexturePool();
initDeprecation();
initTextStyle();
initGetPo2TextureFromSource();
