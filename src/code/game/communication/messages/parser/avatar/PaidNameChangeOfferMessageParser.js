var PaidNameChangeResult = ((i) => {
  i[(i.SUCCESS = 1)] = "SUCCESS";
  i[(i.INVALID_NAME = 2)] = "INVALID_NAME";
  i[(i.NAME_IN_USE = 3)] = "NAME_IN_USE";
  i[(i.NAME_RESERVED = 4)] = "NAME_RESERVED";
  i[(i.NOT_ALLOWED = 5)] = "NOT_ALLOWED";
  i[(i.NO_HC = 6)] = "NO_HC";
  i[(i.BANNED = 9)] = "BANNED";
  return i;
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
  parse(e) {
    this._offer = {
      daysLeft: e.readInteger(),
      reservationLimit: e.readInteger(),
      credits: e.readInteger(),
      currency: e.readInteger(),
      nameChangeActivityPointType: e.readInteger(),
      isNameChangeBanned: e.readBoolean(),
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
  parse(e) {
    this._result = e.readShort();
    this._name = e.bytesAvailable > 0 ? e.readString() : "";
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
  parse(e) {
    let t = e.readInteger();
    let r = [];
    for (let a = 0; a < t; a++) r.push({ reservedNameId: e.readInteger(), reservedName: e.readString() });
    this._reservations = r;
    return true;
  }
};
var PaidNameChangeOfferMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "PaidNameChangeOfferMessageEvent");
  }
  constructor(e) {
    super(e, PaidNameChangeOfferMessageParser);
  }
  get offer() {
    return this.parser instanceof PaidNameChangeOfferMessageParser ? this.parser.offer : null;
  }
};
var PurchaseNameChangeResultMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "PurchaseNameChangeResultMessageEvent");
  }
  constructor(e) {
    super(e, PurchaseNameChangeResultMessageParser);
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
  constructor(e) {
    super(e, UserNameReservationsMessageParser);
  }
  get reservations() {
    return this.parser instanceof UserNameReservationsMessageParser ? this.parser.reservations : [];
  }
};
