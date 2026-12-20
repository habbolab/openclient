var WiredUIPreset = class WiredUIPreset {
  constructor(roomEvents, presetManager, presetWiredStyle) {
    this._roomEvents = roomEvents;
    this._presetManager = presetManager;
    this._presetWiredStyle = presetWiredStyle;
  }
  static {
    __name(this, "WiredUIPreset");
  }
  _disposing = false;
  _disposed = false;
  _blendSpacer = null;
  _blendingBackgroundColor = 0;
  _cacheWidth = -1;
  _disabled = false;
  _invisibilityListener = null;
  get window() {
    throw new Error("WiredUIPreset.window must be overridden");
  }
  setupPreset(...e) {}
  resizeToWidth(cacheWidth) {
    this._cacheWidth = cacheWidth;
  }
  resize() {
    if (this._cacheWidth !== -1) {
      this.resizeToWidth(this._cacheWidth);
    }
  }
  hasStaticWidth() {
    return false;
  }
  get staticWidth() {
    return -1;
  }
  alignRight() {
    return this._presetManager.createAlignRightWrapper(this);
  }
  alignCenter() {
    return this._presetManager.createAlignCenterWrapper(this);
  }
  staticHeight(e) {
    return this._presetManager.createStaticHeightPreset(this, e);
  }
  floatVertically() {
    return this._presetManager.createFloatVerticallyPreset(this);
  }
  wrapWindow(windowModel, t = false) {
    return this._presetManager.createWrapperPreset(windowModel, t);
  }
  noDisable() {
    this.window.tags.push("DO_NOT_DISABLE");
    return this;
  }
  halfBlend() {
    this.window.blend = 0.5;
    this.window.tags.push("HALF_BLEND");
    return this;
  }
  set disabled(disabled) {
    if (this._disabled !== disabled) {
      this._disabled = disabled;
      this.updateDisabledState();
    }
  }
  get disabled() {
    return this._disabled;
  }
  updateDisabledState() {
    RoomEventsUtil.disableSection(this.window, this._disabled);
    if (!this._disabled) for (let e of this.childPresets) e.updateDisabledState();
  }
  get childPresets() {
    return [];
  }
  collectInputSourceClaimOwners(e) {
    if (isInputSourceClaimOwner(this)) {
      e.push(this);
    }
    for (let t of this.childPresets) {
      if (!(t instanceof WiredUIPreset)) throw new TypeError("Child preset must be a WiredUIPreset");
      t.collectInputSourceClaimOwners(e);
    }
  }
  collectFormValidationSources(e) {
    if (isFormValidationSource(this)) {
      e.push(this);
    }
    for (let t of this.childPresets) {
      if (!(t instanceof WiredUIPreset)) throw new TypeError("Child preset must be a WiredUIPreset");
      t.collectFormValidationSources(e);
    }
  }
  static toArray(e) {
    return Array.from(e);
  }
  set visible(e) {
    if (this.window.visible !== e) {
      this.window.visible = e;
      if (this._blendSpacer) {
        this._blendSpacer.window.visible = e;
      }
      if (this._invisibilityListener != null) {
        this._invisibilityListener.onInvisibilityChanged(this, e);
      }
    }
  }
  get visible() {
    return this.window.visible;
  }
  set invisibilityListener(invisibilityListener) {
    this._invisibilityListener = invisibilityListener;
  }
  onInvisibilityChanged(wiredUIPreset, t) {}
  loc(e) {
    return this._roomEvents.localization.getLocalization(e, e);
  }
  l(e) {
    return this._roomEvents.localization.getLocalization(`wiredfurni.params.${e}`, e);
  }
  get localizations() {
    return this._roomEvents.localization;
  }
  get disposing() {
    return this._disposing;
  }
  get blendSpacer() {
    return this._blendSpacer;
  }
  set blendSpacer(blendSpacer) {
    this._blendSpacer = blendSpacer;
    if (blendSpacer) {
      blendSpacer.window.visible = this.visible;
    }
    this.updateBackgroundColorBlending();
  }
  set blendingBackgroundColor(blendingBackgroundColor) {
    this._blendingBackgroundColor = blendingBackgroundColor;
    this.updateBackgroundColorBlending();
  }
  updateBackgroundColorBlending() {
    if (this._blendSpacer == null) return;
    let e = this._blendingBackgroundColor !== 0;
    this._blendSpacer.backgroundEnabled = e;
    if (e) {
      this._blendSpacer.backgroundColor = this._blendingBackgroundColor;
    }
  }
  resolveAssetFullName(e) {
    let t = `wired_styles_${this._presetWiredStyle.name}_${e}`;
    return this._roomEvents.windowManager.assets.getAssetByName(t) != null ? t : `wired_${e}`;
  }
  dispose() {
    this._disposing = true;
    if (!this._disposed) {
      this._blendSpacer = null;
      this._roomEvents = null;
      this._presetWiredStyle = null;
      this._presetManager = null;
      this._invisibilityListener = null;
      for (let e of this.childPresets) e.dispose();
      this._disposed = true;
    }
  }
  get disposed() {
    return this._disposed;
  }
};
