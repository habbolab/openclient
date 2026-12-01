var AvatarEffect = class {
  static {
    __name(this, "AvatarEffect");
  }
  _type = 0;
  _subType = 0;
  _duration = 0;
  _inactiveEffectsInInventory = 0;
  _secondsLeftIfActive = 0;
  _permanent = false;
  get type() {
    return this._type;
  }
  set type(e) {
    this._type = e;
  }
  get subType() {
    return this._subType;
  }
  set subType(e) {
    this._subType = e;
  }
  get duration() {
    return this._duration;
  }
  set duration(e) {
    this._duration = e;
  }
  get inactiveEffectsInInventory() {
    return this._inactiveEffectsInInventory;
  }
  set inactiveEffectsInInventory(e) {
    this._inactiveEffectsInInventory = e;
  }
  get secondsLeftIfActive() {
    return this._secondsLeftIfActive;
  }
  set secondsLeftIfActive(e) {
    this._secondsLeftIfActive = e;
  }
  get isPermanent() {
    return this._permanent;
  }
  set isPermanent(e) {
    this._permanent = e;
  }
};
