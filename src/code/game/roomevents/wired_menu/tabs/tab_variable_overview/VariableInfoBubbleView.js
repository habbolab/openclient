var VariableInfoBubbleView = class VariableInfoBubbleView {
  constructor(e) {
    this._roomEvents = e;
    let t = this._roomEvents.assets.getAssetByName("variable_value_info_bubble_xml");
    this._window = this._roomEvents.windowManager.buildFromXML(t?.content, 0);
    this._window.ignoreMouseEvents = true;
  }
  static {
    __name(this, "VariableInfoBubbleView");
  }
  static LOCATION_STACK_SIZE = 18;
  static BUBBLE_DROP_SPEED = 3;
  static MAX_VERTICAL_LEAD_RATIO = 0.05;
  static DESKTOP_WINDOW_LAYER = 1;
  static STATE_IDLE = 0;
  static STATE_ACTIVATING = 1;
  static STATE_ACTIVE = 1;
  _disposed = false;
  _state = VariableInfoBubbleView.STATE_IDLE;
  _objectId = 0;
  _category = 0;
  _isUserObject = false;
  _window;
  _maxStack = 0;
  _locationStack = new FixedSizeStack(VariableInfoBubbleView.LOCATION_STACK_SIZE);
  get disposed() {
    return this._disposed;
  }
  get objectId() {
    return this._objectId;
  }
  get category() {
    return this._category;
  }
  updateValue(e) {
    if (this._state !== VariableInfoBubbleView.STATE_IDLE) {
      this.valueText.text = e;
    }
  }
  setActive(e, t, r, a) {
    if (this._state === VariableInfoBubbleView.STATE_IDLE) {
      this.valueText.text = e;
      this._objectId = t;
      this._category = r;
      this._isUserObject = a;
      this._state = VariableInfoBubbleView.STATE_ACTIVATING;
    }
  }
  setInactive() {
    this.valueText.text = "";
    this._objectId = 0;
    this._category = 0;
    this._maxStack = 0;
    this._locationStack.reset();
    this._state = VariableInfoBubbleView.STATE_IDLE;
    this.hide();
  }
  update(e) {
    if (this._state === VariableInfoBubbleView.STATE_IDLE) return;
    let t = this._roomEvents.roomEngine;
    let r = this._roomEvents.roomDesktop;
    let a = t.getRoomObjectBoundingRectangle(t.activeRoomId, this._objectId, this._category, r.getFirstCanvasId());
    let s = t.getRoomObjectScreenLocation(t.activeRoomId, this._objectId, this._category, r.getFirstCanvasId());
    let o = r.getRoomViewRect();
    if (a != null && s != null && o != null) {
      a.offset(o.x, o.y);
      s.offset(o.x, o.y);
    }
    if (a == null || s == null) return;
    let d = this.getOffset(a);
    let c = s.y - a.top;
    this._locationStack.addValue(c);
    let f = this._locationStack.getMax();
    if (f < this._maxStack - VariableInfoBubbleView.BUBBLE_DROP_SPEED) {
      f = this._maxStack - VariableInfoBubbleView.BUBBLE_DROP_SPEED;
    }
    let l = s.y - f;
    this._maxStack = f;
    let _ = a.top + d - this.getMaximumVerticalLead(a);
    let u = l + d;
    if (u < _) {
      u = _;
    }
    this._window.x = s.x - this._window.width / 2;
    this._window.y = u;
    if (this._state === VariableInfoBubbleView.STATE_ACTIVATING) {
      this._state = VariableInfoBubbleView.STATE_ACTIVE;
      this.show();
    }
  }
  dispose() {
    if (!this._disposed) {
      this.hide();
      this._window?.dispose();
      this._window = null;
      this._roomEvents = null;
      this._locationStack = null;
      this._disposed = true;
    }
  }
  show() {
    this._window.visible = true;
    if (this._window.parent == null) {
      let e = this._roomEvents.windowManager.getDesktop(VariableInfoBubbleView.DESKTOP_WINDOW_LAYER);
      e?.addChild(this._window);
    } else this._window.activate();
  }
  hide() {
    if (this._window != null && ((this._window.visible = false), this._window.parent != null)) {
      let e = this._roomEvents?.windowManager.getDesktop(VariableInfoBubbleView.DESKTOP_WINDOW_LAYER);
      e?.removeChild(this._window);
    }
  }
  get valueText() {
    return this._window.findChildByName("value");
  }
  getOffset(e) {
    let t = -this._window.height;
    if (this._isUserObject) {
      t -= 10;
    } else {
      t -= 4;
    }
    return t;
  }
  getMaximumVerticalLead(e) {
    return Math.trunc(e.height * VariableInfoBubbleView.MAX_VERTICAL_LEAD_RATIO);
  }
};
