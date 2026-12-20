var LinkedAccountProvider = ((enumObject) => {
  enumObject[(enumObject.GOOGLE = 1)] = "GOOGLE";
  enumObject[(enumObject.FACEBOOK = 2)] = "FACEBOOK";
  return enumObject;
})(LinkedAccountProvider || {});
var LinkedAccountStatus = ((enumObject) => {
  enumObject[(enumObject.SUCCESS = 0)] = "SUCCESS";
  enumObject[(enumObject.LINKING_NOT_ENABLED = 1)] = "LINKING_NOT_ENABLED";
  enumObject[(enumObject.SAFETY_LOCKED = 2)] = "SAFETY_LOCKED";
  enumObject[(enumObject.LAST_AUTHENTICATION_METHOD = 3)] = "LAST_AUTHENTICATION_METHOD";
  return enumObject;
})(LinkedAccountStatus || {});
var LinkedAccountsMessageParser = class {
  static {
    __name(this, "LinkedAccountsMessageParser");
  }
  _identities = [];
  get identities() {
    return this._identities;
  }
  flush() {
    this._identities = [];
    return true;
  }
  parse(wrapper) {
    let count = wrapper.readInteger();
    let identities = [];
    for (let i = 0; i < count; i++) {
      let provider = wrapper.readByte();
      let identifier = wrapper.readString();
      let email = wrapper.readString();
      if (provider === 1 || provider === 2) {
        identities.push({ provider, identifier, email });
      }
    }
    this._identities = identities;
    return true;
  }
};
var UnlinkAccountResultMessageParser = class {
  static {
    __name(this, "UnlinkAccountResultMessageParser");
  }
  _status = -1;
  get status() {
    return this._status;
  }
  flush() {
    this._status = -1;
    return true;
  }
  parse(wrapper) {
    this._status = wrapper.readByte();
    return true;
  }
};
var LinkedAccountsMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "LinkedAccountsMessageEvent");
  }
  constructor(callback) {
    super(callback, LinkedAccountsMessageParser);
  }
  get identities() {
    return this.parser instanceof LinkedAccountsMessageParser ? this.parser.identities : [];
  }
};
var UnlinkAccountResultMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "UnlinkAccountResultMessageEvent");
  }
  constructor(callback) {
    super(callback, UnlinkAccountResultMessageParser);
  }
  get status() {
    return this.parser instanceof UnlinkAccountResultMessageParser ? this.parser.status : -1;
  }
};
