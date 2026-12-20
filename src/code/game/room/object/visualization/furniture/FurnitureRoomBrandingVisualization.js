var FurnitureRoomBrandingVisualization = class FurnitureRoomBrandingVisualization extends FurnitureVisualization {
  static {
    __name(this, "FurnitureRoomBrandingVisualization");
  }
  static BRANDED_IMAGE_SPRITE_TAG = "branded_image";
  static OBJECT_STATE_DEFAULT = 0;
  static OBJECT_STATE_FLIPH = 1;
  static OBJECT_STATE_FLIPH_FLIPV = 2;
  static OBJECT_STATE_FLIPV = 3;
  static _dynamicAssetsByRoom = new Map();
  static _dynamicAssetRooms = new Map();
  imageUrl = null;
  _imageReady = false;
  _brandingOffsetX = 0;
  _brandingOffsetY = 0;
  _brandingOffsetZ = 0;
  _dynamicAssetName = null;
  static releaseRoomAssets(e) {
    let t = String(e);
    let r = this._dynamicAssetsByRoom.get(t);
    if (r != null) {
      this._dynamicAssetsByRoom.delete(t);
      for (let [a, s] of r) {
        let o = this._dynamicAssetRooms.get(a);
        if (o != null) {
          for (let d of s) {
            let c = o.get(d);
            if (c != null) {
              c.delete(t);
              !(c.size > 0) && (o.delete(d), a.disposeAsset(d));
            }
          }
          if (o.size === 0) {
            this._dynamicAssetRooms.delete(a);
          }
        }
      }
    }
  }
  dispose() {
    if (this._dynamicAssetName != null && this.assetCollection != null) {
      this.clearBrandedSpriteAssets();
      this._dynamicAssetName = null;
    }
    super.dispose();
    this.imageUrl = null;
  }
  updateObject(e, t) {
    return super.updateObject(e, t) ? (this._imageReady && this.checkAndCreateImageForCurrentState(e), true) : false;
  }
  updateModel(e) {
    let t = super.updateModel(e);
    if (t) {
      let model = this.object?.getModel();
      if (model != null) {
        this._brandingOffsetX = model.getNumber(RoomObjectVariableEnum.FURNITURE_BRANDING_OFFSET_X) | 0;
        this._brandingOffsetY = model.getNumber(RoomObjectVariableEnum.FURNITURE_BRANDING_OFFSET_Y) | 0;
        this._brandingOffsetZ = model.getNumber(RoomObjectVariableEnum.FURNITURE_BRANDING_OFFSET_Z) | 0;
      }
    }
    if (this._imageReady) {
      if (this.checkIfImageChanged()) {
        this._imageReady = false;
        this.imageUrl = null;
        return true;
      }
    } else if (((this._imageReady = this.checkIfImageReady()), this._imageReady)) {
      this.checkAndCreateImageForCurrentState(e);
      return true;
    }
    return t;
  }
  checkIfImageChanged() {
    let model = this.object?.getModel();
    if (model == null) return false;
    let string = model.getString(RoomObjectVariableEnum.FURNITURE_BRANDING_IMAGE_URL);
    return string != null && string !== this.imageUrl;
  }
  checkIfImageReady() {
    let model = this.object?.getModel();
    if (model == null) return false;
    let string = model.getString(RoomObjectVariableEnum.FURNITURE_BRANDING_IMAGE_URL);
    if (
      string == null ||
      (this.imageUrl != null && this.imageUrl === string) ||
      model.getNumber(RoomObjectVariableEnum.FURNITURE_BRANDING_IMAGE_STATUS) !== 1
    )
      return false;
    let content = (this.assetCollection?.getAsset(string) ?? null)?.asset?.content;
    return content == null ? false : (this.imageReady(content, string), true);
  }
  imageReady(bitmapData, t) {
    this.imageUrl = bitmapData != null ? t : null;
  }
  getSpriteAssetName(e, t) {
    let spriteAssetName = super.getSpriteAssetName(e, t);
    let spriteTag = this.getSpriteTag(e, this.direction, t);
    return this.imageUrl != null && spriteTag === FurnitureRoomBrandingVisualization.BRANDED_IMAGE_SPRITE_TAG
      ? `${this.imageUrl}_${this.getSize(e)}_${this.object?.getState(0) ?? 0}`
      : spriteAssetName;
  }
  getLibraryAssetNameForSprite(graphicAsset, roomObjectSprite) {
    if (roomObjectSprite.tag !== FurnitureRoomBrandingVisualization.BRANDED_IMAGE_SPRITE_TAG)
      return super.getLibraryAssetNameForSprite(graphicAsset, roomObjectSprite);
    let string = this.object?.getModel()?.getString(RoomObjectVariableEnum.FURNITURE_BRANDING_IMAGE_URL);
    return string != null && string.length > 0
      ? string
      : super.getLibraryAssetNameForSprite(graphicAsset, roomObjectSprite);
  }
  getAdClickUrl(e) {
    return super.getAdClickUrl(e);
  }
  checkAndCreateImageForCurrentState(e) {
    if (this.object == null || this.imageUrl == null || this.assetCollection == null) return;
    let asset = this.assetCollection.getAsset(this.imageUrl);
    if (asset == null) return;
    let state = this.object.getState(0);
    let a = this.getSize(e);
    let s = `${this.imageUrl}_${a}_${state}`;
    if (this.assetCollection.getAsset(s) != null) {
      if (this._dynamicAssetName !== s) {
        this.clearBrandedSpriteAssets();
      }
      this._dynamicAssetName = s;
      this.registerDynamicAsset(s);
      return;
    }
    let content = asset.asset?.content;
    if (content == null) return;
    let d = true;
    if (this.imageUrl.includes("noscale")) {
      d = false;
    }
    if (this.imageUrl.includes("force32")) {
      a = 32;
    }
    let c;
    if (a === 32 && d) {
      let flashMatrix = new FlashMatrix();
      flashMatrix.scale(0.5, 0.5);
      c = new BitmapData(content.width / 2, content.height / 2, true, 16777215);
      c.draw(content, flashMatrix);
    } else c = content.clone();
    let f = 0;
    let l = 0;
    let b = false;
    let _ = false;
    switch (state) {
      case FurnitureRoomBrandingVisualization.OBJECT_STATE_DEFAULT:
        break;
      case FurnitureRoomBrandingVisualization.OBJECT_STATE_FLIPH:
        f = -c.width;
        b = true;
        break;
      case FurnitureRoomBrandingVisualization.OBJECT_STATE_FLIPH_FLIPV:
        f = -c.width;
        l = -c.height;
        b = true;
        _ = true;
        break;
      case FurnitureRoomBrandingVisualization.OBJECT_STATE_FLIPV:
        l = -c.height;
        _ = true;
        break;
      default:
        break;
    }
    if (this._dynamicAssetName !== s) {
      this.clearBrandedSpriteAssets();
    }
    if (this.assetCollection.addAsset(s, c, true, f, l, b, _)) {
      this._dynamicAssetName = s;
      this.registerDynamicAsset(s);
    }
  }
  clearBrandedSpriteAssets() {
    for (let i = 0; i < this.spriteCount; i++) {
      let sprite = this.getSprite(i);
      if (sprite != null && sprite.tag === FurnitureRoomBrandingVisualization.BRANDED_IMAGE_SPRITE_TAG) {
        sprite.asset = null;
      }
    }
  }
  static registerRoomAsset(e, t, r) {
    let a = this._dynamicAssetsByRoom.get(e);
    if (a == null) {
      a = new Map();
      this._dynamicAssetsByRoom.set(e, a);
    }
    let s = a.get(t);
    if (s == null) {
      s = new Set();
      a.set(t, s);
    }
    s.add(r);
    let o = this._dynamicAssetRooms.get(t);
    if (o == null) {
      o = new Map();
      this._dynamicAssetRooms.set(t, o);
    }
    let d = o.get(r);
    if (d == null) {
      d = new Set();
      o.set(r, d);
    }
    d.add(e);
  }
  getRoomId() {
    return this.object?.getModel()?.getString(RoomObjectVariableEnum.OBJECT_ROOM_ID) ?? null;
  }
  registerDynamicAsset(e) {
    let roomId = this.getRoomId();
    if (!(roomId == null || roomId.length === 0 || this.assetCollection == null)) {
      FurnitureRoomBrandingVisualization.registerRoomAsset(roomId, this.assetCollection, e);
    }
  }
};
