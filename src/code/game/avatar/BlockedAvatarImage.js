var BlockedAvatarImage = class BlockedAvatarImage extends AvatarImage {
  static {
    __name(this, "BlockedAvatarImage");
  }
  static _fullImageCache = new Map();
  static _fullImageTopCropYCache = new Map();
  constructor(avatarStructure, assetAliasCollection, avatarFigureContainer, scale, effectAssetDownloadManager) {
    super(avatarStructure, assetAliasCollection, avatarFigureContainer, scale, effectAssetDownloadManager, null);
  }
  getFullImage(cacheKey) {
    return BlockedAvatarImage._fullImageCache.get(cacheKey) ?? null;
  }
  getFullImageTopCropY(cacheKey) {
    return BlockedAvatarImage._fullImageTopCropYCache.get(cacheKey) ?? -1;
  }
  cacheFullImage(cacheKey, bitmapData, topCropY) {
    BlockedAvatarImage._fullImageCache.get(cacheKey)?.dispose();
    BlockedAvatarImage._fullImageCache.set(cacheKey, bitmapData);
    BlockedAvatarImage._fullImageTopCropYCache.set(cacheKey, topCropY | 0);
  }
  appendAction(actionType, ...actionArgs) {
    let actionParam = typeof actionArgs[0] == "string" ? actionArgs[0] : String(actionArgs[0] ?? "");
    switch (actionType) {
      case AvatarAction.POSTURE:
        switch (actionParam) {
          case AvatarAction.POSTURE_LAY:
          case AvatarAction.POSTURE_WALK:
          case AvatarAction.POSTURE_STAND:
          case AvatarAction.POSTURE_SWIM:
          case AvatarAction.POSTURE_FLOAT:
          case AvatarAction.POSTURE_SIT:
            return super.appendAction(actionType, ...actionArgs);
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
        this.addActionData(actionType, actionParam);
        break;
    }
    return true;
  }
  isBlocked() {
    return true;
  }
};
