var CampaignCalendarDoorOpenedMessageParser = class {
  static {
    __name(this, "CampaignCalendarDoorOpenedMessageParser");
  }
  _doorOpened = false;
  _productName = null;
  _customImage = null;
  _furnitureClassName = null;
  parse(e) {
    this._doorOpened = e.readBoolean();
    this._productName = e.readString();
    this._customImage = e.readString();
    this._furnitureClassName = e.readString();
    return true;
  }
  flush() {
    this._doorOpened = false;
    this._productName = null;
    this._customImage = null;
    this._furnitureClassName = null;
    return true;
  }
  get doorOpened() {
    return this._doorOpened;
  }
  get productName() {
    return this._productName;
  }
  get customImage() {
    return this._customImage;
  }
  get furnitureClassName() {
    return this._furnitureClassName;
  }
};
