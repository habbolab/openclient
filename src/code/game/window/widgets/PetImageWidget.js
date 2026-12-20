var PetImageWidget = class PetImageWidget {
  constructor(widgetWindow, windowManager) {
    this._widgetWindow = widgetWindow;
    this._windowManager = windowManager;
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
  set properties(properties) {
    for (let property of properties)
      switch (property.key) {
        case PetImageWidget.FIGURE_KEY:
          this.figure = String(property.value);
          break;
        case PetImageWidget.SCALE_KEY:
          this.scale = Number(property.value);
          break;
        case PetImageWidget.DIRECTION_KEY:
          this.direction = PetImageWidget.DIRECTIONS.indexOf(String(property.value));
          break;
        case PetImageWidget.ZOOM_X_KEY:
          this.zoomX = Number(property.value);
          break;
        case PetImageWidget.ZOOM_Y_KEY:
          this.zoomY = Number(property.value);
          break;
        case PetImageWidget.SHRINK_ON_OVERFLOW_KEY:
          this.shrinkOnOverflow = !!property.value;
          break;
      }
  }
  get figure() {
    return this._figure;
  }
  set figure(figure) {
    this._figure = PetImageWidget.cleanupAvatarString(figure);
    this.refresh();
  }
  get scale() {
    return this._scale;
  }
  set scale(scale) {
    this._scale = Math.trunc(scale);
    this.refresh();
  }
  get direction() {
    return this._direction;
  }
  set direction(direction) {
    this._direction = direction;
    this.refresh();
  }
  get shrinkOnOverflow() {
    return this._shrinkOnOverflow;
  }
  set shrinkOnOverflow(shrinkOnOverflow) {
    this._shrinkOnOverflow = shrinkOnOverflow;
    this.refresh();
  }
  imageReady(requestId, bitmapData) {
    let value = this._pendingImageRequests.getValue(requestId);
    if (value != null && PetImageWidget.cleanupAvatarString(value) === this._figure) {
      this.refresh();
    }
  }
  imageFailed(requestId) {}
  refresh() {
    if (this._bitmap_ == null) return;
    this._bitmap_.bitmap = null;
    this._bitmap_.blend = this._widgetWindow?.blend ?? 1;
    let petFigureData = new PetFigureData(this._figure);
    let roomEngine = this._windowManager?.roomEngine ?? null;
    if (roomEngine != null) {
      let petImage = roomEngine.getPetImage(
        petFigureData.typeId,
        petFigureData.paletteId,
        petFigureData.color,
        new Vector3d(this._direction * 45),
        this._scale,
        this,
        true,
        0,
        petFigureData.customParts,
        "std",
      );
      if (petImage != null) {
        this.applyImageResult(petImage);
      }
    }
    let bitmap = this._bitmap_.bitmap;
    if (bitmap == null || bitmap.width < 2) {
      let placeholderName = `placeholder_pet${this._scale === 32 ? "_small" : ""}_png`;
      this._bitmap_.bitmap = this._windowManager?.assets.getAssetByName(placeholderName)?.content;
      this._bitmap_.disposesBitmap = false;
    }
    let scaleX = this._zoomX;
    let scaleY = this._zoomY;
    this._petBitmap = this._bitmap_.bitmap;
    if (
      this._shrinkOnOverflow &&
      this._petBitmap != null &&
      this._widgetWindow != null &&
      (this._petBitmap.width * this._zoomX > this._widgetWindow.width ||
        this._petBitmap.height * this._zoomY > this._widgetWindow.height)
    ) {
      scaleX *= 0.5;
      scaleY *= 0.5;
    }
    if (this._bitmap_.bitmap != null && (scaleX !== 1 || scaleY !== 1)) {
      this._bitmap_.bitmap = this.zoomBitmapData(this._bitmap_.bitmap, scaleX, scaleY);
    }
    this._bitmap_.invalidate();
  }
  applyImageResult(imageResult) {
    if (this._bitmap_ != null) {
      this._pendingImageRequests.remove(imageResult.id);
      if (imageResult.id > 0) {
        this._pendingImageRequests.add(imageResult.id, this._figure);
      }
      this._bitmap_.bitmap = imageResult.data;
      this._bitmap_.disposesBitmap = true;
    }
  }
  zoomBitmapData(bitmapData, zoomX, zoomY) {
    let zoomedBitmapData = new BitmapData(bitmapData.width * zoomX, bitmapData.height * zoomY, true, 0);
    let flashMatrix = new FlashMatrix();
    flashMatrix.scale(zoomX, zoomY);
    zoomedBitmapData.draw(bitmapData, flashMatrix);
    return zoomedBitmapData;
  }
  static cleanupAvatarString(figure) {
    return figure == null ? String(PetImageWidget.FIGURE_DEFAULT.value) : figure.replace(/NaN/g, "");
  }
  get zoomX() {
    return this._zoomX;
  }
  set zoomX(zoomX) {
    this._zoomX = zoomX;
    this.refresh();
  }
  get zoomY() {
    return this._zoomY;
  }
  set zoomY(zoomY) {
    this._zoomY = zoomY;
    this.refresh();
  }
  get petWidth() {
    return this._petBitmap?.width ?? 0;
  }
  get petHeight() {
    return this._petBitmap?.height ?? 0;
  }
};
