var RoomWidgetInventoryUpdatedMessage = class extends RoomWidgetUpdateEvent {
  static {
    __name(this, "RoomWidgetInventoryUpdatedMessage");
  }
  static INVENTORY_UPDATED = "RWIUM_INVENTORY_UPDATED";
  constructor(e, t = false, r = false) {
    super(e, t, r);
  }
};
