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
  set type(type) {
    this._type = type;
  }
  get subType() {
    return this._subType;
  }
  set subType(subType) {
    this._subType = subType;
  }
  get duration() {
    return this._duration;
  }
  set duration(duration) {
    this._duration = duration;
  }
  get inactiveEffectsInInventory() {
    return this._inactiveEffectsInInventory;
  }
  set inactiveEffectsInInventory(inactiveEffectsInInventory) {
    this._inactiveEffectsInInventory = inactiveEffectsInInventory;
  }
  get secondsLeftIfActive() {
    return this._secondsLeftIfActive;
  }
  set secondsLeftIfActive(secondsLeftIfActive) {
    this._secondsLeftIfActive = secondsLeftIfActive;
  }
  get isPermanent() {
    return this._permanent;
  }
  set isPermanent(permanent) {
    this._permanent = permanent;
  }
};
