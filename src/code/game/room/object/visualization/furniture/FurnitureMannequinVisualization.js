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
  initialize(e) {
    this._avatarFurnitureData = e instanceof AvatarFurnitureVisualizationData ? e : null;
    return super.initialize(e);
  }
  getSpriteList() {
    let e = this._avatarFurnitureData?.getAvatar(this._figure, this._mannequinScale, this._gender, this) ?? null;
    if (e == null) return super.getSpriteList();
    try {
      e.setDirection(AvatarSetType.FULL, this.direction);
      return e.getServerRenderData();
    } finally {
      e.dispose();
    }
  }
  avatarImageReady(e) {
    if (e === this._figure) {
      this.addAvatarAsset(true);
    }
  }
  updateObject(e, t) {
    let r = super.updateObject(e, t);
    if (r && this._mannequinScale !== e) {
      this._mannequinScale = e;
      this.addAvatarAsset();
    }
    return r;
  }
  updateModel(e) {
    let t = super.updateModel(e);
    if (t) {
      let r = this.object?.getModel();
      if (r != null) {
        let a = r.getString(RoomObjectVariableEnum.FURNITURE_MANNEQUIN_FIGURE);
        if (a != null && a.length > 0) {
          this._gender = r.getString(RoomObjectVariableEnum.FURNITURE_MANNEQUIN_GENDER);
          this._figure = `${a}.${FurnitureMannequinVisualization.PLACEHOLDER_HEAD_FIGURE}`;
          this.addAvatarAsset();
        }
      }
    }
    t ||= this._needsUpdate;
    this._needsUpdate = false;
    return t;
  }
  getSpriteAssetName(e, t) {
    let r = this.getSpriteTag(e, this.direction, t);
    return this._figure != null &&
      r === FurnitureMannequinVisualization.AVATAR_IMAGE_SPRITE_TAG &&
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
    let t = this._avatarFurnitureData.getAvatar(this._figure, this._mannequinScale, this._gender, this);
    if (t == null) return;
    if (t.isPlaceholder()) {
      t.dispose();
      let s = this.getCustomPlaceholder(this._mannequinScale);
      s.setDirection(AvatarSetType.FULL, this.direction);
      let o = s.getImage(AvatarSetType.FULL, true);
      if (o != null) {
        this.assetCollection?.addAsset(this.getAvatarAssetName() ?? "", o, true);
      }
      this._needsUpdate = true;
      return;
    }
    t.setDirection(AvatarSetType.FULL, this.direction);
    if (this._dynamicAssetName != null && this.assetCollection != null) {
      this.clearDynamicSpriteAssets();
      this.assetCollection.disposeAsset(this._dynamicAssetName);
    }
    let r = this.getAvatarAssetName();
    let a = t.getImage(AvatarSetType.FULL, true);
    if (r != null && a != null) {
      this.assetCollection?.addAsset(r, a, true);
      this._dynamicAssetName = r;
      this._needsUpdate = true;
    }
    t.dispose();
  }
  clearDynamicSpriteAssets() {
    for (let e = 0; e < this.spriteCount; e++) {
      let t = this.getSprite(e);
      if (t != null && t.assetName === this._dynamicAssetName) {
        t.asset = null;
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
    let e = this.object;
    return e == null || this._figure == null
      ? null
      : `mannequin_${this._figure}_${this._mannequinScale}_${this.direction}_${e.getId()}`;
  }
};
