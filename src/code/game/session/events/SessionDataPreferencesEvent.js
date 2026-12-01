var SessionDataPreferencesEvent = class SessionDataPreferencesEvent extends FlashEvent {
  static {
    __name(this, "SessionDataPreferencesEvent");
  }
  static UPDATED = "APUE_UPDATED";
  _uiFlags;
  constructor(e, t = false, r = false) {
    super(SessionDataPreferencesEvent.UPDATED, t, r);
    this._uiFlags = e;
  }
  get uiFlags() {
    return this._uiFlags;
  }
};
