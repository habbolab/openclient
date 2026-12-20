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
  addSprite(sortableSprite) {
    this._sprites.push(sortableSprite);
  }
  getSprite(e) {
    return this._sprites[e] ?? null;
  }
  needsUpdate(updateId1, updateId2) {
    return updateId1 !== this._updateId1 || updateId2 !== this._updateId2
      ? ((this._updateId1 = updateId1), (this._updateId2 = updateId2), true)
      : false;
  }
  setSpriteCount(e) {
    if (e < this._sprites.length) {
      for (let i = e; i < this._sprites.length; i++) this._sprites[i]?.dispose();
      this._sprites.splice(e, this._sprites.length - e);
    }
    this._isEmpty = this._sprites.length === 0;
  }
};
