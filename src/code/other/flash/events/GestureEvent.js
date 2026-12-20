var GestureEvent = class extends FlashEvent {
  constructor(t = "", r = false, a = false, stageX = 0, stageY = 0) {
    super(t, r, a);
    this.stageX = stageX;
    this.stageY = stageY;
  }
  static {
    __name(this, "GestureEvent");
  }
};
