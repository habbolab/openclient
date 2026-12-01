var NumberDisplayRendererBase = class {
  static {
    __name(this, "NumberDisplayRendererBase");
  }
  _composer = null;
  _design;
  _digitsByValue = {};
  _displayValue;
  _frame = new VariableFxFrame();
  _icon;
  _iconAlignment;
  _lastRenderedValue = "";
  constructor(e, t) {
    this._design = t;
    this._displayValue = this.normalizeDisplayValue(e.status.value);
    this._icon = VariableFxConfiguredIcon.resolve(e);
    this._iconAlignment = VariableFxConfiguredIcon.resolveAlignment(e);
    for (let r of t.digits) this._digitsByValue[r.value] = r;
  }
  get frame() {
    return this._frame;
  }
  get isContinuous() {
    return false;
  }
  updateData(e, t) {
    this._displayValue = this.normalizeDisplayValue(e.status.value);
    this.updateRendererData(e, t);
  }
  needsUpdate(e) {
    return (
      this._frame.bitmapData == null || this._displayValue !== this._lastRenderedValue || this.needsRendererUpdate()
    );
  }
  update(e) {
    return this.needsUpdate(e)
      ? (this.ensureFrameBitmap(),
        this.renderFrame(),
        (this._lastRenderedValue = this._displayValue),
        this.didRenderFrame(),
        this._frame.updateId++,
        true)
      : false;
  }
  dispose() {
    this._frame.disposeBitmap();
  }
  get composer() {
    if (this._composer == null)
      throw new Error("Variable FX number display composer is only available while rendering.");
    return this._composer;
  }
  get digitHeight() {
    return this._design.digitHeight | 0;
  }
  get digitSpacing() {
    return this._design.digitSpacing == null ? 0 : this._design.digitSpacing | 0;
  }
  drawDigit(e, t, r) {}
  updateRendererData(e, t) {}
  needsRendererUpdate() {
    return false;
  }
  didRenderFrame() {}
  resolveBitmapDataClassLayer() {
    return null;
  }
  resolveContentLayout() {
    return VariableFxIconOverlayLayout.resolve({
      alignment: this._iconAlignment,
      contentHeight: this.contentHeight,
      contentWidth: this.contentWidth,
      contentYOffsetPx: this._design.iconContentYOffsetPx | 0,
      iconHeight: this._icon == null ? 0 : this._icon.bitmapData.height,
      iconOffsetX: 0,
      iconOffsetY: 0,
      iconWidth: this._icon == null ? 0 : this._icon.bitmapData.width,
      overlapPx: this._design.iconOverlapPx | 0,
    });
  }
  get contentWidth() {
    let e = 0;
    let t = this.resolveDisplayDigits();
    for (let r = 0; r < t.length; r++) {
      if (r > 0) {
        e += this.digitSpacing;
      }
      e += t[r].width | 0;
    }
    return Math.max(0, e);
  }
  get contentHeight() {
    return this._design.digitHeight | 0;
  }
  ensureFrameBitmap() {
    let e = this.resolveContentLayout();
    if (this._frame.bitmapData != null && this._frame.width === e.frameWidth && this._frame.height === e.frameHeight)
      return;
    this._frame.disposeBitmap();
    let t = new BitmapData(e.frameWidth, e.frameHeight, true, 0);
    this._frame.bitmapData = t;
    this._frame.nativeTexture = null;
    this._frame.width = t.width;
    this._frame.height = t.height;
    this._lastRenderedValue = "";
  }
  renderFrame() {
    let e = this._frame.bitmapData;
    if (e == null) return;
    let t = this.resolveContentLayout();
    e.lock();
    try {
      this._composer = new VariableFxBitmapComposer(e);
      this._composer.clear(0);
      this.drawNumberContent(t.contentX, t.contentY);
      this.drawConfiguredIcons(t);
    } finally {
      this._composer = null;
      e.unlock();
    }
  }
  drawNumberContent(e, t) {
    let r = e;
    for (let a of this.resolveDisplayDigits()) {
      this.drawDigit(a, r, t);
      r += (a.width | 0) + this.digitSpacing;
    }
  }
  drawConfiguredIcons(e) {
    if (this._icon != null)
      for (let t of e.iconPlacements) this.composer.drawLayer(this._icon.bitmapData, t.x, t.y, BlendMode.NORMAL, 255);
  }
  resolveDisplayDigits() {
    let e = [];
    for (let t = 0; t < this._displayValue.length; t++) e.push(this.resolveDigit(this._displayValue.charAt(t)));
    return e;
  }
  resolveDigit(e) {
    let t = this._digitsByValue[e];
    if (t == null) throw new Error("Missing Variable FX number display digit '" + e + "'.");
    return t;
  }
  normalizeDisplayValue(e) {
    return Number.isFinite(e) ? String(e | 0) : "0";
  }
};
