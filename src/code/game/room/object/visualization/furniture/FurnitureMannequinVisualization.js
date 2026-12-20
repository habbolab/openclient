var FurnitureMannequinVisualization = class FurnitureMannequinVisualization extends FurnitureVisualization {
  static {
    __name(this, "FurnitureMannequinVisualization");
  }
  static AVATAR_IMAGE_SPRITE_TAG = "avatar_image";
  static PLACEHOLDER_HEAD_FIGURE = "hd-99999-99998";
  static _customPlaceholders = new Map();
  static _numInstances = 0;
  _figure = null;
  _gender = null;
  _mannequinScale = 0;
  _needsUpdate = false;
  _dynamicAssetName = null;
  _avatarFurnitureData = null;
  _disposed = false;
  constructor() {
    super();
    FurnitureMannequinVisualization._numInstances++;
  }
  get disposed() {
    return this._disposed;
  }
  dispose() {
    if (
      !this._disposed &&
      ((this._avatarFurnitureData = null),
      (this._disposed = true),
      this._dynamicAssetName != null &&
        this.assetCollection != null &&
        (this.clearDynamicSpriteAssets(),
        this.assetCollection.disposeAsset(this._dynamicAssetName),
        (this._dynamicAssetName = null)),
      super.dispose(),
      FurnitureMannequinVisualization._numInstances--,
      FurnitureMannequinVisualization._numInstances === 0)
    ) {
      for (let placeholder of FurnitureMannequinVisualization._customPlaceholders.values()) placeholder.dispose();
      FurnitureMannequinVisualization._customPlaceholders.clear();
    }
  }
  initialize(roomObjectVisualizationData) {
    this._avatarFurnitureData =
      roomObjectVisualizationData instanceof AvatarFurnitureVisualizationData ? roomObjectVisualizationData : null;
    return super.initialize(roomObjectVisualizationData);
  }
  getSpriteList() {
    let avatar = this._avatarFurnitureData?.getAvatar(this._figure, this._mannequinScale, this._gender, this) ?? null;
    if (avatar == null) return super.getSpriteList();
    try {
      avatar.setDirection(AvatarSetType.FULL, this.direction);
      return avatar.getServerRenderData();
    } finally {
      avatar.dispose();
    }
  }
  avatarImageReady(figure) {
    if (figure === this._figure) {
      this.addAvatarAsset(true);
    }
  }
  updateObject(mannequinScale, geometryDirection) {
    let updated = super.updateObject(mannequinScale, geometryDirection);
    if (updated && this._mannequinScale !== mannequinScale) {
      this._mannequinScale = mannequinScale;
      this.addAvatarAsset();
    }
    return updated;
  }
  updateModel(scale) {
    let updated = super.updateModel(scale);
    if (updated) {
      let model = this.object?.getModel();
      if (model != null) {
        let string = model.getString(RoomObjectVariableEnum.FURNITURE_MANNEQUIN_FIGURE);
        if (string != null && string.length > 0) {
          this._gender = model.getString(RoomObjectVariableEnum.FURNITURE_MANNEQUIN_GENDER);
          this._figure = `${string}.${FurnitureMannequinVisualization.PLACEHOLDER_HEAD_FIGURE}`;
          this.addAvatarAsset();
        }
      }
    }
    updated ||= this._needsUpdate;
    this._needsUpdate = false;
    return updated;
  }
  getSpriteAssetName(scale, layerId) {
    let spriteTag = this.getSpriteTag(scale, this.direction, layerId);
    return this._figure != null &&
      spriteTag === FurnitureMannequinVisualization.AVATAR_IMAGE_SPRITE_TAG &&
      this.isAvatarAssetReady()
      ? (this.getAvatarAssetName() ?? "")
      : super.getSpriteAssetName(scale, layerId);
  }
  getSpriteXOffset(scale, direction, layerId) {
    return this.getSpriteTag(scale, direction, layerId) === FurnitureMannequinVisualization.AVATAR_IMAGE_SPRITE_TAG &&
      this.isAvatarAssetReady()
      ? -Math.trunc((this.getSprite(layerId)?.width ?? 0) / 2)
      : super.getSpriteXOffset(scale, direction, layerId);
  }
  getSpriteYOffset(scale, direction, layerId) {
    return this.getSpriteTag(scale, direction, layerId) === FurnitureMannequinVisualization.AVATAR_IMAGE_SPRITE_TAG &&
      this.isAvatarAssetReady()
      ? -(this.getSprite(layerId)?.height ?? 0)
      : super.getSpriteYOffset(scale, direction, layerId);
  }
  addAvatarAsset(forceRefresh = false) {
    if (this._avatarFurnitureData == null || this._figure == null || (this.isAvatarAssetReady() && !forceRefresh))
      return;
    let avatar = this._avatarFurnitureData.getAvatar(this._figure, this._mannequinScale, this._gender, this);
    if (avatar == null) return;
    if (avatar.isPlaceholder()) {
      avatar.dispose();
      let customPlaceholder = this.getCustomPlaceholder(this._mannequinScale);
      customPlaceholder.setDirection(AvatarSetType.FULL, this.direction);
      let image = customPlaceholder.getImage(AvatarSetType.FULL, true);
      if (image != null) {
        this.assetCollection?.addAsset(this.getAvatarAssetName() ?? "", image, true);
      }
      this._needsUpdate = true;
      return;
    }
    avatar.setDirection(AvatarSetType.FULL, this.direction);
    if (this._dynamicAssetName != null && this.assetCollection != null) {
      this.clearDynamicSpriteAssets();
      this.assetCollection.disposeAsset(this._dynamicAssetName);
    }
    let avatarAssetName = this.getAvatarAssetName();
    let image = avatar.getImage(AvatarSetType.FULL, true);
    if (avatarAssetName != null && image != null) {
      this.assetCollection?.addAsset(avatarAssetName, image, true);
      this._dynamicAssetName = avatarAssetName;
      this._needsUpdate = true;
    }
    avatar.dispose();
  }
  clearDynamicSpriteAssets() {
    for (let i = 0; i < this.spriteCount; i++) {
      let sprite = this.getSprite(i);
      if (sprite != null && sprite.assetName === this._dynamicAssetName) {
        sprite.asset = null;
      }
    }
  }
  getCustomPlaceholder(scale) {
    let placeholder = FurnitureMannequinVisualization._customPlaceholders.get(scale) ?? null;
    if (placeholder == null) {
      placeholder =
        this._avatarFurnitureData?.getAvatar(
          FurnitureMannequinVisualization.PLACEHOLDER_HEAD_FIGURE,
          scale,
          null,
          null,
        ) ?? null;
      if (placeholder == null) throw new Error("Failed to create mannequin placeholder avatar image.");
      FurnitureMannequinVisualization._customPlaceholders.set(scale, placeholder);
    }
    return placeholder;
  }
  isAvatarAssetReady() {
    return this._figure != null && this.getAsset(this.getAvatarAssetName() ?? "") != null;
  }
  getAvatarAssetName() {
    let object = this.object;
    return object == null || this._figure == null
      ? null
      : `mannequin_${this._figure}_${this._mannequinScale}_${this.direction}_${object.getId()}`;
  }
};
