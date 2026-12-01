var GestureEvent = class extends FlashEvent {
  constructor(t = "", r = false, a = false, s = 0, o = 0) {
    super(t, r, a);
    this.stageX = s;
    this.stageY = o;
  }
  static {
    __name(this, "GestureEvent");
  }
};
