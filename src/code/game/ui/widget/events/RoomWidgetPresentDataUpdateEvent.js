var RoomWidgetPresentDataUpdateEvent = class extends RoomWidgetUpdateEvent {
  constructor(
    type,
    objectId,
    text,
    controller = false,
    iconBitmapData = null,
    purchaserName = null,
    purchaserFigure = null,
    bubbles = false,
    cancelable = false,
    trustedSender = false,
  ) {
    super(type, bubbles, cancelable);
    this._objectId = objectId;
    this._text = text;
    this._controller = controller;
    this._iconBitmapData = iconBitmapData;
    this._purchaserName = purchaserName;
    this._purchaserFigure = purchaserFigure;
    this._trustedSender = trustedSender;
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
  set classId(classId) {
    this._classId = classId;
  }
  get itemType() {
    return this._itemType;
  }
  set itemType(itemType) {
    this._itemType = itemType;
  }
  get productCode() {
    return this._productCode;
  }
  set productCode(productCode) {
    this._productCode = productCode;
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
  set placedItemId(placedItemId) {
    this._placedItemId = placedItemId;
  }
  get placedInRoom() {
    return this._placedInRoom;
  }
  set placedInRoom(placedInRoom) {
    this._placedInRoom = placedInRoom;
  }
  get placedItemType() {
    return this._placedItemType;
  }
  set placedItemType(placedItemType) {
    this._placedItemType = placedItemType;
  }
  get trustedSender() {
    return this._trustedSender;
  }
};
