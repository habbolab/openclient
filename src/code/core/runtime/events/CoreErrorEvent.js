var CoreErrorEvent = class extends WarningEvent {
  constructor(type, message, critical, category, error = null) {
    super(type, message);
    this._critical = critical;
    this._category = category;
    this._error = error;
  }
  static {
    __name(this, "FlashErrorEvent");
  }
  get category() {
    return this._category;
  }
  get critical() {
    return this._critical;
  }
  get error() {
    return this._error;
  }
};
