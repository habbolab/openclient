var ModActionDefinition = class {
  constructor(e, t, r, a, s) {
    this._actionId = e;
    this._name = t;
    this._actionType = r;
    this._sanctionTypeId = a;
    this._actionLengthHours = s;
  }
  static {
    __name(this, "ModActionDefinition");
  }
  static ALERT = 1;
  static MUTE = 2;
  static BAN = 3;
  static KICK = 4;
  static TRADING_LOCK = 5;
  static MESSAGE = 6;
  get actionId() {
    return this._actionId;
  }
  get name() {
    return this._name;
  }
  get actionType() {
    return this._actionType;
  }
  get sanctionTypeId() {
    return this._sanctionTypeId;
  }
  get actionLengthHours() {
    return this._actionLengthHours;
  }
};
