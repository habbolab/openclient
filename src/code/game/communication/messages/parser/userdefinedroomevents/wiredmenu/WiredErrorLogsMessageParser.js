var WiredErrorLogsMessageParser = class {
  static {
    __name(this, "WiredErrorLogsMessageParser");
  }
  _errors = null;
  flush() {
    this._errors = null;
    return true;
  }
  parse(wrapper) {
    this._errors = [];
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i += 1) this._errors.push(new WiredErrorData(wrapper));
    return true;
  }
  get errors() {
    return this._errors;
  }
};
