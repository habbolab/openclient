var RoomWidgetTutorialEvent = class extends RoomWidgetUpdateEvent {
  static {
    __name(this, "RoomWidgetTutorialEvent");
  }
  static AVATAR_EDITOR_TUTORIAL_START = "HHTPNUFWE_AE_STARTED";
  static AE_HIGHLIGHT = "HHTPNUFWE_AE_HIGHLIGHT";
  constructor(e, t = false, r = false) {
    super(e, t, r);
  }
};
