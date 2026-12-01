var PurchaseNameChangeMessageComposer = class {
  static {
    __name(this, "PurchaseNameChangeMessageComposer");
  }
  constructor(e) {
    this._name = e;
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
  constructor(e) {
    this._reservationId = e;
  }
  getMessageArray() {
    return [this._reservationId];
  }
  dispose() {}
};
