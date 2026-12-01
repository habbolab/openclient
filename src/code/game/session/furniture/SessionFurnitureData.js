var SessionFurnitureData = class {
  constructor(
    e,
    t,
    r,
    a,
    s,
    o,
    d,
    c,
    f,
    l,
    b,
    _,
    u,
    p,
    m,
    v,
    w,
    I,
    C,
    E,
    R,
    k,
    S,
    G,
    z,
    Y,
    X,
    ee,
    te,
    oe,
    He,
    le,
    Qe = "",
    wt = false,
  ) {
    this._type = e;
    this._id = t;
    this._fullName = r;
    this._localizedName = s;
    this._description = o;
    this._revision = d;
    this._tileSizeX = c;
    this._tileSizeY = f;
    this._tileSizeZ = l;
    this._colours = b;
    this._hasIndexedColor = _;
    this._colourIndex = u;
    this._adUrl = p;
    this._purchaseOfferId = m;
    this._purchaseCouldBeUsedForBuyout = v;
    this._rentOfferId = w;
    this._rentCouldBeUsedForBuyout = I;
    this._availableForBuildersClub = C;
    this._customParams = E;
    this._category = R;
    this._furniDataCategory = k;
    this._canStandOn = S;
    this._canSitOn = G;
    this._canLayOn = z;
    this._canPutStuffOn = Y;
    this._height = X;
    this._excludedFromDynamic = ee;
    this._furniLine = te;
    this._bcOfferId = oe;
    this._tradeable = He;
    this._recyclable = le;
    this._playerInfo = Qe;
    this._canRelink = wt;
    this._className = a;
  }
  static {
    __name(this, "FurnitureData");
  }
  static TYPE_ITEM = "i";
  static TYPE_STUFF = "s";
  _className;
  get type() {
    return this._type;
  }
  get id() {
    return this._id;
  }
  get className() {
    return this._className;
  }
  set className(e) {
    this._className = e;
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
    return this._localizedName;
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
