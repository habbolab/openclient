var RoomEngineUseProductEvent = class extends RoomEngineObjectEvent {
  constructor(t, r, a, s, inventoryStripId = -1, furnitureTypeId = -1, c = false, f = false) {
    super(t, r, a, s, c, f);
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
