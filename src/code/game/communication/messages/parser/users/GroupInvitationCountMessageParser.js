var GroupInvitationCountMessageParser = class {
  static {
    __name(this, "GroupInvitationCountMessageParser");
  }
  _r95e301e53ba056 = 0;
  flush() {
    this._r95e301e53ba056 = 0;
    return true;
  }
  parse(e) {
    this._r95e301e53ba056 = e.readInteger();
    return true;
  }
};
