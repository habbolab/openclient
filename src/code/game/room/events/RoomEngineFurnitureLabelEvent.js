var RoomEngineFurnitureLabelEvent = class extends RoomEngineEvent {
  constructor(type, roomId, furnitureId, bubbles = false, cancelable = false) {
    super(type, roomId, bubbles, cancelable);
    this._furnitureId = furnitureId;
    this._furnitureId |= 0;
  }
  static {
    __name(this, "RoomEngineFurnitureLabelEvent");
  }
  static FURNITURE_LABEL_UPDATED = "REFLE_FURNITURE_LABEL_UPDATED";
  get furnitureId() {
    return this._furnitureId;
  }
};
