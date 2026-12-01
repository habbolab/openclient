var SSOTicketMessageComposer = class {
  static {
    __name(this, "SSOTicketMessageComposer");
  }
  _message;
  constructor(e) {
    this._message = [e, getTimer()];
  }
  dispose() {}
  getMessageArray() {
    return this._message;
  }
};
