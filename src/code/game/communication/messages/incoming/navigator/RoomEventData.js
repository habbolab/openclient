var RoomEventData = class {
  static {
    __name(this, "RoomEventData");
  }
  _adId;
  _ownerAvatarId;
  _ownerAvatarName;
  _flatId;
  _categoryId;
  _eventType;
  _eventName;
  _eventDescription;
  _creationTime;
  _expirationDate;
  _disposed = false;
  constructor(e) {
    this._adId = e.readInteger();
    this._ownerAvatarId = e.readInteger();
    this._ownerAvatarName = e.readString();
    this._flatId = e.readInteger();
    this._eventType = e.readInteger();
    this._eventName = e.readString();
    this._eventDescription = e.readString();
    let t = e.readInteger();
    let r = e.readInteger();
    let a = new Date();
    let s = a.getTime() - t * 60 * 1e3;
    let o = new Date(s);
    this._creationTime =
      o.getDate() + "-" + o.getMonth() + "-" + o.getFullYear() + " " + o.getHours() + ":" + o.getMinutes();
    this._expirationDate = new Date(a.getTime() + r * 60 * 1e3);
    this._categoryId = e.readInteger();
  }
  get disposed() {
    return this._disposed;
  }
  get adId() {
    return this._adId;
  }
  get ownerAvatarId() {
    return this._ownerAvatarId;
  }
  get ownerAvatarName() {
    return this._ownerAvatarName;
  }
  get flatId() {
    return this._flatId;
  }
  get categoryId() {
    return this._categoryId;
  }
  get eventType() {
    return this._eventType;
  }
  get eventName() {
    return this._eventName;
  }
  get eventDescription() {
    return this._eventDescription;
  }
  get creationTime() {
    return this._creationTime;
  }
  get expirationDate() {
    return this._expirationDate;
  }
  dispose() {
    if (!this._disposed) {
      this._disposed = true;
    }
  }
};
