var RoomEngineUseProductEvent = class extends RoomEngineObjectEvent {
  constructor(
    type,
    roomId,
    objectId,
    category,
    inventoryStripId = -1,
    furnitureTypeId = -1,
    bubbles = false,
    cancelable = false,
  ) {
    super(type, roomId, objectId, category, bubbles, cancelable);
    this._inventoryStripId = inventoryStripId;
    this._furnitureTypeId = furnitureTypeId;
  }
  static {
    __name(this, "RoomEngineUseProductEvent");
  }
  static USE_PRODUCT_FROM_ROOM = "ROSM_USE_PRODUCT_FROM_ROOM";
  static USE_PRODUCT_FROM_INVENTORY = "ROSM_USE_PRODUCT_FROM_INVENTORY";
  get inventoryStripId() {
    return this._inventoryStripId;
  }
  get furnitureTypeId() {
    return this._furnitureTypeId;
  }
};
