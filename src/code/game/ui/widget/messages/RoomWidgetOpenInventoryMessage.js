var RoomWidgetOpenInventoryMessage = class RoomWidgetOpenInventoryMessage extends RoomWidgetMessage {
  constructor(t) {
    super(RoomWidgetOpenInventoryMessage.WIDGET_MESSAGE_OPEN_INVENTORY);
    this.inventoryType = t;
  }
  static {
    __name(this, "RoomWidgetOpenInventoryMessage");
  }
  static INVENTORY_BADGES = "inventory_badges";
  static INVENTORY_CLOTHES = "inventory_clothes";
  static INVENTORY_EFFECTS = "inventory_effects";
  static INVENTORY_FURNITURE = "inventory_furniture";
  static WIDGET_MESSAGE_OPEN_INVENTORY = "RWGOI_MESSAGE_OPEN_INVENTORY";
};
