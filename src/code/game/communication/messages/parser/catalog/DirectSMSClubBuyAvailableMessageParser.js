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
  parse(wrapper) {
    this._pricePointUrl = wrapper.readString();
    this.available = this._pricePointUrl !== "";
    this.market = wrapper.readString();
    this.lengthInDays = wrapper.readInteger();
    return true;
  }
};
