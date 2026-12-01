var RoomObjectSortableSpriteCacheItem = class {
  static {
    __name(this, "RoomObjectSortableSpriteCacheItem");
  }
  _sprites = [];
  _updateId1 = -1;
  _updateId2 = -1;
  _isEmpty = false;
  get spriteCount() {
    return this._sprites.length;
  }
  get isEmpty() {
    return this._isEmpty;
  }
  get sprites() {
    return this._sprites;
  }
  dispose() {
    this.setSpriteCount(0);
  }
  addSprite(e) {
    this._sprites.push(e);
  }
  getSprite(e) {
    return this._sprites[e] ?? null;
  }
  needsUpdate(e, t) {
    return e !== this._updateId1 || t !== this._updateId2
      ? ((this._updateId1 = e), (this._updateId2 = t), true)
      : false;
  }
  setSpriteCount(e) {
    if (e < this._sprites.length) {
      for (let t = e; t < this._sprites.length; t++) this._sprites[t]?.dispose();
      this._sprites.splice(e, this._sprites.length - e);
    }
    this._isEmpty = this._sprites.length === 0;
  }
};
