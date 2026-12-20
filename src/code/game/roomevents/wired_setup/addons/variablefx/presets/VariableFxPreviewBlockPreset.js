var VariableFxPreviewBlockPreset = class VariableFxPreviewBlockPreset extends WiredUIPreset {
  static {
    __name(this, "VariableFxPreviewBlockPreset");
  }
  static HEIGHT = 112;
  static LABEL_LEFT = 6;
  static LABEL_TOP = 6;
  static ZOOM_RIGHT = 6;
  static BUTTON_RIGHT = 5;
  static BUTTON_BOTTOM = 5;
  _window;
  _previewPreset;
  _previewLabel;
  _zoomLabel;
  _randomizeButton;
  setupPreset(previewPreset, onRandomize) {
    this._previewPreset = previewPreset;
    let textParam = new TextParam(TextParam.MODE_MULTILINE, true);
    textParam.textColor = this._presetWiredStyle.softTextColor;
    let stretchTextParam = new TextParam(TextParam.MODE_STRETCH, false);
    stretchTextParam.textColor = this._presetWiredStyle.softTextColor;
    this._window = this._presetManager.createLayout("growing_container_view");
    this._previewLabel = this._presetManager.createText("${wiredfurni.params.variablefx.preview}", textParam);
    this._zoomLabel = this._presetManager.createText("", stretchTextParam);
    this._randomizeButton = this._presetManager.createAssetButtonPreset(
      "variablefx_randomize",
      "${wiredfurni.params.variablefx.preview.randomize}",
      onRandomize,
    );
    for (let childPreset of this.childPresets) this._window.addChild(childPreset.window);
  }
  refreshZoomLabel() {
    this._zoomLabel.text = this.localizations.getLocalizationWithParams(
      "wiredfurni.params.variablefx.preview.zoom",
      "zoom: %level%",
      "level",
      String(this._previewPreset.zoom),
    );
    this._zoomLabel.window.x = Math.max(
      6,
      this._window.width - this._zoomLabel.window.width - VariableFxPreviewBlockPreset.ZOOM_RIGHT,
    );
  }
  resizeToWidth(width) {
    super.resizeToWidth(width);
    this._window.width = width;
    this._window.height = VariableFxPreviewBlockPreset.HEIGHT;
    this._previewPreset.resizeToWidth(this._previewPreset.staticWidth);
    this._previewPreset.window.x = Math.max(0, ((width - this._previewPreset.staticWidth) / 2) | 0);
    this._previewPreset.window.y = Math.max(
      0,
      ((VariableFxPreviewBlockPreset.HEIGHT - this._previewPreset.window.height) / 2) | 0,
    );
    this._randomizeButton.resizeToWidth(this._randomizeButton.staticWidth);
    this._randomizeButton.window.x = Math.max(
      0,
      width - this._randomizeButton.window.width - VariableFxPreviewBlockPreset.BUTTON_RIGHT,
    );
    this._randomizeButton.window.y = Math.max(
      0,
      VariableFxPreviewBlockPreset.HEIGHT -
        this._randomizeButton.window.height -
        VariableFxPreviewBlockPreset.BUTTON_BOTTOM,
    );
    this._previewLabel.window.x = VariableFxPreviewBlockPreset.LABEL_LEFT;
    this._previewLabel.window.y = VariableFxPreviewBlockPreset.LABEL_TOP;
    this._zoomLabel.window.y = VariableFxPreviewBlockPreset.LABEL_TOP;
    this.refreshZoomLabel();
    this._previewLabel.resizeToWidth(
      Math.max(
        0,
        this._zoomLabel.window.x -
          VariableFxPreviewBlockPreset.LABEL_LEFT -
          this._presetWiredStyle.genericHorizontalSpacing,
      ),
    );
  }
  get window() {
    return this._window;
  }
  get childPresets() {
    return [this._previewPreset, this._previewLabel, this._zoomLabel, this._randomizeButton];
  }
  dispose() {
    if (!this.disposed) {
      super.dispose();
      this._window.dispose();
      this._window = null;
      this._previewPreset = null;
      this._previewLabel = null;
      this._zoomLabel = null;
      this._randomizeButton = null;
    }
  }
};
