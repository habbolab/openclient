var RoomWidgetAvatarEditorUpdateEvent = class extends RoomWidgetUpdateEvent {
  static {
    __name(this, "RoomWidgetAvatarEditorUpdateEvent");
  }
  static AVATAR_EDITOR_CLOSED = "RWUE_AVATAR_EDITOR_CLOSED";
  static HIDE_AVATAR_EDITOR = "RWUE_HIDE_AVATAR_EDITOR";
  constructor(type, bubbles = false, cancelable = false) {
    super(type, bubbles, cancelable);
  }
};
