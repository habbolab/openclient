var HabboToolbarEvent = class extends FlashEvent {
  static {
    __name(this, "HabboToolbarEvent");
  }
  static CAMERA_LAUNCH_ORIGIN_CHAT = "chatCameraCommand";
  static CAMERA_LAUNCH_ORIGIN_EIW_MAKE_OWN = "imageWidgetMakeOwn";
  static CAMERA_LAUNCH_ORIGIN_ROOM_TOOL = "roomToolsMenu";
  static CAMERA_LAUNCH_ORIGIN_TOOLBAR = "toolBarCameraIcon";
  static CAMERA_TOGGLE = "HTE_ICON_CAMERA";
  static GROUP_ROOM_INFO_CLICK = "HTE_GROUP_ROOM_INFO_CLICK";
  static RESIZED = "HTE_RESIZED";
  static TOOLBAR_CLICK = "HTE_TOOLBAR_CLICK";
  static ZOOM_TOGGLE = "HTIE_ICON_ZOOM";
  _iconId;
  _iconName;
  constructor(type, bubbles = false, cancelable = false) {
    super(type, bubbles, cancelable);
  }
  set iconId(iconId) {
    this._iconId = iconId;
  }
  get iconId() {
    return this._iconId;
  }
  set iconName(iconName) {
    this._iconName = iconName;
  }
  get iconName() {
    return this._iconName;
  }
};
