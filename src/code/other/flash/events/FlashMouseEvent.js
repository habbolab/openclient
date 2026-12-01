var FlashMouseEvent = class extends FlashEvent {
  constructor(
    t = "",
    r = false,
    a = false,
    s = 0,
    o = 0,
    d = null,
    c = false,
    f = false,
    l = false,
    b = false,
    _ = 0,
    u = s,
    p = o,
    m = 0,
  ) {
    super(t, r, a);
    this.localX = s;
    this.localY = o;
    this.relatedObject = d;
    this.ctrlKey = c;
    this.altKey = f;
    this.shiftKey = l;
    this.buttonDown = b;
    this.delta = _;
    this.stageX = u;
    this.stageY = p;
    this.clickCount = m;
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
