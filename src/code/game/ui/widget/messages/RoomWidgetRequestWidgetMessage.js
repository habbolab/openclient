var RoomWidgetRequestWidgetMessage = class extends RoomWidgetMessage {
  constructor(type, id = 0, category = 0) {
    super(type);
    this.id = id;
    this.category = category;
  }
  static {
    __name(this, "RoomWidgetRequestWidgetMessage");
  }
  static REQUEST_EFFECTS = "RWRWM_EFFECTS";
  static REQUEST_FURNI_CHOOSER = "RWRWM_FURNI_CHOOSER";
  static REQUEST_FURNI_CHOOSER_ADD = "RWRWM_FURNI_CHOOSER_ADD";
  static REQUEST_ME_MENU = "RWRWM_ME_MENU";
  static REQUEST_USER_CHOOSER = "RWRWM_USER_CHOOSER";
};
