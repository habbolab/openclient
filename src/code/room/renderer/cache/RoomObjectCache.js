var RoomObjectCache = class RoomObjectCache {
  constructor(e) {
    this._roomObjectVariableAccurateZ = e;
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
        let a = r.sprite;
        if (a == null || a.spriteType === RoomObjectSpriteType.ROOM_PLANE || a.libraryAssetName === "") continue;
        let s = new RoomObjectSpriteData();
        s.objectId = t.objectId;
        s.x = Math.round(r.x - (a.nativeTexture != null && a.flipH ? a.width : 0));
        s.y = Math.round(r.y - (a.nativeTexture != null && a.flipV ? a.height : 0));
        s.z = r.z;
        s.name = StringUtil.nonNull(a.libraryAssetName);
        s.flipH = a.flipH;
        s.alpha = a.alpha;
        s.color = a.color.toString();
        s.blendMode = a.blendMode;
        s.width = a.width;
        s.height = a.height;
        s.objectType = a.objectType;
        s.posture = a.assetPosture;
        let o = this.isSkewedSprite(a);
        if (o) {
          s.skew = a.direction % 4 === 0 ? -0.5 : 0.5;
        }
        if (
          (o || s.name.includes("%image.library.url%") || s.name.includes("%group.badge.url%")) &&
          s.width <= RoomObjectCache.MAX_SIZE_FOR_AVG_COLOR &&
          s.height <= RoomObjectCache.MAX_SIZE_FOR_AVG_COLOR
        ) {
          s.color = Canvas.averageColor(a.asset).toString();
          if (a.objectType.startsWith("external_image_wallitem")) {
            s.frame = true;
          }
        }
        e.push(s);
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
  isSkewedSprite(e) {
    return e.objectType.length === 0
      ? false
      : (e.objectType.startsWith("external_image_wallitem") && e.tag === "THUMBNAIL") ||
          (e.objectType.startsWith("guild_forum") && e.tag === "THUMBNAIL");
  }
};
