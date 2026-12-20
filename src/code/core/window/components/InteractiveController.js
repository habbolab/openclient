var InteractiveController = class InteractiveController extends WindowController {
  static {
    __name(this, "InteractiveController");
  }
  _toolTipDelay = 0;
  _toolTipCaption = "";
  _toolTipIsDynamic = false;
  _interactiveCursorDisabled = false;
  _mouseCursorByState = null;
  get _interactiveSelf() {
    return this;
  }
  set toolTipCaption(toolTipCaption) {
    this._toolTipCaption = toolTipCaption ?? String(this.getDefaultProperty(PropertyKeys.TOOL_TIP_CAPTION).value);
  }
  get toolTipCaption() {
    return this._toolTipCaption ?? "";
  }
  set toolTipDelay(toolTipDelay) {
    this._toolTipDelay = toolTipDelay;
  }
  get toolTipDelay() {
    return this._toolTipDelay ?? 0;
  }
  setMouseCursorForState(state, cursor) {
    if (this._interactiveSelf.testStateFlag(WindowState.WINDOW_STATE_DISABLED)) return MouseCursorType.ARROW;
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
    return this._mouseCursorByState === null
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
    procedure,
    properties = null,
    tags = null,
    id = 0,
    dynamicStyle = "",
  ) {
    param |= WindowParam.WINDOW_PARAM_INPUT_EVENT_PROCESSOR;
    let propertyDefaults = context.getWindowFactory().getThemeManager().getPropertyDefaults(style);
    let toolTipDelay = Number(propertyDefaults.get(PropertyKeys.TOOL_TIP_DELAY).value);
    let toolTipCaption = String(propertyDefaults.get(PropertyKeys.TOOL_TIP_CAPTION).value);
    let toolTipIsDynamic = !!propertyDefaults.get(PropertyKeys.TOOL_TIP_IS_DYNAMIC).value;
    let interactiveCursorDisabled = !!propertyDefaults.get(PropertyKeys.INTERACTIVE_CURSOR_DISABLED).value;
    super.constructWindow(
      name,
      type,
      style,
      param,
      context,
      rectangle,
      parent,
      procedure ?? void 0,
      properties ?? void 0,
      tags ?? void 0,
      id,
      dynamicStyle,
    );
    this._toolTipDelay = toolTipDelay;
    this._toolTipCaption = toolTipCaption;
    this._toolTipIsDynamic = toolTipIsDynamic;
    this._interactiveCursorDisabled = interactiveCursorDisabled;
  }
  update(windowController, windowEvent) {
    if (windowController === this) {
      InteractiveController.processInteractiveWindowEvents(this, windowEvent);
    }
    return super.update(windowController, windowEvent);
  }
  showToolTip(toolTipWindow) {}
  hideToolTip() {}
  get properties() {
    return InteractiveController.writeInteractiveWindowProperties(this, super.properties);
  }
  set properties(properties) {
    InteractiveController.readInteractiveWindowProperties(this, properties);
    super.properties = properties;
  }
  static processInteractiveWindowEvents(interactiveWindow, windowEvent) {
    let context = interactiveWindow.context;
    if (context == null) return;
    let toolTipAgentService = context.getWindowServices().getToolTipAgentService();
    if (interactiveWindow.toolTipIsDynamic) {
      if (windowEvent.type === WindowMouseEvent.OVER) {
        toolTipAgentService.begin(interactiveWindow);
      } else {
        if (windowEvent.type === WindowMouseEvent.MOVE) {
          toolTipAgentService.updateCaption(interactiveWindow);
        } else {
          if (windowEvent.type === WindowMouseEvent.OUT) {
            toolTipAgentService.end(interactiveWindow);
          }
        }
      }
    } else {
      if (interactiveWindow.toolTipCaption != null && interactiveWindow.toolTipCaption.length > 0) {
        if (windowEvent.type === WindowMouseEvent.OVER) {
          toolTipAgentService.begin(interactiveWindow);
        } else {
          if (windowEvent.type === WindowMouseEvent.OUT) {
            toolTipAgentService.end(interactiveWindow);
          }
        }
      }
    }
  }
  static readInteractiveWindowProperties(interactiveWindow, properties) {
    for (let property of properties)
      switch (property.key) {
        case PropertyKeys.TOOL_TIP_CAPTION:
          if (property.value !== interactiveWindow.toolTipCaption) {
            interactiveWindow.toolTipCaption = property.value;
          }
          break;
        case PropertyKeys.TOOL_TIP_DELAY:
          if (property.value !== interactiveWindow.toolTipDelay) {
            interactiveWindow.toolTipDelay = property.value;
          }
          break;
        case PropertyKeys.TOOL_TIP_IS_DYNAMIC:
          if (property.value !== interactiveWindow.toolTipIsDynamic) {
            interactiveWindow.toolTipIsDynamic = property.value;
          }
          break;
        case PropertyKeys.INTERACTIVE_CURSOR_DISABLED:
          if (property.value !== interactiveWindow.interactiveCursorDisabled) {
            interactiveWindow.interactiveCursorDisabled = property.value;
          }
          break;
      }
  }
  static writeInteractiveWindowProperties(interactiveWindow, properties) {
    properties.push(interactiveWindow.createProperty(PropertyKeys.TOOL_TIP_CAPTION, interactiveWindow.toolTipCaption));
    properties.push(interactiveWindow.createProperty(PropertyKeys.TOOL_TIP_DELAY, interactiveWindow.toolTipDelay));
    properties.push(
      interactiveWindow.createProperty(PropertyKeys.TOOL_TIP_IS_DYNAMIC, interactiveWindow.toolTipIsDynamic),
    );
    properties.push(
      interactiveWindow.createProperty(
        PropertyKeys.INTERACTIVE_CURSOR_DISABLED,
        interactiveWindow.interactiveCursorDisabled,
      ),
    );
    return properties;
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
