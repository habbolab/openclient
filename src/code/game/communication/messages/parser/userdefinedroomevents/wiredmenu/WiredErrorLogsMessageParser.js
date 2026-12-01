var WiredErrorLogsMessageParser = class {
  static {
    __name(this, "WiredErrorLogsMessageParser");
  }
  _errors = null;
  flush() {
    this._errors = null;
    return true;
  }
  parse(e) {
    this._errors = [];
    let t = e.readInteger();
    for (let r = 0; r < t; r += 1) this._errors.push(new WiredErrorData(e));
    return true;
  }
  get errors() {
    return this._errors;
  }
};
