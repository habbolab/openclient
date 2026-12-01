var WarningEvent = class extends FlashEvent {
  constructor(t, r) {
    super(t);
    this._message = r;
    this._message = this._message ?? "undefined";
  }
  static {
    __name(this, "WarningEvent");
  }
  get message() {
    return this._message;
  }
};
