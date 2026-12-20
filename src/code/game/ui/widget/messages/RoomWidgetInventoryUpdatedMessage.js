var RoomWidgetInventoryUpdatedMessage = class extends RoomWidgetUpdateEvent {
  static {
    __name(this, "RoomWidgetInventoryUpdatedMessage");
  }
  static INVENTORY_UPDATED = "RWIUM_INVENTORY_UPDATED";
  constructor(type, bubbles = false, cancelable = false) {
    super(type, bubbles, cancelable);
  }
};
