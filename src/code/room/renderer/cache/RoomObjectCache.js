var RoomObjectCache = class RoomObjectCache {
  constructor(roomObjectVariableAccurateZ) {
    this._roomObjectVariableAccurateZ = roomObjectVariableAccurateZ;
  }
  static {
    __name(this, "RoomObjectCache");
  }
  static MAX_SIZE_FOR_AVG_COLOR = 200;
  _data = new Map();
  dispose() {
    for (let e of this._data.values()) e.dispose();
    this._data.clear();
  }
  getObjectCache(e) {
    let t = this._data.get(e) ?? null;
    if (t == null) {
      t = new RoomObjectCacheItem(this._roomObjectVariableAccurateZ);
      this._data.set(e, t);
    }
    return t;
  }
  removeObjectCache(e) {
    let t = this._data.get(e) ?? null;
    if (t != null) {
      t.dispose();
      this._data.delete(e);
    }
  }
  getSortableSpriteList() {
    let e = [];
    for (let t of this._data.values())
      for (let r of t.sprites.sprites) {
        let sprite = r.sprite;
        if (sprite == null || sprite.spriteType === RoomObjectSpriteType.ROOM_PLANE || sprite.libraryAssetName === "")
          continue;
        let roomObjectSpriteData = new RoomObjectSpriteData();
        roomObjectSpriteData.objectId = t.objectId;
        roomObjectSpriteData.x = Math.round(r.x - (sprite.nativeTexture != null && sprite.flipH ? sprite.width : 0));
        roomObjectSpriteData.y = Math.round(r.y - (sprite.nativeTexture != null && sprite.flipV ? sprite.height : 0));
        roomObjectSpriteData.z = r.z;
        roomObjectSpriteData.name = StringUtil.nonNull(sprite.libraryAssetName);
        roomObjectSpriteData.flipH = sprite.flipH;
        roomObjectSpriteData.alpha = sprite.alpha;
        roomObjectSpriteData.color = sprite.color.toString();
        roomObjectSpriteData.blendMode = sprite.blendMode;
        roomObjectSpriteData.width = sprite.width;
        roomObjectSpriteData.height = sprite.height;
        roomObjectSpriteData.objectType = sprite.objectType;
        roomObjectSpriteData.posture = sprite.assetPosture;
        let o = this.isSkewedSprite(sprite);
        if (o) {
          roomObjectSpriteData.skew = sprite.direction % 4 === 0 ? -0.5 : 0.5;
        }
        if (
          (o ||
            roomObjectSpriteData.name.includes("%image.library.url%") ||
            roomObjectSpriteData.name.includes("%group.badge.url%")) &&
          roomObjectSpriteData.width <= RoomObjectCache.MAX_SIZE_FOR_AVG_COLOR &&
          roomObjectSpriteData.height <= RoomObjectCache.MAX_SIZE_FOR_AVG_COLOR
        ) {
          roomObjectSpriteData.color = Canvas.averageColor(sprite.asset).toString();
          if (sprite.objectType.startsWith("external_image_wallitem")) {
            roomObjectSpriteData.frame = true;
          }
        }
        e.push(roomObjectSpriteData);
      }
    return e;
  }
  getPlaneSortableSprites() {
    let e = [];
    for (let t of this._data.values())
      for (let r of t.sprites.sprites)
        if (r.sprite?.spriteType === RoomObjectSpriteType.ROOM_PLANE) {
          e.push(r);
        }
    return e;
  }
  isSkewedSprite(roomObjectSprite) {
    return roomObjectSprite.objectType.length === 0
      ? false
      : (roomObjectSprite.objectType.startsWith("external_image_wallitem") && roomObjectSprite.tag === "THUMBNAIL") ||
          (roomObjectSprite.objectType.startsWith("guild_forum") && roomObjectSprite.tag === "THUMBNAIL");
  }
};
