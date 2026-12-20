var SessionFurnitureData = class SessionFurnitureData {
  constructor(
    type,
    id,
    fullName,
    className,
    localizedName,
    description,
    revision,
    tileSizeX,
    tileSizeY,
    tileSizeZ,
    colours,
    hasIndexedColor,
    colourIndex,
    adUrl,
    purchaseOfferId,
    purchaseCouldBeUsedForBuyout,
    rentOfferId,
    rentCouldBeUsedForBuyout,
    availableForBuildersClub,
    customParams,
    category,
    furniDataCategory,
    canStandOn,
    canSitOn,
    canLayOn,
    canPutStuffOn,
    height,
    excludedFromDynamic,
    furniLine,
    bcOfferId,
    tradeable,
    recyclable,
    playerInfo = "",
    canRelink = false,
  ) {
    this._type = type;
    this._id = id;
    this._fullName = fullName;
    this._localizedName = localizedName;
    this._description = description;
    this._revision = revision;
    this._tileSizeX = tileSizeX;
    this._tileSizeY = tileSizeY;
    this._tileSizeZ = tileSizeZ;
    this._colours = colours;
    this._hasIndexedColor = hasIndexedColor;
    this._colourIndex = colourIndex;
    this._adUrl = adUrl;
    this._purchaseOfferId = purchaseOfferId;
    this._purchaseCouldBeUsedForBuyout = purchaseCouldBeUsedForBuyout;
    this._rentOfferId = rentOfferId;
    this._rentCouldBeUsedForBuyout = rentCouldBeUsedForBuyout;
    this._availableForBuildersClub = availableForBuildersClub;
    this._customParams = customParams;
    this._category = category;
    this._furniDataCategory = furniDataCategory;
    this._canStandOn = canStandOn;
    this._canSitOn = canSitOn;
    this._canLayOn = canLayOn;
    this._canPutStuffOn = canPutStuffOn;
    this._height = height;
    this._excludedFromDynamic = excludedFromDynamic;
    this._furniLine = furniLine;
    this._bcOfferId = bcOfferId;
    this._tradeable = tradeable;
    this._recyclable = recyclable;
    this._playerInfo = playerInfo;
    this._canRelink = canRelink;
    this._className = className;
  }
  static {
    __name(this, "FurnitureData");
  }
  static TYPE_ITEM = "i";
  static TYPE_STUFF = "s";
  _className;
  _rd809b48e72a47f = null;
  get type() {
    return this._type;
  }
  get id() {
    return this._id;
  }
  get className() {
    return this._className;
  }
  set className(className) {
    this._className = className;
  }
  get fullName() {
    return this._fullName;
  }
  get hasIndexedColor() {
    return this._hasIndexedColor;
  }
  get colourIndex() {
    return this._colourIndex;
  }
  get revision() {
    return this._revision;
  }
  get tileSizeX() {
    return this._tileSizeX;
  }
  get tileSizeY() {
    return this._tileSizeY;
  }
  get tileSizeZ() {
    return this._tileSizeZ;
  }
  get colours() {
    return [...(this._colours ?? [])];
  }
  get localizedName() {
    return this._r3852e66cb6df46 ?? this._localizedName;
  }
  get _rbfe288ce7df3d7() {
    let rd809b48e72a47f = this._rd809b48e72a47f;
    return rd809b48e72a47f?.language != null && (rd809b48e72a47f.current == null || this._r3852e66cb6df46 != null)
      ? rd809b48e72a47f.language
      : void 0;
  }
  get _r3852e66cb6df46() {
    let current = this._rd809b48e72a47f?.current;
    return (this._type === SessionFurnitureData.TYPE_STUFF ? current?.floor : current?.wall)?.get(this._fullName);
  }
  get _r7a595823f57f08() {
    return this._localizedName;
  }
  _r3633f48ea79e23(rd809b48e72a47f) {
    this._rd809b48e72a47f = rd809b48e72a47f;
  }
  get description() {
    return this._description;
  }
  get adUrl() {
    return this._adUrl;
  }
  get purchaseOfferId() {
    return this._purchaseOfferId;
  }
  get bcOfferId() {
    return this._bcOfferId;
  }
  get customParams() {
    return this._customParams;
  }
  get category() {
    return this._category;
  }
  get furniDataCategory() {
    return this._furniDataCategory;
  }
  get rentOfferId() {
    return this._rentOfferId;
  }
  get purchaseCouldBeUsedForBuyout() {
    return this._purchaseCouldBeUsedForBuyout;
  }
  get rentCouldBeUsedForBuyout() {
    return this._rentCouldBeUsedForBuyout;
  }
  get availableForBuildersClub() {
    return this._availableForBuildersClub;
  }
  get canStandOn() {
    return this._canStandOn;
  }
  get canSitOn() {
    return this._canSitOn;
  }
  get canLayOn() {
    return this._canLayOn;
  }
  get canPutStuffOn() {
    return this._canPutStuffOn;
  }
  get height() {
    return this._height;
  }
  get isExternalImageType() {
    return this._className.includes("external_image");
  }
  get excludedFromDynamic() {
    return this._excludedFromDynamic;
  }
  get environment() {
    return this._playerInfo;
  }
  get canRelink() {
    return this._canRelink;
  }
  get furniLine() {
    return this._furniLine;
  }
  get tradeable() {
    return this._tradeable;
  }
  get recyclable() {
    return this._recyclable;
  }
};
