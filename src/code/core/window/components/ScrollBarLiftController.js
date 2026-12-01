var ScrollBarLiftController = class extends InteractiveController {
  static {
    __name(this, "ScrollBarLiftController");
  }
  _scrollbarOffsetX = 0;
  _scrollbarOffsetY = 0;
  _scrollBar = null;
  get scrollbarOffsetX() {
    return this._scrollbarOffsetX;
  }
  get scrollbarOffsetY() {
    return this._scrollbarOffsetY;
  }
  set scrollbarOffsetX(e) {}
  set scrollbarOffsetY(e) {}
  constructWindow(e, t, r, a, s, o, d, c, f = null, l = null, b = 0, _ = "") {
    a |= WindowParam.WINDOW_PARAM_BOUND_TO_PARENT_RECT;
    a |= WindowParam.WINDOW_PARAM_MOUSE_DRAGGING_TARGET;
    a |= WindowParam.WINDOW_PARAM_MOUSE_DRAGGING_TRIGGER;
    super.constructWindow(e, t, r, a, s, o, d, c, f, l, b, _);
    let u = d;
    for (; u !== null;)
      if (isScrollbarWindow(u)) {
        this._scrollBar = u;
        u = null;
      } else {
        u = u.parent;
      }
    if (this._scrollBar?.horizontal) {
      this.limits.minWidth = this.width;
    } else {
      this.limits.minHeight = this.height;
    }
  }
  offset(e, t) {
    super.offset(e, t);
    this._scrollbarOffsetX = this.x !== 0 ? this.x / Number(this._parent.width - this.width) : 0;
    this._scrollbarOffsetY = this.y !== 0 ? this.y / Number(this._parent.height - this.height) : 0;
    if (this._parent !== this._scrollBar && this._scrollBar !== null) {
      let r = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_CHILD_RELOCATED, this, null);
      this._scrollBar.update(this, r);
      r.recycle();
    }
  }
};
