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
  static releaseRoomAssets(roomId) {
    let roomKey = String(roomId);
    let assetsByCollection = this._dynamicAssetsByRoom.get(roomKey);
    if (assetsByCollection != null) {
      this._dynamicAssetsByRoom.delete(roomKey);
      for (let [assetCollection, assetNames] of assetsByCollection) {
        let roomsByAsset = this._dynamicAssetRooms.get(assetCollection);
        if (roomsByAsset != null) {
          for (let assetName of assetNames) {
            let rooms = roomsByAsset.get(assetName);
            if (rooms != null) {
              rooms.delete(roomKey);
              !(rooms.size > 0) && (roomsByAsset.delete(assetName), assetCollection.disposeAsset(assetName));
            }
          }
          if (roomsByAsset.size === 0) {
            this._dynamicAssetRooms.delete(assetCollection);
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
  updateObject(scale, direction) {
    return super.updateObject(scale, direction)
      ? (this._imageReady && this.checkAndCreateImageForCurrentState(scale), true)
      : false;
  }
  updateModel(scale) {
    let updated = super.updateModel(scale);
    if (updated) {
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
      this.checkAndCreateImageForCurrentState(scale);
      return true;
    }
    return updated;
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
  imageReady(bitmapData, url) {
    this.imageUrl = bitmapData != null ? url : null;
  }
  getSpriteAssetName(scale, layerId) {
    let spriteAssetName = super.getSpriteAssetName(scale, layerId);
    let spriteTag = this.getSpriteTag(scale, this.direction, layerId);
    return this.imageUrl != null && spriteTag === FurnitureRoomBrandingVisualization.BRANDED_IMAGE_SPRITE_TAG
      ? `${this.imageUrl}_${this.getSize(scale)}_${this.object?.getState(0) ?? 0}`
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
  getAdClickUrl(roomObjectModel) {
    return super.getAdClickUrl(roomObjectModel);
  }
  checkAndCreateImageForCurrentState(scale) {
    if (this.object == null || this.imageUrl == null || this.assetCollection == null) return;
    let asset = this.assetCollection.getAsset(this.imageUrl);
    if (asset == null) return;
    let state = this.object.getState(0);
    let size = this.getSize(scale);
    let dynamicAssetName = `${this.imageUrl}_${size}_${state}`;
    if (this.assetCollection.getAsset(dynamicAssetName) != null) {
      if (this._dynamicAssetName !== dynamicAssetName) {
        this.clearBrandedSpriteAssets();
      }
      this._dynamicAssetName = dynamicAssetName;
      this.registerDynamicAsset(dynamicAssetName);
      return;
    }
    let content = asset.asset?.content;
    if (content == null) return;
    let scalable = true;
    if (this.imageUrl.includes("noscale")) {
      scalable = false;
    }
    if (this.imageUrl.includes("force32")) {
      size = 32;
    }
    let bitmapData;
    if (size === 32 && scalable) {
      let flashMatrix = new FlashMatrix();
      flashMatrix.scale(0.5, 0.5);
      bitmapData = new BitmapData(content.width / 2, content.height / 2, true, 16777215);
      bitmapData.draw(content, flashMatrix);
    } else bitmapData = content.clone();
    let offsetX = 0;
    let offsetY = 0;
    let flipH = false;
    let flipV = false;
    switch (state) {
      case FurnitureRoomBrandingVisualization.OBJECT_STATE_DEFAULT:
        break;
      case FurnitureRoomBrandingVisualization.OBJECT_STATE_FLIPH:
        offsetX = -bitmapData.width;
        flipH = true;
        break;
      case FurnitureRoomBrandingVisualization.OBJECT_STATE_FLIPH_FLIPV:
        offsetX = -bitmapData.width;
        offsetY = -bitmapData.height;
        flipH = true;
        flipV = true;
        break;
      case FurnitureRoomBrandingVisualization.OBJECT_STATE_FLIPV:
        offsetY = -bitmapData.height;
        flipV = true;
        break;
      default:
        break;
    }
    if (this._dynamicAssetName !== dynamicAssetName) {
      this.clearBrandedSpriteAssets();
    }
    if (this.assetCollection.addAsset(dynamicAssetName, bitmapData, true, offsetX, offsetY, flipH, flipV)) {
      this._dynamicAssetName = dynamicAssetName;
      this.registerDynamicAsset(dynamicAssetName);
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
  static registerRoomAsset(roomId, assetCollection, assetName) {
    let assetsByCollection = this._dynamicAssetsByRoom.get(roomId);
    if (assetsByCollection == null) {
      assetsByCollection = new Map();
      this._dynamicAssetsByRoom.set(roomId, assetsByCollection);
    }
    let assetNames = assetsByCollection.get(assetCollection);
    if (assetNames == null) {
      assetNames = new Set();
      assetsByCollection.set(assetCollection, assetNames);
    }
    assetNames.add(assetName);
    let roomsByAsset = this._dynamicAssetRooms.get(assetCollection);
    if (roomsByAsset == null) {
      roomsByAsset = new Map();
      this._dynamicAssetRooms.set(assetCollection, roomsByAsset);
    }
    let rooms = roomsByAsset.get(assetName);
    if (rooms == null) {
      rooms = new Set();
      roomsByAsset.set(assetName, rooms);
    }
    rooms.add(roomId);
  }
  getRoomId() {
    return this.object?.getModel()?.getString(RoomObjectVariableEnum.OBJECT_ROOM_ID) ?? null;
  }
  registerDynamicAsset(assetName) {
    let roomId = this.getRoomId();
    if (!(roomId == null || roomId.length === 0 || this.assetCollection == null)) {
      FurnitureRoomBrandingVisualization.registerRoomAsset(roomId, this.assetCollection, assetName);
    }
  }
};
