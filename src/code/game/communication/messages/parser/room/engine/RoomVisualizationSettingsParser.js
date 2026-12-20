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
    let t = wrapper.readInteger();
    let r = wrapper.readInteger();
    if (t < -2) {
      t = -2;
    } else {
      if (t > 1) {
        t = 1;
      }
    }
    if (r < -2) {
      r = -2;
    } else {
      if (r > 1) {
        r = 1;
      }
    }
    this._wallThicknessMultiplier = Math.pow(2, t);
    this._floorThicknessMultiplier = Math.pow(2, r);
    return true;
  }
};
