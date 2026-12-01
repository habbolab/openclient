var ChatStyle = class {
  static {
    __name(this, "ChatStyle");
  }
  _background;
  _scale9Grid;
  _pointer;
  _pointerY;
  _pointerXMargins;
  _textFieldMargins;
  _textFormat;
  _emblem;
  _emblemOffset;
  _alternateEmblem;
  _alternateEmblemOffset;
  _iconImage;
  _faceOffset;
  _selectorPreview;
  _color;
  _colorOffset;
  _overlap;
  _isSystemStyle;
  _purchasable;
  _isHcOnly;
  _isAmbassadorOnly;
  _isStaffOverrideable;
  _isAnonymous;
  _allowHTML;
  _styleSheet;
  _isNotification;
  _usePixelPerfectNineSlice;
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
    k = null,
    S = null,
    G = null,
    z = false,
    Y = null,
    X = false,
  ) {
    this._background = e;
    this._scale9Grid = t;
    this._pointer = r;
    this._pointerY = a;
    this._pointerXMargins = s;
    this._textFieldMargins = o;
    this._textFormat = d;
    this._isAnonymous = c;
    this._emblem = f;
    this._emblemOffset = l;
    this._alternateEmblem = b;
    this._alternateEmblemOffset = _;
    this._faceOffset = u;
    this._iconImage = p;
    this._selectorPreview = m;
    this._isSystemStyle = v;
    this._purchasable = w;
    this._isHcOnly = I;
    this._isAmbassadorOnly = E;
    this._isStaffOverrideable = C;
    this._color = k;
    this._colorOffset = S;
    this._overlap = G;
    this._allowHTML = z;
    this._styleSheet = Y;
    this._isNotification = R;
    this._usePixelPerfectNineSlice = X;
  }
  getNewBackgroundSprite(e = 16777215) {
    let t;
    if (this._color != null) {
      t = new BitmapData(this._background.width, this._background.height, this._background.transparent, 0);
      t.copyPixels(this._background, this._background.rect, new FlashPoint(0, 0));
      let a = (e >> 16) & 255;
      let s = (e >> 8) & 255;
      let o = e & 255;
      t.draw(this._color, void 0, new ColorTransform(a / 255, s / 255, o / 255), BlendMode.DARKEN);
    } else t = this._background;
    let r = t !== this._background;
    if (this._usePixelPerfectNineSlice)
      try {
        return new ManualNineSliceSprite(this._scale9Grid, t);
      } finally {
        if (r) {
          t.dispose();
        }
      }
    return create9SliceSprite(this._scale9Grid, t, r);
  }
  get textFormat() {
    return this._textFormat;
  }
  get styleSheet() {
    return this._styleSheet;
  }
  get pointer() {
    return this._pointer;
  }
  get pointerOffsetToBubbleBottom() {
    return this._background.height - this._pointerY;
  }
  getPointerLeftMargin(e) {
    return this._pointerXMargins == null || this._pointerXMargins.length < 1 ? e : this._pointerXMargins[0];
  }
  getPointerRightMargin(e) {
    return this._pointerXMargins == null || this._pointerXMargins.length < 2 ? e : this._pointerXMargins[1];
  }
  get isAnonymous() {
    return this._isAnonymous;
  }
  get faceOffset() {
    return this._faceOffset;
  }
  getEmblem(e = false) {
    return e && this._alternateEmblem != null && this._alternateEmblemOffset != null
      ? this._alternateEmblem
      : this._emblemOffset != null
        ? this._emblem
        : null;
  }
  getEmblemOffset(e = false) {
    return e && this._alternateEmblem != null && this._alternateEmblemOffset != null
      ? this._alternateEmblemOffset
      : this._emblemOffset;
  }
  get iconImage() {
    return this._iconImage;
  }
  get textFieldMargins() {
    return this._textFieldMargins;
  }
  get overlap() {
    return this._overlap;
  }
  get selectorPreview() {
    return this._selectorPreview;
  }
  get isSystemStyle() {
    return this._isSystemStyle;
  }
  get purchasable() {
    return this._purchasable;
  }
  get isHcOnly() {
    return this._isHcOnly;
  }
  get isAmbassadorOnly() {
    return this._isAmbassadorOnly;
  }
  get isStaffOverrideable() {
    return this._isStaffOverrideable;
  }
  get allowHTML() {
    return this._allowHTML;
  }
  get isNotification() {
    return this._isNotification;
  }
};
