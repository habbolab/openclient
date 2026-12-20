var RoomPropertyMessageParser = class {
  static {
    __name(this, "RoomPropertyMessageParser");
  }
  _floorType = null;
  _wallType = null;
  _landscapeType = null;
  _animatedLandscapeType = null;
  get floorType() {
    return this._floorType;
  }
  get wallType() {
    return this._wallType;
  }
  get landscapeType() {
    return this._landscapeType;
  }
  get animatedLandscapeType() {
    return this._animatedLandscapeType;
  }
  flush() {
    this._floorType = null;
    this._wallType = null;
    this._landscapeType = null;
    this._animatedLandscapeType = null;
    return true;
  }
  parse(wrapper) {
    let t = wrapper.readString();
    let r = wrapper.readString();
    switch (t) {
      case "floor":
        this._floorType = r;
        break;
      case "wallpaper":
        this._wallType = r;
        break;
      case "landscape":
        this._landscapeType = r;
        break;
      case "landscapeanim":
        this._animatedLandscapeType = r;
        break;
    }
    return true;
  }
};
