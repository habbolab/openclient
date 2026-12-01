var LinkedAccountProvider = ((i) => {
  i[(i.GOOGLE = 1)] = "GOOGLE";
  i[(i.FACEBOOK = 2)] = "FACEBOOK";
  return i;
})(LinkedAccountProvider || {});
var LinkedAccountStatus = ((i) => {
  i[(i.SUCCESS = 0)] = "SUCCESS";
  i[(i.LINKING_NOT_ENABLED = 1)] = "LINKING_NOT_ENABLED";
  i[(i.SAFETY_LOCKED = 2)] = "SAFETY_LOCKED";
  i[(i.LAST_AUTHENTICATION_METHOD = 3)] = "LAST_AUTHENTICATION_METHOD";
  return i;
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
  parse(e) {
    let t = e.readInteger();
    let r = [];
    for (let a = 0; a < t; a++) {
      let s = e.readByte();
      let o = e.readString();
      let d = e.readString();
      if (s === 1 || s === 2) {
        r.push({ provider: s, identifier: o, email: d });
      }
    }
    this._identities = r;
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
  parse(e) {
    this._status = e.readByte();
    return true;
  }
};
var LinkedAccountsMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "LinkedAccountsMessageEvent");
  }
  constructor(e) {
    super(e, LinkedAccountsMessageParser);
  }
  get identities() {
    return this.parser instanceof LinkedAccountsMessageParser ? this.parser.identities : [];
  }
};
var UnlinkAccountResultMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "UnlinkAccountResultMessageEvent");
  }
  constructor(e) {
    super(e, UnlinkAccountResultMessageParser);
  }
  get status() {
    return this.parser instanceof UnlinkAccountResultMessageParser ? this.parser.status : -1;
  }
};
