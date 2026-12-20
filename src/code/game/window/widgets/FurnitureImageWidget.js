var FurnitureImageWidget = class FurnitureImageWidget {
  constructor(widgetWindow, windowManager) {
    this._widgetWindow = widgetWindow;
    this._windowManager = windowManager;
    this._widgetRoot = this._windowManager?.buildFromXML(
      this._windowManager.assets.getAssetByName("furniture_image_xml")?.content,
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
    __name(this, "FurnitureImageWidget");
  }
  static TYPE = "furniture_image";
  static FURNITURE_TYPE_KEY = `${FurnitureImageWidget.TYPE}:furnitureType`;
  static SCALE_KEY = `${FurnitureImageWidget.TYPE}:scale`;
  static DIRECTION_KEY = `${FurnitureImageWidget.TYPE}:direction`;
  static DIRECTIONS = ["northeast", "east", "southeast", "south", "southwest", "west", "northwest", "north"];
  static SCALES = [32, 64];
  static FURNITURE_TYPE_DEFAULT = new PropertyStruct(
    FurnitureImageWidget.FURNITURE_TYPE_KEY,
    "table_plasto_square",
    PropertyStruct.STRING,
    false,
  );
  static SCALE_DEFAULT = new PropertyStruct(
    FurnitureImageWidget.SCALE_KEY,
    64,
    PropertyStruct.INT,
    false,
    FurnitureImageWidget.SCALES,
  );
  static DIRECTION_DEFAULT = new PropertyStruct(
    FurnitureImageWidget.DIRECTION_KEY,
    FurnitureImageWidget.DIRECTIONS[ImageDirectionEnum.SOUTH_EAST],
    PropertyStruct.STRING,
    false,
    FurnitureImageWidget.DIRECTIONS,
  );
  static ITEM_TYPE_FLOOR = 0;
  static ITEM_TYPE_WALL = 1;
  _disposed = false;
  _widgetRoot = null;
  _bitmap_ = null;
  _region = null;
  _furnitureType = String(FurnitureImageWidget.FURNITURE_TYPE_DEFAULT.value);
  _scale = Number(FurnitureImageWidget.SCALE_DEFAULT.value);
  _direction = FurnitureImageWidget.DIRECTIONS.indexOf(String(FurnitureImageWidget.DIRECTION_DEFAULT.value));
  _pendingImageRequests = new HabboMap();
  _extra = null;
  _itemType = FurnitureImageWidget.ITEM_TYPE_FLOOR;
  _stuffData = null;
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
          FurnitureImageWidget.FURNITURE_TYPE_DEFAULT.withValue(this._furnitureType),
          FurnitureImageWidget.SCALE_DEFAULT.withValue(this._scale),
          FurnitureImageWidget.DIRECTION_DEFAULT.withValue(
            FurnitureImageWidget.DIRECTIONS[this._direction] ?? FurnitureImageWidget.DIRECTIONS[0],
          ),
        ];
  }
  set properties(properties) {
    for (let property of properties)
      switch (property.key) {
        case FurnitureImageWidget.FURNITURE_TYPE_KEY:
          this.furnitureType = String(property.value);
          break;
        case FurnitureImageWidget.SCALE_KEY:
          this.scale = Number(property.value);
          break;
        case FurnitureImageWidget.DIRECTION_KEY:
          this.direction = FurnitureImageWidget.DIRECTIONS.indexOf(String(property.value));
          break;
      }
  }
  get furnitureType() {
    return this._furnitureType;
  }
  set furnitureType(furnitureType) {
    this._furnitureType = furnitureType;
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
  imageReady(imageId, bitmapData) {
    if (this._pendingImageRequests.getValue(imageId) === this._furnitureType) {
      this.refresh();
    }
  }
  imageFailed(imageId) {}
  refresh() {
    if (this._bitmap_ == null) return;
    this._bitmap_.bitmap = null;
    let roomEngine = this._windowManager?.roomEngine ?? null;
    if (roomEngine != null) {
      let furnitureTypeId = roomEngine.getFurnitureTypeId(this._furnitureType);
      let imageResult =
        this._itemType === FurnitureImageWidget.ITEM_TYPE_FLOOR
          ? roomEngine.getFurnitureImage(
              furnitureTypeId,
              new Vector3d(this._direction * 45, 0, 0),
              this._scale,
              this,
              0,
              this._extra,
              -1,
              -1,
              this._stuffData,
            )
          : roomEngine.getWallItemImage(
              furnitureTypeId,
              new Vector3d(this._direction * 45, 0, 0),
              this._scale,
              this,
              0,
              this._stuffData?.getLegacyString() ?? "",
            );
      if (imageResult != null) {
        this.applyImageResult(imageResult);
      }
    }
    let bitmap = this._bitmap_.bitmap;
    if (bitmap == null || bitmap.width < 2) {
      let assetName = `placeholder_furni${this._scale === 32 ? "_small" : ""}_png`;
      this._bitmap_.bitmap = this._windowManager?.assets.getAssetByName(assetName)?.content;
      this._bitmap_.disposesBitmap = false;
    }
    this._bitmap_.invalidate();
    let currentBitmap = this._bitmap_.bitmap;
    if (currentBitmap != null && this._widgetWindow != null) {
      this._widgetWindow.width = currentBitmap.width;
      this._widgetWindow.height = currentBitmap.height;
    }
  }
  applyImageResult(imageResult) {
    if (this._bitmap_ != null) {
      this._pendingImageRequests.remove(imageResult.id);
      if (imageResult.id > 0) {
        this._pendingImageRequests.add(imageResult.id, this._furnitureType);
      }
      this._bitmap_.bitmap = imageResult.data;
      this._bitmap_.disposesBitmap = true;
    }
  }
};
