var UserObjectMessageParser = class {
  static {
    __name(this, "UserObjectMessageParser");
  }
  _id = 0;
  _r5c4035139c041f = null;
  _name = "";
  _figure = "";
  _sex = "";
  _customData = "";
  _realName = "";
  _directMail = false;
  _respectTotal = 0;
  _respectLeft = 0;
  _petRespectLeft = 0;
  _streamPublishingAllowed = false;
  _lastAccessDate = "";
  _nameChangeAllowed = false;
  _accountSafetyLocked = false;
  _accountTradeLocked = false;
  _nameColor = "";
  _respectReplenishesLeft = 0;
  _maxRespectPerDay = 3;
  flush() {
    this._r5c4035139c041f = null;
    return true;
  }
  parse(wrapper) {
    this._id = wrapper.readInteger();
    this._name = wrapper.readString();
    this._figure = wrapper.readString();
    this._sex = wrapper.readString();
    this._customData = wrapper.readString();
    this._realName = wrapper.readString();
    this._directMail = wrapper.readBoolean();
    this._respectTotal = wrapper.readInteger();
    this._respectLeft = wrapper.readInteger();
    this._petRespectLeft = wrapper.readInteger();
    this._streamPublishingAllowed = wrapper.readBoolean();
    this._lastAccessDate = wrapper.readString();
    this._nameChangeAllowed = wrapper.readBoolean();
    this._accountSafetyLocked = wrapper.readBoolean();
    if (wrapper.bytesAvailable > 0) {
      this._accountTradeLocked = wrapper.readBoolean();
      this._nameColor = wrapper.readString();
    }
    if (wrapper.bytesAvailable > 0) {
      this._respectReplenishesLeft = wrapper.readInteger();
      this._maxRespectPerDay = wrapper.readInteger();
    }
    this._r5c4035139c041f = wrapper.bytesAvailable > 0 ? wrapper.readString() : null;
    return true;
  }
  get _r223901a9a7e2b7() {
    return this._r5c4035139c041f;
  }
  get id() {
    return this._id;
  }
  get name() {
    return this._name;
  }
  get figure() {
    return this._figure;
  }
  get sex() {
    return this._sex;
  }
  get customData() {
    return this._customData;
  }
  get realName() {
    return this._realName;
  }
  get directMail() {
    return this._directMail;
  }
  get respectTotal() {
    return this._respectTotal;
  }
  get respectLeft() {
    return this._respectLeft;
  }
  get petRespectLeft() {
    return this._petRespectLeft;
  }
  get streamPublishingAllowed() {
    return this._streamPublishingAllowed;
  }
  get lastAccessDate() {
    return this._lastAccessDate;
  }
  get nameChangeAllowed() {
    return this._nameChangeAllowed;
  }
  get accountSafetyLocked() {
    return this._accountSafetyLocked;
  }
  get accountTradeLocked() {
    return this._accountTradeLocked;
  }
  get nameColor() {
    return this._nameColor;
  }
  get respectReplenishesLeft() {
    return this._respectReplenishesLeft;
  }
  get maxRespectPerDay() {
    return this._maxRespectPerDay;
  }
};
