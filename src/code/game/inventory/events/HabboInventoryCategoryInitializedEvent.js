var HabboInventoryCategoryInitializedEvent = class HabboInventoryCategoryInitializedEvent extends FlashEvent {
  static {
    __name(this, "HabboInventoryCategoryInitializedEvent");
  }
  static HABBO_INVENTORY_CATEGORY_INITIALIZED = "HABBO_INVENTORY_CATEGORY_INITIALIZED";
  _category;
  constructor(category, bubbles = false, cancelable = false) {
    super(HabboInventoryCategoryInitializedEvent.HABBO_INVENTORY_CATEGORY_INITIALIZED, bubbles, cancelable);
    this._category = category;
  }
  get category() {
    return this._category;
  }
};
