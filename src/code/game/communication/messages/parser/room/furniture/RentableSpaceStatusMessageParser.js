var RentableSpaceStatusMessageParser = class {
  static {
    __name(this, "RentableSpaceStatusMessageParser");
  }
  _rented = false;
  _renterId = 0;
  _renterName = "";
  _canRent = false;
  _canRentErrorCode = 0;
  _timeRemaining = 0;
  _price = 0;
  get rented() {
    return this._rented;
  }
  get renterId() {
    return this._renterId;
  }
  get renterName() {
    return this._renterName;
  }
  get canRent() {
    return this._canRent;
  }
  get canRentErrorCode() {
    return this._canRentErrorCode;
  }
  get timeRemaining() {
    return this._timeRemaining;
  }
  get price() {
    return this._price;
  }
  flush() {
    return true;
  }
  parse(e) {
    this._rented = e.readBoolean();
    this._canRentErrorCode = e.readInteger();
    this._canRent = this._canRentErrorCode === 0;
    this._renterId = e.readInteger();
    this._renterName = e.readString();
    this._timeRemaining = e.readInteger();
    this._price = e.readInteger();
    if (!this._rented) {
      this._renterId = -1;
      this._renterName = "";
    }
    return true;
  }
};
