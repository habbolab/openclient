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
  onPresets = __name((e) => {
    this._itemId = e.itemId;
    this._isOn = e.isOn;
    this._selectedPresetIndex = e.selectedPresetId - 1;
    this._presets = [];
    for (let t of e.presets)
      if (t != null) {
        this._presets.push(new DimmerFurniWidgetPresetItem(t.id, t.type, t.color, t.light, t.dimmerLighting));
      }
    this.showInterface();
  }, "onPresets");
  onHide = __name((e) => {
    if (this._itemId === e.itemId) {
      this.disposeInterface();
    }
  }, "onHide");
  disposeInterface() {
    this._view?.dispose();
    this._view = null;
  }
  onDimmerState = __name((e) => {
    if (e.state > 0) {
      this._dimmerObjectId = e.objectId;
    }
    if (this._dimmerObjectId === e.objectId) {
      this._effectId = e.effectId;
      this._color = e.color;
      this._brightness = e.brightness;
      this._lighting = e.dimmerLighting;
    }
    if (this._itemId === e.objectId) {
      this._isOn = e.state > 0;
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
  storeCurrentSetting(e) {
    if (!this._isOn || this.messageListener == null) return;
    let t = this._selectedPresetIndex + 1;
    if (this._presets == null || t < 0 || t > this._presets.length) return;
    let selectedType = this._view?.selectedType ?? 0;
    let selectedColor = this._view?.selectedColor ?? 0;
    let selectedBrightness = this._view?.selectedBrightness ?? 0;
    let dimmerLighting = this._view?.dimmerLighting ?? false;
    let d = this._presets[this._selectedPresetIndex] ?? null;
    if (!(
      d != null &&
      d.type === selectedType &&
      d.color === selectedColor &&
      d.light === selectedBrightness &&
      d.dimmerLighting === dimmerLighting &&
      !e
    )) {
      if (d != null) {
        d.type = selectedType;
        d.color = selectedColor;
        d.light = selectedBrightness;
        d.dimmerLighting = dimmerLighting;
      }
      if (this.validateBrightness(selectedBrightness, selectedType)) {
        this.messageListener.processWidgetMessage(
          new RoomWidgetDimmerSavePresetMessage(
            t,
            selectedType,
            selectedColor,
            selectedBrightness,
            e,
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
  validateBrightness(e, t) {
    return true;
  }
};
