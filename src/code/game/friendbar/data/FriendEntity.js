var FriendEntity = class FriendEntity {
  constructor(e, t, r, a, s, o, d, c, f, l) {
    this.id = e;
    this.name = t;
    this.realName = r;
    this.motto = a;
    this.gender = s;
    this.online = o;
    this.allowFollow = d;
    this.figure = c;
    this.categoryId = f;
    this.lastAccess = l;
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
  set logEventId(e) {
    this._logEventId = e;
  }
  getNextLogEventId() {
    FriendEntity.ROLLING_LOG_EVENT_ID += 1;
    return FriendEntity.ROLLING_LOG_EVENT_ID;
  }
};
