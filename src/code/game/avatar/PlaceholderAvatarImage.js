var PlaceholderAvatarImage = class PlaceholderAvatarImage extends AvatarImage {
  static {
    __name(this, "PlaceholderAvatarImage");
  }
  static _fullImageCache = new Map();
  static _fullImageTopCropYCache = new Map();
  constructor(avatarStructure, assetAliasCollection, avatarFigureContainer, scale, effectAssetDownloadManager) {
    super(avatarStructure, assetAliasCollection, avatarFigureContainer, scale, effectAssetDownloadManager, null);
  }
  getFullImage(cacheKey) {
    return PlaceholderAvatarImage._fullImageCache.get(cacheKey) ?? null;
  }
  getFullImageTopCropY(cacheKey) {
    return PlaceholderAvatarImage._fullImageTopCropYCache.get(cacheKey) ?? -1;
  }
  cacheFullImage(cacheKey, bitmapData, topCropY) {
    PlaceholderAvatarImage._fullImageCache.get(cacheKey)?.dispose();
    PlaceholderAvatarImage._fullImageCache.set(cacheKey, bitmapData);
    PlaceholderAvatarImage._fullImageTopCropYCache.set(cacheKey, topCropY | 0);
  }
  appendAction(actionType, ...actionArguments) {
    let actionValue = typeof actionArguments[0] == "string" ? actionArguments[0] : String(actionArguments[0] ?? "");
    switch (actionType) {
      case AvatarAction.POSTURE:
        switch (actionValue) {
          case AvatarAction.POSTURE_LAY:
          case AvatarAction.POSTURE_WALK:
          case AvatarAction.POSTURE_STAND:
          case AvatarAction.POSTURE_SWIM:
          case AvatarAction.POSTURE_FLOAT:
          case AvatarAction.POSTURE_SIT:
            return super.appendAction(actionType, ...actionArguments);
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
        this.addActionData(actionType, actionValue);
        break;
    }
    return true;
  }
  isPlaceholder() {
    return true;
  }
};
