var SessionFurnitureData = class SessionFurnitureData {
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
    W,
    T,
    k,
    S,
    V,
    z,
    X,
    Y,
    te,
    J,
    ce,
    Ue,
    me,
    Ye = "",
    Ct = false,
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
    this._customParams = W;
    this._category = T;
    this._furniDataCategory = k;
    this._canStandOn = S;
    this._canSitOn = V;
    this._canLayOn = z;
    this._canPutStuffOn = X;
    this._height = Y;
    this._excludedFromDynamic = te;
    this._furniLine = J;
    this._bcOfferId = ce;
    this._tradeable = Ue;
    this._recyclable = me;
    this._playerInfo = Ye;
    this._canRelink = Ct;
    this._className = a;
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
    return this._r3852e66cb6df46 ?? this._localizedName;
  }
  get _rbfe288ce7df3d7() {
    let e = this._rd809b48e72a47f;
    return e?.language != null && (e.current == null || this._r3852e66cb6df46 != null) ? e.language : void 0;
  }
  get _r3852e66cb6df46() {
    let e = this._rd809b48e72a47f?.current;
    return (this._type === SessionFurnitureData.TYPE_STUFF ? e?.floor : e?.wall)?.get(this._fullName);
  }
  get _r7a595823f57f08() {
    return this._localizedName;
  }
  _r3633f48ea79e23(e) {
    this._rd809b48e72a47f = e;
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
