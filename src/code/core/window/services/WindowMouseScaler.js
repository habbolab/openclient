var WindowMouseScaler = class extends WindowMouseOperator {
  static {
    __name(this, "WindowMouseScaler");
  }
  constructor(displayObject) {
    super(displayObject);
  }
  operate(mouseX, mouseY) {
    if (this._window === null || this._window.disposed || this._mouse === null) return;
    let scaleX =
      (this._flags & WindowParam.WINDOW_PARAM_HORIZONTAL_MOUSE_SCALING_TRIGGER) !== 0 ? mouseX - this._mouse.x : 0;
    let scaleY =
      (this._flags & WindowParam.WINDOW_PARAM_VERTICAL_MOUSE_SCALING_TRIGGER) !== 0 ? mouseY - this._mouse.y : 0;
    this._window.scale(scaleX, scaleY);
  }
};
