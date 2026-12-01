var FurnitureRecolorPreviewView = class {
  constructor(e, r) {
    this._window = e;
    this._roomEngine = r;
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
  open(e, r) {
    this._typeId = e.getModel().getNumber(RoomObjectVariableEnum.FURNITURE_TYPE_ID) | 0;
    let t = e.getDirection();
    this._direction = new Vector3d(t.x, t.y, t.z);
    this._extraData = e.getModel().getString(RoomObjectVariableEnum.FURNITURE_EXTRAS);
    let i = e.getModel().getStringToStringMap(RoomObjectVariableEnum.FURNITURE_DATA);
    this._stuffData = i != null ? i.clone() : new HabboMap();
    if (this._stuffData.getValue("state") == null) {
      this._stuffData.add("state", String(e.getState(0)));
    }
    this._furnitureRecolorPreviewViewImageRequestId = 0;
    this._color = 4294967295;
    this.previewImage.bitmap = null;
    this.setColor(r);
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
    let r = this._roomEngine.getFurnitureImage(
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
    if (r != null) {
      this._furnitureRecolorPreviewViewImageRequestId = r.id > 0 ? r.id : 0;
      if (r.data != null) {
        this.showImage(r.data);
        r.data.dispose();
      }
    }
  }
  imageReady(e, r) {
    if (!this._disposed && e === this._furnitureRecolorPreviewViewImageRequestId) {
      this._furnitureRecolorPreviewViewImageRequestId = 0;
      r.dispose();
      this.render();
    } else {
      r?.dispose();
    }
  }
  imageFailed(e) {
    if (e === this._furnitureRecolorPreviewViewImageRequestId) {
      this._furnitureRecolorPreviewViewImageRequestId = 0;
    }
  }
  showImage(e) {
    let r = this.previewImage.bitmap;
    if (r == null) {
      r = new BitmapData(this.previewImage.width, this.previewImage.height, true, 0);
    } else {
      r.fillRect(r.rect, 0);
    }
    let t = Math.min(1, r.width / e.width, r.height / e.height);
    let i = new FlashMatrix();
    i.scale(t, t);
    i.translate(Math.round((r.width - e.width * t) / 2), Math.round((r.height - e.height * t) / 2));
    r.draw(e, i);
    this.previewImage.bitmap = r;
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
