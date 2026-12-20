var GroupInvitationCountMessageParser = class {
  static {
    __name(this, "GroupInvitationCountMessageParser");
  }
  _r95e301e53ba056 = 0;
  flush() {
    this._r95e301e53ba056 = 0;
    return true;
  }
  parse(wrapper) {
    this._r95e301e53ba056 = wrapper.readInteger();
    return true;
  }
};
