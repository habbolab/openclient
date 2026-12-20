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
  getSprite(index) {
    return this._sprites[index] ?? null;
  }
  needsUpdate(updateId1, updateId2) {
    return updateId1 !== this._updateId1 || updateId2 !== this._updateId2
      ? ((this._updateId1 = updateId1), (this._updateId2 = updateId2), true)
      : false;
  }
  setSpriteCount(spriteCount) {
    if (spriteCount < this._sprites.length) {
      for (let i = spriteCount; i < this._sprites.length; i++) this._sprites[i]?.dispose();
      this._sprites.splice(spriteCount, this._sprites.length - spriteCount);
    }
    this._isEmpty = this._sprites.length === 0;
  }
};
