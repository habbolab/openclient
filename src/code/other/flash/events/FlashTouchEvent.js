var FlashTouchEvent = class extends FlashEvent {
  constructor(
    type = "",
    bubbles = false,
    cancelable = false,
    touchPointID = 0,
    isPrimaryTouchPoint = true,
    stageX = 0,
    stageY = 0,
    sizeX = 0,
    sizeY = 0,
    pressure = 0,
    relatedObject = null,
    ctrlKey = false,
    altKey = false,
    shiftKey = false,
    commandKey = false,
    controlKey = false,
  ) {
    super(type, bubbles, cancelable);
    this.touchPointID = touchPointID;
    this.isPrimaryTouchPoint = isPrimaryTouchPoint;
    this.stageX = stageX;
    this.stageY = stageY;
    this.sizeX = sizeX;
    this.sizeY = sizeY;
    this.pressure = pressure;
    this.relatedObject = relatedObject;
    this.ctrlKey = ctrlKey;
    this.altKey = altKey;
    this.shiftKey = shiftKey;
    this.commandKey = commandKey;
    this.controlKey = controlKey;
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
