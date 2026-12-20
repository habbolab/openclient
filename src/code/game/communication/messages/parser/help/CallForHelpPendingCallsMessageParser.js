var CallForHelpPendingCallsMessageParser = class {
  static {
    __name(this, "CallForHelpPendingCallsMessageParser");
  }
  _callArray = [];
  flush() {
    this._callArray = [];
    return true;
  }
  parse(wrapper) {
    this._callArray = [];
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++)
      this._callArray.push({
        callId: wrapper.readString(),
        timeStamp: wrapper.readString(),
        message: wrapper.readString(),
      });
    return true;
  }
  get callArray() {
    return this._callArray;
  }
  get callCount() {
    return this._callArray.length;
  }
};
