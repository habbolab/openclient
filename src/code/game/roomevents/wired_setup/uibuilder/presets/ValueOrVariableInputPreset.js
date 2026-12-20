var ValueOrVariableInputPreset = class ValueOrVariableInputPreset extends WiredUIPreset {
  static {
    __name(this, "ValueOrVariableInputPreset");
  }
  static ICON_WIDTH = 19;
  static ICONS_WIDTH = 40;
  _anchorWindow;
  _iconsContainer;
  _textField;
  _onVariableRegionClick = null;
  _textChangeListeners = [];
  _cachedText = "";
  _silentTextChange = false;
  _showing = false;
  _fieldMargin = 0;
  _width = -1;
  _originalInputColor = 0;
  setupPreset(onVariableRegionClick, width = -1) {
    this._onVariableRegionClick = onVariableRegionClick;
    this._width = width | 0;
    this._textChangeListeners = [];
    this._anchorWindow = this._presetWiredStyle.createTextInputView();
    this._anchorWindow.enableLookupCache();
    this._textField = this._anchorWindow.findChildByName("field");
    this._iconsContainer = this._presetManager.createLayout("value_or_variable_input_icons");
    this._iconsContainer.enableLookupCache();
    this.targetTypeBitmap.setParamFlag(WindowParam.WINDOW_PARAM_USE_PARENT_GRAPHIC_CONTEXT, false);
    this._anchorWindow.addChild(this._iconsContainer);
    this._fieldMargin = this._anchorWindow.width - this._textField.width;
    if (this.hasStaticWidth()) {
      this._anchorWindow.width = this.staticWidth;
    }
    this._originalInputColor = this._anchorWindow.color;
    this._cachedText = this._textField.text;
    ValueOrVariableInputPreset.setBitmap(
      this.variableBitmap,
      this.variableRegion,
      this._roomEvents.getButtonImage("icon_variable_reference"),
    );
    this.variableRegion.toolTipCaption = "${wiredfurni.params.variables.reference_value.popup}";
    this.variableRegion.addEventListener(WindowMouseEvent.CLICK, this.onVariableRegionClicked);
    this._textField.addEventListener(WindowEvent.WINDOW_EVENT_CHANGE, this.onTextChanged);
    this.layoutInput();
  }
  get text() {
    return this._textField.text;
  }
  set text(text) {
    this._textField.text = text;
    this.onTextChanged();
  }
  setTextSilently(text) {
    this._silentTextChange = true;
    this._textField.text = text;
    this._cachedText = this._textField.text;
    this._silentTextChange = false;
  }
  setTargetIndicator(sourceType, showing) {
    sourceType |= 0;
    this._showing = !!showing;
    this.targetTypeRegion.visible = showing;
    if (showing) {
      let typeNameForSource = WiredInputSourcePicker.getTypeNameForSource(sourceType);
      this.targetTypeRegion.toolTipCaption = this._roomEvents.localization.getLocalization(
        `wiredfurni.params.sourcetype.${typeNameForSource}`,
      );
      ValueOrVariableInputPreset.setBitmap(
        this.targetTypeBitmap,
        this.targetTypeRegion,
        this._roomEvents.getButtonImage(`icon_source_${typeNameForSource}`),
      );
      let glowColor = RoomEventsUtil.lightenColor(WiredInputSourcePicker.getColorForSourceType(sourceType), 1.26);
      this.targetTypeBitmap.filters = [new GlowFilter(glowColor, 0.7, 10, 10, 3.5, BitmapFilterQuality.LOW)];
    } else {
      this.targetTypeRegion.toolTipCaption = "";
      this.targetTypeBitmap.filters = [];
    }
    this.layoutInput();
  }
  setInvalid(errorMessage) {
    let invalid = errorMessage != null && errorMessage.length > 0;
    if (!(this.warningDisplay == null || this.errorText == null)) {
      this._anchorWindow.color = invalid
        ? this._presetWiredStyle.invalidInputBackgroundColor
        : this._originalInputColor;
      this.warningDisplay.visible = invalid;
      if (invalid) {
        this.errorText.text = errorMessage;
      }
    }
  }
  addTextChangeListener(callback) {
    this._textChangeListeners.push(callback);
  }
  get anchorWindow() {
    return this._anchorWindow;
  }
  onTextChanged = __name((...args) => {
    if (
      this._textField.text !== this._cachedText &&
      ((this._cachedText = this._textField.text), !this._silentTextChange)
    )
      for (let listener of this._textChangeListeners) listener(this._cachedText);
  }, "onTextChanged");
  onVariableRegionClicked = __name((...args) => {
    this._onVariableRegionClick?.();
  }, "onVariableRegionClicked");
  static setBitmap(bitmapWrapperController, regionWindow, bitmapData) {
    bitmapWrapperController.bitmap = bitmapData;
    bitmapWrapperController.width = bitmapData.width;
    bitmapWrapperController.height = bitmapData.height;
    this.centerBitmap(bitmapWrapperController, regionWindow);
  }
  layoutInput() {
    this._iconsContainer.x = this._anchorWindow.width - ValueOrVariableInputPreset.ICONS_WIDTH;
    this._iconsContainer.height = this._anchorWindow.height;
    this.targetTypeRegion.height = this._anchorWindow.height;
    this.variableRegion.height = this._anchorWindow.height;
    ValueOrVariableInputPreset.centerBitmap(this.targetTypeBitmap, this.targetTypeRegion);
    ValueOrVariableInputPreset.centerBitmap(this.variableBitmap, this.variableRegion);
    let iconsWidth = this._showing ? ValueOrVariableInputPreset.ICONS_WIDTH : ValueOrVariableInputPreset.ICON_WIDTH;
    this._textField.width = Math.max(0, this._anchorWindow.width - this._fieldMargin - iconsWidth);
  }
  static centerBitmap(bitmapWrapperController, regionWindow) {
    bitmapWrapperController.x = (regionWindow.width - bitmapWrapperController.width) / 2;
    bitmapWrapperController.y = (regionWindow.height - bitmapWrapperController.height) / 2;
  }
  resizeToWidth(width) {
    super.resizeToWidth(width);
    this._anchorWindow.width = this.hasStaticWidth() ? this.staticWidth : width | 0;
    this.layoutInput();
  }
  hasStaticWidth() {
    return this._width >= 0;
  }
  get staticWidth() {
    return this.hasStaticWidth() ? this._width + this._fieldMargin : super.staticWidth;
  }
  get window() {
    return this._anchorWindow;
  }
  dispose() {
    if (!this.disposed) {
      this.variableRegion.removeEventListener(WindowMouseEvent.CLICK, this.onVariableRegionClicked);
      this._textField.removeEventListener(WindowEvent.WINDOW_EVENT_CHANGE, this.onTextChanged);
      this._anchorWindow.removeChild(this._iconsContainer);
      this._iconsContainer.dispose();
      this._anchorWindow.dispose();
      this._iconsContainer = null;
      this._anchorWindow = null;
      this._textField = null;
      this._onVariableRegionClick = null;
      this._textChangeListeners = null;
      super.dispose();
    }
  }
  get targetTypeRegion() {
    return this._iconsContainer.findChildByName("target_type_region");
  }
  get variableRegion() {
    return this._iconsContainer.findChildByName("variable_region");
  }
  get targetTypeBitmap() {
    return this._iconsContainer.findChildByName("target_type_bitmap");
  }
  get variableBitmap() {
    return this._iconsContainer.findChildByName("variable_bitmap");
  }
  get warningDisplay() {
    return this._anchorWindow.findChildByName("warning_display");
  }
  get errorText() {
    return this._anchorWindow.findChildByName("error_text");
  }
};
