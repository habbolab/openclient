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
      let remainingSeconds = this._storedSecondsLeft - Math.floor((Date.now() - this._activationDate.valueOf()) / 1e3);
      if (remainingSeconds < 0) {
        remainingSeconds = 0;
      }
      return remainingSeconds;
    }
    return this._storedSecondsLeft;
  }
  set type(type) {
    this._type = type;
  }
  set subType(subType) {
    this._subType = subType;
  }
  set duration(duration) {
    this._duration = duration;
  }
  set secondsLeft(storedSecondsLeft) {
    this._storedSecondsLeft = storedSecondsLeft;
  }
  set isPermanent(permanent) {
    this._permanent = permanent;
  }
  set isSelected(isSelected) {
    this._isSelected = isSelected;
  }
  set isInUse(isInUse) {
    this._isInUse = isInUse;
  }
  set iconImage(iconImage) {
    this._iconImage = iconImage;
  }
  set amountInInventory(amountInInventory) {
    this._amountInInventory = amountInInventory;
  }
  set isActive(isActive) {
    if (isActive && !this._isActive) {
      this._activationDate = new Date();
    }
    this._isActive = isActive;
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
