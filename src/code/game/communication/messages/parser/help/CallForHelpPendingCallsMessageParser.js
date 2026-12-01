var CallForHelpPendingCallsMessageParser = class {
  static {
    __name(this, "CallForHelpPendingCallsMessageParser");
  }
  _callArray = [];
  flush() {
    this._callArray = [];
    return true;
  }
  parse(e) {
    this._callArray = [];
    let t = e.readInteger();
    for (let r = 0; r < t; r++)
      this._callArray.push({ callId: e.readString(), timeStamp: e.readString(), message: e.readString() });
    return true;
  }
  get callArray() {
    return this._callArray;
  }
  get callCount() {
    return this._callArray.length;
  }
};
