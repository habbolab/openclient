var SSOTicketMessageComposer = class {
  static {
    __name(this, "SSOTicketMessageComposer");
  }
  _message;
  constructor(ssoTicket) {
    this._message = [ssoTicket, getTimer()];
  }
  dispose() {}
  getMessageArray() {
    return this._message;
  }
};
