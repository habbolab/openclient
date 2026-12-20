var FurnitureRecolorPreviewView = class {
  constructor(window, roomEngine) {
    this._window = window;
    this._roomEngine = roomEngine;
    this.previewImage.disposesBitmap = true;
  }
  static {
    __name(this, "FurnitureRecolorPreviewView");
  }
  _typeId = 0;
  _direction = null;
  _extraData = null;
  _stuffData = null;
  _color = 0;
  _furnitureRecolorPreviewViewImageRequestId = 0;
  _disposed = false;
  open(roomObject, color) {
    this._typeId = roomObject.getModel().getNumber(RoomObjectVariableEnum.FURNITURE_TYPE_ID) | 0;
    let direction = roomObject.getDirection();
    this._direction = new Vector3d(direction.x, direction.y, direction.z);
    this._extraData = roomObject.getModel().getString(RoomObjectVariableEnum.FURNITURE_EXTRAS);
    let stringToStringMap = roomObject.getModel().getStringToStringMap(RoomObjectVariableEnum.FURNITURE_DATA);
    this._stuffData = stringToStringMap != null ? stringToStringMap.clone() : new HabboMap();
    if (this._stuffData.getValue("state") == null) {
      this._stuffData.add("state", String(roomObject.getState(0)));
    }
    this._furnitureRecolorPreviewViewImageRequestId = 0;
    this._color = 4294967295;
    this.previewImage.bitmap = null;
    this.setColor(color);
  }
  setColor(color) {
    color >>>= 0;
    if (color !== this._color) {
      this._color = color;
      if (this._furnitureRecolorPreviewViewImageRequestId === 0) {
        this.render();
      }
    }
  }
  render() {
    let stuffData = this._stuffData.clone();
    stuffData.setProperty("r", String((this._color >> 16) & 255));
    stuffData.setProperty("g", String((this._color >> 8) & 255));
    stuffData.setProperty("b", String(this._color & 255));
    let furnitureImage = this._roomEngine.getFurnitureImage(
      this._typeId,
      this._direction,
      64,
      this,
      0,
      this._extraData,
      -1,
      -1,
      new MapStuffData(stuffData),
    );
    if (furnitureImage != null) {
      this._furnitureRecolorPreviewViewImageRequestId = furnitureImage.id > 0 ? furnitureImage.id : 0;
      if (furnitureImage.data != null) {
        this.showImage(furnitureImage.data);
        furnitureImage.data.dispose();
      }
    }
  }
  imageReady(imageId, bitmapData) {
    if (!this._disposed && imageId === this._furnitureRecolorPreviewViewImageRequestId) {
      this._furnitureRecolorPreviewViewImageRequestId = 0;
      bitmapData.dispose();
      this.render();
    } else {
      bitmapData?.dispose();
    }
  }
  imageFailed(imageId) {
    if (imageId === this._furnitureRecolorPreviewViewImageRequestId) {
      this._furnitureRecolorPreviewViewImageRequestId = 0;
    }
  }
  showImage(bitmapData) {
    let bitmap = this.previewImage.bitmap;
    if (bitmap == null) {
      bitmap = new BitmapData(this.previewImage.width, this.previewImage.height, true, 0);
    } else {
      bitmap.fillRect(bitmap.rect, 0);
    }
    let scale = Math.min(1, bitmap.width / bitmapData.width, bitmap.height / bitmapData.height);
    let flashMatrix = new FlashMatrix();
    flashMatrix.scale(scale, scale);
    flashMatrix.translate(
      Math.round((bitmap.width - bitmapData.width * scale) / 2),
      Math.round((bitmap.height - bitmapData.height * scale) / 2),
    );
    bitmap.draw(bitmapData, flashMatrix);
    this.previewImage.bitmap = bitmap;
  }
  get disposed() {
    return this._disposed;
  }
  dispose() {
    if (!this._disposed) {
      this._disposed = true;
      this.previewImage.bitmap = null;
      this._stuffData = null;
      this._direction = null;
      this._roomEngine = null;
      this._window = null;
    }
  }
  get previewImage() {
    return this._window.findChildByName("preview_image");
  }
};
