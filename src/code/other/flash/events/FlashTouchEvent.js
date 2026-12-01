var FlashTouchEvent = class extends FlashEvent {
  constructor(
    t = "",
    r = false,
    a = false,
    s = 0,
    o = true,
    d = 0,
    c = 0,
    f = 0,
    l = 0,
    b = 0,
    _ = null,
    u = false,
    p = false,
    m = false,
    v = false,
    w = false,
  ) {
    super(t, r, a);
    this.touchPointID = s;
    this.isPrimaryTouchPoint = o;
    this.stageX = d;
    this.stageY = c;
    this.sizeX = f;
    this.sizeY = l;
    this.pressure = b;
    this.relatedObject = _;
    this.ctrlKey = u;
    this.altKey = p;
    this.shiftKey = m;
    this.commandKey = v;
    this.controlKey = w;
  }
  static {
    __name(this, "FlashTouchEvent");
  }
  static TOUCH_BEGIN = "touchBegin";
  static TOUCH_END = "touchEnd";
  static TOUCH_MOVE = "touchMove";
  static TOUCH_OUT = "touchOut";
  static TOUCH_OVER = "touchOver";
  static TOUCH_ROLL_OUT = "touchRollOut";
  static TOUCH_ROLL_OVER = "touchRollOver";
  static TOUCH_TAP = "touchTap";
};
