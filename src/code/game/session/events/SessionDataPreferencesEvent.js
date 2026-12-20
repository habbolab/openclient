var SessionDataPreferencesEvent = class SessionDataPreferencesEvent extends FlashEvent {
  static {
    __name(this, "SessionDataPreferencesEvent");
  }
  static UPDATED = "APUE_UPDATED";
  _uiFlags;
  constructor(uiFlags, t = false, r = false) {
    super(SessionDataPreferencesEvent.UPDATED, t, r);
    this._uiFlags = uiFlags;
  }
  get uiFlags() {
    return this._uiFlags;
  }
};
