var RoomVisualizationSettingsParser = class {
  static {
    __name(this, "RoomVisualizationSettingsParser");
  }
  _wallsHidden = false;
  _wallThicknessMultiplier = 1;
  _floorThicknessMultiplier = 1;
  get wallsHidden() {
    return this._wallsHidden;
  }
  get wallThicknessMultiplier() {
    return this._wallThicknessMultiplier;
  }
  get floorThicknessMultiplier() {
    return this._floorThicknessMultiplier;
  }
  flush() {
    this._wallsHidden = false;
    this._wallThicknessMultiplier = 1;
    this._floorThicknessMultiplier = 1;
    return true;
  }
  parse(wrapper) {
    if (!wrapper) return false;
    this._wallsHidden = wrapper.readBoolean();
    let wallThickness = wrapper.readInteger();
    let floorThickness = wrapper.readInteger();
    if (wallThickness < -2) {
      wallThickness = -2;
    } else {
      if (wallThickness > 1) {
        wallThickness = 1;
      }
    }
    if (floorThickness < -2) {
      floorThickness = -2;
    } else {
      if (floorThickness > 1) {
        floorThickness = 1;
      }
    }
    this._wallThicknessMultiplier = Math.pow(2, wallThickness);
    this._floorThicknessMultiplier = Math.pow(2, floorThickness);
    return true;
  }
};
