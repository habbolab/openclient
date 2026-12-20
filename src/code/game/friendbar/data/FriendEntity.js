var FriendEntity = class FriendEntity {
  constructor(id, name, realName, motto, gender, online, allowFollow, figure, categoryId, lastAccess) {
    this.id = id;
    this.name = name;
    this.realName = realName;
    this.motto = motto;
    this.gender = gender;
    this.online = online;
    this.allowFollow = allowFollow;
    this.figure = figure;
    this.categoryId = categoryId;
    this.lastAccess = lastAccess;
  }
  static {
    __name(this, "FriendEntity");
  }
  static ROLLING_LOG_EVENT_ID = 0;
  _notifications = null;
  _logEventId = -1;
  get notifications() {
    if (this._notifications == null) {
      this._notifications = [];
    }
    return this._notifications;
  }
  get logEventId() {
    return this._logEventId;
  }
  set logEventId(logEventId) {
    this._logEventId = logEventId;
  }
  getNextLogEventId() {
    FriendEntity.ROLLING_LOG_EVENT_ID += 1;
    return FriendEntity.ROLLING_LOG_EVENT_ID;
  }
};
