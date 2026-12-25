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
  _choiceInputName = "";
  _isPressed = false;
  get inputKey() {
    return this._choiceInputName;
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
  render(text, choiceInputName, width) {
    this._choiceInputName = choiceInputName;
    this._isPressed = false;
    this._window.width = width;
    this.label.width = width - 32;
    this.label.text = text;
    this.label.height = Math.ceil(this.label.textHeight) + 4;
    this._window.height = Math.max(WiredUIChoiceButton.MIN_HEIGHT, this.label.height + 20);
    this.setFaceState(false, false);
  }
  onWindowEvent(event) {
    if (!(!(event instanceof WindowMouseEvent) || !this._window.isEnabled()))
      switch (event.type) {
        case WindowMouseEvent.CLICK:
          this._onClick(this);
          break;
        case WindowMouseEvent.DOWN:
          this._isPressed = true;
          this.setFaceState(true, true);
          break;
        case WindowMouseEvent.OVER:
          this._isPressed = this._isPressed && event.buttonDown;
          this.setFaceState(true, this._isPressed);
          break;
        case WindowMouseEvent.UP:
        case WindowMouseEvent.UP_OUTSIDE:
          this._isPressed = false;
          this.setFaceState(
            event.type === WindowMouseEvent.UP &&
              this._window.findChildByName("choice_face").getStateFlag(WindowState.WINDOW_STATE_HOVERING),
            false,
          );
          break;
        case WindowMouseEvent.OUT:
          if (event.related == null || !this._window.windowIsChild(event.related)) {
            this.setFaceState(false, false);
          }
          break;
      }
  }
  setFaceState(hovering, pressed) {
    for (let name of ["choice_face", "choice_rim"]) {
      let choicePart = this._window.findChildByName(name);
      choicePart.setStateFlag(WindowState.WINDOW_STATE_HOVERING, hovering);
      choicePart.setStateFlag(WindowState.WINDOW_STATE_PRESSED, pressed);
    }
    this.label.y = Math.floor((this._window.height - this.label.height) / 2) + Number(pressed);
  }
  set disabled(disabled) {
    if (this._window.getStateFlag(WindowState.WINDOW_STATE_DISABLED) !== disabled) {
      this._isPressed = false;
      this.setFaceState(false, false);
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
