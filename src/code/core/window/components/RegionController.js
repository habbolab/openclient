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
  set toolTipCaption(toolTipCaption) {
    this._toolTipCaption = toolTipCaption ?? "";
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
  setMouseCursorForState(state, cursor) {
    if (this._mouseCursorByState === null) {
      this._mouseCursorByState = new HabboMap();
    }
    let value = this._mouseCursorByState.getValue(state) ?? 0;
    if (cursor === MouseCursorType.DEFAULT || cursor === -1) {
      this._mouseCursorByState.remove(state);
    } else {
      this._mouseCursorByState.add(state, cursor);
    }
    return value;
  }
  getMouseCursorByState(state) {
    return this._regionSelf.testStateFlag(WindowState.WINDOW_STATE_DISABLED)
      ? MouseCursorType.ARROW
      : this._mouseCursorByState === null
        ? MouseCursorType.DEFAULT
        : (this._mouseCursorByState.getValue(state) ?? MouseCursorType.DEFAULT);
  }
  constructWindow(
    name,
    type,
    style,
    param,
    context,
    rectangle,
    parent,
    procedure = null,
    properties = null,
    tags = null,
    id = 0,
    dynamicStyle = "",
  ) {
    super.constructWindow(
      name,
      type,
      style,
      param | WindowParam.WINDOW_PARAM_INPUT_EVENT_PROCESSOR,
      context,
      rectangle,
      parent,
      procedure,
      properties,
      tags,
      id,
      dynamicStyle,
    );
  }
  update(windowController, windowEvent) {
    let handled = super.update(windowController, windowEvent);
    if (windowController === this) {
      InteractiveController.processInteractiveWindowEvents(this, windowEvent);
    }
    return handled;
  }
  get properties() {
    return InteractiveController.writeInteractiveWindowProperties(this, super.properties);
  }
  set properties(properties) {
    InteractiveController.readInteractiveWindowProperties(this, properties);
    super.properties = properties;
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
