var UserNameView = class UserNameView extends AvatarContextInfoView {
  static {
    __name(this, "UserNameView");
  }
  static DEFAULT_BG_COLOR = 4288528218;
  static DEFAULT_FADE_DELAY_MS = 8e3;
  _objectId = 0;
  _isGameRoomMode = false;
  constructor(avatarInfoWidget, isGameRoomMode = false) {
    super(avatarInfoWidget);
    this._isGameRoomMode = isGameRoomMode;
  }
  get objectId() {
    return this._objectId;
  }
  get isGameRoomMode() {
    return this._isGameRoomMode;
  }
  static setup(
    userNameView,
    t,
    r,
    a,
    s,
    o = 0,
    d = UserNameView.DEFAULT_BG_COLOR,
    c = UserNameView.DEFAULT_FADE_DELAY_MS,
    f = false,
  ) {
    userNameView._objectId = typeof o == "number" ? o : 0;
    userNameView._fadeStartDelay = c;
    AvatarContextInfoView.setup(userNameView, t, r, a, s, false, typeof d == "boolean" ? d : f);
    if (userNameView.window != null) {
      userNameView.window.color = typeof d == "number" ? d : UserNameView.DEFAULT_BG_COLOR;
    }
  }
  get maximumBlend() {
    return this._isGameRoomMode ? 0.75 : super.maximumBlend;
  }
};
