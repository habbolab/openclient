var FurnitureImageWidget = class FurnitureImageWidget {
  constructor(e, t) {
    this._widgetWindow = e;
    this._windowManager = t;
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
  set properties(e) {
    for (let t of e)
      switch (t.key) {
        case FurnitureImageWidget.FURNITURE_TYPE_KEY:
          this.furnitureType = String(t.value);
          break;
        case FurnitureImageWidget.SCALE_KEY:
          this.scale = Number(t.value);
          break;
        case FurnitureImageWidget.DIRECTION_KEY:
          this.direction = FurnitureImageWidget.DIRECTIONS.indexOf(String(t.value));
          break;
      }
  }
  get furnitureType() {
    return this._furnitureType;
  }
  set furnitureType(e) {
    this._furnitureType = e;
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
  imageReady(e, t) {
    if (this._pendingImageRequests.getValue(e) === this._furnitureType) {
      this.refresh();
    }
  }
  imageFailed(e) {}
  refresh() {
    if (this._bitmap_ == null) return;
    this._bitmap_.bitmap = null;
    let e = this._windowManager?.roomEngine ?? null;
    if (e != null) {
      let a = e.getFurnitureTypeId(this._furnitureType);
      let s =
        this._itemType === FurnitureImageWidget.ITEM_TYPE_FLOOR
          ? e.getFurnitureImage(
              a,
              new Vector3d(this._direction * 45, 0, 0),
              this._scale,
              this,
              0,
              this._extra,
              -1,
              -1,
              this._stuffData,
            )
          : e.getWallItemImage(
              a,
              new Vector3d(this._direction * 45, 0, 0),
              this._scale,
              this,
              0,
              this._stuffData?.getLegacyString() ?? "",
            );
      if (s != null) {
        this.applyImageResult(s);
      }
    }
    let t = this._bitmap_.bitmap;
    if (t == null || t.width < 2) {
      let a = `placeholder_furni${this._scale === 32 ? "_small" : ""}_png`;
      this._bitmap_.bitmap = this._windowManager?.assets.getAssetByName(a)?.content;
      this._bitmap_.disposesBitmap = false;
    }
    this._bitmap_.invalidate();
    let r = this._bitmap_.bitmap;
    if (r != null && this._widgetWindow != null) {
      this._widgetWindow.width = r.width;
      this._widgetWindow.height = r.height;
    }
  }
  applyImageResult(e) {
    if (this._bitmap_ != null) {
      this._pendingImageRequests.remove(e.id);
      if (e.id > 0) {
        this._pendingImageRequests.add(e.id, this._furnitureType);
      }
      this._bitmap_.bitmap = e.data;
      this._bitmap_.disposesBitmap = true;
    }
  }
};
