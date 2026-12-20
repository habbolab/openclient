var AuthenticationOKMessageParser = class {
  static {
    __name(this, "AuthenticationOKMessageParser");
  }
  _accountId = -1;
  _suggestedLoginActions = [];
  _identityId = -1;
  flush() {
    this._accountId = -1;
    this._suggestedLoginActions = [];
    this._identityId = -1;
    return true;
  }
  parse(wrapper) {
    this._accountId = wrapper.readInteger();
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this._suggestedLoginActions.push(wrapper.readShort());
    this._identityId = wrapper.readInteger();
    return true;
  }
  get accountId() {
    return this._accountId;
  }
  get suggestedLoginActions() {
    return this._suggestedLoginActions;
  }
  get identityId() {
    return this._identityId;
  }
};
