var UserSongDisksInventoryMessageParser = class {
  static {
    __name(this, "UserSongDisksInventoryMessageParser");
  }
  _songDiskInventory = new HabboMap();
  get songDiskCount() {
    return this._songDiskInventory.length;
  }
  getDiskId(index) {
    return index >= 0 && index < this._songDiskInventory.length ? (this._songDiskInventory.getKey(index) ?? -1) : -1;
  }
  getSongId(index) {
    return index >= 0 && index < this._songDiskInventory.length
      ? (this._songDiskInventory.getWithIndex(index) ?? -1)
      : -1;
  }
  flush() {
    this._songDiskInventory.reset();
    return true;
  }
  parse(wrapper) {
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) {
      let diskId = wrapper.readInteger();
      let songId = wrapper.readInteger();
      this._songDiskInventory.add(diskId, songId);
    }
    return true;
  }
};
