var Effect = class {
  static {
    __name(this, "Effect");
  }
  _type = 0;
  _subType = 0;
  _duration = 0;
  _amountInInventory = 1;
  _storedSecondsLeft = 0;
  _permanent = false;
  _isActive = false;
  _isSelected = false;
  _isInUse = false;
  _iconImage = null;
  _activationDate = null;
  get type() {
    return this._type;
  }
  get subType() {
    return this._subType;
  }
  get duration() {
    return this._duration;
  }
  get amountInInventory() {
    return this._amountInInventory;
  }
  get isPermanent() {
    return this._permanent;
  }
  get isActive() {
    return this._isActive;
  }
  get isInUse() {
    return this._isInUse;
  }
  get isSelected() {
    return this._isSelected;
  }
  get icon() {
    return this._iconImage;
  }
  get iconImage() {
    return this._iconImage;
  }
  get secondsLeft() {
    if (this._isActive && this._activationDate != null) {
      let e = this._storedSecondsLeft - Math.floor((Date.now() - this._activationDate.valueOf()) / 1e3);
      if (e < 0) {
        e = 0;
      }
      return e;
    }
    return this._storedSecondsLeft;
  }
  set type(e) {
    this._type = e;
  }
  set subType(e) {
    this._subType = e;
  }
  set duration(e) {
    this._duration = e;
  }
  set secondsLeft(e) {
    this._storedSecondsLeft = e;
  }
  set isPermanent(e) {
    this._permanent = e;
  }
  set isSelected(e) {
    this._isSelected = e;
  }
  set isInUse(e) {
    this._isInUse = e;
  }
  set iconImage(e) {
    this._iconImage = e;
  }
  set amountInInventory(e) {
    this._amountInInventory = e;
  }
  set isActive(e) {
    if (e && !this._isActive) {
      this._activationDate = new Date();
    }
    this._isActive = e;
  }
  setOneEffectExpired() {
    this._amountInInventory--;
    if (this._amountInInventory < 0) {
      this._amountInInventory = 0;
    }
    this._storedSecondsLeft = this._duration;
    this._isActive = false;
    this._isInUse = false;
  }
};
