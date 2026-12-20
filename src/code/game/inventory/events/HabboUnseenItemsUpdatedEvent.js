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
  getCategoryCount(e) {
    return this._categoryCounts.get(e) ?? 0;
  }
  setCategoryCount(e, t) {
    this._categoryCounts.set(e, t);
  }
  clone() {
    let habboUnseenItemsUpdatedEvent = new HabboUnseenItemsUpdatedEvent();
    habboUnseenItemsUpdatedEvent.inventoryCount = this.inventoryCount;
    for (let [t, r] of this._categoryCounts.entries()) habboUnseenItemsUpdatedEvent.setCategoryCount(t, r);
    return habboUnseenItemsUpdatedEvent;
  }
};
