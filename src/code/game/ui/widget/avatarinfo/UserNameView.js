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
    userId,
    userName,
    roomIndex,
    userType,
    objectId = 0,
    backgroundColor = UserNameView.DEFAULT_BG_COLOR,
    fadeStartDelay = UserNameView.DEFAULT_FADE_DELAY_MS,
    isBlocked = false,
  ) {
    userNameView._objectId = typeof objectId == "number" ? objectId : 0;
    userNameView._fadeStartDelay = fadeStartDelay;
    AvatarContextInfoView.setup(
      userNameView,
      userId,
      userName,
      roomIndex,
      userType,
      false,
      typeof backgroundColor == "boolean" ? backgroundColor : isBlocked,
    );
    if (userNameView.window != null) {
      userNameView.window.color = typeof backgroundColor == "number" ? backgroundColor : UserNameView.DEFAULT_BG_COLOR;
    }
  }
  get maximumBlend() {
    return this._isGameRoomMode ? 0.75 : super.maximumBlend;
  }
};
