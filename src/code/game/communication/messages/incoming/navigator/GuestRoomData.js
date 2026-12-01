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
  constructor(e) {
    this._flatId = e.readInteger();
    this._roomName = e.readString();
    this._ownerId = e.readInteger();
    this._ownerName = e.readString();
    this._doorMode = e.readInteger();
    this._userCount = e.readInteger();
    this._maxUserCount = e.readInteger();
    this._description = e.readString();
    this._tradeMode = e.readInteger();
    this._score = e.readInteger();
    this._ranking = e.readInteger();
    this._categoryId = e.readInteger();
    let t = e.readInteger();
    for (let a = 0; a < t; a++) this._tags.push(e.readString());
    let r = e.readInteger();
    if ((r & GuestRoomData.THUMBNAIL_BITMASK) > 0) {
      this._officialRoomPicRef = e.readString();
    }
    if ((r & GuestRoomData.GROUPDATA_BITMASK) > 0) {
      this._habboGroupId = e.readInteger();
      this._groupName = e.readString();
      this._groupBadgeCode = e.readString();
    }
    if ((r & GuestRoomData.ROOMAD_BITMASK) > 0) {
      this._roomAdName = e.readString();
      this._roomAdDescription = e.readString();
      this._roomAdExpiresInMin = e.readInteger();
    }
    this._showOwner = (r & GuestRoomData.SHOWOWNER_BITMASK) > 0;
    this._allowPets = (r & GuestRoomData.ALLOW_PETS_BITMASK) > 0;
    this._displayRoomEntryAd = (r & GuestRoomData.DISPLAY_ROOMAD_BITMASK) > 0;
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
  set roomName(e) {
    this._roomName = e;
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
  set allInRoomMuted(e) {
    this._allInRoomMuted = e;
  }
  get officialRoomPicRef() {
    return this._officialRoomPicRef;
  }
  get canMute() {
    return this._canMute;
  }
  set canMute(e) {
    this._canMute = e;
  }
  dispose() {
    if (!this._disposed) {
      this._disposed = true;
      this._tags = null;
    }
  }
};
