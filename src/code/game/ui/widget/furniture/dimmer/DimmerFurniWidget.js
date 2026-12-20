var DimmerFurniWidget = class DimmerFurniWidget extends RoomWidgetBase {
  static {
    __name(this, "DimmerFurniWidget");
  }
  static AVAILABLE_COLORS = [7665141, 21495, 15161822, 15353138, 15923281, 8581961, 0];
  static MIN_LIGHTS = [Math.trunc(0.3 * 255), Math.trunc(0.3 * 255)];
  _view = null;
  _presets = null;
  _selectedPresetIndex = 0;
  _dimmerObjectId = 0;
  _effectId = 0;
  _color = 16777215;
  _brightness = 255;
  _lighting = false;
  _itemId = 0;
  _isOn = false;
  get isOn() {
    return this._isOn;
  }
  get presets() {
    return this._presets;
  }
  get colors() {
    return DimmerFurniWidget.AVAILABLE_COLORS;
  }
  get minLights() {
    return DimmerFurniWidget.MIN_LIGHTS;
  }
  get selectedPresetIndex() {
    return this._selectedPresetIndex;
  }
  set selectedPresetIndex(selectedPresetIndex) {
    this._selectedPresetIndex = selectedPresetIndex;
  }
  constructor(roomWidgetHandler, windowManagerComponent, assetLibraryCollection = null, localizationManager = null) {
    super(roomWidgetHandler, windowManagerComponent, assetLibraryCollection, localizationManager);
  }
  dispose() {
    this.disposeInterface();
    this._presets = null;
    super.dispose();
  }
  registerUpdateEvents(eventDispatcher) {
    if (eventDispatcher != null) {
      eventDispatcher.addEventListener?.(RoomWidgetDimmerUpdateEvent.PRESETS, this.onPresets);
      eventDispatcher.addEventListener?.(RoomWidgetDimmerUpdateEvent.DIMMER_HIDE, this.onHide);
      eventDispatcher.addEventListener?.(RoomWidgetDimmerStateUpdateEvent.DIMMER_STATE, this.onDimmerState);
      super.registerUpdateEvents(eventDispatcher);
    }
  }
  unregisterUpdateEvents(eventDispatcher) {
    if (eventDispatcher != null) {
      eventDispatcher.removeEventListener?.(RoomWidgetDimmerUpdateEvent.PRESETS, this.onPresets);
      eventDispatcher.removeEventListener?.(RoomWidgetDimmerUpdateEvent.DIMMER_HIDE, this.onHide);
      eventDispatcher.removeEventListener?.(RoomWidgetDimmerStateUpdateEvent.DIMMER_STATE, this.onDimmerState);
    }
  }
  onPresets = __name((event) => {
    this._itemId = event.itemId;
    this._isOn = event.isOn;
    this._selectedPresetIndex = event.selectedPresetId - 1;
    this._presets = [];
    for (let preset of event.presets)
      if (preset != null) {
        this._presets.push(
          new DimmerFurniWidgetPresetItem(preset.id, preset.type, preset.color, preset.light, preset.dimmerLighting),
        );
      }
    this.showInterface();
  }, "onPresets");
  onHide = __name((event) => {
    if (this._itemId === event.itemId) {
      this.disposeInterface();
    }
  }, "onHide");
  disposeInterface() {
    this._view?.dispose();
    this._view = null;
  }
  onDimmerState = __name((event) => {
    if (event.state > 0) {
      this._dimmerObjectId = event.objectId;
    }
    if (this._dimmerObjectId === event.objectId) {
      this._effectId = event.effectId;
      this._color = event.color;
      this._brightness = event.brightness;
      this._lighting = event.dimmerLighting;
    }
    if (this._itemId === event.objectId) {
      this._isOn = event.state > 0;
    }
    this._view?.update();
    if (this.validateBrightness(this._brightness, this._effectId)) {
      this.messageListener?.processWidgetMessage(
        new RoomWidgetDimmerPreviewMessage(this._color, this._brightness, this._effectId === 2, this._lighting),
      );
    }
  }, "onDimmerState");
  showInterface() {
    if (this._view == null) {
      this._view = new DimmerView(this);
    }
    this._view.showInterface();
  }
  storeCurrentSetting(isApply) {
    if (!this._isOn || this.messageListener == null) return;
    let presetId = this._selectedPresetIndex + 1;
    if (this._presets == null || presetId < 0 || presetId > this._presets.length) return;
    let selectedType = this._view?.selectedType ?? 0;
    let selectedColor = this._view?.selectedColor ?? 0;
    let selectedBrightness = this._view?.selectedBrightness ?? 0;
    let dimmerLighting = this._view?.dimmerLighting ?? false;
    let preset = this._presets[this._selectedPresetIndex] ?? null;
    if (!(
      preset != null &&
      preset.type === selectedType &&
      preset.color === selectedColor &&
      preset.light === selectedBrightness &&
      preset.dimmerLighting === dimmerLighting &&
      !isApply
    )) {
      if (preset != null) {
        preset.type = selectedType;
        preset.color = selectedColor;
        preset.light = selectedBrightness;
        preset.dimmerLighting = dimmerLighting;
      }
      if (this.validateBrightness(selectedBrightness, selectedType)) {
        this.messageListener.processWidgetMessage(
          new RoomWidgetDimmerSavePresetMessage(
            presetId,
            selectedType,
            selectedColor,
            selectedBrightness,
            isApply,
            this._itemId,
            dimmerLighting,
          ),
        );
      }
    }
  }
  previewCurrentSetting() {
    if (!(!this._isOn || this.messageListener == null || this._view == null)) {
      if (this.validateBrightness(this._view.selectedBrightness, this._view.selectedType)) {
        this.messageListener.processWidgetMessage(
          new RoomWidgetDimmerPreviewMessage(
            this._view.selectedColor,
            this._view.selectedBrightness,
            this._view.selectedType === 2,
            this._view.dimmerLighting,
          ),
        );
      }
    }
  }
  changeRoomDimmerState() {
    if (this.messageListener != null) {
      this.messageListener.processWidgetMessage(new RoomWidgetDimmerChangeStateMessage(this._itemId));
    }
  }
  removePreview() {
    if (this.messageListener != null && this.validateBrightness(this._brightness, this._effectId)) {
      this.messageListener.processWidgetMessage(
        new RoomWidgetDimmerPreviewMessage(this._color, this._brightness, this._effectId === 2, this._lighting),
      );
    }
  }
  validateBrightness(brightness, type) {
    return true;
  }
};
