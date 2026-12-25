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
    for (let cacheItem of this._data.values()) cacheItem.dispose();
    this._data.clear();
  }
  getObjectCache(objectId) {
    let cacheItem = this._data.get(objectId) ?? null;
    if (cacheItem == null) {
      cacheItem = new RoomObjectCacheItem(this._roomObjectVariableAccurateZ);
      this._data.set(objectId, cacheItem);
    }
    return cacheItem;
  }
  removeObjectCache(objectId) {
    let cacheItem = this._data.get(objectId) ?? null;
    if (cacheItem != null) {
      cacheItem.dispose();
      this._data.delete(objectId);
    }
  }
  getSortableSpriteList() {
    let spriteDataList = [];
    for (let cacheItem of this._data.values())
      for (let sortableSprite of cacheItem.sprites.sprites) {
        let sprite = sortableSprite.sprite;
        if (
          !sortableSprite._re5281da1ca022a ||
          sprite == null ||
          sprite.spriteType === RoomObjectSpriteType.ROOM_PLANE ||
          sprite.libraryAssetName === ""
        )
          continue;
        let roomObjectSpriteData = new RoomObjectSpriteData();
        roomObjectSpriteData.objectId = cacheItem.objectId;
        roomObjectSpriteData.x = Math.round(
          sortableSprite.x - (sprite.nativeTexture != null && sprite.flipH ? sprite.width : 0),
        );
        roomObjectSpriteData.y = Math.round(
          sortableSprite.y - (sprite.nativeTexture != null && sprite.flipV ? sprite.height : 0),
        );
        roomObjectSpriteData.z = sortableSprite.z;
        roomObjectSpriteData.name = StringUtil.nonNull(sprite.libraryAssetName);
        roomObjectSpriteData.flipH = sprite.flipH;
        roomObjectSpriteData.alpha = sprite.alpha;
        roomObjectSpriteData.color = sprite.color.toString();
        roomObjectSpriteData.blendMode = sprite.blendMode;
        roomObjectSpriteData.width = sprite.width;
        roomObjectSpriteData.height = sprite.height;
        roomObjectSpriteData.objectType = sprite.objectType;
        roomObjectSpriteData.posture = sprite.assetPosture;
        let skewed = this.isSkewedSprite(sprite);
        if (skewed) {
          roomObjectSpriteData.skew = sprite.direction % 4 === 0 ? -0.5 : 0.5;
        }
        if (
          (skewed ||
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
        spriteDataList.push(roomObjectSpriteData);
      }
    return spriteDataList;
  }
  getPlaneSortableSprites() {
    let planeSprites = [];
    for (let cacheItem of this._data.values())
      for (let sortableSprite of cacheItem.sprites.sprites)
        if (sortableSprite._re5281da1ca022a && sortableSprite.sprite?.spriteType === RoomObjectSpriteType.ROOM_PLANE) {
          planeSprites.push(sortableSprite);
        }
    return planeSprites;
  }
  isSkewedSprite(roomObjectSprite) {
    return roomObjectSprite.objectType.length === 0
      ? false
      : (roomObjectSprite.objectType.startsWith("external_image_wallitem") && roomObjectSprite.tag === "THUMBNAIL") ||
          (roomObjectSprite.objectType.startsWith("guild_forum") && roomObjectSprite.tag === "THUMBNAIL");
  }
};
