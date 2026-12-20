var BlockedAvatarImage = class BlockedAvatarImage extends AvatarImage {
  static {
    __name(this, "BlockedAvatarImage");
  }
  static _fullImageCache = new Map();
  static _fullImageTopCropYCache = new Map();
  constructor(avatarStructure, assetAliasCollection, avatarFigureContainer, a, effectAssetDownloadManager) {
    super(avatarStructure, assetAliasCollection, avatarFigureContainer, a, effectAssetDownloadManager, null);
  }
  getFullImage(e) {
    return BlockedAvatarImage._fullImageCache.get(e) ?? null;
  }
  getFullImageTopCropY(e) {
    return BlockedAvatarImage._fullImageTopCropYCache.get(e) ?? -1;
  }
  cacheFullImage(e, bitmapData, r) {
    BlockedAvatarImage._fullImageCache.get(e)?.dispose();
    BlockedAvatarImage._fullImageCache.set(e, bitmapData);
    BlockedAvatarImage._fullImageTopCropYCache.set(e, r | 0);
  }
  appendAction(e, ...t) {
    let r = typeof t[0] == "string" ? t[0] : String(t[0] ?? "");
    switch (e) {
      case AvatarAction.POSTURE:
        switch (r) {
          case AvatarAction.POSTURE_LAY:
          case AvatarAction.POSTURE_WALK:
          case AvatarAction.POSTURE_STAND:
          case AvatarAction.POSTURE_SWIM:
          case AvatarAction.POSTURE_FLOAT:
          case AvatarAction.POSTURE_SIT:
            return super.appendAction(e, ...t);
        }
        break;
      case AvatarAction.EFFECT:
      case AvatarAction.DANCE:
      case AvatarAction.EXPRESSION_WAVE:
      case AvatarAction.SIGN:
      case AvatarAction.CARRY_OBJECT:
      case AvatarAction.USE_OBJECT:
      case AvatarAction.EXPRESSION_BLOW_A_KISS:
      case AvatarAction.EXPRESSION_67:
        this.addActionData(e, r);
        break;
    }
    return true;
  }
  isBlocked() {
    return true;
  }
};
