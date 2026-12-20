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
  parse(wrapper) {
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) {
      let a = wrapper.readInteger();
      let s = wrapper.readInteger();
      this._songDiskInventory.add(a, s);
    }
    return true;
  }
};
