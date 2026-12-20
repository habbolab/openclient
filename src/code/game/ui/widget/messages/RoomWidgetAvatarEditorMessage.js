var RoomWidgetAvatarEditorMessage = class extends RoomWidgetMessage {
  static {
    __name(this, "RoomWidgetAvatarEditorMessage");
  }
  static WIDGET_MESSAGE_AVATAR_EDITOR_VIEW_DISPOSED = "RWAEM_AVATAR_EDITOR_VIEW_DISPOSED";
  static WIDGET_MESSAGE_GET_WARDROBE = "RWCM_GET_WARDROBE";
  static WIDGET_MESSAGE_OPEN_AVATAR_EDITOR = "RWCM_OPEN_AVATAR_EDITOR";
  _context;
  constructor(type, context = null) {
    super(type);
    this._context = context;
  }
  get context() {
    return this._context;
  }
};
