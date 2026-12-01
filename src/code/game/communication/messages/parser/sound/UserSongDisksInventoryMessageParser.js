var UserSongDisksInventoryMessageParser = class {
  static {
    __name(this, "UserSongDisksInventoryMessageParser");
  }
  _songDiskInventory = new HabboMap();
  get songDiskCount() {
    return this._songDiskInventory.length;
  }
  getDiskId(e) {
    return e >= 0 && e < this._songDiskInventory.length ? (this._songDiskInventory.getKey(e) ?? -1) : -1;
  }
  getSongId(e) {
    return e >= 0 && e < this._songDiskInventory.length ? (this._songDiskInventory.getWithIndex(e) ?? -1) : -1;
  }
  flush() {
    this._songDiskInventory.reset();
    return true;
  }
  parse(e) {
    let t = e.readInteger();
    for (let r = 0; r < t; r++) {
      let a = e.readInteger();
      let s = e.readInteger();
      this._songDiskInventory.add(a, s);
    }
    return true;
  }
};
