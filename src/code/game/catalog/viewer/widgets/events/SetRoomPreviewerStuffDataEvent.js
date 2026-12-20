var SetRoomPreviewerStuffDataEvent = class extends CatalogWidgetEvent {
  constructor(stuffData, r = false, a = false) {
    super(CatalogWidgetEventEnum.SET_PREVIEWER_STUFFDATA, r, a);
    this._stuffData = stuffData;
  }
  static {
    __name(this, "SetRoomPreviewerStuffDataEvent");
  }
  get stuffData() {
    return this._stuffData;
  }
};
