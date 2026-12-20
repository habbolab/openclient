var MouseCursorControl = class MouseCursorControl {
  static {
    __name(this, "MouseCursorControl");
  }
  static _type = MouseCursorType.DEFAULT;
  static _displayStage = null;
  static _visible = true;
  static _disposed = false;
  static _onImageLoaded = true;
  static _cursorDisplayObject = null;
  static _customCursors = new Map();
  constructor(displayObject) {
    MouseCursorControl._displayStage = displayObject.stage;
  }
  static dispose() {
    if (!this._disposed) {
      if (this._cursorDisplayObject != null && this._displayStage != null) {
        this._displayStage.removeChild(this._cursorDisplayObject);
        this._displayStage.removeEventListener?.(FlashEvent.MOUSE_LEAVE, this.onStageMouseLeave);
        this._displayStage.removeEventListener?.(FlashMouseEvent.MOUSE_MOVE, this.onStageMouseMove);
        this._displayStage.removeEventListener?.(FlashMouseEvent.MOUSE_OVER, this.onStageMouseMove);
        this._displayStage.removeEventListener?.(FlashMouseEvent.MOUSE_OUT, this.onStageMouseMove);
      }
      this._disposed = true;
    }
  }
  static get disposed() {
    return this._disposed;
  }
  static get type() {
    return this._type;
  }
  static set type(type) {
    if (this._type !== type) {
      this._type = type;
      this._onImageLoaded = true;
    }
  }
  static get visible() {
    return this._visible;
  }
  static set visible(visible) {
    this._visible = visible;
    if (this._visible) {
      if (this._cursorDisplayObject != null) {
        this._cursorDisplayObject.visible = true;
      } else {
        Mouse.show();
      }
    } else {
      if (this._cursorDisplayObject != null) {
        this._cursorDisplayObject.visible = false;
      } else {
        Mouse.hide();
      }
    }
  }
  static change() {
    if (!this._onImageLoaded) return;
    let customCursor = this._customCursors.get(this._type) ?? null;
    if (customCursor != null) {
      if (this._cursorDisplayObject != null && this._displayStage != null) {
        this._displayStage.removeChild(this._cursorDisplayObject);
      } else {
        if (this._displayStage != null) {
          this._displayStage.addEventListener?.(FlashEvent.MOUSE_LEAVE, this.onStageMouseLeave);
          this._displayStage.addEventListener?.(FlashMouseEvent.MOUSE_MOVE, this.onStageMouseMove);
          this._displayStage.addEventListener?.(FlashMouseEvent.MOUSE_OVER, this.onStageMouseMove);
          this._displayStage.addEventListener?.(FlashMouseEvent.MOUSE_OUT, this.onStageMouseMove);
          Mouse.hide();
        }
      }
      this._cursorDisplayObject = customCursor;
      this._displayStage?.addChild(this._cursorDisplayObject);
    } else
      switch (
        (this._cursorDisplayObject != null &&
          this._displayStage != null &&
          (this._displayStage.removeChild(this._cursorDisplayObject),
          this._displayStage.removeEventListener?.(FlashEvent.MOUSE_LEAVE, this.onStageMouseLeave),
          this._displayStage.removeEventListener?.(FlashMouseEvent.MOUSE_MOVE, this.onStageMouseMove),
          this._displayStage.removeEventListener?.(FlashMouseEvent.MOUSE_OVER, this.onStageMouseMove),
          this._displayStage.removeEventListener?.(FlashMouseEvent.MOUSE_OUT, this.onStageMouseMove),
          (this._cursorDisplayObject = null),
          Mouse.show()),
        this._type)
      ) {
        case MouseCursorType.DEFAULT:
        case MouseCursorType.ARROW:
          Mouse.cursor = MouseCursor.AUTO;
          break;
        case MouseCursorType.ARROW_LINK:
          Mouse.cursor = MouseCursor.BUTTON;
          break;
        case MouseCursorType.DRAG:
        case MouseCursorType.MOVE:
        case MouseCursorType.MOVE_VERTICAL:
        case MouseCursorType.MOVE_HORIZONTAL:
          Mouse.cursor = MouseCursor.HAND;
          break;
        case MouseCursorType.IBEAM:
          Mouse.cursor = MouseCursor.IBEAM;
          break;
        case MouseCursorType.NONE:
          Mouse.cursor = MouseCursor.AUTO;
          Mouse.hide();
          break;
      }
    this._onImageLoaded = false;
  }
  static defineCustomCursorType(type, displayObject) {
    this._customCursors.set(type, displayObject);
  }
  static onStageMouseMove = __name((...args) => {
    let mouseEvent = args[0];
    if (this._cursorDisplayObject != null && mouseEvent != null) {
      this._cursorDisplayObject.x = mouseEvent.stageX - 2;
      this._cursorDisplayObject.y = mouseEvent.stageY;
      if (this._type === MouseCursorType.DEFAULT) {
        this._visible = false;
        Mouse.show();
      } else {
        this._visible = true;
        Mouse.hide();
      }
    }
  }, "onStageMouseMove");
  static onStageMouseLeave = __name((...args) => {
    if (this._cursorDisplayObject != null && this._type !== MouseCursorType.DEFAULT) {
      Mouse.hide();
      this._visible = false;
    }
  }, "onStageMouseLeave");
};
