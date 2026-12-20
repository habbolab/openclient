var PaidNameChangeResult = ((enumObject) => {
  enumObject[(enumObject.SUCCESS = 1)] = "SUCCESS";
  enumObject[(enumObject.INVALID_NAME = 2)] = "INVALID_NAME";
  enumObject[(enumObject.NAME_IN_USE = 3)] = "NAME_IN_USE";
  enumObject[(enumObject.NAME_RESERVED = 4)] = "NAME_RESERVED";
  enumObject[(enumObject.NOT_ALLOWED = 5)] = "NOT_ALLOWED";
  enumObject[(enumObject.NO_HC = 6)] = "NO_HC";
  enumObject[(enumObject.BANNED = 9)] = "BANNED";
  return enumObject;
})(PaidNameChangeResult || {});
var PaidNameChangeOfferMessageParser = class {
  static {
    __name(this, "PaidNameChangeOfferMessageParser");
  }
  _offer = null;
  get offer() {
    return this._offer;
  }
  flush() {
    this._offer = null;
    return true;
  }
  parse(wrapper) {
    this._offer = {
      daysLeft: wrapper.readInteger(),
      reservationLimit: wrapper.readInteger(),
      credits: wrapper.readInteger(),
      currency: wrapper.readInteger(),
      nameChangeActivityPointType: wrapper.readInteger(),
      isNameChangeBanned: wrapper.readBoolean(),
    };
    return true;
  }
};
var PurchaseNameChangeResultMessageParser = class {
  static {
    __name(this, "PurchaseNameChangeResultMessageParser");
  }
  _result = 0;
  _name = "";
  get result() {
    return this._result;
  }
  get name() {
    return this._name;
  }
  flush() {
    this._result = 0;
    this._name = "";
    return true;
  }
  parse(wrapper) {
    this._result = wrapper.readShort();
    this._name = wrapper.bytesAvailable > 0 ? wrapper.readString() : "";
    return true;
  }
};
var UserNameReservationsMessageParser = class {
  static {
    __name(this, "UserNameReservationsMessageParser");
  }
  _reservations = [];
  get reservations() {
    return this._reservations;
  }
  flush() {
    this._reservations = [];
    return true;
  }
  parse(wrapper) {
    let count = wrapper.readInteger();
    let reservations = [];
    for (let i = 0; i < count; i++)
      reservations.push({ reservedNameId: wrapper.readInteger(), reservedName: wrapper.readString() });
    this._reservations = reservations;
    return true;
  }
};
var PaidNameChangeOfferMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "PaidNameChangeOfferMessageEvent");
  }
  constructor(callback) {
    super(callback, PaidNameChangeOfferMessageParser);
  }
  get offer() {
    return this.parser instanceof PaidNameChangeOfferMessageParser ? this.parser.offer : null;
  }
};
var PurchaseNameChangeResultMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "PurchaseNameChangeResultMessageEvent");
  }
  constructor(callback) {
    super(callback, PurchaseNameChangeResultMessageParser);
  }
  get result() {
    return this.parser instanceof PurchaseNameChangeResultMessageParser ? this.parser.result : 0;
  }
  get name() {
    return this.parser instanceof PurchaseNameChangeResultMessageParser ? this.parser.name : "";
  }
};
var UserNameReservationsMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "UserNameReservationsMessageEvent");
  }
  constructor(callback) {
    super(callback, UserNameReservationsMessageParser);
  }
  get reservations() {
    return this.parser instanceof UserNameReservationsMessageParser ? this.parser.reservations : [];
  }
};
