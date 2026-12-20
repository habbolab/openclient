var IdentityIdMessageParser = class {
  static {
    __name(this, "IdentityIdMessageParser");
  }
  _identityId = -1;
  get identityId() {
    return this._identityId;
  }
  flush() {
    this._identityId = -1;
    return true;
  }
  parse(wrapper) {
    this._identityId = wrapper.readInteger();
    return true;
  }
};
