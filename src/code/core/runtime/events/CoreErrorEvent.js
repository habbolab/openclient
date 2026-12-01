var CoreErrorEvent = class extends WarningEvent {
  constructor(t, r, a, s, o = null) {
    super(t, r);
    this._critical = a;
    this._category = s;
    this._error = o;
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
