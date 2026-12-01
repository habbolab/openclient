var PromoArticleData = class {
  static {
    __name(this, "PromoArticleData");
  }
  static LINK_TYPE_URL = 0;
  static LINK_TYPE_INTERNAL = 1;
  static LINK_TYPE_NO_LINK = 2;
  _id;
  _title;
  _bodyText;
  _buttonText;
  _linkType;
  _linkContent;
  _imageUrl;
  constructor(e) {
    this._id = e.readInteger();
    this._title = e.readString();
    this._bodyText = e.readString();
    this._buttonText = e.readString();
    this._linkType = e.readInteger();
    this._linkContent = e.readString();
    this._imageUrl = e.readString();
  }
  get id() {
    return this._id;
  }
  get title() {
    return this._title;
  }
  get bodyText() {
    return this._bodyText;
  }
  get buttonText() {
    return this._buttonText;
  }
  get linkType() {
    return this._linkType;
  }
  get linkContent() {
    return this._linkContent;
  }
  get imageUrl() {
    return this._imageUrl;
  }
};
