var HabboInventoryCategoryInitializedEvent = class HabboInventoryCategoryInitializedEvent extends FlashEvent {
  static {
    __name(this, "HabboInventoryCategoryInitializedEvent");
  }
  static HABBO_INVENTORY_CATEGORY_INITIALIZED = "HABBO_INVENTORY_CATEGORY_INITIALIZED";
  _category;
  constructor(category, t = false, r = false) {
    super(HabboInventoryCategoryInitializedEvent.HABBO_INVENTORY_CATEGORY_INITIALIZED, t, r);
    this._category = category;
  }
  get category() {
    return this._category;
  }
};
