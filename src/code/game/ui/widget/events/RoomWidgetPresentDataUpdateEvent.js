var RoomWidgetPresentDataUpdateEvent = class extends RoomWidgetUpdateEvent {
  constructor(t, r, a, s = false, o = null, d = null, c = null, f = false, l = false, b = false) {
    super(t, f, l);
    this._objectId = r;
    this._text = a;
    this._controller = s;
    this._iconBitmapData = o;
    this._purchaserName = d;
    this._purchaserFigure = c;
    this._trustedSender = b;
  }
  static {
    __name(this, "RoomWidgetPresentDataUpdateEvent");
  }
  static UPDATE_PACKAGEINFO = "RWPDUE_PACKAGEINFO";
  static CONTENTS = "RWPDUE_CONTENTS";
  static CONTENTS_CLUB = "RWPDUE_CONTENTS_CLUB";
  static CONTENTS_FLOOR = "RWPDUE_CONTENTS_FLOOR";
  static UPDATE_CONTENTS_LANDSCAPE = "RWPDUE_CONTENTS_LANDSCAPE";
  static UPDATE_CONTENTS_WALLPAPER = "RWPDUE_CONTENTS_WALLPAPER";
  static UPDATE_CONTENTS_IMAGE = "RWPDUE_CONTENTS_IMAGE";
  _classId = 0;
  _itemType = "";
  _productCode = "";
  _placedItemId = -1;
  _placedItemType = "";
  _placedInRoom;
  get objectId() {
    return this._objectId;
  }
  get classId() {
    return this._classId;
  }
  set classId(t) {
    this._classId = t;
  }
  get itemType() {
    return this._itemType;
  }
  set itemType(t) {
    this._itemType = t;
  }
  get productCode() {
    return this._productCode;
  }
  set productCode(t) {
    this._productCode = t;
  }
  get text() {
    return this._text;
  }
  get controller() {
    return this._controller;
  }
  get iconBitmapData() {
    return this._iconBitmapData;
  }
  get purchaserName() {
    return this._purchaserName;
  }
  get purchaserFigure() {
    return this._purchaserFigure;
  }
  get placedItemId() {
    return this._placedItemId;
  }
  set placedItemId(t) {
    this._placedItemId = t;
  }
  get placedInRoom() {
    return this._placedInRoom;
  }
  set placedInRoom(t) {
    this._placedInRoom = t;
  }
  get placedItemType() {
    return this._placedItemType;
  }
  set placedItemType(t) {
    this._placedItemType = t;
  }
  get trustedSender() {
    return this._trustedSender;
  }
};
