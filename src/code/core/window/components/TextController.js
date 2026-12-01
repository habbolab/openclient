var TextController = class TextController extends WindowController {
  static {
    __name(this, "TextController");
  }
  static ALL_FONTS = FlashFont.enumerateFonts();
  static REPLACE_RANDOM_CHARS = ["a", "B", "c", "D", "e"];
  static PROPERTY_SETTER_TABLE = TextController.createPropertySetterTable();
  _overFlowReplace = "";
  _isOverflown = false;
  _textStyleName = "";
  _explicitStyle = new TextStyle();
  _pendingProperties = null;
  _field;
  _scrollH = 0;
  _scrollV = 0;
  _scrollVFraction = 0;
  _textFieldScrolledListener = __name((e) => this.onTextFieldScrolled(e), "_textFieldScrolledListener");
  _drawing = false;
  _margins;
  _autoSize = TextFieldAutoSize.NONE;
  _localized = false;
  _maxLines = 0;
  _displayRaw = false;
  _etchingColor = 0;
  _etchingPosition = TextStyle.BOTTOM;
  _defaultTextFormat = new FlashTextFormat();
  _settingRectangle = false;
  constructWindow(e, t, r, a, s, o, d, c, f = null, l = null, b = 0, _ = "") {
    if (this._field == null) {
      this._field = new TextField();
      if (o != null) {
        this._field.width = o.width;
        this._field.height = o.height;
      }
      this._field.antiAliasType = ___i.ADVANCED;
      this._field.gridFitType = GridFitType.PIXEL;
      this._field.mouseWheelEnabled = false;
    }
    this._margins = new TextMargins(0, 0, 0, 0, (u) => this.setTextMargins(u));
    this._textStyleName = String(
      s.getWindowFactory().getThemeManager().getPropertyDefaults(r).get(PropertyKeys.TEXT_STYLE),
    );
    super.constructWindow(e, t, r, a, s, o, d, c, f, l, b, _);
    this._field.addEventListener(FlashEvent.SCROLL, this._textFieldScrolledListener);
    TextController.setTextFormatting(this);
    TextStyleManager.events?.addEventListener?.(FlashEvent.CHANGE, this.onTextStyleChanged);
    this.antiAliasType = ___i.ADVANCED;
    this.gridFitType = GridFitType.PIXEL;
    if (this._field.autoSize === TextFieldAutoSize.NONE) {
      this._field.width = this._modelWidth;
      this._field.height = this._modelHeight;
    }
  }
  onTextFieldScrolled(e) {
    let t = this._field.maxScrollH;
    let r = this._field.maxScrollV;
    let a = t > 0 ? this._field.scrollH / t : 0;
    let s = r > 1 ? (this._field.scrollV - 1) / (r - 1) : 0;
    if (
      !(this._scrollH === a && this._scrollV === s) &&
      ((this._scrollH = a), (this._scrollV = s), this._events != null)
    ) {
      let o = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_SCROLL, this, null);
      this._events.dispatchEvent(o);
      o.recycle();
    }
  }
  get antiAliasType() {
    return this._field.antiAliasType;
  }
  get autoSize() {
    return this._autoSize;
  }
  get bold() {
    return this._field.defaultTextFormat.bold === true;
  }
  get border() {
    return this._field.border;
  }
  get borderColor() {
    return this._field.borderColor;
  }
  get bottomScrollV() {
    return this._field.bottomScrollV;
  }
  get defaultTextFormat() {
    return this._field.defaultTextFormat;
  }
  get embedFonts() {
    return this._field.embedFonts;
  }
  get fontFace() {
    return this._field.defaultTextFormat.font ?? "";
  }
  get fontSize() {
    return this._field.defaultTextFormat.size == null ? 12 : Number(this._field.defaultTextFormat.size);
  }
  get gridFitType() {
    return this._field.gridFitType;
  }
  get htmlText() {
    return this._field.htmlText;
  }
  get italic() {
    return this._field.defaultTextFormat.italic === true;
  }
  get kerning() {
    return this._field.defaultTextFormat.kerning === true;
  }
  get length() {
    return this._field.length;
  }
  get margins() {
    return this._margins;
  }
  get maxChars() {
    return this._field.maxChars;
  }
  get multiline() {
    return this._field.multiline;
  }
  get numLines() {
    return this._field.numLines;
  }
  get restrict() {
    return this._field.restrict ?? "";
  }
  get sharpness() {
    return this._field.sharpness;
  }
  get spacing() {
    return Number(this._field.defaultTextFormat.letterSpacing ?? 0);
  }
  get text() {
    return this._field != null ? this._field.text : "";
  }
  get textColor() {
    return this._field.textColor;
  }
  get textBackground() {
    return this.background;
  }
  get textBackgroundColor() {
    return this.color;
  }
  get textHeight() {
    return this._field.textHeight;
  }
  get textWidth() {
    return this._field.textWidth;
  }
  get textStyle() {
    return TextStyleManager.getStyle(this._textStyleName) ?? new TextStyle();
  }
  get thickness() {
    return this._field.thickness;
  }
  get underline() {
    return this._field.defaultTextFormat.underline === true;
  }
  get wordWrap() {
    return this._field.wordWrap;
  }
  get textField() {
    return this._field;
  }
  get maxLines() {
    return this._maxLines;
  }
  get leading() {
    return Number(this._field.defaultTextFormat.leading ?? 0);
  }
  get isOverflowReplaceOn() {
    return this._overFlowReplace !== "";
  }
  get overflowReplace() {
    return this._overFlowReplace;
  }
  get scrollH() {
    return this._scrollH;
  }
  get scrollV() {
    return this._scrollV;
  }
  get maxScrollH() {
    return this._field.maxScrollH;
  }
  get maxScrollV() {
    return Math.max(this._field.textHeight - this.height, 0);
  }
  get visibleRegion() {
    return new FlashRectangle(
      this._scrollH * this.maxScrollH,
      this._scrollV * this.maxScrollV,
      this.width,
      this.height,
    );
  }
  get scrollableRegion() {
    return new FlashRectangle(0, 0, this.maxScrollH + this.width, this.maxScrollV + this.height);
  }
  get scrollStepH() {
    return 10;
  }
  get scrollStepV() {
    return this._field.numLines > 0 ? this._field.textHeight / this._field.numLines : 0;
  }
  get etchingColor() {
    return this._etchingColor;
  }
  get etchingPosition() {
    return this._etchingPosition;
  }
  get isOverflown() {
    return this._isOverflown;
  }
  get caption() {
    return this.text;
  }
  get color() {
    return this._field.backgroundColor;
  }
  get background() {
    return this._field.background;
  }
  set antiAliasType(e) {
    TextController.setAntiAliasType(this, e);
  }
  set autoSize(e) {
    TextController.setAutoSize(this, e);
  }
  set bold(e) {
    TextController.setBold(this, e);
  }
  set border(e) {
    TextController.setBorder(this, e);
  }
  set borderColor(e) {
    TextController.setBorderColor(this, e);
  }
  set defaultTextFormat(e) {
    TextController.setDefaultTextFormat(this, e);
  }
  set embedFonts(e) {
    TextController.setEmbedFonts(this, e);
  }
  set fontFace(e) {
    TextController.setFontFace(this, e);
  }
  set fontSize(e) {
    TextController.setFontSize(this, e);
  }
  set gridFitType(e) {
    TextController.setGridFitType(this, e);
  }
  set htmlText(e) {
    TextController.setHtmlText(this, e);
  }
  set italic(e) {
    TextController.setItalic(this, e);
  }
  set kerning(e) {
    TextController.setKerning(this, e);
  }
  set maxChars(e) {
    TextController.setMaxChars(this, e);
  }
  set multiline(e) {
    TextController.setMultiline(this, e);
  }
  set restrict(e) {
    TextController.setRestrict(this, e);
  }
  set sharpness(e) {
    TextController.setSharpness(this, e);
  }
  set spacing(e) {
    TextController.setSpacing(this, e);
  }
  set textColor(e) {
    TextController.setTextColor(this, e);
  }
  set textBackground(e) {
    TextController.setTextBackground(this, e);
  }
  set textBackgroundColor(e) {
    TextController.setTextBackgroundColor(this, e);
  }
  set textStyle(e) {
    TextController.setTextStyle(this, e);
  }
  set thickness(e) {
    TextController.setThickness(this, e);
  }
  set underline(e) {
    TextController.setUnderline(this, e);
  }
  set wordWrap(e) {
    TextController.setWordWrap(this, e);
  }
  set maxLines(e) {
    TextController.setMaxLines(this, e);
  }
  set leading(e) {
    TextController.setLeading(this, e);
  }
  set overflowReplace(e) {
    TextController.setOverflowReplace(this, e);
  }
  set etchingColor(e) {
    TextController.setEtchingColor(this, e);
  }
  set etchingPosition(e) {
    TextController.setEtchingPosition(this, e);
  }
  set scrollH(e) {
    if (e !== this._scrollH) {
      this._scrollH = e;
      this._field.scrollH = this._scrollH * Number(this._field.maxScrollH);
      this.refreshTextImage();
      this.dispatchScrolledEvent();
    }
  }
  set scrollV(e) {
    this._scrollVFraction = 0;
    if (e > this._scrollV) {
      this._scrollV = e;
      this._field.scrollV = Math.max(this._field.scrollV, e * this._field.maxScrollV + 1);
      this.refreshTextImage();
      this.dispatchScrolledEvent();
    } else {
      if (e < this._scrollV) {
        this._scrollV = e;
        this._field.scrollV = Math.min(this._field.scrollV, e * this._field.maxScrollV - 1);
        this.refreshTextImage();
        this.dispatchScrolledEvent();
      }
    }
  }
  set scrollStepH(e) {}
  set scrollStepV(e) {}
  set text(e) {
    if (e != null) {
      if (this._localized) {
        this.context?.removeLocalizationListener(this._caption.slice(2, this._caption.indexOf("}")), this);
        this._localized = false;
      }
      this._caption = e;
      if (!this._displayRaw && this._caption.charAt(0) === "$" && this._caption.charAt(1) === "{") {
        this._localized = true;
        this.context?.registerLocalizationListener(this._caption.slice(2, this._caption.indexOf("}")), this);
      } else {
        if (this._field != null) {
          this._field.text = this.replaceNonRenderableCharacters(this._caption);
          this.refreshTextImage();
        }
      }
    }
  }
  set caption(e) {
    this.text = e;
  }
  set color(e) {
    super.color = e;
    this._field.backgroundColor = e;
  }
  set background(e) {
    super.background = e;
    this._field.background = e;
  }
  set localization(e) {
    if (e != null && this._field != null) {
      this._field.text = this.limitStringLength(e);
      this.refreshTextImage();
    }
  }
  set styleSheet(e) {
    this._field.styleSheet = e;
    this.refreshTextImage();
  }
  limitStringLength(e) {
    return this.maxChars > 0 ? e.substr(0, this.maxChars) : e;
  }
  setRectangle(e, t, r, a) {
    if (this._settingRectangle || !this.multiline || !this.wordWrap) {
      super.setRectangle(e, t, r, a);
      return;
    }
    if (this._x === e && this._modelWidth === r) {
      super.setRectangle(e, t, r, a);
      return;
    }
    this._settingRectangle = true;
    let s = this.autoSize;
    this.autoSize = TextFieldAutoSize.NONE;
    super.setRectangle(e, t, r, a);
    this.autoSize = s;
    this._settingRectangle = false;
  }
  clone() {
    let e = super.clone();
    e._field.backgroundColor = this.color;
    e._field.background = this.background;
    e._field.antiAliasType = ___i.ADVANCED;
    e._field.gridFitType = GridFitType.PIXEL;
    e._scrollH = this._scrollH;
    e._scrollV = this._scrollV;
    e._margins = this._margins.clone((t) => e.setTextMargins(t));
    e._autoSize = this._autoSize;
    e._localized = this._localized;
    return e;
  }
  dispose() {
    this.immediateClickMode = false;
    TextStyleManager.events?.removeEventListener?.(FlashEvent.CHANGE, this.onTextStyleChanged);
    this._field?.removeEventListener(FlashEvent.SCROLL, this._textFieldScrolledListener);
    if (this._localized) {
      this.context?.removeLocalizationListener(this._caption.slice(2, this._caption.indexOf("}")), this);
    }
    this._margins?.dispose();
    this._field?.dispose();
    this._field = null;
    super.dispose();
  }
  update(e, t) {
    if (!this._drawing && t.type === WindowEvent.WINDOW_EVENT_RESIZED) {
      this.refreshTextImage(true);
    }
    if (
      e === this &&
      t.type === WindowMouseEvent.WHEEL &&
      this._field.mouseWheelEnabled &&
      this._field.maxScrollV > 1
    ) {
      let r = t.delta;
      if (r !== 0) {
        let a = this._field.maxScrollV - 1;
        let s = this._scrollVFraction - r;
        let o = Math.trunc(s);
        let d = Math.max(1, Math.min(this._field.maxScrollV, this._field.scrollV + o));
        let c = d !== this._field.scrollV;
        let f = (d - 1) / a;
        let l = f !== this._scrollV;
        if (c) {
          this._field.scrollV = d;
        }
        this._scrollVFraction = (d === 1 && s < 0) || (d === this._field.maxScrollV && s > 0) ? 0 : s - o;
        this._scrollV = f;
        if (c) {
          this.refreshTextImage();
        }
        if (c || l) {
          this.dispatchScrolledEvent();
        }
        return true;
      }
    }
    return super.update(e, t);
  }
  refreshTextImage(e = false) {
    if (this._drawing) return;
    this._drawing = true;
    this._isOverflown = false;
    let t = this._margins.left + this._margins.right;
    let r = this._margins.top + this._margins.bottom;
    let a = this._modelWidth - t;
    let s = this._modelHeight - r;
    let o = Math.floor(this._field.width) + (this._field.border ? 1 : 0);
    let d = false;
    if (
      (this._autoSize === TextFieldAutoSize.NONE || this._autoSize === TextFieldAutoSize.RIGHT) &&
      this.isOverflowReplaceOn
    ) {
      let c = 0;
      let f = this._field.text;
      if (this._field.textHeight + r > s) {
        let b = this._field.numLines - 1;
        for (; b >= 0;) {
          let _ = this._field.getCharBoundaries(this._field.getLineOffset(b));
          if (_ != null && _.bottom <= s) break;
          b--;
        }
        if (b >= 0)
          for (
            c = this._field.getLineOffset(b) + this._field.getLineLength(b);
            this._field.textHeight + r > s && c > 0;
          ) {
            this._field.text = f.slice(0, --c) + this.overflowReplace;
            this._isOverflown = true;
          }
      }
      let l = this._field.text;
      if (this._field.textWidth + t > a) {
        let b = this._field.text.length - 1;
        for (; b >= 0;) {
          let p = this._field.getCharBoundaries(b);
          if (p != null && p.right <= a) break;
          b--;
        }
        let _ = this.getTextFormat(0, b);
        c = b;
        let u = t + Number(_.indent ?? 0) + Number(_.leftMargin ?? 0) + Number(_.rightMargin ?? 0);
        for (; this._field.textWidth + u > a && c > 0;) {
          this._field.text = l.slice(0, --c) + this.overflowReplace;
          this._isOverflown = true;
        }
      }
      o = Math.floor(this._field.width) + (this._field.border ? 1 : 0);
    }
    if (o !== a) {
      if (this._autoSize === TextFieldAutoSize.LEFT) {
        this.setRectangle(this._x, this._y, o + t, Math.floor(this._field.height) + r);
        d = true;
      } else {
        if (this._autoSize === TextFieldAutoSize.NONE) {
          this._field.width = a - (this._field.border ? 1 : 0);
          this._field.height = s - (this._field.border ? 1 : 0);
        }
      }
    }
    if (this._field.height + (this._field.border ? 1 : 0) < s) {
      if (this._autoSize === TextFieldAutoSize.NONE) {
        this._field.height = s - (this._field.border ? 1 : 0);
      } else {
        this.height = Math.floor(this._field.height) + r;
        d = true;
      }
    } else {
      if (this._field.height + (this._field.border ? 1 : 0) > s && this._autoSize !== TextFieldAutoSize.NONE) {
        this.height = Math.floor(this._field.height) + r;
        d = true;
      }
    }
    this._drawing = false;
    this._context.invalidate(this, null, WindowRedrawFlag.REDRAW);
    if (!d && !e && this._events) {
      let c = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_RESIZED, this, null);
      this._events.dispatchEvent(c);
      c.recycle();
    }
  }
  appendText(e) {
    this._field.appendText(e);
    this.refreshTextImage();
  }
  getCharBoundaries(e) {
    return this._field.getCharBoundaries(e);
  }
  getCharIndexAtPoint(e, t) {
    return this._field.getCharIndexAtPoint(e, t);
  }
  getFirstCharInParagraph(e) {
    return this._field.getFirstCharInParagraph(e);
  }
  getImageReference(e) {
    return this._field.getImageReference(e);
  }
  getLineIndexAtPoint(e, t) {
    return this._field.getLineIndexAtPoint(e, t);
  }
  getLineIndexOfChar(e) {
    return this._field.getLineIndexOfChar(e);
  }
  getLineLength(e) {
    return this._field.getLineLength(e);
  }
  getLineMetrics(e) {
    return this._field.getLineMetrics(e);
  }
  getLineOffset(e) {
    return this._field.getLineOffset(e);
  }
  getLineText(e) {
    return this._field.getLineText(e);
  }
  getParagraphLength(e) {
    return this._field.getParagraphLength(e);
  }
  getTextFormat(e = -1, t = -1) {
    return this._field.getTextFormat(e, t);
  }
  replaceText(e, t, r) {
    this._field.replaceText(e, t, r);
    this.refreshTextImage();
  }
  setTextFormat(e, t = -1, r = -1) {
    if (t >= 0 && r > t && r < this._field.length) {
      this._field.setTextFormat(e, t, r);
      this.refreshTextImage();
    }
  }
  setTextMargins(e) {
    if (e !== this._margins) {
      this._margins.dispose();
      this._margins = new TextMargins(e.left, e.top, e.right, e.bottom, (t) => this.setTextMargins(t));
    }
    if (this._autoSize === TextFieldAutoSize.LEFT) {
      this._field.width = this._modelWidth - this._margins.left - this._margins.right;
    }
    this.refreshTextImage();
  }
  parseVariableSet(e) {
    if (e == null) return;
    let t = new HabboMap();
    XMLVariableParser.parseVariableList(e.children(), t);
    this._drawing = true;
    for (let r of t.getKeys()) {
      let a = TextController.PROPERTY_SETTER_TABLE.get(r);
      a?.(this, t.getValue(r));
    }
    this._drawing = false;
  }
  set properties(e) {
    if (this._field == null || this._margins == null) {
      this._pendingProperties = e;
      return;
    }
    this._drawing = true;
    for (let t of e) {
      let r = TextController.PROPERTY_SETTER_TABLE.get(t.key);
      r?.(this, t.value);
    }
    this._drawing = false;
    this._pendingProperties = null;
    super.properties = e;
    this.refreshTextImage();
  }
  get properties() {
    let e = super.properties;
    let t = TextStyleManager.getStyle(this._textStyleName) ?? new TextStyle();
    let r = Number(t.color != null ? t.color : this.getDefaultProperty(PropertyKeys.TEXT_COLOR).value);
    e.push(this.createProperty(PropertyKeys.ALWAYS_SHOW_SELECTION, this._field.alwaysShowSelection));
    e.push(
      new PropertyStruct(
        PropertyKeys.ANTIALIAS_TYPE,
        this._field.antiAliasType,
        PropertyStruct.STRING,
        this._field.antiAliasType !== t.antiAliasType,
        PropertyKeys.ANTIALIAS_TYPE_RANGE,
      ),
    );
    e.push(this.createProperty(PropertyKeys.AUTO_SIZE, this._autoSize));
    e.push(this.createProperty(PropertyKeys.BORDER, this._field.border));
    e.push(this.createProperty(PropertyKeys.BORDER_COLOR, this._field.borderColor));
    e.push(
      new PropertyStruct(
        PropertyKeys.ETCHING_COLOR,
        this._etchingColor,
        PropertyStruct.HEX,
        this._etchingColor !== Number(t.etchingColor),
      ),
    );
    e.push(
      new PropertyStruct(
        PropertyKeys.ETCHING_POSITION,
        this._etchingPosition,
        PropertyStruct.STRING,
        this._etchingPosition !== String(t.etchingPosition),
        PropertyKeys.ETCHING_POSITION_RANGE,
      ),
    );
    e.push(this.createProperty(PropertyKeys.CONDENSE_WHITE, this._field.condenseWhite));
    e.push(
      new PropertyStruct(
        PropertyKeys.FONT_FACE,
        this.defaultTextFormat.font,
        PropertyStruct.STRING,
        this.defaultTextFormat.font !== t.fontFamily,
      ),
    );
    e.push(
      new PropertyStruct(
        PropertyKeys.FONT_SIZE,
        this.defaultTextFormat.size,
        PropertyStruct.UINT,
        this.defaultTextFormat.size !== t.fontSize,
      ),
    );
    e.push(this.createProperty(PropertyKeys.GRID_FIT_TYPE, this._field.gridFitType));
    e.push(
      new PropertyStruct(
        PropertyKeys.TEXT_COLOR,
        this._field.textColor,
        PropertyStruct.HEX,
        this._field.textColor !== r,
      ),
    );
    e.push(this.createProperty(PropertyKeys.TEXT_STYLE, this._textStyleName));
    e.push(this.createProperty(PropertyKeys.MARGIN_LEFT, this._margins.left));
    e.push(this.createProperty(PropertyKeys.MARGIN_TOP, this._margins.top));
    e.push(this.createProperty(PropertyKeys.MARGIN_RIGHT, this._margins.right));
    e.push(this.createProperty(PropertyKeys.MARGIN_BOTTOM, this._margins.bottom));
    e.push(this.createProperty(PropertyKeys.MOUSE_WHEEL_ENABLED, this._field.mouseWheelEnabled));
    e.push(this.createProperty(PropertyKeys.MAX_CHARS, this._field.maxChars));
    e.push(this.createProperty(PropertyKeys.MULTILINE, this._field.multiline));
    e.push(this.createProperty(PropertyKeys.RESTRICT, this._field.restrict));
    e.push(
      new PropertyStruct(
        PropertyKeys.SHARPNESS,
        this._field.sharpness,
        PropertyStruct.NUMBER,
        this._field.sharpness !== t.sharpness,
      ),
    );
    e.push(
      new PropertyStruct(
        PropertyKeys.THICKNESS,
        this._field.thickness,
        PropertyStruct.NUMBER,
        this._field.thickness !== t.thickness,
      ),
    );
    e.push(this.createProperty(PropertyKeys.WORD_WRAP, this._field.wordWrap));
    e.push(this.createProperty(PropertyKeys.MAX_LINES, this.maxLines));
    e.push(this.createProperty(PropertyKeys.OVERFLOW_REPLACE, this.overflowReplace));
    e.push(
      new PropertyStruct(
        PropertyKeys.BOLD,
        this._field.defaultTextFormat.bold !== false,
        PropertyStruct.BOOLEAN,
        this._field.defaultTextFormat.bold !== (t.fontWeight === FontStyleName.BOLD),
      ),
    );
    e.push(
      new PropertyStruct(
        PropertyKeys.ITALIC,
        this._field.defaultTextFormat.italic !== false,
        PropertyStruct.BOOLEAN,
        this._field.defaultTextFormat.italic !== (t.fontStyle === FontStyleName.ITALIC),
      ),
    );
    e.push(
      new PropertyStruct(
        PropertyKeys.UNDERLINE,
        this._field.defaultTextFormat.underline !== false,
        PropertyStruct.BOOLEAN,
        this._field.defaultTextFormat.underline !== (t.textDecoration === "underline"),
      ),
    );
    e.push(
      new PropertyStruct(
        PropertyKeys.KERNING,
        this._field.defaultTextFormat.kerning !== false,
        PropertyStruct.BOOLEAN,
        this._field.defaultTextFormat.kerning !== t.kerning,
      ),
    );
    e.push(
      new PropertyStruct(
        PropertyKeys.SPACING,
        this._field.defaultTextFormat.letterSpacing,
        PropertyStruct.NUMBER,
        this._field.defaultTextFormat.letterSpacing !== t.letterSpacing,
      ),
    );
    e.push(
      new PropertyStruct(
        PropertyKeys.LEADING,
        this._field.defaultTextFormat.leading,
        PropertyStruct.NUMBER,
        this._field.defaultTextFormat.leading !== t.leading,
      ),
    );
    return e;
  }
  resetExplicitStyle() {
    this._explicitStyle = new TextStyle();
  }
  replaceNonRenderableCharacters(e) {
    let t = this._field.getTextFormat();
    if (!t || !t.font) return e;
    let r;
    for (let s of TextController.ALL_FONTS)
      if (s.fontName.toLowerCase() === String(t.font).toLowerCase()) {
        r = s;
      }
    if (r == null || r.hasGlyphs(e)) return e;
    let a = "";
    for (let s = 0; s < e.length; s++) {
      let o = e.charAt(s);
      if (
        !r.hasGlyphs(o) &&
        o !== "\r" &&
        o !==
          `
`
      ) {
        a +=
          TextController.REPLACE_RANDOM_CHARS[Math.floor(Math.random() * TextController.REPLACE_RANDOM_CHARS.length)];
      } else {
        a += o;
      }
    }
    return a;
  }
  onTextStyleChanged = __name((e) => {
    TextController.setTextFormatting(this);
    this.refreshTextImage();
  }, "onTextStyleChanged");
  static setTextFormatting(e) {
    let t = e._field;
    let r = e._explicitStyle;
    let a =
      TextStyleManager.getStyle(e._textStyleName) ??
      TextStyleManager.getStyle(TextStyleManager.REGULAR) ??
      new TextStyle();
    let s = t.defaultTextFormat.clone();
    if (!a.color) {
      a.color = 0;
    }
    if (!r.fontFamily) {
      s.font = a.fontFamily;
    }
    if (!r.fontSize) {
      s.size = a.fontSize;
    }
    if (!r.color) {
      s.color = a.color;
    }
    if (!r.fontWeight) {
      s.bold = a.fontWeight === FontStyleName.BOLD ? true : null;
    }
    if (!r.fontStyle) {
      s.italic = a.fontStyle === FontStyleName.ITALIC ? true : null;
    }
    if (!r.textDecoration) {
      s.underline = a.textDecoration === TextStyle.UNDERLINE ? true : null;
    }
    if (!r.textIndent) {
      s.indent = a.textIndent;
    }
    if (!r.leading) {
      s.leading = a.leading;
    }
    if (!r.kerning) {
      s.kerning = a.kerning;
    }
    if (!r.letterSpacing) {
      s.letterSpacing = a.letterSpacing;
    }
    if (!r.antiAliasType) {
      if (a.antiAliasType === ___i.NORMAL) {
        t.antiAliasType = ___i.NORMAL;
      } else {
        t.antiAliasType = ___i.ADVANCED;
        t.gridFitType = GridFitType.PIXEL;
      }
    }
    if (!r.sharpness) {
      t.sharpness = Number(a.sharpness);
    }
    if (!r.thickness) {
      t.thickness = Number(a.thickness);
    }
    if (r.etchingColor == null) {
      e.etchingColor = Number(a.etchingColor);
    }
    if (r.etchingPosition == null) {
      e.etchingPosition = String(a.etchingPosition);
    }
    if (!a.fontWeight && !r.fontWeight) {
      s.bold = false;
    }
    if (!a.fontStyle && !r.fontStyle) {
      s.italic = false;
    }
    if (!a.textDecoration && !r.textDecoration) {
      s.underline = false;
    }
    if (!a.textIndent && !r.textIndent) {
      s.indent = 0;
    }
    if (!a.leading && !r.leading) {
      s.leading = 0;
    }
    if (!a.kerning && !r.kerning) {
      s.kerning = false;
    }
    if (!a.letterSpacing && !r.letterSpacing) {
      s.letterSpacing = 0;
    }
    if (!a.antiAliasType && !r.antiAliasType) {
      t.antiAliasType = ___i.ADVANCED;
      t.gridFitType = GridFitType.PIXEL;
    }
    if (!a.sharpness && !r.sharpness) {
      t.sharpness = 0;
    }
    if (!a.thickness && !r.thickness) {
      t.thickness = 0;
    }
    if (a.etchingColor == null && r.etchingColor == null) {
      e.etchingColor = 0;
    }
    if (a.etchingPosition == null && r.etchingPosition == null) {
      e.etchingPosition = TextStyle.BOTTOM;
    }
    t.setTextFormat(s);
    t.embedFonts = FontEnum.isEmbeddedFont(s.font ?? "");
    t.defaultTextFormat = s;
    e._defaultTextFormat = s;
  }
  static createPropertySetterTable() {
    let e = new Map();
    e.set(PropertyKeys.ALWAYS_SHOW_SELECTION, TextController.setAlwaysShowSelection);
    e.set("background", TextController.setTextBackground);
    e.set("background_color", TextController.setTextBackgroundColor);
    e.set(PropertyKeys.BOLD, TextController.setBold);
    e.set(PropertyKeys.BORDER, TextController.setBorder);
    e.set(PropertyKeys.BORDER_COLOR, TextController.setBorderColor);
    e.set(PropertyKeys.CONDENSE_WHITE, TextController.setCondenseWhite);
    e.set("default_text_format", TextController.setDefaultTextFormat);
    e.set(PropertyKeys.ETCHING_COLOR, TextController.setEtchingColor);
    e.set(PropertyKeys.ETCHING_POSITION, TextController.setEtchingPosition);
    e.set(PropertyKeys.FONT_FACE, TextController.setFontFace);
    e.set(PropertyKeys.FONT_SIZE, TextController.setFontSize);
    e.set(PropertyKeys.GRID_FIT_TYPE, TextController.setGridFitType);
    e.set(PropertyKeys.ITALIC, TextController.setItalic);
    e.set(PropertyKeys.KERNING, TextController.setKerning);
    e.set(PropertyKeys.MAX_CHARS, TextController.setMaxChars);
    e.set(PropertyKeys.MULTILINE, TextController.setMultiline);
    e.set(PropertyKeys.RESTRICT, TextController.setRestrict);
    e.set(PropertyKeys.SPACING, TextController.setSpacing);
    e.set(PropertyKeys.SHARPNESS, TextController.setSharpness);
    e.set(PropertyKeys.THICKNESS, TextController.setThickness);
    e.set(PropertyKeys.UNDERLINE, TextController.setUnderline);
    e.set(PropertyKeys.WORD_WRAP, TextController.setWordWrap);
    e.set("margins", TextController.setTextMarginMap);
    e.set(PropertyKeys.MAX_LINES, TextController.setMaxLines);
    e.set(PropertyKeys.LEADING, TextController.setLeading);
    e.set(PropertyKeys.ANTIALIAS_TYPE, TextController.setAntiAliasType);
    e.set(PropertyKeys.AUTO_SIZE, TextController.setAutoSize);
    e.set(PropertyKeys.MOUSE_WHEEL_ENABLED, TextController.setMouseWheelEnabled);
    e.set(PropertyKeys.TEXT_COLOR, TextController.setTextColor);
    e.set(PropertyKeys.TEXT_STYLE, TextController.setTextStyleString);
    e.set(PropertyKeys.MARGIN_LEFT, TextController.setMarginLeft);
    e.set(PropertyKeys.MARGIN_TOP, TextController.setMarginTop);
    e.set(PropertyKeys.MARGIN_RIGHT, TextController.setMarginRight);
    e.set(PropertyKeys.MARGIN_BOTTOM, TextController.setMarginBottom);
    e.set(PropertyKeys.OVERFLOW_REPLACE, TextController.setOverflowReplace);
    return e;
  }
  static cloneTextFormat(e) {
    let t = new FlashTextFormat(
      e.font,
      e.size,
      e.color,
      e.bold,
      e.italic,
      e.underline,
      e.url,
      e.target,
      e.align,
      e.leftMargin,
      e.rightMargin,
      e.indent,
      e.leading,
    );
    t.kerning = e.kerning;
    t.letterSpacing = e.letterSpacing;
    return t;
  }
  static setAntiAliasType(e, t) {
    let r = t === ___i.NORMAL ? ___i.NORMAL : ___i.ADVANCED;
    e._explicitStyle.antiAliasType = r;
    e._field.antiAliasType = r;
    e.refreshTextImage();
  }
  static setAlwaysShowSelection(e, t) {
    e._field.alwaysShowSelection = !!t;
  }
  static setTextBackground(e, t) {
    e.background = !!t;
  }
  static setTextBackgroundColor(e, t) {
    e.color = Number(t);
  }
  static setBorder(e, t) {
    e._field.border = !!t;
    e.refreshTextImage();
  }
  static setBorderColor(e, t) {
    e._field.borderColor = Number(t);
    e.refreshTextImage();
  }
  static setCondenseWhite(e, t) {
    e._field.condenseWhite = !!t;
    e.refreshTextImage();
  }
  static setDefaultTextFormat(e, t) {
    if (t instanceof FlashTextFormat) {
      e._field.defaultTextFormat = t;
      e.refreshTextImage();
    }
  }
  static setEmbedFonts(e, t) {
    e._field.embedFonts = !!t;
  }
  static setGridFitType(e, t) {
    e._field.gridFitType = String(t);
    e.refreshTextImage();
  }
  static setMaxChars(e, t) {
    e._field.maxChars = Number(t);
    e.refreshTextImage();
  }
  static setMouseWheelEnabled(e, t) {
    e._field.mouseWheelEnabled = !!t;
  }
  static setMultiline(e, t) {
    e._field.multiline = !!t;
    e.refreshTextImage();
  }
  static setRestrict(e, t) {
    e._field.restrict = t == null ? null : String(t);
  }
  static setSharpness(e, t) {
    e._field.sharpness = Number(t);
    e.refreshTextImage();
    e._explicitStyle.sharpness = Number(t);
  }
  static setTextColor(e, t) {
    e._field.textColor = Number(t);
    e.refreshTextImage();
    e._explicitStyle.color = Number(t);
  }
  static setThickness(e, t) {
    e._field.thickness = Number(t);
    e.refreshTextImage();
    e._explicitStyle.thickness = Number(t);
  }
  static setWordWrap(e, t) {
    e._field.wordWrap = !!t;
    e.refreshTextImage();
  }
  static setOverflowReplace(e, t) {
    e._overFlowReplace = String(t ?? "");
    e.refreshTextImage();
  }
  static setEtchingColor(e, t) {
    e._etchingColor = Number(t);
    e.refreshTextImage();
    e._explicitStyle.etchingColor = e._etchingColor;
  }
  static setEtchingPosition(e, t) {
    e._etchingPosition = String(t);
    e.refreshTextImage();
    e._explicitStyle.etchingPosition = e._etchingPosition;
  }
  dispatchScrolledEvent() {
    if (this._events != null) {
      let e = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_SCROLL, this, null);
      this._events.dispatchEvent(e);
      e.recycle();
    }
  }
  static setAutoSize(e, t) {
    let r = String(t);
    if (r === e._autoSize) return;
    e._autoSize = r;
    e._field.autoSize = r !== TextFieldAutoSize.NONE ? TextFieldAutoSize.LEFT : TextFieldAutoSize.NONE;
    let a = e.defaultTextFormat.clone();
    switch (r) {
      case TextFieldAutoSize.CENTER:
        a.align = TextFormatAlign.CENTER;
        break;
      case TextFieldAutoSize.RIGHT:
        a.align = TextFormatAlign.RIGHT;
        break;
      default:
        a.align = TextFormatAlign.LEFT;
    }
    e.setTextFormat(TextController.cloneTextFormat(a));
    e.defaultTextFormat = a;
    e.refreshTextImage();
  }
  static setBold(e, t) {
    let r = e.defaultTextFormat.clone();
    r.bold = !!t;
    e.setTextFormat(TextController.cloneTextFormat(r));
    e.defaultTextFormat = r;
    e._explicitStyle.fontWeight = TextStyle.BOLD;
  }
  static setFontFace(e, t) {
    let r = e.defaultTextFormat.clone();
    r.font = String(t);
    e.setTextFormat(TextController.cloneTextFormat(r));
    e._field.embedFonts = FontEnum.isEmbeddedFont(String(t));
    e.defaultTextFormat = r;
    e._explicitStyle.fontFamily = String(t);
  }
  static setFontSize(e, t) {
    let r = e.defaultTextFormat.clone();
    r.size = Number(t);
    e.setTextFormat(TextController.cloneTextFormat(r));
    e.defaultTextFormat = r;
    e._explicitStyle.fontSize = Number(t);
  }
  static setHtmlText(e, t) {
    if (t != null) {
      if (e._localized) {
        e.context?.removeLocalizationListener(e._caption.slice(2, e._caption.indexOf("}")), e);
        e._localized = false;
      }
      e._caption = String(t);
      if (e._caption.charAt(0) === "$" && e._caption.charAt(1) === "{") {
        e.context?.registerLocalizationListener(e._caption.slice(2, e._caption.indexOf("}")), e);
        e._localized = true;
      } else {
        e._field.htmlText = e._caption;
        e.refreshTextImage();
      }
    }
  }
  static setItalic(e, t) {
    let r = e.defaultTextFormat.clone();
    r.italic = !!t;
    e.setTextFormat(TextController.cloneTextFormat(r));
    e.defaultTextFormat = r;
    e._explicitStyle.fontStyle = t ? TextStyle.ITALIC : TextStyle.NORMAL;
  }
  static setKerning(e, t) {
    let r = e.defaultTextFormat.clone();
    r.kerning = !!t;
    let a = TextController.cloneTextFormat(r);
    a.kerning = !!t;
    e.setTextFormat(a);
    e.defaultTextFormat = r;
    e._explicitStyle.kerning = !!t;
  }
  static setTextMarginMap(e, t) {
    let r = t;
    if (e._margins) {
      e._margins.assign(Number(r.left), Number(r.top), Number(r.right), Number(r.bottom), (a) => e.setTextMargins(a));
    } else {
      e._margins = new TextMargins(Number(r.left), Number(r.top), Number(r.right), Number(r.bottom), (a) =>
        e.setTextMargins(a),
      );
    }
    e.refreshTextImage();
  }
  static setMarginLeft(e, t) {
    if (e._margins && e._margins.left !== Number(t)) {
      e.margins.left = Number(t);
    }
  }
  static setMarginTop(e, t) {
    if (e._margins && e._margins.top !== Number(t)) {
      e.margins.top = Number(t);
    }
  }
  static setMarginRight(e, t) {
    if (e._margins && e._margins.right !== Number(t)) {
      e.margins.right = Number(t);
    }
  }
  static setMarginBottom(e, t) {
    if (e._margins && e._margins.bottom !== Number(t)) {
      e.margins.bottom = Number(t);
    }
  }
  static setMaxLines(e, t) {
    e._maxLines = Number(t);
    e.refreshTextImage();
  }
  static setLeading(e, t) {
    let r = e.defaultTextFormat.clone();
    r.leading = Number(t);
    let a = TextController.cloneTextFormat(r);
    a.leading = Number(t);
    e.setTextFormat(a);
    e.defaultTextFormat = r;
    e._explicitStyle.leading = Number(t);
  }
  static setSpacing(e, t) {
    let r = e.defaultTextFormat.clone();
    r.letterSpacing = Number(t);
    let a = TextController.cloneTextFormat(r);
    a.letterSpacing = Number(t);
    e.setTextFormat(a);
    e.defaultTextFormat = r;
    e._explicitStyle.letterSpacing = Number(t);
  }
  static setTextStyle(e, t) {
    if (!(t instanceof TextStyle)) return;
    let r = TextStyleManager.getStyle(t.name);
    if (r && !r.equals(t)) {
      r = TextStyleManager.findMatchingTextStyle(t.toString()) ?? null;
    }
    if (r) {
      e._textStyleName = r.name;
      TextController.setTextFormatting(e);
      e.refreshTextImage();
    }
  }
  static setTextStyleString(e, t) {
    let r = String(t);
    let a = TextStyleManager.getStyle(r) ?? TextStyleManager.findMatchingTextStyle(r) ?? null;
    if (a) {
      e._textStyleName = a.name;
      TextController.setTextFormatting(e);
      e.refreshTextImage();
    } else {
      a = TextStyleManager.parseCSS(r)[0];
      if (a) {
        if (!TextStyleManager.getStyle(a.name)) {
          TextStyleManager.setStyle(a.name, a);
        }
        TextController.setTextStyle(e, a);
      }
    }
    if (e._autoSize === TextFieldAutoSize.CENTER) {
      let s = new FlashTextFormat();
      s.align = TextFormatAlign.CENTER;
      e._field.setTextFormat(s);
    }
  }
  static setUnderline(e, t) {
    let r = e.defaultTextFormat.clone();
    r.underline = !!t;
    e.setTextFormat(TextController.cloneTextFormat(r));
    e.defaultTextFormat = r;
    e._explicitStyle.textDecoration = t ? TextStyle.UNDERLINE : TextStyle.NONE;
  }
};
