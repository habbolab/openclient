var GestureEvent = class extends FlashEvent {
  constructor(type = "", bubbles = false, cancelable = false, stageX = 0, stageY = 0) {
    super(type, bubbles, cancelable);
    this.stageX = stageX;
    this.stageY = stageY;
  }
  static {
    __name(this, "GestureEvent");
  }
};
