var TextLabelController = class TextLabelController extends WindowController {
  static {
    __name(this, "TextLabelController");
  }
  static MARGINS_KEY = "margins";
  _textColor = null;
  _textStyleName = "";
  _text = "";
  _localized = false;
  _margins = null;
  _textHeight = 0;
  _textWidth = 0;
  _refreshing = false;
  _vertical = false;
  _pendingProperties = null;
  constructWindow(e, t, r, a, s, o, d, c, f = null, l = null, b = 0, _ = "") {
    this._textStyleName = String(
      s.getWindowFactory().getThemeManager().getPropertyDefaults(r).get(PropertyKeys.TEXT_STYLE),
    );
    TextStyleManager.events?.addEventListener?.(FlashEvent.CHANGE, this.onTextStyleChanged);
    super.constructWindow(e, t, r, a, s, o, d, c, f, l, b, _);
  }
  get antiAliasType() {
    return this.textField.antiAliasType;
  }
  get autoSize() {
    return this.textField.autoSize;
  }
  get bold() {
    return this.textField.defaultTextFormat.bold === true;
  }
  get border() {
    return this.textField.border;
  }
  get borderColor() {
    return this.textField.borderColor;
  }
  get defaultTextFormat() {
    return this.textField.defaultTextFormat;
  }
  get embedFonts() {
    return this.textField.embedFonts;
  }
  get fontFace() {
    return this.textField.defaultTextFormat.font ?? "";
  }
  get fontSize() {
    return this.textField.defaultTextFormat.size == null ? 12 : Number(this.textField.defaultTextFormat.size);
  }
  get gridFitType() {
    return this.textField.gridFitType;
  }
  get italic() {
    return this.textField.defaultTextFormat.italic === true;
  }
  get kerning() {
    return this.textField.defaultTextFormat.kerning === true;
  }
  get length() {
    return this._text.length;
  }
  get margins() {
    if (this._margins == null) {
      this._margins = new TextMargins(0, 0, 0, 0, (e) => this.setTextMargins(e));
    }
    return this._margins;
  }
  get maxChars() {
    return this.textField.maxChars;
  }
  get sharpness() {
    return this.textField.sharpness;
  }
  get spacing() {
    return Number(this.textField.defaultTextFormat.letterSpacing ?? 0);
  }
  get text() {
    return this._text;
  }
  get textColor() {
    return Number(this._textColor ?? 0);
  }
  get textBackground() {
    return this.background;
  }
  get textBackgroundColor() {
    return this.color;
  }
  get textHeight() {
    return this._textHeight;
  }
  get textWidth() {
    return this._textWidth;
  }
  get textStyle() {
    return TextStyleManager.getStyle(this._textStyleName) ?? new TextStyle();
  }
  get thickness() {
    return this.textField.thickness;
  }
  get underline() {
    return this.textField.defaultTextFormat.underline === true;
  }
  get glyphOffsetX() {
    return this._margins?.left ?? 0;
  }
  get glyphOffsetY() {
    return this._margins?.top ?? 0;
  }
  get hasTextColor() {
    return this._textColor != null;
  }
  get vertical() {
    return this._vertical;
  }
  set vertical(e) {
    this._vertical = e;
    this.refresh();
  }
  get textField() {
    let e = TextFieldCache.getTextFieldByStyleName(this._textStyleName) ?? new TextField();
    e.text = this._text;
    if (this._textColor != null) {
      e.textColor = this._textColor;
    }
    return e;
  }
  set text(e) {
    if (e != null) {
      if (this._localized) {
        this.context?.removeLocalizationListener(this._caption.slice(2, this._caption.indexOf("}")), this);
        this._localized = false;
      }
      this._caption = e;
      if (this._caption.charAt(0) === "$" && this._caption.charAt(1) === "{") {
        this.context?.registerLocalizationListener(this._caption.slice(2, this._caption.indexOf("}")), this);
        this._localized = true;
      } else {
        this._text = e;
        this.refresh();
      }
    }
  }
  set caption(e) {
    this.text = e;
  }
  get caption() {
    return super.caption;
  }
  set localization(e) {
    if (e != null) {
      this._text = e;
      this.refresh();
    }
  }
  set textStyle(e) {
    if (e != null && this._textStyleName !== e.name) {
      this._textStyleName = e.name;
      this.refresh();
    }
  }
  set textColor(e) {
    if (e !== this._textColor) {
      this._textColor = e;
      this.refresh();
    }
  }
  dispose() {
    if (!this._disposed) {
      TextStyleManager.events?.removeEventListener?.(FlashEvent.CHANGE, this.onTextStyleChanged);
      if (this._localized) {
        this._localized = false;
        this.context?.removeLocalizationListener(this._caption.slice(2, this._caption.indexOf("}")), this);
      }
      this._margins?.dispose();
      this._margins = null;
      super.dispose();
    }
  }
  get properties() {
    let e = super.properties;
    let t = TextStyleManager.getStyle(this._textStyleName) ?? new TextStyle();
    let r = Number(t.color != null ? t.color : this.getDefaultProperty(PropertyKeys.TEXT_COLOR).value);
    e.push(this.createProperty(PropertyKeys.TEXT_STYLE, this._textStyleName));
    e.push(
      new PropertyStruct(
        PropertyKeys.TEXT_COLOR,
        this._textColor == null ? r : this._textColor,
        PropertyStruct.HEX,
        this._textColor != null && this._textColor !== r,
      ),
    );
    e.push(this.createProperty(PropertyKeys.VERTICAL, this._vertical));
    if (this._margins != null) {
      e.push(this.createProperty(PropertyKeys.MARGIN_LEFT, this._margins.left));
      e.push(this.createProperty(PropertyKeys.MARGIN_TOP, this._margins.top));
      e.push(this.createProperty(PropertyKeys.MARGIN_RIGHT, this._margins.right));
      e.push(this.createProperty(PropertyKeys.MARGIN_BOTTOM, this._margins.bottom));
    } else {
      e.push(this.getDefaultProperty(PropertyKeys.MARGIN_LEFT));
      e.push(this.getDefaultProperty(PropertyKeys.MARGIN_TOP));
      e.push(this.getDefaultProperty(PropertyKeys.MARGIN_RIGHT));
      e.push(this.getDefaultProperty(PropertyKeys.MARGIN_BOTTOM));
    }
    return e;
  }
  set properties(e) {
    if (this._textStyleName.length === 0) {
      this._pendingProperties = e;
      return;
    }
    this._pendingProperties = null;
    for (let t of e)
      switch (t.key) {
        case PropertyKeys.TEXT_STYLE:
          this.textStyle = TextStyleManager.getStyle(String(t.value)) ?? new TextStyle();
          break;
        case PropertyKeys.TEXT_COLOR:
          this._textColor = t.value;
          break;
        case PropertyKeys.MARGIN_LEFT:
          if (this._margins != null || t.valid) {
            this.margins.left = t.value;
          }
          break;
        case PropertyKeys.MARGIN_TOP:
          if (this._margins != null || t.valid) {
            this.margins.top = t.value;
          }
          break;
        case PropertyKeys.MARGIN_RIGHT:
          if (this._margins != null || t.valid) {
            this.margins.right = t.value;
          }
          break;
        case PropertyKeys.MARGIN_BOTTOM:
          if (this._margins != null || t.valid) {
            this.margins.bottom = t.value;
          }
          break;
        case TextLabelController.MARGINS_KEY:
          this.setTextMarginMap(t.value);
          break;
        case PropertyKeys.VERTICAL:
          this.vertical = t.value;
          break;
      }
    super.properties = e;
  }
  refresh(e = false) {
    if (this._refreshing) return;
    this._refreshing = true;
    let t = this.textField;
    this._textWidth = t.textWidth;
    this._textHeight = t.textHeight;
    let r = t.border ? 1 : 0;
    let a = this._margins ? this._margins.left + this._margins.right : 0;
    let s = this._margins ? this._margins.top + this._margins.bottom : 0;
    let o = this._modelWidth - a;
    let d = this._modelHeight - s;
    let c = Math.floor(t.width) + r;
    let f = Math.floor(t.height) + r;
    let l = false;
    if (this._vertical) {
      if (c !== d) {
        this.setRectangle(this._x, this._y, f + a, Math.floor(t.width) + s);
        l = true;
      }
      if (f < o) {
        t.height = o - r;
      } else {
        if (f > o) {
          this.setRectangle(this._x, this._y, f + a, Math.floor(t.width) + s);
          l = true;
        }
      }
    } else {
      if (c !== o) {
        this.setRectangle(this._x, this._y, c + a, Math.floor(t.height) + s);
        l = true;
      }
      if (f < d) {
        t.height = d - r;
      } else {
        if (f > d) {
          this.setRectangle(this._x, this._y, c + a, Math.floor(t.height) + s);
          l = true;
        }
      }
    }
    this._refreshing = false;
    this._context.invalidate(this, null, WindowRedrawFlag.REDRAW);
    if (!l && !e && this._events) {
      let b = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_RESIZED, this, null);
      this._events.dispatchEvent(b);
      b.recycle();
    }
  }
  setTextMargins(e) {
    if (e && e !== this._margins) {
      if (this._margins) {
        this._margins.assign(e.left, e.top, e.right, e.bottom, (t) => this.setTextMargins(t));
      } else {
        this._margins = new TextMargins(e.left, e.top, e.right, e.bottom, (t) => this.setTextMargins(t));
      }
    }
    this.refresh();
  }
  onTextStyleChanged = __name((e) => {
    this.refresh();
  }, "onTextStyleChanged");
  setTextMarginMap(e) {
    if (this._margins) {
      this._margins.assign(Number(e.left), Number(e.top), Number(e.right), Number(e.bottom), (t) =>
        this.setTextMargins(t),
      );
    } else {
      this._margins = new TextMargins(Number(e.left), Number(e.top), Number(e.right), Number(e.bottom), (t) =>
        this.setTextMargins(t),
      );
    }
    this.refresh();
  }
};
