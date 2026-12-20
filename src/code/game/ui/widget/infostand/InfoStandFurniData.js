var InfoStandFurniData = class {
  static {
    __name(this, "InfoStandFurniData");
  }
  _id = 0;
  _category = 0;
  _name = "";
  _description = "";
  _image = null;
  _classId = 0;
  _purchaseOfferId = -1;
  _extraParam = "";
  _stuffData = null;
  _groupId = 0;
  _ownerId = 0;
  _ownerName = "";
  _rentOfferId = -1;
  _availableForBuildersClub = false;
  _bcOfferId = -1;
  _tradeable = false;
  set id(id) {
    this._id = id;
  }
  set category(category) {
    this._category = category;
  }
  set name(name) {
    this._name = name;
  }
  set description(description) {
    this._description = description;
  }
  set image(image) {
    this._image = image;
  }
  set classId(classId) {
    this._classId = classId;
  }
  set purchaseOfferId(purchaseOfferId) {
    this._purchaseOfferId = purchaseOfferId;
  }
  set bcOfferId(bcOfferId) {
    this._bcOfferId = bcOfferId;
  }
  set extraParam(extraParam) {
    this._extraParam = extraParam;
  }
  set stuffData(stuffData) {
    this._stuffData = stuffData;
  }
  set groupId(groupId) {
    this._groupId = groupId;
  }
  set ownerId(ownerId) {
    this._ownerId = ownerId;
  }
  set ownerName(ownerName) {
    this._ownerName = ownerName;
  }
  set rentOfferId(rentOfferId) {
    this._rentOfferId = rentOfferId;
  }
  set availableForBuildersClub(availableForBuildersClub) {
    this._availableForBuildersClub = availableForBuildersClub;
  }
  set tradeable(tradeable) {
    this._tradeable = tradeable;
  }
  get id() {
    return this._id;
  }
  get category() {
    return this._category;
  }
  get name() {
    return this._name;
  }
  get description() {
    return this._description;
  }
  get classId() {
    return this._classId;
  }
  get image() {
    return this._image;
  }
  get purchaseOfferId() {
    return this._purchaseOfferId;
  }
  get bcOfferId() {
    return this._bcOfferId;
  }
  get extraParam() {
    return this._extraParam;
  }
  get stuffData() {
    return this._stuffData;
  }
  get groupId() {
    return this._groupId;
  }
  get ownerId() {
    return this._ownerId;
  }
  get ownerName() {
    return this._ownerName;
  }
  get rentOfferId() {
    return this._rentOfferId;
  }
  get availableForBuildersClub() {
    return this._availableForBuildersClub;
  }
  get tradeable() {
    return this._tradeable;
  }
  setData(roomWidgetFurniInfoUpdateEvent) {
    this.id = roomWidgetFurniInfoUpdateEvent.id;
    this.category = roomWidgetFurniInfoUpdateEvent.category;
    this.name = roomWidgetFurniInfoUpdateEvent.name;
    this.description = roomWidgetFurniInfoUpdateEvent.description;
    this.image = roomWidgetFurniInfoUpdateEvent.image;
    this.purchaseOfferId = roomWidgetFurniInfoUpdateEvent.purchaseOfferId;
    this.extraParam = roomWidgetFurniInfoUpdateEvent.extraParam;
    this.stuffData = roomWidgetFurniInfoUpdateEvent.stuffData;
    this.groupId = roomWidgetFurniInfoUpdateEvent.groupId;
    this.ownerName = roomWidgetFurniInfoUpdateEvent.ownerName;
    this.ownerId = roomWidgetFurniInfoUpdateEvent.ownerId;
    this.rentOfferId = roomWidgetFurniInfoUpdateEvent.rentOfferId;
    this.availableForBuildersClub = roomWidgetFurniInfoUpdateEvent.availableForBuildersClub;
    this.classId = roomWidgetFurniInfoUpdateEvent.classId;
    this.bcOfferId = roomWidgetFurniInfoUpdateEvent.bcOfferId;
    this.tradeable = roomWidgetFurniInfoUpdateEvent.tradeable;
  }
};
