var VariableInfoBubbleView = class VariableInfoBubbleView {
  constructor(roomEvents) {
    this._roomEvents = roomEvents;
    let assetByName = this._roomEvents.assets.getAssetByName("variable_value_info_bubble_xml");
    this._window = this._roomEvents.windowManager.buildFromXML(assetByName?.content, 0);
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
  setActive(e, objectId, category, isUserObject) {
    if (this._state === VariableInfoBubbleView.STATE_IDLE) {
      this.valueText.text = e;
      this._objectId = objectId;
      this._category = category;
      this._isUserObject = isUserObject;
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
    let roomEngine = this._roomEvents.roomEngine;
    let roomDesktop = this._roomEvents.roomDesktop;
    let roomObjectBoundingRectangle = roomEngine.getRoomObjectBoundingRectangle(
      roomEngine.activeRoomId,
      this._objectId,
      this._category,
      roomDesktop.getFirstCanvasId(),
    );
    let roomObjectScreenLocation = roomEngine.getRoomObjectScreenLocation(
      roomEngine.activeRoomId,
      this._objectId,
      this._category,
      roomDesktop.getFirstCanvasId(),
    );
    let roomViewRect = roomDesktop.getRoomViewRect();
    if (roomObjectBoundingRectangle != null && roomObjectScreenLocation != null && roomViewRect != null) {
      roomObjectBoundingRectangle.offset(roomViewRect.x, roomViewRect.y);
      roomObjectScreenLocation.offset(roomViewRect.x, roomViewRect.y);
    }
    if (roomObjectBoundingRectangle == null || roomObjectScreenLocation == null) return;
    let offset = this.getOffset(roomObjectBoundingRectangle);
    let c = roomObjectScreenLocation.y - roomObjectBoundingRectangle.top;
    this._locationStack.addValue(c);
    let f = this._locationStack.getMax();
    if (f < this._maxStack - VariableInfoBubbleView.BUBBLE_DROP_SPEED) {
      f = this._maxStack - VariableInfoBubbleView.BUBBLE_DROP_SPEED;
    }
    let l = roomObjectScreenLocation.y - f;
    this._maxStack = f;
    let _ = roomObjectBoundingRectangle.top + offset - this.getMaximumVerticalLead(roomObjectBoundingRectangle);
    let u = l + offset;
    if (u < _) {
      u = _;
    }
    this._window.x = roomObjectScreenLocation.x - this._window.width / 2;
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
      let desktop = this._roomEvents.windowManager.getDesktop(VariableInfoBubbleView.DESKTOP_WINDOW_LAYER);
      desktop?.addChild(this._window);
    } else this._window.activate();
  }
  hide() {
    if (this._window != null && ((this._window.visible = false), this._window.parent != null)) {
      let desktop = this._roomEvents?.windowManager.getDesktop(VariableInfoBubbleView.DESKTOP_WINDOW_LAYER);
      desktop?.removeChild(this._window);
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
