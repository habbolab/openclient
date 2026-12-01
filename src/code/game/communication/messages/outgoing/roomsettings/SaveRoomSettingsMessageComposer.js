var SaveRoomSettingsMessageComposer = class {
  static {
    __name(this, "SaveRoomSettingsMessageComposer");
  }
  _array = [];
  constructor(e) {
    this._array.push(e.roomId);
    this._array.push(e.name);
    this._array.push(e.description);
    this._array.push(e.doorMode);
    this._array.push(e.password !== null ? e.password : "");
    this._array.push(e.maximumVisitors);
    this._array.push(e.categoryId);
    if (e.tags) {
      let t = e.tags.filter((r) => !!r && r !== "");
      this._array.push(t.length);
      for (let r of t) this._array.push(r);
    } else this._array.push(0);
    this._array.push(e.tradeMode);
    this._array.push(e.allowPets);
    this._array.push(e.allowFoodConsume);
    this._array.push(e.allowWalkThrough);
    this._array.push(e.hideWalls);
    this._array.push(e.wallThickness);
    this._array.push(e.floorThickness);
    this._array.push(e.whoCanMute);
    this._array.push(e.whoCanKick);
    this._array.push(e.whoCanBan);
    this._array.push(e.chatFloodSensitivity);
    this._array.push(e.leaveOnDoorTileEnabled);
    this._array.push(e.idleSleepEnabled);
    this._array.push(e.idleSleepTimeoutSeconds);
    this._array.push(e.idleAutokickEnabled);
    this._array.push(e.idleAutokickTimeoutSeconds);
    this._array.push(e.muteAllPets);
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
