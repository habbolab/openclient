var FlashTextEvent = class extends FlashEvent {
  constructor(t = "", r = false, a = false, s = "") {
    super(t, r, a);
    this.text = s;
  }
  static {
    __name(this, "FlashTextEvent");
  }
  static TEXT_INPUT = "textInput";
  static LINK = "link";
};
