var RoomModerationSettings = class {
  static {
    __name(this, "RoomModerationSettings");
  }
  static MODERATION_LEVEL_GROUP_ADMINS = 4;
  static MODERATION_LEVEL_GROUP_ADMINS_AND_RIGHTS = 5;
  static MODERATION_LEVEL_ALL = 2;
  static MODERATION_LEVEL_NONE = 0;
  static MODERATION_LEVEL_USER_WITH_RIGHTS = 1;
  _whoCanMute;
  _whoCanKick;
  _whoCanBan;
  constructor(wrapper) {
    this._whoCanMute = wrapper.readInteger();
    this._whoCanKick = wrapper.readInteger();
    this._whoCanBan = wrapper.readInteger();
  }
  get whoCanMute() {
    return this._whoCanMute;
  }
  get whoCanKick() {
    return this._whoCanKick;
  }
  get whoCanBan() {
    return this._whoCanBan;
  }
};
