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
  _textFieldScrolledListener = __name((event) => this.onTextFieldScrolled(event), "_textFieldScrolledListener");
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
  onTextFieldScrolled(event) {
    let maxScrollH = this._field.maxScrollH;
    let maxScrollV = this._field.maxScrollV;
    let a = maxScrollH > 0 ? this._field.scrollH / maxScrollH : 0;
    let s = maxScrollV > 1 ? (this._field.scrollV - 1) / (maxScrollV - 1) : 0;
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
  set defaultTextFormat(textFormat) {
    TextController.setDefaultTextFormat(this, textFormat);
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
  set textStyle(textStyle) {
    TextController.setTextStyle(this, textStyle);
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
  set scrollH(scrollH) {
    if (scrollH !== this._scrollH) {
      this._scrollH = scrollH;
      this._field.scrollH = this._scrollH * Number(this._field.maxScrollH);
      this.refreshTextImage();
      this.dispatchScrolledEvent();
    }
  }
  set scrollV(scrollV) {
    this._scrollVFraction = 0;
    if (scrollV > this._scrollV) {
      this._scrollV = scrollV;
      this._field.scrollV = Math.max(this._field.scrollV, scrollV * this._field.maxScrollV + 1);
      this.refreshTextImage();
      this.dispatchScrolledEvent();
    } else {
      if (scrollV < this._scrollV) {
        this._scrollV = scrollV;
        this._field.scrollV = Math.min(this._field.scrollV, scrollV * this._field.maxScrollV - 1);
        this.refreshTextImage();
        this.dispatchScrolledEvent();
      }
    }
  }
  set scrollStepH(e) {}
  set scrollStepV(e) {}
  set text(caption) {
    if (caption != null) {
      if (this._localized) {
        this.context?.removeLocalizationListener(this._caption.slice(2, this._caption.indexOf("}")), this);
        this._localized = false;
      }
      this._caption = caption;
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
  set caption(text) {
    this.text = text;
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
  set styleSheet(styleSheet) {
    this._field.styleSheet = styleSheet;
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
    let autoSize = this.autoSize;
    this.autoSize = TextFieldAutoSize.NONE;
    super.setRectangle(e, t, r, a);
    this.autoSize = autoSize;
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
  update(windowController, windowEvent) {
    if (!this._drawing && windowEvent.type === WindowEvent.WINDOW_EVENT_RESIZED) {
      this.refreshTextImage(true);
    }
    if (
      windowController === this &&
      windowEvent.type === WindowMouseEvent.WHEEL &&
      this._field.mouseWheelEnabled &&
      this._field.maxScrollV > 1
    ) {
      let delta = windowEvent.delta;
      if (delta !== 0) {
        let a = this._field.maxScrollV - 1;
        let s = this._scrollVFraction - delta;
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
    return super.update(windowController, windowEvent);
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
      let text = this._field.text;
      if (this._field.textHeight + r > s) {
        let b = this._field.numLines - 1;
        for (; b >= 0;) {
          let charBoundaries = this._field.getCharBoundaries(this._field.getLineOffset(b));
          if (charBoundaries != null && charBoundaries.bottom <= s) break;
          b--;
        }
        if (b >= 0)
          for (
            c = this._field.getLineOffset(b) + this._field.getLineLength(b);
            this._field.textHeight + r > s && c > 0;
          ) {
            this._field.text = text.slice(0, --c) + this.overflowReplace;
            this._isOverflown = true;
          }
      }
      let text2 = this._field.text;
      if (this._field.textWidth + t > a) {
        let b = this._field.text.length - 1;
        for (; b >= 0;) {
          let charBoundaries = this._field.getCharBoundaries(b);
          if (charBoundaries != null && charBoundaries.right <= a) break;
          b--;
        }
        let textFormat = this.getTextFormat(0, b);
        c = b;
        let u =
          t + Number(textFormat.indent ?? 0) + Number(textFormat.leftMargin ?? 0) + Number(textFormat.rightMargin ?? 0);
        for (; this._field.textWidth + u > a && c > 0;) {
          this._field.text = text2.slice(0, --c) + this.overflowReplace;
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
  setTextFormat(textFormat, t = -1, r = -1) {
    if (t >= 0 && r > t && r < this._field.length) {
      this._field.setTextFormat(textFormat, t, r);
      this.refreshTextImage();
    }
  }
  setTextMargins(margins) {
    if (margins !== this._margins) {
      this._margins.dispose();
      this._margins = new TextMargins(margins.left, margins.top, margins.right, margins.bottom, (t) =>
        this.setTextMargins(t),
      );
    }
    if (this._autoSize === TextFieldAutoSize.LEFT) {
      this._field.width = this._modelWidth - this._margins.left - this._margins.right;
    }
    this.refreshTextImage();
  }
  parseVariableSet(e) {
    if (e == null) return;
    let habboMap = new HabboMap();
    XMLVariableParser.parseVariableList(e.children(), habboMap);
    this._drawing = true;
    for (let r of habboMap.getKeys()) {
      let a = TextController.PROPERTY_SETTER_TABLE.get(r);
      a?.(this, habboMap.getValue(r));
    }
    this._drawing = false;
  }
  set properties(pendingProperties) {
    if (this._field == null || this._margins == null) {
      this._pendingProperties = pendingProperties;
      return;
    }
    this._drawing = true;
    for (let t of pendingProperties) {
      let r = TextController.PROPERTY_SETTER_TABLE.get(t.key);
      r?.(this, t.value);
    }
    this._drawing = false;
    this._pendingProperties = null;
    super.properties = pendingProperties;
    this.refreshTextImage();
  }
  get properties() {
    let properties = super.properties;
    let style = TextStyleManager.getStyle(this._textStyleName) ?? new TextStyle();
    let r = Number(style.color != null ? style.color : this.getDefaultProperty(PropertyKeys.TEXT_COLOR).value);
    properties.push(this.createProperty(PropertyKeys.ALWAYS_SHOW_SELECTION, this._field.alwaysShowSelection));
    properties.push(
      new PropertyStruct(
        PropertyKeys.ANTIALIAS_TYPE,
        this._field.antiAliasType,
        PropertyStruct.STRING,
        this._field.antiAliasType !== style.antiAliasType,
        PropertyKeys.ANTIALIAS_TYPE_RANGE,
      ),
    );
    properties.push(this.createProperty(PropertyKeys.AUTO_SIZE, this._autoSize));
    properties.push(this.createProperty(PropertyKeys.BORDER, this._field.border));
    properties.push(this.createProperty(PropertyKeys.BORDER_COLOR, this._field.borderColor));
    properties.push(
      new PropertyStruct(
        PropertyKeys.ETCHING_COLOR,
        this._etchingColor,
        PropertyStruct.HEX,
        this._etchingColor !== Number(style.etchingColor),
      ),
    );
    properties.push(
      new PropertyStruct(
        PropertyKeys.ETCHING_POSITION,
        this._etchingPosition,
        PropertyStruct.STRING,
        this._etchingPosition !== String(style.etchingPosition),
        PropertyKeys.ETCHING_POSITION_RANGE,
      ),
    );
    properties.push(this.createProperty(PropertyKeys.CONDENSE_WHITE, this._field.condenseWhite));
    properties.push(
      new PropertyStruct(
        PropertyKeys.FONT_FACE,
        this.defaultTextFormat.font,
        PropertyStruct.STRING,
        this.defaultTextFormat.font !== style.fontFamily,
      ),
    );
    properties.push(
      new PropertyStruct(
        PropertyKeys.FONT_SIZE,
        this.defaultTextFormat.size,
        PropertyStruct.UINT,
        this.defaultTextFormat.size !== style.fontSize,
      ),
    );
    properties.push(this.createProperty(PropertyKeys.GRID_FIT_TYPE, this._field.gridFitType));
    properties.push(
      new PropertyStruct(
        PropertyKeys.TEXT_COLOR,
        this._field.textColor,
        PropertyStruct.HEX,
        this._field.textColor !== r,
      ),
    );
    properties.push(this.createProperty(PropertyKeys.TEXT_STYLE, this._textStyleName));
    properties.push(this.createProperty(PropertyKeys.MARGIN_LEFT, this._margins.left));
    properties.push(this.createProperty(PropertyKeys.MARGIN_TOP, this._margins.top));
    properties.push(this.createProperty(PropertyKeys.MARGIN_RIGHT, this._margins.right));
    properties.push(this.createProperty(PropertyKeys.MARGIN_BOTTOM, this._margins.bottom));
    properties.push(this.createProperty(PropertyKeys.MOUSE_WHEEL_ENABLED, this._field.mouseWheelEnabled));
    properties.push(this.createProperty(PropertyKeys.MAX_CHARS, this._field.maxChars));
    properties.push(this.createProperty(PropertyKeys.MULTILINE, this._field.multiline));
    properties.push(this.createProperty(PropertyKeys.RESTRICT, this._field.restrict));
    properties.push(
      new PropertyStruct(
        PropertyKeys.SHARPNESS,
        this._field.sharpness,
        PropertyStruct.NUMBER,
        this._field.sharpness !== style.sharpness,
      ),
    );
    properties.push(
      new PropertyStruct(
        PropertyKeys.THICKNESS,
        this._field.thickness,
        PropertyStruct.NUMBER,
        this._field.thickness !== style.thickness,
      ),
    );
    properties.push(this.createProperty(PropertyKeys.WORD_WRAP, this._field.wordWrap));
    properties.push(this.createProperty(PropertyKeys.MAX_LINES, this.maxLines));
    properties.push(this.createProperty(PropertyKeys.OVERFLOW_REPLACE, this.overflowReplace));
    properties.push(
      new PropertyStruct(
        PropertyKeys.BOLD,
        this._field.defaultTextFormat.bold !== false,
        PropertyStruct.BOOLEAN,
        this._field.defaultTextFormat.bold !== (style.fontWeight === FontStyleName.BOLD),
      ),
    );
    properties.push(
      new PropertyStruct(
        PropertyKeys.ITALIC,
        this._field.defaultTextFormat.italic !== false,
        PropertyStruct.BOOLEAN,
        this._field.defaultTextFormat.italic !== (style.fontStyle === FontStyleName.ITALIC),
      ),
    );
    properties.push(
      new PropertyStruct(
        PropertyKeys.UNDERLINE,
        this._field.defaultTextFormat.underline !== false,
        PropertyStruct.BOOLEAN,
        this._field.defaultTextFormat.underline !== (style.textDecoration === "underline"),
      ),
    );
    properties.push(
      new PropertyStruct(
        PropertyKeys.KERNING,
        this._field.defaultTextFormat.kerning !== false,
        PropertyStruct.BOOLEAN,
        this._field.defaultTextFormat.kerning !== style.kerning,
      ),
    );
    properties.push(
      new PropertyStruct(
        PropertyKeys.SPACING,
        this._field.defaultTextFormat.letterSpacing,
        PropertyStruct.NUMBER,
        this._field.defaultTextFormat.letterSpacing !== style.letterSpacing,
      ),
    );
    properties.push(
      new PropertyStruct(
        PropertyKeys.LEADING,
        this._field.defaultTextFormat.leading,
        PropertyStruct.NUMBER,
        this._field.defaultTextFormat.leading !== style.leading,
      ),
    );
    return properties;
  }
  resetExplicitStyle() {
    this._explicitStyle = new TextStyle();
  }
  replaceNonRenderableCharacters(e) {
    let textFormat = this._field.getTextFormat();
    if (!textFormat || !textFormat.font) return e;
    let r;
    for (let s of TextController.ALL_FONTS)
      if (s.fontName.toLowerCase() === String(textFormat.font).toLowerCase()) {
        r = s;
      }
    if (r == null || r.hasGlyphs(e)) return e;
    let a = "";
    for (let i = 0; i < e.length; i++) {
      let o = e.charAt(i);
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
  static setTextFormatting(textController) {
    let field = textController._field;
    let explicitStyle = textController._explicitStyle;
    let style =
      TextStyleManager.getStyle(textController._textStyleName) ??
      TextStyleManager.getStyle(TextStyleManager.REGULAR) ??
      new TextStyle();
    let s = field.defaultTextFormat.clone();
    if (!style.color) {
      style.color = 0;
    }
    if (!explicitStyle.fontFamily) {
      s.font = style.fontFamily;
    }
    if (!explicitStyle.fontSize) {
      s.size = style.fontSize;
    }
    if (!explicitStyle.color) {
      s.color = style.color;
    }
    if (!explicitStyle.fontWeight) {
      s.bold = style.fontWeight === FontStyleName.BOLD ? true : null;
    }
    if (!explicitStyle.fontStyle) {
      s.italic = style.fontStyle === FontStyleName.ITALIC ? true : null;
    }
    if (!explicitStyle.textDecoration) {
      s.underline = style.textDecoration === TextStyle.UNDERLINE ? true : null;
    }
    if (!explicitStyle.textIndent) {
      s.indent = style.textIndent;
    }
    if (!explicitStyle.leading) {
      s.leading = style.leading;
    }
    if (!explicitStyle.kerning) {
      s.kerning = style.kerning;
    }
    if (!explicitStyle.letterSpacing) {
      s.letterSpacing = style.letterSpacing;
    }
    if (!explicitStyle.antiAliasType) {
      if (style.antiAliasType === ___i.NORMAL) {
        field.antiAliasType = ___i.NORMAL;
      } else {
        field.antiAliasType = ___i.ADVANCED;
        field.gridFitType = GridFitType.PIXEL;
      }
    }
    if (!explicitStyle.sharpness) {
      field.sharpness = Number(style.sharpness);
    }
    if (!explicitStyle.thickness) {
      field.thickness = Number(style.thickness);
    }
    if (explicitStyle.etchingColor == null) {
      textController.etchingColor = Number(style.etchingColor);
    }
    if (explicitStyle.etchingPosition == null) {
      textController.etchingPosition = String(style.etchingPosition);
    }
    if (!style.fontWeight && !explicitStyle.fontWeight) {
      s.bold = false;
    }
    if (!style.fontStyle && !explicitStyle.fontStyle) {
      s.italic = false;
    }
    if (!style.textDecoration && !explicitStyle.textDecoration) {
      s.underline = false;
    }
    if (!style.textIndent && !explicitStyle.textIndent) {
      s.indent = 0;
    }
    if (!style.leading && !explicitStyle.leading) {
      s.leading = 0;
    }
    if (!style.kerning && !explicitStyle.kerning) {
      s.kerning = false;
    }
    if (!style.letterSpacing && !explicitStyle.letterSpacing) {
      s.letterSpacing = 0;
    }
    if (!style.antiAliasType && !explicitStyle.antiAliasType) {
      field.antiAliasType = ___i.ADVANCED;
      field.gridFitType = GridFitType.PIXEL;
    }
    if (!style.sharpness && !explicitStyle.sharpness) {
      field.sharpness = 0;
    }
    if (!style.thickness && !explicitStyle.thickness) {
      field.thickness = 0;
    }
    if (style.etchingColor == null && explicitStyle.etchingColor == null) {
      textController.etchingColor = 0;
    }
    if (style.etchingPosition == null && explicitStyle.etchingPosition == null) {
      textController.etchingPosition = TextStyle.BOTTOM;
    }
    field.setTextFormat(s);
    field.embedFonts = FontEnum.isEmbeddedFont(s.font ?? "");
    field.defaultTextFormat = s;
    textController._defaultTextFormat = s;
  }
  static createPropertySetterTable() {
    let map = new Map();
    map.set(PropertyKeys.ALWAYS_SHOW_SELECTION, TextController.setAlwaysShowSelection);
    map.set("background", TextController.setTextBackground);
    map.set("background_color", TextController.setTextBackgroundColor);
    map.set(PropertyKeys.BOLD, TextController.setBold);
    map.set(PropertyKeys.BORDER, TextController.setBorder);
    map.set(PropertyKeys.BORDER_COLOR, TextController.setBorderColor);
    map.set(PropertyKeys.CONDENSE_WHITE, TextController.setCondenseWhite);
    map.set("default_text_format", TextController.setDefaultTextFormat);
    map.set(PropertyKeys.ETCHING_COLOR, TextController.setEtchingColor);
    map.set(PropertyKeys.ETCHING_POSITION, TextController.setEtchingPosition);
    map.set(PropertyKeys.FONT_FACE, TextController.setFontFace);
    map.set(PropertyKeys.FONT_SIZE, TextController.setFontSize);
    map.set(PropertyKeys.GRID_FIT_TYPE, TextController.setGridFitType);
    map.set(PropertyKeys.ITALIC, TextController.setItalic);
    map.set(PropertyKeys.KERNING, TextController.setKerning);
    map.set(PropertyKeys.MAX_CHARS, TextController.setMaxChars);
    map.set(PropertyKeys.MULTILINE, TextController.setMultiline);
    map.set(PropertyKeys.RESTRICT, TextController.setRestrict);
    map.set(PropertyKeys.SPACING, TextController.setSpacing);
    map.set(PropertyKeys.SHARPNESS, TextController.setSharpness);
    map.set(PropertyKeys.THICKNESS, TextController.setThickness);
    map.set(PropertyKeys.UNDERLINE, TextController.setUnderline);
    map.set(PropertyKeys.WORD_WRAP, TextController.setWordWrap);
    map.set("margins", TextController.setTextMarginMap);
    map.set(PropertyKeys.MAX_LINES, TextController.setMaxLines);
    map.set(PropertyKeys.LEADING, TextController.setLeading);
    map.set(PropertyKeys.ANTIALIAS_TYPE, TextController.setAntiAliasType);
    map.set(PropertyKeys.AUTO_SIZE, TextController.setAutoSize);
    map.set(PropertyKeys.MOUSE_WHEEL_ENABLED, TextController.setMouseWheelEnabled);
    map.set(PropertyKeys.TEXT_COLOR, TextController.setTextColor);
    map.set(PropertyKeys.TEXT_STYLE, TextController.setTextStyleString);
    map.set(PropertyKeys.MARGIN_LEFT, TextController.setMarginLeft);
    map.set(PropertyKeys.MARGIN_TOP, TextController.setMarginTop);
    map.set(PropertyKeys.MARGIN_RIGHT, TextController.setMarginRight);
    map.set(PropertyKeys.MARGIN_BOTTOM, TextController.setMarginBottom);
    map.set(PropertyKeys.OVERFLOW_REPLACE, TextController.setOverflowReplace);
    return map;
  }
  static cloneTextFormat(e) {
    let flashTextFormat = new FlashTextFormat(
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
    flashTextFormat.kerning = e.kerning;
    flashTextFormat.letterSpacing = e.letterSpacing;
    return flashTextFormat;
  }
  static setAntiAliasType(textController, t) {
    let r = t === ___i.NORMAL ? ___i.NORMAL : ___i.ADVANCED;
    textController._explicitStyle.antiAliasType = r;
    textController._field.antiAliasType = r;
    textController.refreshTextImage();
  }
  static setAlwaysShowSelection(textController, t) {
    textController._field.alwaysShowSelection = !!t;
  }
  static setTextBackground(textController, t) {
    textController.background = !!t;
  }
  static setTextBackgroundColor(textController, t) {
    textController.color = Number(t);
  }
  static setBorder(textController, t) {
    textController._field.border = !!t;
    textController.refreshTextImage();
  }
  static setBorderColor(textController, t) {
    textController._field.borderColor = Number(t);
    textController.refreshTextImage();
  }
  static setCondenseWhite(textController, t) {
    textController._field.condenseWhite = !!t;
    textController.refreshTextImage();
  }
  static setDefaultTextFormat(textController, textFormat) {
    if (textFormat instanceof FlashTextFormat) {
      textController._field.defaultTextFormat = textFormat;
      textController.refreshTextImage();
    }
  }
  static setEmbedFonts(textController, t) {
    textController._field.embedFonts = !!t;
  }
  static setGridFitType(textController, t) {
    textController._field.gridFitType = String(t);
    textController.refreshTextImage();
  }
  static setMaxChars(textController, t) {
    textController._field.maxChars = Number(t);
    textController.refreshTextImage();
  }
  static setMouseWheelEnabled(textController, t) {
    textController._field.mouseWheelEnabled = !!t;
  }
  static setMultiline(textController, t) {
    textController._field.multiline = !!t;
    textController.refreshTextImage();
  }
  static setRestrict(textController, t) {
    textController._field.restrict = t == null ? null : String(t);
  }
  static setSharpness(textController, t) {
    textController._field.sharpness = Number(t);
    textController.refreshTextImage();
    textController._explicitStyle.sharpness = Number(t);
  }
  static setTextColor(textController, t) {
    textController._field.textColor = Number(t);
    textController.refreshTextImage();
    textController._explicitStyle.color = Number(t);
  }
  static setThickness(textController, t) {
    textController._field.thickness = Number(t);
    textController.refreshTextImage();
    textController._explicitStyle.thickness = Number(t);
  }
  static setWordWrap(textController, t) {
    textController._field.wordWrap = !!t;
    textController.refreshTextImage();
  }
  static setOverflowReplace(textController, t) {
    textController._overFlowReplace = String(t ?? "");
    textController.refreshTextImage();
  }
  static setEtchingColor(textController, t) {
    textController._etchingColor = Number(t);
    textController.refreshTextImage();
    textController._explicitStyle.etchingColor = textController._etchingColor;
  }
  static setEtchingPosition(textController, t) {
    textController._etchingPosition = String(t);
    textController.refreshTextImage();
    textController._explicitStyle.etchingPosition = textController._etchingPosition;
  }
  dispatchScrolledEvent() {
    if (this._events != null) {
      let e = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_SCROLL, this, null);
      this._events.dispatchEvent(e);
      e.recycle();
    }
  }
  static setAutoSize(textController, t) {
    let r = String(t);
    if (r === textController._autoSize) return;
    textController._autoSize = r;
    textController._field.autoSize = r !== TextFieldAutoSize.NONE ? TextFieldAutoSize.LEFT : TextFieldAutoSize.NONE;
    let a = textController.defaultTextFormat.clone();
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
    textController.setTextFormat(TextController.cloneTextFormat(a));
    textController.defaultTextFormat = a;
    textController.refreshTextImage();
  }
  static setBold(textController, t) {
    let r = textController.defaultTextFormat.clone();
    r.bold = !!t;
    textController.setTextFormat(TextController.cloneTextFormat(r));
    textController.defaultTextFormat = r;
    textController._explicitStyle.fontWeight = TextStyle.BOLD;
  }
  static setFontFace(textController, t) {
    let r = textController.defaultTextFormat.clone();
    r.font = String(t);
    textController.setTextFormat(TextController.cloneTextFormat(r));
    textController._field.embedFonts = FontEnum.isEmbeddedFont(String(t));
    textController.defaultTextFormat = r;
    textController._explicitStyle.fontFamily = String(t);
  }
  static setFontSize(textController, t) {
    let r = textController.defaultTextFormat.clone();
    r.size = Number(t);
    textController.setTextFormat(TextController.cloneTextFormat(r));
    textController.defaultTextFormat = r;
    textController._explicitStyle.fontSize = Number(t);
  }
  static setHtmlText(textController, t) {
    if (t != null) {
      if (textController._localized) {
        textController.context?.removeLocalizationListener(
          textController._caption.slice(2, textController._caption.indexOf("}")),
          textController,
        );
        textController._localized = false;
      }
      textController._caption = String(t);
      if (textController._caption.charAt(0) === "$" && textController._caption.charAt(1) === "{") {
        textController.context?.registerLocalizationListener(
          textController._caption.slice(2, textController._caption.indexOf("}")),
          textController,
        );
        textController._localized = true;
      } else {
        textController._field.htmlText = textController._caption;
        textController.refreshTextImage();
      }
    }
  }
  static setItalic(textController, t) {
    let r = textController.defaultTextFormat.clone();
    r.italic = !!t;
    textController.setTextFormat(TextController.cloneTextFormat(r));
    textController.defaultTextFormat = r;
    textController._explicitStyle.fontStyle = t ? TextStyle.ITALIC : TextStyle.NORMAL;
  }
  static setKerning(textController, t) {
    let r = textController.defaultTextFormat.clone();
    r.kerning = !!t;
    let a = TextController.cloneTextFormat(r);
    a.kerning = !!t;
    textController.setTextFormat(a);
    textController.defaultTextFormat = r;
    textController._explicitStyle.kerning = !!t;
  }
  static setTextMarginMap(textController, map) {
    let r = map;
    if (textController._margins) {
      textController._margins.assign(Number(r.left), Number(r.top), Number(r.right), Number(r.bottom), (a) =>
        textController.setTextMargins(a),
      );
    } else {
      textController._margins = new TextMargins(Number(r.left), Number(r.top), Number(r.right), Number(r.bottom), (a) =>
        textController.setTextMargins(a),
      );
    }
    textController.refreshTextImage();
  }
  static setMarginLeft(textController, t) {
    if (textController._margins && textController._margins.left !== Number(t)) {
      textController.margins.left = Number(t);
    }
  }
  static setMarginTop(textController, t) {
    if (textController._margins && textController._margins.top !== Number(t)) {
      textController.margins.top = Number(t);
    }
  }
  static setMarginRight(textController, t) {
    if (textController._margins && textController._margins.right !== Number(t)) {
      textController.margins.right = Number(t);
    }
  }
  static setMarginBottom(textController, t) {
    if (textController._margins && textController._margins.bottom !== Number(t)) {
      textController.margins.bottom = Number(t);
    }
  }
  static setMaxLines(textController, t) {
    textController._maxLines = Number(t);
    textController.refreshTextImage();
  }
  static setLeading(textController, t) {
    let r = textController.defaultTextFormat.clone();
    r.leading = Number(t);
    let a = TextController.cloneTextFormat(r);
    a.leading = Number(t);
    textController.setTextFormat(a);
    textController.defaultTextFormat = r;
    textController._explicitStyle.leading = Number(t);
  }
  static setSpacing(textController, t) {
    let r = textController.defaultTextFormat.clone();
    r.letterSpacing = Number(t);
    let a = TextController.cloneTextFormat(r);
    a.letterSpacing = Number(t);
    textController.setTextFormat(a);
    textController.defaultTextFormat = r;
    textController._explicitStyle.letterSpacing = Number(t);
  }
  static setTextStyle(textController, textStyle) {
    if (!(textStyle instanceof TextStyle)) return;
    let r = TextStyleManager.getStyle(textStyle.name);
    if (r && !r.equals(textStyle)) {
      r = TextStyleManager.findMatchingTextStyle(textStyle.toString()) ?? null;
    }
    if (r) {
      textController._textStyleName = r.name;
      TextController.setTextFormatting(textController);
      textController.refreshTextImage();
    }
  }
  static setTextStyleString(textController, t) {
    let r = String(t);
    let a = TextStyleManager.getStyle(r) ?? TextStyleManager.findMatchingTextStyle(r) ?? null;
    if (a) {
      textController._textStyleName = a.name;
      TextController.setTextFormatting(textController);
      textController.refreshTextImage();
    } else {
      a = TextStyleManager.parseCSS(r)[0];
      if (a) {
        if (!TextStyleManager.getStyle(a.name)) {
          TextStyleManager.setStyle(a.name, a);
        }
        TextController.setTextStyle(textController, a);
      }
    }
    if (textController._autoSize === TextFieldAutoSize.CENTER) {
      let flashTextFormat = new FlashTextFormat();
      flashTextFormat.align = TextFormatAlign.CENTER;
      textController._field.setTextFormat(flashTextFormat);
    }
  }
  static setUnderline(textController, t) {
    let r = textController.defaultTextFormat.clone();
    r.underline = !!t;
    textController.setTextFormat(TextController.cloneTextFormat(r));
    textController.defaultTextFormat = r;
    textController._explicitStyle.textDecoration = t ? TextStyle.UNDERLINE : TextStyle.NONE;
  }
};
