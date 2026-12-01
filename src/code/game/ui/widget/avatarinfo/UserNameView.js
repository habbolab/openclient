var UserNameView = class UserNameView extends AvatarContextInfoView {
  static {
    __name(this, "UserNameView");
  }
  static DEFAULT_BG_COLOR = 4288528218;
  static DEFAULT_FADE_DELAY_MS = 8e3;
  _objectId = 0;
  _isGameRoomMode = false;
  constructor(e, t = false) {
    super(e);
    this._isGameRoomMode = t;
  }
  get objectId() {
    return this._objectId;
  }
  get isGameRoomMode() {
    return this._isGameRoomMode;
  }
  static setup(
    e,
    t,
    r,
    a,
    s,
    o = 0,
    d = UserNameView.DEFAULT_BG_COLOR,
    c = UserNameView.DEFAULT_FADE_DELAY_MS,
    f = false,
  ) {
    e._objectId = typeof o == "number" ? o : 0;
    e._fadeStartDelay = c;
    AvatarContextInfoView.setup(e, t, r, a, s, false, typeof d == "boolean" ? d : f);
    if (e.window != null) {
      e.window.color = typeof d == "number" ? d : UserNameView.DEFAULT_BG_COLOR;
    }
  }
  get maximumBlend() {
    return this._isGameRoomMode ? 0.75 : super.maximumBlend;
  }
};
