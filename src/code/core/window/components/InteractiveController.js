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
  set toolTipDelay(e) {
    this._toolTipDelay = e;
  }
  get toolTipDelay() {
    return this._toolTipDelay ?? 0;
  }
  setMouseCursorForState(e, t) {
    if (this._interactiveSelf.testStateFlag(WindowState.WINDOW_STATE_DISABLED)) return MouseCursorType.ARROW;
    if (this._mouseCursorByState === null) {
      this._mouseCursorByState = new HabboMap();
    }
    let r = this._mouseCursorByState.getValue(e) ?? 0;
    if (t === MouseCursorType.DEFAULT || t === -1) {
      this._mouseCursorByState.remove(e);
    } else {
      this._mouseCursorByState.add(e, t);
    }
    return r;
  }
  getMouseCursorByState(e) {
    return this._mouseCursorByState === null
      ? MouseCursorType.DEFAULT
      : (this._mouseCursorByState.getValue(e) ?? MouseCursorType.DEFAULT);
  }
  constructWindow(e, t, r, a, s, o, d, c, f = null, l = null, b = 0, _ = "") {
    a |= WindowParam.WINDOW_PARAM_INPUT_EVENT_PROCESSOR;
    let u = s.getWindowFactory().getThemeManager().getPropertyDefaults(r);
    let p = Number(u.get(PropertyKeys.TOOL_TIP_DELAY).value);
    let m = String(u.get(PropertyKeys.TOOL_TIP_CAPTION).value);
    let v = !!u.get(PropertyKeys.TOOL_TIP_IS_DYNAMIC).value;
    let w = !!u.get(PropertyKeys.INTERACTIVE_CURSOR_DISABLED).value;
    super.constructWindow(e, t, r, a, s, o, d, c ?? void 0, f ?? void 0, l ?? void 0, b, _);
    this._toolTipDelay = p;
    this._toolTipCaption = m;
    this._toolTipIsDynamic = v;
    this._interactiveCursorDisabled = w;
  }
  update(e, t) {
    if (e === this) {
      InteractiveController.processInteractiveWindowEvents(this, t);
    }
    return super.update(e, t);
  }
  showToolTip(e) {}
  hideToolTip() {}
  get properties() {
    return InteractiveController.writeInteractiveWindowProperties(this, super.properties);
  }
  set properties(e) {
    InteractiveController.readInteractiveWindowProperties(this, e);
    super.properties = e;
  }
  static processInteractiveWindowEvents(e, t) {
    let r = e.context;
    if (r == null) return;
    let a = r.getWindowServices().getToolTipAgentService();
    if (e.toolTipIsDynamic) {
      if (t.type === WindowMouseEvent.OVER) {
        a.begin(e);
      } else {
        if (t.type === WindowMouseEvent.MOVE) {
          a.updateCaption(e);
        } else {
          if (t.type === WindowMouseEvent.OUT) {
            a.end(e);
          }
        }
      }
    } else {
      if (e.toolTipCaption != null && e.toolTipCaption.length > 0) {
        if (t.type === WindowMouseEvent.OVER) {
          a.begin(e);
        } else {
          if (t.type === WindowMouseEvent.OUT) {
            a.end(e);
          }
        }
      }
    }
  }
  static readInteractiveWindowProperties(e, t) {
    for (let r of t)
      switch (r.key) {
        case PropertyKeys.TOOL_TIP_CAPTION:
          if (r.value !== e.toolTipCaption) {
            e.toolTipCaption = r.value;
          }
          break;
        case PropertyKeys.TOOL_TIP_DELAY:
          if (r.value !== e.toolTipDelay) {
            e.toolTipDelay = r.value;
          }
          break;
        case PropertyKeys.TOOL_TIP_IS_DYNAMIC:
          if (r.value !== e.toolTipIsDynamic) {
            e.toolTipIsDynamic = r.value;
          }
          break;
        case PropertyKeys.INTERACTIVE_CURSOR_DISABLED:
          if (r.value !== e.interactiveCursorDisabled) {
            e.interactiveCursorDisabled = r.value;
          }
          break;
      }
  }
  static writeInteractiveWindowProperties(e, t) {
    t.push(e.createProperty(PropertyKeys.TOOL_TIP_CAPTION, e.toolTipCaption));
    t.push(e.createProperty(PropertyKeys.TOOL_TIP_DELAY, e.toolTipDelay));
    t.push(e.createProperty(PropertyKeys.TOOL_TIP_IS_DYNAMIC, e.toolTipIsDynamic));
    t.push(e.createProperty(PropertyKeys.INTERACTIVE_CURSOR_DISABLED, e.interactiveCursorDisabled));
    return t;
  }
  set toolTipIsDynamic(e) {
    this._toolTipIsDynamic = e;
  }
  get toolTipIsDynamic() {
    return this._toolTipIsDynamic ?? false;
  }
  get interactiveCursorDisabled() {
    return this._interactiveCursorDisabled ?? false;
  }
  set interactiveCursorDisabled(e) {
    this._interactiveCursorDisabled = e;
  }
};
