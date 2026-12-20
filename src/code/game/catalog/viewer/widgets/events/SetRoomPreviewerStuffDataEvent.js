var SetRoomPreviewerStuffDataEvent = class extends CatalogWidgetEvent {
  constructor(stuffData, bubbles = false, cancelable = false) {
    super(CatalogWidgetEventEnum.SET_PREVIEWER_STUFFDATA, bubbles, cancelable);
    this._stuffData = stuffData;
  }
  static {
    __name(this, "SetRoomPreviewerStuffDataEvent");
  }
  get stuffData() {
    return this._stuffData;
  }
};
