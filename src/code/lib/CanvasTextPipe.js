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
    for (let uid in this._managedTexts.items) {
      let text = this._managedTexts.items[uid];
      if (text?._autoResolution) {
        text.onViewUpdate();
      }
    }
  }
  contextChange() {
    for (let uid in this._managedTexts.items) this._managedTexts.items[uid]?.unload();
  }
  validateRenderable(text) {
    let gpuText = this._getGpuText(text);
    let styleKey = text.styleKey;
    return gpuText.currentKey !== styleKey ? true : text._didTextUpdate;
  }
  addRenderable(text, instructionSet) {
    let gpuText = this._getGpuText(text);
    if (text._didTextUpdate || gpuText.currentKey !== text.styleKey) {
      let resolution = text._autoResolution ? this._renderer.resolution : text.resolution;
      if (gpuText.currentKey !== text.styleKey || text._resolution !== resolution) {
        this._updateGpuText(text);
      }
      text._didTextUpdate = false;
      updateTextBounds(gpuText, text);
    }
    this._renderer.renderPipes.batch.addToBatch(gpuText, instructionSet);
  }
  updateRenderable(text) {
    let gpuText = this._getGpuText(text);
    gpuText._batcher.updateElement(gpuText);
  }
  _updateGpuText(text) {
    let gpuText = this._getGpuText(text);
    if (gpuText.texture) {
      this._renderer.canvasText.decreaseReferenceCount(gpuText.currentKey);
    }
    text._resolution = text._autoResolution ? this._renderer.resolution : text.resolution;
    gpuText.texture = this._renderer.canvasText.getManagedTexture(text);
    gpuText.currentKey = text.styleKey;
  }
  _getGpuText(text) {
    return text._gpuData[this._renderer.uid] || this.initGpuText(text);
  }
  initGpuText(text) {
    let batchableText = new BatchableText();
    batchableText.currentKey = "--";
    batchableText.renderable = text;
    batchableText.transform = text.groupTransform;
    batchableText.bounds = { minX: 0, maxX: 1, minY: 0, maxY: 0 };
    batchableText.roundPixels = this._renderer._roundPixels | text._roundPixels;
    text._gpuData[this._renderer.uid] = batchableText;
    this._managedTexts.add(text);
    return batchableText;
  }
  onTextUnload(event) {
    let gpuText = event._gpuData[this._renderer.uid];
    if (!gpuText) return;
    let { canvasText: renderer } = this._renderer;
    if (renderer.getReferenceCount(gpuText.currentKey) > 0) {
      renderer.decreaseReferenceCount(gpuText.currentKey);
    } else {
      if (gpuText.texture) {
        renderer.returnTexture(gpuText.texture);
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
