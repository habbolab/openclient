var UserObjectMessageParser = class {
  static {
    __name(this, "UserObjectMessageParser");
  }
  _id = 0;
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
    return true;
  }
  parse(e) {
    this._id = e.readInteger();
    this._name = e.readString();
    this._figure = e.readString();
    this._sex = e.readString();
    this._customData = e.readString();
    this._realName = e.readString();
    this._directMail = e.readBoolean();
    this._respectTotal = e.readInteger();
    this._respectLeft = e.readInteger();
    this._petRespectLeft = e.readInteger();
    this._streamPublishingAllowed = e.readBoolean();
    this._lastAccessDate = e.readString();
    this._nameChangeAllowed = e.readBoolean();
    this._accountSafetyLocked = e.readBoolean();
    if (e.bytesAvailable > 0) {
      this._accountTradeLocked = e.readBoolean();
      this._nameColor = e.readString();
    }
    if (e.bytesAvailable > 0) {
      this._respectReplenishesLeft = e.readInteger();
      this._maxRespectPerDay = e.readInteger();
    }
    return true;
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
