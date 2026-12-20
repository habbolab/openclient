var TextLinkController = class extends TextController {
  static {
    __name(this, "TextLinkController");
  }
  _toolTipDelay = 0;
  _toolTipCaption = "";
  _toolTipIsDynamic = false;
  _interactiveCursorDisabled = false;
  _mouseCursorByState = null;
  constructWindow(
    name,
    type,
    style,
    param,
    context,
    rectangle,
    parent,
    procedure,
    properties = null,
    tags = null,
    id = 0,
    dynamicStyle = "",
  ) {
    let themeManager = context.getWindowFactory().getThemeManager();
    super.constructWindow(
      name,
      type,
      style,
      (param | WindowParam.WINDOW_PARAM_INPUT_EVENT_PROCESSOR) & ~WindowParam.WINDOW_PARAM_USE_PARENT_GRAPHIC_CONTEXT,
      context,
      rectangle,
      parent,
      procedure,
      properties,
      tags,
      id,
      dynamicStyle,
    );
    this._toolTipDelay = Number(themeManager.getPropertyDefaults(style).get(PropertyKeys.TOOL_TIP_DELAY).value);
    this._toolTipCaption = String(themeManager.getPropertyDefaults(style).get(PropertyKeys.TOOL_TIP_CAPTION).value);
    this._toolTipIsDynamic = !!themeManager.getPropertyDefaults(style).get(PropertyKeys.TOOL_TIP_IS_DYNAMIC).value;
    this._interactiveCursorDisabled = !!themeManager
      .getPropertyDefaults(style)
      .get(PropertyKeys.INTERACTIVE_CURSOR_DISABLED).value;
    this.immediateClickMode = true;
    this.mouseThreshold = 0;
  }
  update(windowController, windowEvent) {
    let result = super.update(windowController, windowEvent);
    if (windowController === this) {
      InteractiveController.processInteractiveWindowEvents(this, windowEvent);
    }
    return result;
  }
  get mouseCursorType() {
    return 0;
  }
  set mouseCursorType(mouseCursorType) {}
  get toolTipCaption() {
    return this._toolTipCaption ?? "";
  }
  set toolTipCaption(toolTipCaption) {
    this._toolTipCaption = toolTipCaption ?? "";
  }
  get toolTipDelay() {
    return this._toolTipDelay ?? 0;
  }
  set toolTipDelay(toolTipDelay) {
    this._toolTipDelay = toolTipDelay;
  }
  get toolTipIsDynamic() {
    return this._toolTipIsDynamic ?? false;
  }
  set toolTipIsDynamic(toolTipIsDynamic) {
    this._toolTipIsDynamic = toolTipIsDynamic;
  }
  get interactiveCursorDisabled() {
    return this._interactiveCursorDisabled ?? false;
  }
  set interactiveCursorDisabled(interactiveCursorDisabled) {
    this._interactiveCursorDisabled = interactiveCursorDisabled;
  }
  setMouseCursorForState(state, cursorType) {
    if (this._mouseCursorByState == null) {
      this._mouseCursorByState = new Map();
    }
    let previousCursorType = this._mouseCursorByState.get(state) ?? MouseCursorType.DEFAULT;
    if (cursorType === MouseCursorType.DEFAULT || cursorType === -1) {
      this._mouseCursorByState.delete(state);
    } else {
      this._mouseCursorByState.set(state, cursorType);
    }
    return previousCursorType;
  }
  getMouseCursorByState(state) {
    return this._mouseCursorByState?.get(state) ?? MouseCursorType.DEFAULT;
  }
  showToolTip(toolTipWindow) {
    throw new Error("Unimplemented method!");
  }
  hideToolTip() {
    throw new Error("Unimplemented method!");
  }
  get properties() {
    return InteractiveController.writeInteractiveWindowProperties(this, super.properties);
  }
  set properties(properties) {
    InteractiveController.readInteractiveWindowProperties(this, properties);
    super.properties = properties;
  }
};
