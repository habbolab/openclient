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
    background,
    scale9Grid,
    pointer,
    pointerY,
    pointerXMargins,
    textFieldMargins,
    textFormat,
    isAnonymous,
    emblem,
    emblemOffset,
    alternateEmblem,
    alternateEmblemOffset,
    faceOffset,
    iconImage,
    selectorPreview,
    isSystemStyle,
    purchasable,
    isHcOnly,
    isStaffOverrideable,
    isAmbassadorOnly,
    isNotification,
    color = null,
    colorOffset = null,
    overlap = null,
    allowHTML = false,
    styleSheet = null,
    usePixelPerfectNineSlice = false,
  ) {
    this._background = background;
    this._scale9Grid = scale9Grid;
    this._pointer = pointer;
    this._pointerY = pointerY;
    this._pointerXMargins = pointerXMargins;
    this._textFieldMargins = textFieldMargins;
    this._textFormat = textFormat;
    this._isAnonymous = isAnonymous;
    this._emblem = emblem;
    this._emblemOffset = emblemOffset;
    this._alternateEmblem = alternateEmblem;
    this._alternateEmblemOffset = alternateEmblemOffset;
    this._faceOffset = faceOffset;
    this._iconImage = iconImage;
    this._selectorPreview = selectorPreview;
    this._isSystemStyle = isSystemStyle;
    this._purchasable = purchasable;
    this._isHcOnly = isHcOnly;
    this._isAmbassadorOnly = isAmbassadorOnly;
    this._isStaffOverrideable = isStaffOverrideable;
    this._color = color;
    this._colorOffset = colorOffset;
    this._overlap = overlap;
    this._allowHTML = allowHTML;
    this._styleSheet = styleSheet;
    this._isNotification = isNotification;
    this._usePixelPerfectNineSlice = usePixelPerfectNineSlice;
  }
  getNewBackgroundSprite(tintColor = 16777215) {
    let sourceBitmapData;
    if (this._color != null) {
      sourceBitmapData = new BitmapData(
        this._background.width,
        this._background.height,
        this._background.transparent,
        0,
      );
      sourceBitmapData.copyPixels(this._background, this._background.rect, new FlashPoint(0, 0));
      let red = (tintColor >> 16) & 255;
      let green = (tintColor >> 8) & 255;
      let blue = tintColor & 255;
      sourceBitmapData.draw(
        this._color,
        void 0,
        new ColorTransform(red / 255, green / 255, blue / 255),
        BlendMode.DARKEN,
      );
    } else sourceBitmapData = this._background;
    let isTinted = sourceBitmapData !== this._background;
    if (this._usePixelPerfectNineSlice)
      try {
        return new ManualNineSliceSprite(this._scale9Grid, sourceBitmapData);
      } finally {
        if (isTinted) {
          sourceBitmapData.dispose();
        }
      }
    return create9SliceSprite(this._scale9Grid, sourceBitmapData, isTinted);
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
  getPointerLeftMargin(defaultMargin) {
    return this._pointerXMargins == null || this._pointerXMargins.length < 1 ? defaultMargin : this._pointerXMargins[0];
  }
  getPointerRightMargin(defaultMargin) {
    return this._pointerXMargins == null || this._pointerXMargins.length < 2 ? defaultMargin : this._pointerXMargins[1];
  }
  get isAnonymous() {
    return this._isAnonymous;
  }
  get faceOffset() {
    return this._faceOffset;
  }
  getEmblem(isMultiline = false) {
    return isMultiline && this._alternateEmblem != null && this._alternateEmblemOffset != null
      ? this._alternateEmblem
      : this._emblemOffset != null
        ? this._emblem
        : null;
  }
  getEmblemOffset(isMultiline = false) {
    return isMultiline && this._alternateEmblem != null && this._alternateEmblemOffset != null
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
