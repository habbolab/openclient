var PetImageWidget = class PetImageWidget {
  constructor(e, t) {
    this._widgetWindow = e;
    this._windowManager = t;
    this._widgetRoot = this._windowManager?.buildFromXML(
      this._windowManager.assets.getAssetByName("pet_image_xml")?.content,
    );
    this._bitmap_ = this._widgetRoot?.findChildByName("bitmap");
    this._region = this._widgetRoot?.findChildByName("region");
    this.refresh();
    if (this._widgetWindow != null) {
      this._widgetWindow.rootWindow = this._widgetRoot;
      if (this._widgetRoot != null) {
        this._widgetRoot.width = this._widgetWindow.width;
        this._widgetRoot.height = this._widgetWindow.height;
      }
    }
  }
  static {
    __name(this, "PetImageWidget");
  }
  static TYPE = "pet_image";
  static FIGURE_KEY = `${PetImageWidget.TYPE}:figure`;
  static SCALE_KEY = `${PetImageWidget.TYPE}:scale`;
  static DIRECTION_KEY = `${PetImageWidget.TYPE}:direction`;
  static ZOOM_X_KEY = `${PetImageWidget.TYPE}:zoomX`;
  static ZOOM_Y_KEY = `${PetImageWidget.TYPE}:zoomY`;
  static SHRINK_ON_OVERFLOW_KEY = `${PetImageWidget.TYPE}:shrink_on_overflow`;
  static DIRECTIONS = ["northeast", "east", "southeast", "south", "southwest", "west", "northwest", "north"];
  static SCALES = [32, 64];
  static FIGURE_DEFAULT = new PropertyStruct(PetImageWidget.FIGURE_KEY, "1 0 ffffff", PropertyStruct.STRING);
  static SCALE_DEFAULT = new PropertyStruct(
    PetImageWidget.SCALE_KEY,
    64,
    PropertyStruct.INT,
    false,
    PetImageWidget.SCALES,
  );
  static DIRECTION_DEFAULT = new PropertyStruct(
    PetImageWidget.DIRECTION_KEY,
    PetImageWidget.DIRECTIONS[ImageDirectionEnum.SOUTH_EAST],
    PropertyStruct.STRING,
    false,
    PetImageWidget.DIRECTIONS,
  );
  static ZOOM_X_DEFAULT = new PropertyStruct(PetImageWidget.ZOOM_X_KEY, 1, PropertyStruct.NUMBER);
  static ZOOM_Y_DEFAULT = new PropertyStruct(PetImageWidget.ZOOM_Y_KEY, 1, PropertyStruct.NUMBER);
  static SHRINK_ON_OVERFLOW_DEFAULT = new PropertyStruct(
    PetImageWidget.SHRINK_ON_OVERFLOW_KEY,
    false,
    PropertyStruct.BOOLEAN,
  );
  _disposed = false;
  _widgetRoot = null;
  _bitmap_ = null;
  _region = null;
  _figure = String(PetImageWidget.FIGURE_DEFAULT.value);
  _scale = Number(PetImageWidget.SCALE_DEFAULT.value);
  _direction = PetImageWidget.DIRECTIONS.indexOf(String(PetImageWidget.DIRECTION_DEFAULT.value));
  _zoomX = Number(PetImageWidget.ZOOM_X_DEFAULT.value);
  _zoomY = Number(PetImageWidget.ZOOM_Y_DEFAULT.value);
  _shrinkOnOverflow = !!PetImageWidget.SHRINK_ON_OVERFLOW_DEFAULT.value;
  _pendingImageRequests = new HabboMap();
  _petBitmap = null;
  dispose() {
    if (!this._disposed) {
      this._region?.dispose();
      this._region = null;
      this._bitmap_ = null;
      this._widgetRoot?.dispose();
      this._widgetRoot = null;
      if (this._widgetWindow != null) {
        this._widgetWindow.rootWindow = null;
        this._widgetWindow = null;
      }
      this._windowManager = null;
      this._disposed = true;
    }
  }
  get disposed() {
    return this._disposed;
  }
  get iterator() {
    return EmptyIterator.INSTANCE;
  }
  get properties() {
    return this._disposed
      ? []
      : [
          PetImageWidget.FIGURE_DEFAULT.withValue(this._figure),
          PetImageWidget.SCALE_DEFAULT.withValue(this._scale),
          PetImageWidget.DIRECTION_DEFAULT.withValue(
            PetImageWidget.DIRECTIONS[this._direction] ?? PetImageWidget.DIRECTIONS[0],
          ),
          PetImageWidget.ZOOM_X_DEFAULT.withValue(this._zoomX),
          PetImageWidget.ZOOM_Y_DEFAULT.withValue(this._zoomY),
          PetImageWidget.SHRINK_ON_OVERFLOW_DEFAULT.withValue(this._shrinkOnOverflow),
        ];
  }
  set properties(e) {
    for (let t of e)
      switch (t.key) {
        case PetImageWidget.FIGURE_KEY:
          this.figure = String(t.value);
          break;
        case PetImageWidget.SCALE_KEY:
          this.scale = Number(t.value);
          break;
        case PetImageWidget.DIRECTION_KEY:
          this.direction = PetImageWidget.DIRECTIONS.indexOf(String(t.value));
          break;
        case PetImageWidget.ZOOM_X_KEY:
          this.zoomX = Number(t.value);
          break;
        case PetImageWidget.ZOOM_Y_KEY:
          this.zoomY = Number(t.value);
          break;
        case PetImageWidget.SHRINK_ON_OVERFLOW_KEY:
          this.shrinkOnOverflow = !!t.value;
          break;
      }
  }
  get figure() {
    return this._figure;
  }
  set figure(e) {
    this._figure = PetImageWidget.cleanupAvatarString(e);
    this.refresh();
  }
  get scale() {
    return this._scale;
  }
  set scale(e) {
    this._scale = Math.trunc(e);
    this.refresh();
  }
  get direction() {
    return this._direction;
  }
  set direction(e) {
    this._direction = e;
    this.refresh();
  }
  get shrinkOnOverflow() {
    return this._shrinkOnOverflow;
  }
  set shrinkOnOverflow(e) {
    this._shrinkOnOverflow = e;
    this.refresh();
  }
  imageReady(e, t) {
    let r = this._pendingImageRequests.getValue(e);
    if (r != null && PetImageWidget.cleanupAvatarString(r) === this._figure) {
      this.refresh();
    }
  }
  imageFailed(e) {}
  refresh() {
    if (this._bitmap_ == null) return;
    this._bitmap_.bitmap = null;
    this._bitmap_.blend = this._widgetWindow?.blend ?? 1;
    let e = new PetFigureData(this._figure);
    let t = this._windowManager?.roomEngine ?? null;
    if (t != null) {
      let o = t.getPetImage(
        e.typeId,
        e.paletteId,
        e.color,
        new Vector3d(this._direction * 45),
        this._scale,
        this,
        true,
        0,
        e.customParts,
        "std",
      );
      if (o != null) {
        this.applyImageResult(o);
      }
    }
    let r = this._bitmap_.bitmap;
    if (r == null || r.width < 2) {
      let o = `placeholder_pet${this._scale === 32 ? "_small" : ""}_png`;
      this._bitmap_.bitmap = this._windowManager?.assets.getAssetByName(o)?.content;
      this._bitmap_.disposesBitmap = false;
    }
    let a = this._zoomX;
    let s = this._zoomY;
    this._petBitmap = this._bitmap_.bitmap;
    if (
      this._shrinkOnOverflow &&
      this._petBitmap != null &&
      this._widgetWindow != null &&
      (this._petBitmap.width * this._zoomX > this._widgetWindow.width ||
        this._petBitmap.height * this._zoomY > this._widgetWindow.height)
    ) {
      a *= 0.5;
      s *= 0.5;
    }
    if (this._bitmap_.bitmap != null && (a !== 1 || s !== 1)) {
      this._bitmap_.bitmap = this.zoomBitmapData(this._bitmap_.bitmap, a, s);
    }
    this._bitmap_.invalidate();
  }
  applyImageResult(e) {
    if (this._bitmap_ != null) {
      this._pendingImageRequests.remove(e.id);
      if (e.id > 0) {
        this._pendingImageRequests.add(e.id, this._figure);
      }
      this._bitmap_.bitmap = e.data;
      this._bitmap_.disposesBitmap = true;
    }
  }
  zoomBitmapData(e, t, r) {
    let a = new BitmapData(e.width * t, e.height * r, true, 0);
    let s = new FlashMatrix();
    s.scale(t, r);
    a.draw(e, s);
    return a;
  }
  static cleanupAvatarString(e) {
    return e == null ? String(PetImageWidget.FIGURE_DEFAULT.value) : e.replace(/NaN/g, "");
  }
  get zoomX() {
    return this._zoomX;
  }
  set zoomX(e) {
    this._zoomX = e;
    this.refresh();
  }
  get zoomY() {
    return this._zoomY;
  }
  set zoomY(e) {
    this._zoomY = e;
    this.refresh();
  }
  get petWidth() {
    return this._petBitmap?.width ?? 0;
  }
  get petHeight() {
    return this._petBitmap?.height ?? 0;
  }
};
