var SaveRoomSettingsMessageComposer = class {
  static {
    __name(this, "SaveRoomSettingsMessageComposer");
  }
  _array = [];
  constructor(saveableRoomSettingsData) {
    this._array.push(saveableRoomSettingsData.roomId);
    this._array.push(saveableRoomSettingsData.name);
    this._array.push(saveableRoomSettingsData.description);
    this._array.push(saveableRoomSettingsData.doorMode);
    this._array.push(saveableRoomSettingsData.password !== null ? saveableRoomSettingsData.password : "");
    this._array.push(saveableRoomSettingsData.maximumVisitors);
    this._array.push(saveableRoomSettingsData.categoryId);
    if (saveableRoomSettingsData.tags) {
      let validTags = saveableRoomSettingsData.tags.filter((tag) => !!tag && tag !== "");
      this._array.push(validTags.length);
      for (let tag of validTags) this._array.push(tag);
    } else this._array.push(0);
    this._array.push(saveableRoomSettingsData.tradeMode);
    this._array.push(saveableRoomSettingsData.allowPets);
    this._array.push(saveableRoomSettingsData.allowFoodConsume);
    this._array.push(saveableRoomSettingsData.allowWalkThrough);
    this._array.push(saveableRoomSettingsData.hideWalls);
    this._array.push(saveableRoomSettingsData.wallThickness);
    this._array.push(saveableRoomSettingsData.floorThickness);
    this._array.push(saveableRoomSettingsData.whoCanMute);
    this._array.push(saveableRoomSettingsData.whoCanKick);
    this._array.push(saveableRoomSettingsData.whoCanBan);
    this._array.push(saveableRoomSettingsData.chatFloodSensitivity);
    this._array.push(saveableRoomSettingsData.leaveOnDoorTileEnabled);
    this._array.push(saveableRoomSettingsData.idleSleepEnabled);
    this._array.push(saveableRoomSettingsData.idleSleepTimeoutSeconds);
    this._array.push(saveableRoomSettingsData.idleAutokickEnabled);
    this._array.push(saveableRoomSettingsData.idleAutokickTimeoutSeconds);
    this._array.push(saveableRoomSettingsData.muteAllPets);
  }
  getMessageArray() {
    return this._array ?? [];
  }
  dispose() {
    this._array = [];
  }
  get disposed() {
    return false;
  }
};
