var WiredUIChoiceButton = class WiredUIChoiceButton {
  constructor(window, onClick) {
    this._window = window;
    this._onClick = onClick;
    this._window.procedure = (event) => this.onWindowEvent(event);
  }
  static {
    __name(this, "WiredUIChoiceButton");
  }
  static MIN_HEIGHT = 42;
  _r2147150cda4898 = "";
  _r338b8156c65ddb = false;
  get _rae37d8d4b335ac() {
    return this._r2147150cda4898;
  }
  get window() {
    return this._window;
  }
  get disposed() {
    return this._window.disposed;
  }
  get label() {
    return this._window.findChildByName("label");
  }
  render(text, r2147150cda4898, width) {
    this._r2147150cda4898 = r2147150cda4898;
    this._r338b8156c65ddb = false;
    this._window.width = width;
    this.label.width = width - 32;
    this.label.text = text;
    this.label.height = Math.ceil(this.label.textHeight) + 4;
    this._window.height = Math.max(WiredUIChoiceButton.MIN_HEIGHT, this.label.height + 20);
    this._r212cd4ecd15665(false, false);
  }
  onWindowEvent(event) {
    if (!(!(event instanceof WindowMouseEvent) || !this._window.isEnabled()))
      switch (event.type) {
        case WindowMouseEvent.CLICK:
          this._onClick(this);
          break;
        case WindowMouseEvent.DOWN:
          this._r338b8156c65ddb = true;
          this._r212cd4ecd15665(true, true);
          break;
        case WindowMouseEvent.OVER:
          this._r338b8156c65ddb = this._r338b8156c65ddb && event.buttonDown;
          this._r212cd4ecd15665(true, this._r338b8156c65ddb);
          break;
        case WindowMouseEvent.UP:
        case WindowMouseEvent.UP_OUTSIDE:
          this._r338b8156c65ddb = false;
          this._r212cd4ecd15665(
            event.type === WindowMouseEvent.UP &&
              this._window.findChildByName("choice_face").getStateFlag(WindowState.WINDOW_STATE_HOVERING),
            false,
          );
          break;
        case WindowMouseEvent.OUT:
          if (event.related == null || !this._window.windowIsChild(event.related)) {
            this._r212cd4ecd15665(false, false);
          }
          break;
      }
  }
  _r212cd4ecd15665(hovering, pressed) {
    for (let name of ["choice_face", "choice_rim"]) {
      let childByName = this._window.findChildByName(name);
      childByName.setStateFlag(WindowState.WINDOW_STATE_HOVERING, hovering);
      childByName.setStateFlag(WindowState.WINDOW_STATE_PRESSED, pressed);
    }
    this.label.y = Math.floor((this._window.height - this.label.height) / 2) + Number(pressed);
  }
  set disabled(disabled) {
    if (this._window.getStateFlag(WindowState.WINDOW_STATE_DISABLED) !== disabled) {
      this._r338b8156c65ddb = false;
      this._r212cd4ecd15665(false, false);
      WindowUtils.disableSection(this._window, disabled);
    }
  }
  dispose() {
    if (!this.disposed) {
      this._window.procedure = null;
      this._window.dispose();
    }
  }
};
