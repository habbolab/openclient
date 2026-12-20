var FlashKeyboardEvent = class extends FlashEvent {
  constructor(
    type = "",
    bubbles = false,
    cancelable = false,
    charCode = 0,
    keyCode = 0,
    keyLocation = 0,
    ctrlKey = false,
    altKey = false,
    shiftKey = false,
    commandKey = false,
    shortcutModifierKey = false,
  ) {
    super(type, bubbles, cancelable);
    this.charCode = charCode;
    this.keyCode = keyCode;
    this.keyLocation = keyLocation;
    this.ctrlKey = ctrlKey;
    this.altKey = altKey;
    this.shiftKey = shiftKey;
    this.commandKey = commandKey;
    this.shortcutModifierKey = shortcutModifierKey;
  }
  static {
    __name(this, "FlashKeyboardEvent");
  }
  static KEY_DOWN = "keyDown";
  static KEY_UP = "keyUp";
  handledByNativeInput = false;
  forwardedFromDom = false;
};
