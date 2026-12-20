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
  constructor(wrapper) {
    this._adId = wrapper.readInteger();
    this._ownerAvatarId = wrapper.readInteger();
    this._ownerAvatarName = wrapper.readString();
    this._flatId = wrapper.readInteger();
    this._eventType = wrapper.readInteger();
    this._eventName = wrapper.readString();
    this._eventDescription = wrapper.readString();
    let minutesSinceCreation = wrapper.readInteger();
    let minutesUntilExpiration = wrapper.readInteger();
    let date = new Date();
    let creationTimestamp = date.getTime() - minutesSinceCreation * 60 * 1e3;
    let creationDate = new Date(creationTimestamp);
    this._creationTime =
      creationDate.getDate() +
      "-" +
      creationDate.getMonth() +
      "-" +
      creationDate.getFullYear() +
      " " +
      creationDate.getHours() +
      ":" +
      creationDate.getMinutes();
    this._expirationDate = new Date(date.getTime() + minutesUntilExpiration * 60 * 1e3);
    this._categoryId = wrapper.readInteger();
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
