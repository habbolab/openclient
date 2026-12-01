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
  parse(e) {
    this._accountId = e.readInteger();
    let t = e.readInteger();
    for (let r = 0; r < t; r++) this._suggestedLoginActions.push(e.readShort());
    this._identityId = e.readInteger();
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
