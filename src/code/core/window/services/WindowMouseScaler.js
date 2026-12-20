var WindowMouseScaler = class extends WindowMouseOperator {
  static {
    __name(this, "WindowMouseScaler");
  }
  constructor(displayObject) {
    super(displayObject);
  }
  operate(e, t) {
    if (this._window === null || this._window.disposed || this._mouse === null) return;
    let r = (this._flags & WindowParam.WINDOW_PARAM_HORIZONTAL_MOUSE_SCALING_TRIGGER) !== 0 ? e - this._mouse.x : 0;
    let a = (this._flags & WindowParam.WINDOW_PARAM_VERTICAL_MOUSE_SCALING_TRIGGER) !== 0 ? t - this._mouse.y : 0;
    this._window.scale(r, a);
  }
};
