var FurnitureRecolorPreviewView = class {
  constructor(e, t) {
    this._window = e;
    this._roomEngine = t;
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
  open(e, t) {
    this._typeId = e.getModel().getNumber(RoomObjectVariableEnum.FURNITURE_TYPE_ID) | 0;
    let r = e.getDirection();
    this._direction = new Vector3d(r.x, r.y, r.z);
    this._extraData = e.getModel().getString(RoomObjectVariableEnum.FURNITURE_EXTRAS);
    let a = e.getModel().getStringToStringMap(RoomObjectVariableEnum.FURNITURE_DATA);
    this._stuffData = a != null ? a.clone() : new HabboMap();
    if (this._stuffData.getValue("state") == null) {
      this._stuffData.add("state", String(e.getState(0)));
    }
    this._furnitureRecolorPreviewViewImageRequestId = 0;
    this._color = 4294967295;
    this.previewImage.bitmap = null;
    this.setColor(t);
  }
  setColor(e) {
    e >>>= 0;
    if (e !== this._color) {
      this._color = e;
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
    let t = this._roomEngine.getFurnitureImage(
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
    if (t != null) {
      this._furnitureRecolorPreviewViewImageRequestId = t.id > 0 ? t.id : 0;
      if (t.data != null) {
        this.showImage(t.data);
        t.data.dispose();
      }
    }
  }
  imageReady(e, t) {
    if (!this._disposed && e === this._furnitureRecolorPreviewViewImageRequestId) {
      this._furnitureRecolorPreviewViewImageRequestId = 0;
      t.dispose();
      this.render();
    } else {
      t?.dispose();
    }
  }
  imageFailed(e) {
    if (e === this._furnitureRecolorPreviewViewImageRequestId) {
      this._furnitureRecolorPreviewViewImageRequestId = 0;
    }
  }
  showImage(e) {
    let t = this.previewImage.bitmap;
    if (t == null) {
      t = new BitmapData(this.previewImage.width, this.previewImage.height, true, 0);
    } else {
      t.fillRect(t.rect, 0);
    }
    let r = Math.min(1, t.width / e.width, t.height / e.height);
    let a = new FlashMatrix();
    a.scale(r, r);
    a.translate(Math.round((t.width - e.width * r) / 2), Math.round((t.height - e.height * r) / 2));
    t.draw(e, a);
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
