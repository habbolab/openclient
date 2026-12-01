var TextLinkController = class extends TextController {
  static {
    __name(this, "TextLinkController");
  }
  _toolTipDelay = 0;
  _toolTipCaption = "";
  _toolTipIsDynamic = false;
  _interactiveCursorDisabled = false;
  _mouseCursorByState = null;
  constructWindow(e, t, r, a, s, o, d, c, f = null, l = null, b = 0, _ = "") {
    let u = s.getWindowFactory().getThemeManager();
    super.constructWindow(
      e,
      t,
      r,
      (a | WindowParam.WINDOW_PARAM_INPUT_EVENT_PROCESSOR) & ~WindowParam.WINDOW_PARAM_USE_PARENT_GRAPHIC_CONTEXT,
      s,
      o,
      d,
      c,
      f,
      l,
      b,
      _,
    );
    this._toolTipDelay = Number(u.getPropertyDefaults(r).get(PropertyKeys.TOOL_TIP_DELAY).value);
    this._toolTipCaption = String(u.getPropertyDefaults(r).get(PropertyKeys.TOOL_TIP_CAPTION).value);
    this._toolTipIsDynamic = !!u.getPropertyDefaults(r).get(PropertyKeys.TOOL_TIP_IS_DYNAMIC).value;
    this._interactiveCursorDisabled = !!u.getPropertyDefaults(r).get(PropertyKeys.INTERACTIVE_CURSOR_DISABLED).value;
    this.immediateClickMode = true;
    this.mouseThreshold = 0;
  }
  update(e, t) {
    let r = super.update(e, t);
    if (e === this) {
      InteractiveController.processInteractiveWindowEvents(this, t);
    }
    return r;
  }
  get mouseCursorType() {
    return 0;
  }
  set mouseCursorType(e) {}
  get toolTipCaption() {
    return this._toolTipCaption ?? "";
  }
  set toolTipCaption(e) {
    this._toolTipCaption = e ?? "";
  }
  get toolTipDelay() {
    return this._toolTipDelay ?? 0;
  }
  set toolTipDelay(e) {
    this._toolTipDelay = e;
  }
  get toolTipIsDynamic() {
    return this._toolTipIsDynamic ?? false;
  }
  set toolTipIsDynamic(e) {
    this._toolTipIsDynamic = e;
  }
  get interactiveCursorDisabled() {
    return this._interactiveCursorDisabled ?? false;
  }
  set interactiveCursorDisabled(e) {
    this._interactiveCursorDisabled = e;
  }
  setMouseCursorForState(e, t) {
    if (this._mouseCursorByState == null) {
      this._mouseCursorByState = new Map();
    }
    let r = this._mouseCursorByState.get(e) ?? MouseCursorType.DEFAULT;
    if (t === MouseCursorType.DEFAULT || t === -1) {
      this._mouseCursorByState.delete(e);
    } else {
      this._mouseCursorByState.set(e, t);
    }
    return r;
  }
  getMouseCursorByState(e) {
    return this._mouseCursorByState?.get(e) ?? MouseCursorType.DEFAULT;
  }
  showToolTip(e) {
    throw new Error("Unimplemented method!");
  }
  hideToolTip() {
    throw new Error("Unimplemented method!");
  }
  get properties() {
    return InteractiveController.writeInteractiveWindowProperties(this, super.properties);
  }
  set properties(e) {
    InteractiveController.readInteractiveWindowProperties(this, e);
    super.properties = e;
  }
};
