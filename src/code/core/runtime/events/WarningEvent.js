var WarningEvent = class extends FlashEvent {
  constructor(type, message) {
    super(type);
    this._message = message;
    this._message = this._message ?? "undefined";
  }
  static {
    __name(this, "WarningEvent");
  }
  get message() {
    return this._message;
  }
};
