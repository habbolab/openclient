var RoomEngineFurnitureLabelEvent = class extends RoomEngineEvent {
  constructor(t, r, furnitureId, s = false, o = false) {
    super(t, r, s, o);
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
