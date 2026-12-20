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
  set scrollbarOffsetX(scrollbarOffsetX) {}
  set scrollbarOffsetY(scrollbarOffsetY) {}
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
    param |= WindowParam.WINDOW_PARAM_BOUND_TO_PARENT_RECT;
    param |= WindowParam.WINDOW_PARAM_MOUSE_DRAGGING_TARGET;
    param |= WindowParam.WINDOW_PARAM_MOUSE_DRAGGING_TRIGGER;
    super.constructWindow(
      name,
      type,
      style,
      param,
      context,
      rectangle,
      parent,
      procedure,
      properties,
      tags,
      id,
      dynamicStyle,
    );
    let ancestor = parent;
    for (; ancestor !== null;)
      if (isScrollbarWindow(ancestor)) {
        this._scrollBar = ancestor;
        ancestor = null;
      } else {
        ancestor = ancestor.parent;
      }
    if (this._scrollBar?.horizontal) {
      this.limits.minWidth = this.width;
    } else {
      this.limits.minHeight = this.height;
    }
  }
  offset(offsetX, offsetY) {
    super.offset(offsetX, offsetY);
    this._scrollbarOffsetX = this.x !== 0 ? this.x / Number(this._parent.width - this.width) : 0;
    this._scrollbarOffsetY = this.y !== 0 ? this.y / Number(this._parent.height - this.height) : 0;
    if (this._parent !== this._scrollBar && this._scrollBar !== null) {
      let event = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_CHILD_RELOCATED, this, null);
      this._scrollBar.update(this, event);
      event.recycle();
    }
  }
};
