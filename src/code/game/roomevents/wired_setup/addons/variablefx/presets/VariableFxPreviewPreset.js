var VariableFxPreviewPreset = class VariableFxPreviewPreset extends WiredUIPreset {
  static {
    __name(this, "VariableFxPreviewPreset");
  }
  static PREVIEW_WIDTH = 280;
  static PREVIEW_HEIGHT = 96;
  static PREVIEW_ANIMATION_INTERVAL_MS = 16;
  static PREVIEW_ZOOM = 2;
  _bitmapViewPreset;
  _previewStatus;
  _visualizer = null;
  _assetProvider = null;
  _rendererRegistry = null;
  _animationTimer = null;
  _zoom = 1;
  setupPreset() {
    this._bitmapViewPreset = this._presetManager.createBitmapViewPreset(true);
    this._bitmapViewPreset.setBitmapSize(VariableFxPreviewPreset.PREVIEW_WIDTH, VariableFxPreviewPreset.PREVIEW_HEIGHT);
    this._bitmapViewPreset.bitmapWindow.fitSizeToContents = false;
    this._bitmapViewPreset.bitmapWindow.disposesBitmap = false;
    this._previewStatus = new VariableFxPreviewStatus();
    this._animationTimer = new Timer(VariableFxPreviewPreset.PREVIEW_ANIMATION_INTERVAL_MS);
    this._animationTimer.addEventListener(TimerEvent.TIMER, this.onAnimationTimer);
  }
  get zoom() {
    return this._zoom;
  }
  init(e) {
    this.ensureVisualizerDependencies();
    this.refresh(e);
  }
  randomize(e) {
    let t = getTimer();
    this._previewStatus.randomize(e);
    this.ensureVisualizerDependencies();
    if (this._visualizer == null) {
      this._visualizer = new VariableFxVisualizer(
        e.toRuntimeConfig(),
        this._previewStatus.toStatusData(e),
        t,
        this._assetProvider,
        this._rendererRegistry,
      );
      this.renderCurrentFrame(t, true);
    } else {
      this._visualizer.updateData(this._previewStatus.toStatusData(e), t);
      this.renderCurrentFrame(t);
    }
    this.startAnimation();
  }
  refresh(e) {
    let t = getTimer();
    this.ensureVisualizerDependencies();
    this.disposeVisualizer();
    this._visualizer = new VariableFxVisualizer(
      e.toRuntimeConfig(),
      this._previewStatus.toStatusData(e),
      t,
      this._assetProvider,
      this._rendererRegistry,
    );
    this.renderCurrentFrame(t, true);
    this.startAnimation();
  }
  renderCurrentFrame(e, t = false) {
    if (this._visualizer == null) {
      this.updatePreviewScale(null);
      this._bitmapViewPreset.bitmapWindow.bitmap = null;
      return false;
    }
    let r = this._visualizer.update(e);
    let a = this._visualizer.frame;
    if (t) {
      this.updatePreviewScale(a);
    }
    return !r && this._bitmapViewPreset.bitmapWindow.bitmap === a.bitmapData
      ? false
      : ((this._bitmapViewPreset.bitmapWindow.bitmap = a.bitmapData), r);
  }
  updatePreviewScale(e) {
    let t = 1;
    if (
      e?.bitmapData != null &&
      e.width * VariableFxPreviewPreset.PREVIEW_ZOOM <= VariableFxPreviewPreset.PREVIEW_WIDTH &&
      e.height * VariableFxPreviewPreset.PREVIEW_ZOOM <= VariableFxPreviewPreset.PREVIEW_HEIGHT
    ) {
      t = VariableFxPreviewPreset.PREVIEW_ZOOM;
    }
    this._bitmapViewPreset.bitmapWindow.zoomX = t;
    this._bitmapViewPreset.bitmapWindow.zoomY = t;
    this._zoom = t;
  }
  startAnimation() {
    if (this._animationTimer != null && !this._animationTimer.running) {
      this._animationTimer.start();
    }
  }
  stopAnimation() {
    if (this._animationTimer?.running) {
      this._animationTimer.stop();
    }
  }
  onAnimationTimer = __name((e) => {
    if (this._visualizer == null) {
      this.stopAnimation();
      return;
    }
    this.renderCurrentFrame(getTimer());
  }, "onAnimationTimer");
  ensureVisualizerDependencies() {
    this._assetProvider ??= this._roomEvents.variableFxAssetProvider;
    this._rendererRegistry ??= this._roomEvents.variableFxRendererRegistry;
  }
  disposeVisualizer() {
    this._visualizer?.dispose();
    this._visualizer = null;
  }
  get window() {
    return this._bitmapViewPreset.window;
  }
  resizeToWidth(e) {
    super.resizeToWidth(e);
    this._bitmapViewPreset.resizeToWidth(e);
  }
  hasStaticWidth() {
    return true;
  }
  get staticWidth() {
    return VariableFxPreviewPreset.PREVIEW_WIDTH;
  }
  get childPresets() {
    return [this._bitmapViewPreset];
  }
  dispose() {
    if (!this.disposed) {
      this._bitmapViewPreset.bitmapWindow.bitmap = null;
      this.disposeVisualizer();
      this.stopAnimation();
      this._animationTimer?.removeEventListener(TimerEvent.TIMER, this.onAnimationTimer);
      super.dispose();
      this._bitmapViewPreset = null;
      this._previewStatus = null;
      this._animationTimer = null;
      this._assetProvider = null;
      this._rendererRegistry = null;
    }
  }
};
