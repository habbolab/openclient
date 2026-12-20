var SessionDataPreferencesEvent = class SessionDataPreferencesEvent extends FlashEvent {
  static {
    __name(this, "SessionDataPreferencesEvent");
  }
  static UPDATED = "APUE_UPDATED";
  _uiFlags;
  constructor(uiFlags, bubbles = false, cancelable = false) {
    super(SessionDataPreferencesEvent.UPDATED, bubbles, cancelable);
    this._uiFlags = uiFlags;
  }
  get uiFlags() {
    return this._uiFlags;
  }
};
