var GetLinkedAccountsMessageComposer = class {
  static {
    __name(this, "GetLinkedAccountsMessageComposer");
  }
  getMessageArray() {
    return [];
  }
  dispose() {}
};
var UnlinkAccountMessageComposer = class {
  static {
    __name(this, "UnlinkAccountMessageComposer");
  }
  constructor(identity) {
    this._identity = identity;
  }
  getMessageArray() {
    return [new Byte(this._identity.provider), this._identity.identifier];
  }
  dispose() {}
};
