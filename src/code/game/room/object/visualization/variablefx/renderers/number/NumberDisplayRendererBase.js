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
  constructor(variableFxRendererContext, design) {
    this._design = design;
    this._displayValue = this.normalizeDisplayValue(variableFxRendererContext.status.value);
    this._icon = VariableFxConfiguredIcon.resolve(variableFxRendererContext);
    this._iconAlignment = VariableFxConfiguredIcon.resolveAlignment(variableFxRendererContext);
    for (let digit of design.digits) this._digitsByValue[digit.value] = digit;
  }
  get frame() {
    return this._frame;
  }
  get isContinuous() {
    return false;
  }
  updateData(variableFxRendererContext, timeMs) {
    this._displayValue = this.normalizeDisplayValue(variableFxRendererContext.status.value);
    this.updateRendererData(variableFxRendererContext, timeMs);
  }
  needsUpdate(timeMs) {
    return (
      this._frame.bitmapData == null || this._displayValue !== this._lastRenderedValue || this.needsRendererUpdate()
    );
  }
  update(timeMs) {
    return this.needsUpdate(timeMs)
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
  drawDigit(digit, destX, destY) {}
  updateRendererData(variableFxRendererContext, timeMs) {}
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
    let width = 0;
    let digits = this.resolveDisplayDigits();
    for (let i = 0; i < digits.length; i++) {
      if (i > 0) {
        width += this.digitSpacing;
      }
      width += digits[i].width | 0;
    }
    return Math.max(0, width);
  }
  get contentHeight() {
    return this._design.digitHeight | 0;
  }
  ensureFrameBitmap() {
    let layout = this.resolveContentLayout();
    if (
      this._frame.bitmapData != null &&
      this._frame.width === layout.frameWidth &&
      this._frame.height === layout.frameHeight
    )
      return;
    this._frame.disposeBitmap();
    let bitmapData = new BitmapData(layout.frameWidth, layout.frameHeight, true, 0);
    this._frame.bitmapData = bitmapData;
    this._frame.nativeTexture = null;
    this._frame.width = bitmapData.width;
    this._frame.height = bitmapData.height;
    this._lastRenderedValue = "";
  }
  renderFrame() {
    let bitmapData = this._frame.bitmapData;
    if (bitmapData == null) return;
    let layout = this.resolveContentLayout();
    bitmapData.lock();
    try {
      this._composer = new VariableFxBitmapComposer(bitmapData);
      this._composer.clear(0);
      this.drawNumberContent(layout.contentX, layout.contentY);
      this.drawConfiguredIcons(layout);
    } finally {
      this._composer = null;
      bitmapData.unlock();
    }
  }
  drawNumberContent(contentX, contentY) {
    let digitX = contentX;
    for (let digit of this.resolveDisplayDigits()) {
      this.drawDigit(digit, digitX, contentY);
      digitX += (digit.width | 0) + this.digitSpacing;
    }
  }
  drawConfiguredIcons(variableFxIconOverlayLayout) {
    if (this._icon != null)
      for (let placement of variableFxIconOverlayLayout.iconPlacements)
        this.composer.drawLayer(this._icon.bitmapData, placement.x, placement.y, BlendMode.NORMAL, 255);
  }
  resolveDisplayDigits() {
    let digits = [];
    for (let i = 0; i < this._displayValue.length; i++) digits.push(this.resolveDigit(this._displayValue.charAt(i)));
    return digits;
  }
  resolveDigit(value) {
    let digit = this._digitsByValue[value];
    if (digit == null) throw new Error("Missing Variable FX number display digit '" + value + "'.");
    return digit;
  }
  normalizeDisplayValue(value) {
    return Number.isFinite(value) ? String(value | 0) : "0";
  }
};
