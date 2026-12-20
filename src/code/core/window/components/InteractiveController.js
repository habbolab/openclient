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
  set toolTipCaption(e) {
    this._toolTipCaption = e ?? String(this.getDefaultProperty(PropertyKeys.TOOL_TIP_CAPTION).value);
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
  setMouseCursorForState(e, t) {
    if (this._interactiveSelf.testStateFlag(WindowState.WINDOW_STATE_DISABLED)) return MouseCursorType.ARROW;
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
    return this._mouseCursorByState === null
      ? MouseCursorType.DEFAULT
      : (this._mouseCursorByState.getValue(e) ?? MouseCursorType.DEFAULT);
  }
  constructWindow(e, t, r, a, s, o, d, c, f = null, l = null, b = 0, _ = "") {
    a |= WindowParam.WINDOW_PARAM_INPUT_EVENT_PROCESSOR;
    let propertyDefaults = s.getWindowFactory().getThemeManager().getPropertyDefaults(r);
    let p = Number(propertyDefaults.get(PropertyKeys.TOOL_TIP_DELAY).value);
    let m = String(propertyDefaults.get(PropertyKeys.TOOL_TIP_CAPTION).value);
    let v = !!propertyDefaults.get(PropertyKeys.TOOL_TIP_IS_DYNAMIC).value;
    let w = !!propertyDefaults.get(PropertyKeys.INTERACTIVE_CURSOR_DISABLED).value;
    super.constructWindow(e, t, r, a, s, o, d, c ?? void 0, f ?? void 0, l ?? void 0, b, _);
    this._toolTipDelay = p;
    this._toolTipCaption = m;
    this._toolTipIsDynamic = v;
    this._interactiveCursorDisabled = w;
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
  set properties(e) {
    InteractiveController.readInteractiveWindowProperties(this, e);
    super.properties = e;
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
  static readInteractiveWindowProperties(interactiveWindow, t) {
    for (let r of t)
      switch (r.key) {
        case PropertyKeys.TOOL_TIP_CAPTION:
          if (r.value !== interactiveWindow.toolTipCaption) {
            interactiveWindow.toolTipCaption = r.value;
          }
          break;
        case PropertyKeys.TOOL_TIP_DELAY:
          if (r.value !== interactiveWindow.toolTipDelay) {
            interactiveWindow.toolTipDelay = r.value;
          }
          break;
        case PropertyKeys.TOOL_TIP_IS_DYNAMIC:
          if (r.value !== interactiveWindow.toolTipIsDynamic) {
            interactiveWindow.toolTipIsDynamic = r.value;
          }
          break;
        case PropertyKeys.INTERACTIVE_CURSOR_DISABLED:
          if (r.value !== interactiveWindow.interactiveCursorDisabled) {
            interactiveWindow.interactiveCursorDisabled = r.value;
          }
          break;
      }
  }
  static writeInteractiveWindowProperties(interactiveWindow, t) {
    t.push(interactiveWindow.createProperty(PropertyKeys.TOOL_TIP_CAPTION, interactiveWindow.toolTipCaption));
    t.push(interactiveWindow.createProperty(PropertyKeys.TOOL_TIP_DELAY, interactiveWindow.toolTipDelay));
    t.push(interactiveWindow.createProperty(PropertyKeys.TOOL_TIP_IS_DYNAMIC, interactiveWindow.toolTipIsDynamic));
    t.push(
      interactiveWindow.createProperty(
        PropertyKeys.INTERACTIVE_CURSOR_DISABLED,
        interactiveWindow.interactiveCursorDisabled,
      ),
    );
    return t;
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
