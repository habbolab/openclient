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
  set id(e) {
    this._id = e;
  }
  set category(e) {
    this._category = e;
  }
  set name(e) {
    this._name = e;
  }
  set description(e) {
    this._description = e;
  }
  set image(e) {
    this._image = e;
  }
  set classId(e) {
    this._classId = e;
  }
  set purchaseOfferId(e) {
    this._purchaseOfferId = e;
  }
  set bcOfferId(e) {
    this._bcOfferId = e;
  }
  set extraParam(e) {
    this._extraParam = e;
  }
  set stuffData(e) {
    this._stuffData = e;
  }
  set groupId(e) {
    this._groupId = e;
  }
  set ownerId(e) {
    this._ownerId = e;
  }
  set ownerName(e) {
    this._ownerName = e;
  }
  set rentOfferId(e) {
    this._rentOfferId = e;
  }
  set availableForBuildersClub(e) {
    this._availableForBuildersClub = e;
  }
  set tradeable(e) {
    this._tradeable = e;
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
  setData(e) {
    this.id = e.id;
    this.category = e.category;
    this.name = e.name;
    this.description = e.description;
    this.image = e.image;
    this.purchaseOfferId = e.purchaseOfferId;
    this.extraParam = e.extraParam;
    this.stuffData = e.stuffData;
    this.groupId = e.groupId;
    this.ownerName = e.ownerName;
    this.ownerId = e.ownerId;
    this.rentOfferId = e.rentOfferId;
    this.availableForBuildersClub = e.availableForBuildersClub;
    this.classId = e.classId;
    this.bcOfferId = e.bcOfferId;
    this.tradeable = e.tradeable;
  }
};
