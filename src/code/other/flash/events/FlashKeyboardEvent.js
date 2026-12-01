var FlashKeyboardEvent = class extends FlashEvent {
  constructor(
    t = "",
    r = false,
    a = false,
    s = 0,
    o = 0,
    d = 0,
    c = false,
    f = false,
    l = false,
    b = false,
    _ = false,
  ) {
    super(t, r, a);
    this.charCode = s;
    this.keyCode = o;
    this.keyLocation = d;
    this.ctrlKey = c;
    this.altKey = f;
    this.shiftKey = l;
    this.commandKey = b;
    this.shortcutModifierKey = _;
  }
  static {
    __name(this, "FlashKeyboardEvent");
  }
  static KEY_DOWN = "keyDown";
  static KEY_UP = "keyUp";
  handledByNativeInput = false;
  forwardedFromDom = false;
};
