var DirectSMSClubBuyAvailableMessageParser = class {
  static {
    __name(this, "DirectSMSClubBuyAvailableMessageParser");
  }
  available = false;
  _pricePointUrl = "";
  market = "";
  lengthInDays = 0;
  flush() {
    this.available = false;
    return true;
  }
  parse(e) {
    this._pricePointUrl = e.readString();
    this.available = this._pricePointUrl !== "";
    this.market = e.readString();
    this.lengthInDays = e.readInteger();
    return true;
  }
};
