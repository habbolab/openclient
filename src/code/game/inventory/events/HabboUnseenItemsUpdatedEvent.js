var HabboUnseenItemsUpdatedEvent = class HabboUnseenItemsUpdatedEvent extends FlashEvent {
  static {
    __name(this, "HabboUnseenItemsUpdatedEvent");
  }
  static UNSEEN_ITEMS_CHANGED = "HUIUE_UNSEEN_ITEMS_CHANGED";
  inventoryCount = 0;
  _categoryCounts = new Map();
  constructor() {
    super(HabboUnseenItemsUpdatedEvent.UNSEEN_ITEMS_CHANGED);
  }
  getCategoryCount(category) {
    return this._categoryCounts.get(category) ?? 0;
  }
  setCategoryCount(category, count) {
    this._categoryCounts.set(category, count);
  }
  clone() {
    let habboUnseenItemsUpdatedEvent = new HabboUnseenItemsUpdatedEvent();
    habboUnseenItemsUpdatedEvent.inventoryCount = this.inventoryCount;
    for (let [category, count] of this._categoryCounts.entries())
      habboUnseenItemsUpdatedEvent.setCategoryCount(category, count);
    return habboUnseenItemsUpdatedEvent;
  }
};
