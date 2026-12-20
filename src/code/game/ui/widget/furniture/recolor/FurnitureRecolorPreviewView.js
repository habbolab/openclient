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
  open(roomObject, t) {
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
    this.setColor(t);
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
    let e = this._stuffData.clone();
    e.setProperty("r", String((this._color >> 16) & 255));
    e.setProperty("g", String((this._color >> 8) & 255));
    e.setProperty("b", String(this._color & 255));
    let furnitureImage = this._roomEngine.getFurnitureImage(
      this._typeId,
      this._direction,
      64,
      this,
      0,
      this._extraData,
      -1,
      -1,
      new MapStuffData(e),
    );
    if (furnitureImage != null) {
      this._furnitureRecolorPreviewViewImageRequestId = furnitureImage.id > 0 ? furnitureImage.id : 0;
      if (furnitureImage.data != null) {
        this.showImage(furnitureImage.data);
        furnitureImage.data.dispose();
      }
    }
  }
  imageReady(e, bitmapData) {
    if (!this._disposed && e === this._furnitureRecolorPreviewViewImageRequestId) {
      this._furnitureRecolorPreviewViewImageRequestId = 0;
      bitmapData.dispose();
      this.render();
    } else {
      bitmapData?.dispose();
    }
  }
  imageFailed(e) {
    if (e === this._furnitureRecolorPreviewViewImageRequestId) {
      this._furnitureRecolorPreviewViewImageRequestId = 0;
    }
  }
  showImage(bitmapData) {
    let t = this.previewImage.bitmap;
    if (t == null) {
      t = new BitmapData(this.previewImage.width, this.previewImage.height, true, 0);
    } else {
      t.fillRect(t.rect, 0);
    }
    let r = Math.min(1, t.width / bitmapData.width, t.height / bitmapData.height);
    let flashMatrix = new FlashMatrix();
    flashMatrix.scale(r, r);
    flashMatrix.translate(
      Math.round((t.width - bitmapData.width * r) / 2),
      Math.round((t.height - bitmapData.height * r) / 2),
    );
    t.draw(bitmapData, flashMatrix);
    this.previewImage.bitmap = t;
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
