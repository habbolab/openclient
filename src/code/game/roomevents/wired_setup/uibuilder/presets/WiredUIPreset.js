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
  setupPreset(...args) {}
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
  staticHeight(height) {
    return this._presetManager.createStaticHeightPreset(this, height);
  }
  floatVertically() {
    return this._presetManager.createFloatVerticallyPreset(this);
  }
  wrapWindow(windowModel, staticWidth = false) {
    return this._presetManager.createWrapperPreset(windowModel, staticWidth);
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
    if (!this._disabled) for (let childPreset of this.childPresets) childPreset.updateDisabledState();
  }
  get childPresets() {
    return [];
  }
  collectInputSourceClaimOwners(owners) {
    if (isInputSourceClaimOwner(this)) {
      owners.push(this);
    }
    for (let childPreset of this.childPresets) {
      if (!(childPreset instanceof WiredUIPreset)) throw new TypeError("Child preset must be a WiredUIPreset");
      childPreset.collectInputSourceClaimOwners(owners);
    }
  }
  collectFormValidationSources(sources) {
    if (isFormValidationSource(this)) {
      sources.push(this);
    }
    for (let childPreset of this.childPresets) {
      if (!(childPreset instanceof WiredUIPreset)) throw new TypeError("Child preset must be a WiredUIPreset");
      childPreset.collectFormValidationSources(sources);
    }
  }
  static toArray(iterable) {
    return Array.from(iterable);
  }
  set visible(visible) {
    if (this.window.visible !== visible) {
      this.window.visible = visible;
      if (this._blendSpacer) {
        this._blendSpacer.window.visible = visible;
      }
      if (this._invisibilityListener != null) {
        this._invisibilityListener.onInvisibilityChanged(this, visible);
      }
    }
  }
  get visible() {
    return this.window.visible;
  }
  set invisibilityListener(invisibilityListener) {
    this._invisibilityListener = invisibilityListener;
  }
  onInvisibilityChanged(wiredUIPreset, visible) {}
  loc(key) {
    return this._roomEvents.localization.getLocalization(key, key);
  }
  l(key) {
    return this._roomEvents.localization.getLocalization(`wiredfurni.params.${key}`, key);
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
    let blendingEnabled = this._blendingBackgroundColor !== 0;
    this._blendSpacer.backgroundEnabled = blendingEnabled;
    if (blendingEnabled) {
      this._blendSpacer.backgroundColor = this._blendingBackgroundColor;
    }
  }
  resolveAssetFullName(assetName) {
    let palette = IlluminaWiredStyle.palette(this._presetWiredStyle.name);
    let fullName =
      (palette?.prefix ?? "wired_styles_" + this._presetWiredStyle.name.replace(" ", "_") + "_") + assetName;
    if (this._roomEvents.windowManager.assets.getAssetByName(fullName) != null) return fullName;
    if (palette) {
      let fallbackName = (palette.dark ? "wired_styles_dark_illumina_" : "wired_styles_illumina_") + assetName;
      if (this._roomEvents.windowManager.assets.getAssetByName(fallbackName)) return fallbackName;
    }
    return `wired_${assetName}`;
  }
  dispose() {
    this._disposing = true;
    if (!this._disposed) {
      this._blendSpacer = null;
      this._roomEvents = null;
      this._presetWiredStyle = null;
      this._presetManager = null;
      this._invisibilityListener = null;
      for (let childPreset of this.childPresets) childPreset.dispose();
      this._disposed = true;
    }
  }
  get disposed() {
    return this._disposed;
  }
};
