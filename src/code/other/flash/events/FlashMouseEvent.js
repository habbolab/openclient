var FlashMouseEvent = class extends FlashEvent {
  constructor(
    type = "",
    bubbles = false,
    cancelable = false,
    localX = 0,
    localY = 0,
    relatedObject = null,
    ctrlKey = false,
    altKey = false,
    shiftKey = false,
    buttonDown = false,
    delta = 0,
    stageX = localX,
    stageY = localY,
    clickCount = 0,
  ) {
    super(type, bubbles, cancelable);
    this.localX = localX;
    this.localY = localY;
    this.relatedObject = relatedObject;
    this.ctrlKey = ctrlKey;
    this.altKey = altKey;
    this.shiftKey = shiftKey;
    this.buttonDown = buttonDown;
    this.delta = delta;
    this.stageX = stageX;
    this.stageY = stageY;
    this.clickCount = clickCount;
  }
  static {
    __name(this, "FlashMouseEvent");
  }
  static CLICK = "click";
  static DOUBLE_CLICK = "doubleClick";
  static RIGHT_CLICK = "rightClick";
  static MOUSE_DOWN = "mouseDown";
  static MOUSE_UP = "mouseUp";
  static POINTER_CANCEL = "pointerCancel";
  static MOUSE_MOVE = "mouseMove";
  static MOUSE_OVER = "mouseOver";
  static MOUSE_OUT = "mouseOut";
  static ROLL_OUT = "rollOut";
  static ROLL_OVER = "rollOver";
  static MOUSE_WHEEL = "mouseWheel";
  static MOUSE_WHEEL_HORIZONTAL = "mouseWheelHorizontal";
};
