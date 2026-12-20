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
      for (let e of FurnitureMannequinVisualization._customPlaceholders.values()) e.dispose();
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
  avatarImageReady(e) {
    if (e === this._figure) {
      this.addAvatarAsset(true);
    }
  }
  updateObject(mannequinScale, t) {
    let r = super.updateObject(mannequinScale, t);
    if (r && this._mannequinScale !== mannequinScale) {
      this._mannequinScale = mannequinScale;
      this.addAvatarAsset();
    }
    return r;
  }
  updateModel(e) {
    let t = super.updateModel(e);
    if (t) {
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
    t ||= this._needsUpdate;
    this._needsUpdate = false;
    return t;
  }
  getSpriteAssetName(e, t) {
    let spriteTag = this.getSpriteTag(e, this.direction, t);
    return this._figure != null &&
      spriteTag === FurnitureMannequinVisualization.AVATAR_IMAGE_SPRITE_TAG &&
      this.isAvatarAssetReady()
      ? (this.getAvatarAssetName() ?? "")
      : super.getSpriteAssetName(e, t);
  }
  getSpriteXOffset(e, t, r) {
    return this.getSpriteTag(e, t, r) === FurnitureMannequinVisualization.AVATAR_IMAGE_SPRITE_TAG &&
      this.isAvatarAssetReady()
      ? -Math.trunc((this.getSprite(r)?.width ?? 0) / 2)
      : super.getSpriteXOffset(e, t, r);
  }
  getSpriteYOffset(e, t, r) {
    return this.getSpriteTag(e, t, r) === FurnitureMannequinVisualization.AVATAR_IMAGE_SPRITE_TAG &&
      this.isAvatarAssetReady()
      ? -(this.getSprite(r)?.height ?? 0)
      : super.getSpriteYOffset(e, t, r);
  }
  addAvatarAsset(e = false) {
    if (this._avatarFurnitureData == null || this._figure == null || (this.isAvatarAssetReady() && !e)) return;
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
  getCustomPlaceholder(e) {
    let t = FurnitureMannequinVisualization._customPlaceholders.get(e) ?? null;
    if (t == null) {
      t =
        this._avatarFurnitureData?.getAvatar(FurnitureMannequinVisualization.PLACEHOLDER_HEAD_FIGURE, e, null, null) ??
        null;
      if (t == null) throw new Error("Failed to create mannequin placeholder avatar image.");
      FurnitureMannequinVisualization._customPlaceholders.set(e, t);
    }
    return t;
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
