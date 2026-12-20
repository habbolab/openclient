var PurchaseNameChangeMessageComposer = class {
  static {
    __name(this, "PurchaseNameChangeMessageComposer");
  }
  constructor(name) {
    this._name = name;
  }
  getMessageArray() {
    return [this._name];
  }
  dispose() {}
};
var ReleaseNameReservationMessageComposer = class {
  static {
    __name(this, "ReleaseNameReservationMessageComposer");
  }
  constructor(reservationId) {
    this._reservationId = reservationId;
  }
  getMessageArray() {
    return [this._reservationId];
  }
  dispose() {}
};
