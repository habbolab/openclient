var CatalogWidgetBundleDisplayExtraInfoEvent = class extends FlashEvent {
  constructor(t, r = null, a = -1) {
    super(t);
    this._data = r;
    this._id = a;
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
