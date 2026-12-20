var CatalogWidgetBundleDisplayExtraInfoEvent = class extends FlashEvent {
  constructor(type, data = null, id = -1) {
    super(type);
    this._data = data;
    this._id = id;
  }
  static {
    __name(this, "CatalogWidgetBundleDisplayExtraInfoEvent");
  }
  static RESET = "CWPPEIE_RESET";
  static HIDE = "CWPPEIE_HIDE";
  static ITEM_CLICKED = "CWPPEIE_ITEM_CLICKED";
  get id() {
    return this._id;
  }
  get data() {
    return this._data;
  }
};
