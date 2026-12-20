var GuestRoomData = class GuestRoomData {
  static {
    __name(this, "GuestRoomData");
  }
  static THUMBNAIL_BITMASK = 1;
  static GROUPDATA_BITMASK = 2;
  static ROOMAD_BITMASK = 4;
  static SHOWOWNER_BITMASK = 8;
  static ALLOW_PETS_BITMASK = 16;
  static DISPLAY_ROOMAD_BITMASK = 32;
  _flatId;
  _roomName;
  _showOwner;
  _ownerId;
  _ownerName;
  _doorMode;
  _userCount;
  _maxUserCount;
  _description;
  _tradeMode;
  _score;
  _ranking;
  _categoryId;
  _habboGroupId = 0;
  _groupName = "";
  _groupBadgeCode = "";
  _tags = [];
  _thumbnail;
  _allowPets;
  _displayRoomEntryAd;
  _roomAdName = "";
  _roomAdDescription = "";
  _roomAdExpiresInMin = 0;
  _allInRoomMuted = false;
  _canMute = false;
  _disposed = false;
  _officialRoomPicRef = null;
  constructor(wrapper) {
    this._flatId = wrapper.readInteger();
    this._roomName = wrapper.readString();
    this._ownerId = wrapper.readInteger();
    this._ownerName = wrapper.readString();
    this._doorMode = wrapper.readInteger();
    this._userCount = wrapper.readInteger();
    this._maxUserCount = wrapper.readInteger();
    this._description = wrapper.readString();
    this._tradeMode = wrapper.readInteger();
    this._score = wrapper.readInteger();
    this._ranking = wrapper.readInteger();
    this._categoryId = wrapper.readInteger();
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this._tags.push(wrapper.readString());
    let flags = wrapper.readInteger();
    if ((flags & GuestRoomData.THUMBNAIL_BITMASK) > 0) {
      this._officialRoomPicRef = wrapper.readString();
    }
    if ((flags & GuestRoomData.GROUPDATA_BITMASK) > 0) {
      this._habboGroupId = wrapper.readInteger();
      this._groupName = wrapper.readString();
      this._groupBadgeCode = wrapper.readString();
    }
    if ((flags & GuestRoomData.ROOMAD_BITMASK) > 0) {
      this._roomAdName = wrapper.readString();
      this._roomAdDescription = wrapper.readString();
      this._roomAdExpiresInMin = wrapper.readInteger();
    }
    this._showOwner = (flags & GuestRoomData.SHOWOWNER_BITMASK) > 0;
    this._allowPets = (flags & GuestRoomData.ALLOW_PETS_BITMASK) > 0;
    this._displayRoomEntryAd = (flags & GuestRoomData.DISPLAY_ROOMAD_BITMASK) > 0;
    this._thumbnail = new RoomThumbnailData(null);
    this._thumbnail.setDefaults();
  }
  get disposed() {
    return this._disposed;
  }
  get flatId() {
    return this._flatId;
  }
  get roomName() {
    return this._roomName;
  }
  set roomName(roomName) {
    this._roomName = roomName;
  }
  get showOwner() {
    return this._showOwner;
  }
  get ownerId() {
    return this._ownerId;
  }
  get ownerName() {
    return this._ownerName;
  }
  get doorMode() {
    return this._doorMode;
  }
  get userCount() {
    return this._userCount;
  }
  get maxUserCount() {
    return this._maxUserCount;
  }
  get description() {
    return this._description;
  }
  get tradeMode() {
    return this._tradeMode;
  }
  get score() {
    return this._score;
  }
  get ranking() {
    return this._ranking;
  }
  get categoryId() {
    return this._categoryId;
  }
  get habboGroupId() {
    return this._habboGroupId;
  }
  get groupName() {
    return this._groupName;
  }
  get groupBadgeCode() {
    return this._groupBadgeCode;
  }
  get tags() {
    return this._tags;
  }
  get thumbnail() {
    return this._thumbnail;
  }
  get allowPets() {
    return this._allowPets;
  }
  get displayRoomEntryAd() {
    return this._displayRoomEntryAd;
  }
  get roomAdName() {
    return this._roomAdName;
  }
  get roomAdDescription() {
    return this._roomAdDescription;
  }
  get roomAdExpiresInMin() {
    return this._roomAdExpiresInMin;
  }
  get allInRoomMuted() {
    return this._allInRoomMuted;
  }
  set allInRoomMuted(allInRoomMuted) {
    this._allInRoomMuted = allInRoomMuted;
  }
  get officialRoomPicRef() {
    return this._officialRoomPicRef;
  }
  get canMute() {
    return this._canMute;
  }
  set canMute(canMute) {
    this._canMute = canMute;
  }
  dispose() {
    if (!this._disposed) {
      this._disposed = true;
      this._tags = null;
    }
  }
};
