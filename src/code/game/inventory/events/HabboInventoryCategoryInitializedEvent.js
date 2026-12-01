var HabboInventoryCategoryInitializedEvent = class HabboInventoryCategoryInitializedEvent extends FlashEvent {
  static {
    __name(this, "HabboInventoryCategoryInitializedEvent");
  }
  static HABBO_INVENTORY_CATEGORY_INITIALIZED = "HABBO_INVENTORY_CATEGORY_INITIALIZED";
  _category;
  constructor(e, t = false, r = false) {
    super(HabboInventoryCategoryInitializedEvent.HABBO_INVENTORY_CATEGORY_INITIALIZED, t, r);
    this._category = e;
  }
  get category() {
    return this._category;
  }
};
