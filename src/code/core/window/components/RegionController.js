var RegionController = class RegionController extends ContainerController {
  static {
    __name(this, "RegionController");
  }
  static KEY_TOOLTIP_CAPTION = "tool_tip_caption";
  static DEF_TOOLTIP_CAPTION = "";
  static KEY_TOOLTIP_DELAY = "tool_tip_delay";
  static DEF_TOOLTIP_DELAY = 500;
  _toolTipDelay = RegionController.DEF_TOOLTIP_DELAY;
  _toolTipCaption = RegionController.DEF_TOOLTIP_CAPTION;
  _toolTipIsDynamic = false;
  _interactiveCursorDisabled = false;
  _mouseCursorByState = null;
  get _regionSelf() {
    return this;
  }
  set toolTipCaption(e) {
    this._toolTipCaption = e ?? "";
  }
  get toolTipCaption() {
    return this._toolTipCaption ?? "";
  }
  set toolTipDelay(toolTipDelay) {
    this._toolTipDelay = toolTipDelay;
  }
  get toolTipDelay() {
    return this._toolTipDelay ?? RegionController.DEF_TOOLTIP_DELAY;
  }
  showToolTip(toolTipWindow) {}
  hideToolTip() {}
  setMouseCursorForState(e, t) {
    if (this._mouseCursorByState === null) {
      this._mouseCursorByState = new HabboMap();
    }
    let value = this._mouseCursorByState.getValue(e) ?? 0;
    if (t === MouseCursorType.DEFAULT || t === -1) {
      this._mouseCursorByState.remove(e);
    } else {
      this._mouseCursorByState.add(e, t);
    }
    return value;
  }
  getMouseCursorByState(e) {
    return this._regionSelf.testStateFlag(WindowState.WINDOW_STATE_DISABLED)
      ? MouseCursorType.ARROW
      : this._mouseCursorByState === null
        ? MouseCursorType.DEFAULT
        : (this._mouseCursorByState.getValue(e) ?? MouseCursorType.DEFAULT);
  }
  constructWindow(e, t, r, a, s, o, d, c = null, f = null, l = null, b = 0, _ = "") {
    super.constructWindow(e, t, r, a | WindowParam.WINDOW_PARAM_INPUT_EVENT_PROCESSOR, s, o, d, c, f, l, b, _);
  }
  update(windowController, windowEvent) {
    let r = super.update(windowController, windowEvent);
    if (windowController === this) {
      InteractiveController.processInteractiveWindowEvents(this, windowEvent);
    }
    return r;
  }
  get properties() {
    return InteractiveController.writeInteractiveWindowProperties(this, super.properties);
  }
  set properties(e) {
    InteractiveController.readInteractiveWindowProperties(this, e);
    super.properties = e;
  }
  set toolTipIsDynamic(toolTipIsDynamic) {
    this._toolTipIsDynamic = toolTipIsDynamic;
  }
  get toolTipIsDynamic() {
    return this._toolTipIsDynamic ?? false;
  }
  get interactiveCursorDisabled() {
    return this._interactiveCursorDisabled ?? false;
  }
  set interactiveCursorDisabled(interactiveCursorDisabled) {
    this._interactiveCursorDisabled = interactiveCursorDisabled;
  }
};
