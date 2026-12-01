var RoomWidgetAvatarEditorUpdateEvent = class extends RoomWidgetUpdateEvent {
  static {
    __name(this, "RoomWidgetAvatarEditorUpdateEvent");
  }
  static AVATAR_EDITOR_CLOSED = "RWUE_AVATAR_EDITOR_CLOSED";
  static HIDE_AVATAR_EDITOR = "RWUE_HIDE_AVATAR_EDITOR";
  constructor(e, t = false, r = false) {
    super(e, t, r);
  }
};
