var OpenUserInfo = class {
  constructor(e, t, r, a) {
    this._frame = e;
    this._main = t;
    this._userId = a;
    r.procedure = this.onClick;
  }
  static {
    __name(this, "OpenUserInfo");
  }
  onClick = __name((e) => {
    if (e.type === WindowMouseEvent.CLICK) {
      this._main.windowTracker.show(new UserInfoFrameCtrl(this._main, this._userId), this._frame, false, false, true);
    }
  }, "onClick");
};
