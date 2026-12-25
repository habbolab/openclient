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
  constructWindow(
    name,
    type,
    style,
    param,
    context,
    rectangle,
    parent,
    procedure,
    properties = null,
    tags = null,
    id = 0,
    dynamicStyle = "",
  ) {
    if (this._field == null) {
      this._field = new TextField();
      if (rectangle != null) {
        this._field.width = rectangle.width;
        this._field.height = rectangle.height;
      }
      this._field.antiAliasType = AntiAliasType.ADVANCED;
      this._field.gridFitType = GridFitType.PIXEL;
      this._field.mouseWheelEnabled = false;
    }
    this._margins = new TextMargins(0, 0, 0, 0, (textMargins) => this.setTextMargins(textMargins));
    this._textStyleName = String(
      context.getWindowFactory().getThemeManager().getPropertyDefaults(style).get(PropertyKeys.TEXT_STYLE),
    );
    super.constructWindow(
      name,
      type,
      style,
      param,
      context,
      rectangle,
      parent,
      procedure,
      properties,
      tags,
      id,
      dynamicStyle,
    );
    this._field.addEventListener(FlashEvent.SCROLL, this._textFieldScrolledListener);
    TextController.setTextFormatting(this);
    TextStyleManager.events?.addEventListener?.(FlashEvent.CHANGE, this.onTextStyleChanged);
    this.antiAliasType = AntiAliasType.ADVANCED;
    this.gridFitType = GridFitType.PIXEL;
    if (this._field.autoSize === TextFieldAutoSize.NONE) {
      this._field.width = this._modelWidth;
      this._field.height = this._modelHeight;
    }
  }
  onTextFieldScrolled(event) {
    let maxScrollH = this._field.maxScrollH;
    let maxScrollV = this._field.maxScrollV;
    let scrollH = maxScrollH > 0 ? this._field.scrollH / maxScrollH : 0;
    let scrollV = maxScrollV > 1 ? (this._field.scrollV - 1) / (maxScrollV - 1) : 0;
    if (
      !(this._scrollH === scrollH && this._scrollV === scrollV) &&
      ((this._scrollH = scrollH), (this._scrollV = scrollV), this._events != null)
    ) {
      let windowEvent = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_SCROLL, this, null);
      this._events.dispatchEvent(windowEvent);
      windowEvent.recycle();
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
  set antiAliasType(antiAliasType) {
    TextController.setAntiAliasType(this, antiAliasType);
  }
  set autoSize(autoSize) {
    TextController.setAutoSize(this, autoSize);
  }
  set bold(bold) {
    TextController.setBold(this, bold);
  }
  set border(border) {
    TextController.setBorder(this, border);
  }
  set borderColor(borderColor) {
    TextController.setBorderColor(this, borderColor);
  }
  set defaultTextFormat(textFormat) {
    TextController.setDefaultTextFormat(this, textFormat);
  }
  set embedFonts(embedFonts) {
    TextController.setEmbedFonts(this, embedFonts);
  }
  set fontFace(fontFace) {
    TextController.setFontFace(this, fontFace);
  }
  set fontSize(fontSize) {
    TextController.setFontSize(this, fontSize);
  }
  set gridFitType(gridFitType) {
    TextController.setGridFitType(this, gridFitType);
  }
  set htmlText(htmlText) {
    TextController.setHtmlText(this, htmlText);
  }
  set italic(italic) {
    TextController.setItalic(this, italic);
  }
  set kerning(kerning) {
    TextController.setKerning(this, kerning);
  }
  set maxChars(maxChars) {
    TextController.setMaxChars(this, maxChars);
  }
  set multiline(multiline) {
    TextController.setMultiline(this, multiline);
  }
  set restrict(restrict) {
    TextController.setRestrict(this, restrict);
  }
  set sharpness(sharpness) {
    TextController.setSharpness(this, sharpness);
  }
  set spacing(spacing) {
    TextController.setSpacing(this, spacing);
  }
  set textColor(textColor) {
    TextController.setTextColor(this, textColor);
  }
  set textBackground(textBackground) {
    TextController.setTextBackground(this, textBackground);
  }
  set textBackgroundColor(textBackgroundColor) {
    TextController.setTextBackgroundColor(this, textBackgroundColor);
  }
  set textStyle(textStyle) {
    TextController.setTextStyle(this, textStyle);
  }
  set thickness(thickness) {
    TextController.setThickness(this, thickness);
  }
  set underline(underline) {
    TextController.setUnderline(this, underline);
  }
  set wordWrap(wordWrap) {
    TextController.setWordWrap(this, wordWrap);
  }
  set maxLines(maxLines) {
    TextController.setMaxLines(this, maxLines);
  }
  set leading(leading) {
    TextController.setLeading(this, leading);
  }
  set overflowReplace(overflowReplace) {
    TextController.setOverflowReplace(this, overflowReplace);
  }
  set etchingColor(etchingColor) {
    TextController.setEtchingColor(this, etchingColor);
  }
  set etchingPosition(etchingPosition) {
    TextController.setEtchingPosition(this, etchingPosition);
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
  set scrollStepH(scrollStepH) {}
  set scrollStepV(scrollStepV) {}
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
  set color(color) {
    super.color = color;
    this._field.backgroundColor = color;
  }
  set background(background) {
    super.background = background;
    this._field.background = background;
  }
  set localization(localization) {
    if (localization != null && this._field != null) {
      this._field.text = this.limitStringLength(localization);
      this.refreshTextImage();
    }
  }
  set styleSheet(styleSheet) {
    this._field.styleSheet = styleSheet;
    this.refreshTextImage();
  }
  limitStringLength(text) {
    return this.maxChars > 0 ? text.substr(0, this.maxChars) : text;
  }
  setRectangle(x, y, width, height) {
    if (this._settingRectangle || !this.multiline || !this.wordWrap) {
      super.setRectangle(x, y, width, height);
      return;
    }
    if (this._x === x && this._modelWidth === width) {
      super.setRectangle(x, y, width, height);
      return;
    }
    this._settingRectangle = true;
    let autoSize = this.autoSize;
    this.autoSize = TextFieldAutoSize.NONE;
    super.setRectangle(x, y, width, height);
    this.autoSize = autoSize;
    this._settingRectangle = false;
  }
  clone() {
    let clone = super.clone();
    clone._field.backgroundColor = this.color;
    clone._field.background = this.background;
    clone._field.antiAliasType = AntiAliasType.ADVANCED;
    clone._field.gridFitType = GridFitType.PIXEL;
    clone._scrollH = this._scrollH;
    clone._scrollV = this._scrollV;
    clone._margins = this._margins.clone((textMargins) => clone.setTextMargins(textMargins));
    clone._autoSize = this._autoSize;
    clone._localized = this._localized;
    return clone;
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
        let maxScrollLines = this._field.maxScrollV - 1;
        let scrollOffset = this._scrollVFraction - delta;
        let lineDelta = Math.trunc(scrollOffset);
        let newScrollV = Math.max(1, Math.min(this._field.maxScrollV, this._field.scrollV + lineDelta));
        let scrollVChanged = newScrollV !== this._field.scrollV;
        let scrollPosition = (newScrollV - 1) / maxScrollLines;
        let scrollPositionChanged = scrollPosition !== this._scrollV;
        if (scrollVChanged) {
          this._field.scrollV = newScrollV;
        }
        this._scrollVFraction =
          (newScrollV === 1 && scrollOffset < 0) || (newScrollV === this._field.maxScrollV && scrollOffset > 0)
            ? 0
            : scrollOffset - lineDelta;
        this._scrollV = scrollPosition;
        if (scrollVChanged) {
          this.refreshTextImage();
        }
        if (scrollVChanged || scrollPositionChanged) {
          this.dispatchScrolledEvent();
        }
        return true;
      }
    }
    return super.update(windowController, windowEvent);
  }
  refreshTextImage(suppressResizeEvent = false) {
    if (this._drawing) return;
    this._drawing = true;
    this._isOverflown = false;
    let horizontalMargins = this._margins.left + this._margins.right;
    let verticalMargins = this._margins.top + this._margins.bottom;
    let availableWidth = this._modelWidth - horizontalMargins;
    let availableHeight = this._modelHeight - verticalMargins;
    let fieldWidth = Math.floor(this._field.width) + (this._field.border ? 1 : 0);
    let resized = false;
    if (
      (this._autoSize === TextFieldAutoSize.NONE || this._autoSize === TextFieldAutoSize.RIGHT) &&
      this.isOverflowReplaceOn
    ) {
      let cutIndex = 0;
      let text = this._field.text;
      if (this._field.textHeight + verticalMargins > availableHeight) {
        let lastFittingLine = this._field.numLines - 1;
        for (; lastFittingLine >= 0;) {
          let charBoundaries = this._field.getCharBoundaries(this._field.getLineOffset(lastFittingLine));
          if (charBoundaries != null && charBoundaries.bottom <= availableHeight) break;
          lastFittingLine--;
        }
        if (lastFittingLine >= 0)
          for (
            cutIndex = this._field.getLineOffset(lastFittingLine) + this._field.getLineLength(lastFittingLine);
            this._field.textHeight + verticalMargins > availableHeight && cutIndex > 0;
          ) {
            this._field.text = text.slice(0, --cutIndex) + this.overflowReplace;
            this._isOverflown = true;
          }
      }
      let currentText = this._field.text;
      if (this._field.textWidth + horizontalMargins > availableWidth) {
        let lastFittingChar = this._field.text.length - 1;
        for (; lastFittingChar >= 0;) {
          let charBoundaries = this._field.getCharBoundaries(lastFittingChar);
          if (charBoundaries != null && charBoundaries.right <= availableWidth) break;
          lastFittingChar--;
        }
        let textFormat = this.getTextFormat(0, lastFittingChar);
        cutIndex = lastFittingChar;
        let reservedWidth =
          horizontalMargins +
          Number(textFormat.indent ?? 0) +
          Number(textFormat.leftMargin ?? 0) +
          Number(textFormat.rightMargin ?? 0);
        for (; this._field.textWidth + reservedWidth > availableWidth && cutIndex > 0;) {
          this._field.text = currentText.slice(0, --cutIndex) + this.overflowReplace;
          this._isOverflown = true;
        }
      }
      fieldWidth = Math.floor(this._field.width) + (this._field.border ? 1 : 0);
    }
    if (fieldWidth !== availableWidth) {
      if (this._autoSize === TextFieldAutoSize.LEFT) {
        this.setRectangle(
          this._x,
          this._y,
          fieldWidth + horizontalMargins,
          Math.floor(this._field.height) + verticalMargins,
        );
        resized = true;
      } else {
        if (this._autoSize === TextFieldAutoSize.NONE) {
          this._field.width = availableWidth - (this._field.border ? 1 : 0);
          this._field.height = availableHeight - (this._field.border ? 1 : 0);
        }
      }
    }
    if (this._field.height + (this._field.border ? 1 : 0) < availableHeight) {
      if (this._autoSize === TextFieldAutoSize.NONE) {
        this._field.height = availableHeight - (this._field.border ? 1 : 0);
      } else {
        this.height = Math.floor(this._field.height) + verticalMargins;
        resized = true;
      }
    } else {
      if (
        this._field.height + (this._field.border ? 1 : 0) > availableHeight &&
        this._autoSize !== TextFieldAutoSize.NONE
      ) {
        this.height = Math.floor(this._field.height) + verticalMargins;
        resized = true;
      }
    }
    this._drawing = false;
    this._context.invalidate(this, null, WindowRedrawFlag.REDRAW);
    if (!resized && !suppressResizeEvent && this._events) {
      let resizeEvent = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_RESIZED, this, null);
      this._events.dispatchEvent(resizeEvent);
      resizeEvent.recycle();
    }
  }
  appendText(text) {
    this._field.appendText(text);
    this.refreshTextImage();
  }
  getCharBoundaries(charIndex) {
    return this._field.getCharBoundaries(charIndex);
  }
  getCharIndexAtPoint(x, y) {
    return this._field.getCharIndexAtPoint(x, y);
  }
  getFirstCharInParagraph(charIndex) {
    return this._field.getFirstCharInParagraph(charIndex);
  }
  getImageReference(id) {
    return this._field.getImageReference(id);
  }
  getLineIndexAtPoint(x, y) {
    return this._field.getLineIndexAtPoint(x, y);
  }
  getLineIndexOfChar(charIndex) {
    return this._field.getLineIndexOfChar(charIndex);
  }
  getLineLength(lineIndex) {
    return this._field.getLineLength(lineIndex);
  }
  getLineMetrics(lineIndex) {
    return this._field.getLineMetrics(lineIndex);
  }
  getLineOffset(lineIndex) {
    return this._field.getLineOffset(lineIndex);
  }
  getLineText(lineIndex) {
    return this._field.getLineText(lineIndex);
  }
  getParagraphLength(charIndex) {
    return this._field.getParagraphLength(charIndex);
  }
  getTextFormat(beginIndex = -1, endIndex = -1) {
    return this._field.getTextFormat(beginIndex, endIndex);
  }
  replaceText(beginIndex, endIndex, newText) {
    this._field.replaceText(beginIndex, endIndex, newText);
    this.refreshTextImage();
  }
  setTextFormat(textFormat, beginIndex = -1, endIndex = -1) {
    if (beginIndex >= 0 && endIndex > beginIndex && endIndex < this._field.length) {
      this._field.setTextFormat(textFormat, beginIndex, endIndex);
      this.refreshTextImage();
    }
  }
  setTextMargins(margins) {
    if (margins !== this._margins) {
      this._margins.dispose();
      this._margins = new TextMargins(margins.left, margins.top, margins.right, margins.bottom, (textMargins) =>
        this.setTextMargins(textMargins),
      );
    }
    if (this._autoSize === TextFieldAutoSize.LEFT) {
      this._field.width = this._modelWidth - this._margins.left - this._margins.right;
    }
    this.refreshTextImage();
  }
  parseVariableSet(xml) {
    if (xml == null) return;
    let habboMap = new HabboMap();
    XMLVariableParser.parseVariableList(xml.children(), habboMap);
    this._drawing = true;
    for (let key of habboMap.getKeys()) {
      let setter = TextController.PROPERTY_SETTER_TABLE.get(key);
      setter?.(this, habboMap.getValue(key));
    }
    this._drawing = false;
  }
  set properties(pendingProperties) {
    if (this._field == null || this._margins == null) {
      this._pendingProperties = pendingProperties;
      return;
    }
    this._drawing = true;
    for (let property of pendingProperties) {
      let setter = TextController.PROPERTY_SETTER_TABLE.get(property.key);
      setter?.(this, property.value);
    }
    this._drawing = false;
    this._pendingProperties = null;
    super.properties = pendingProperties;
    this.refreshTextImage();
  }
  get properties() {
    let properties = super.properties;
    let style = TextStyleManager.getStyle(this._textStyleName) ?? new TextStyle();
    let defaultTextColor = Number(
      style.color != null ? style.color : this.getDefaultProperty(PropertyKeys.TEXT_COLOR).value,
    );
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
        this._field.textColor !== defaultTextColor,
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
  replaceNonRenderableCharacters(text) {
    let textFormat = this._field.getTextFormat();
    if (!textFormat || !textFormat.font) return text;
    let font;
    for (let candidateFont of TextController.ALL_FONTS)
      if (candidateFont.fontName.toLowerCase() === String(textFormat.font).toLowerCase()) {
        font = candidateFont;
      }
    if (font == null || font.hasGlyphs(text)) return text;
    let result = "";
    for (let i = 0; i < text.length; i++) {
      let char = text.charAt(i);
      if (
        !font.hasGlyphs(char) &&
        char !== "\r" &&
        char !==
          `
`
      ) {
        result +=
          TextController.REPLACE_RANDOM_CHARS[Math.floor(Math.random() * TextController.REPLACE_RANDOM_CHARS.length)];
      } else {
        result += char;
      }
    }
    return result;
  }
  onTextStyleChanged = __name((event) => {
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
    let textFormat = field.defaultTextFormat.clone();
    if (!style.color) {
      style.color = 0;
    }
    if (!explicitStyle.fontFamily) {
      textFormat.font = style.fontFamily;
    }
    if (!explicitStyle.fontSize) {
      textFormat.size = style.fontSize;
    }
    if (!explicitStyle.color) {
      textFormat.color = style.color;
    }
    if (!explicitStyle.fontWeight) {
      textFormat.bold = style.fontWeight === FontStyleName.BOLD ? true : null;
    }
    if (!explicitStyle.fontStyle) {
      textFormat.italic = style.fontStyle === FontStyleName.ITALIC ? true : null;
    }
    if (!explicitStyle.textDecoration) {
      textFormat.underline = style.textDecoration === TextStyle.UNDERLINE ? true : null;
    }
    if (!explicitStyle.textIndent) {
      textFormat.indent = style.textIndent;
    }
    if (!explicitStyle.leading) {
      textFormat.leading = style.leading;
    }
    if (!explicitStyle.kerning) {
      textFormat.kerning = style.kerning;
    }
    if (!explicitStyle.letterSpacing) {
      textFormat.letterSpacing = style.letterSpacing;
    }
    if (!explicitStyle.antiAliasType) {
      if (style.antiAliasType === AntiAliasType.NORMAL) {
        field.antiAliasType = AntiAliasType.NORMAL;
      } else {
        field.antiAliasType = AntiAliasType.ADVANCED;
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
      textFormat.bold = false;
    }
    if (!style.fontStyle && !explicitStyle.fontStyle) {
      textFormat.italic = false;
    }
    if (!style.textDecoration && !explicitStyle.textDecoration) {
      textFormat.underline = false;
    }
    if (!style.textIndent && !explicitStyle.textIndent) {
      textFormat.indent = 0;
    }
    if (!style.leading && !explicitStyle.leading) {
      textFormat.leading = 0;
    }
    if (!style.kerning && !explicitStyle.kerning) {
      textFormat.kerning = false;
    }
    if (!style.letterSpacing && !explicitStyle.letterSpacing) {
      textFormat.letterSpacing = 0;
    }
    if (!style.antiAliasType && !explicitStyle.antiAliasType) {
      field.antiAliasType = AntiAliasType.ADVANCED;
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
    field.setTextFormat(textFormat);
    field.embedFonts = FontEnum.isEmbeddedFont(textFormat.font ?? "");
    field.defaultTextFormat = textFormat;
    textController._defaultTextFormat = textFormat;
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
  static cloneTextFormat(textFormat) {
    let flashTextFormat = new FlashTextFormat(
      textFormat.font,
      textFormat.size,
      textFormat.color,
      textFormat.bold,
      textFormat.italic,
      textFormat.underline,
      textFormat.url,
      textFormat.target,
      textFormat.align,
      textFormat.leftMargin,
      textFormat.rightMargin,
      textFormat.indent,
      textFormat.leading,
    );
    flashTextFormat.kerning = textFormat.kerning;
    flashTextFormat.letterSpacing = textFormat.letterSpacing;
    return flashTextFormat;
  }
  static setAntiAliasType(textController, value) {
    let antiAliasType = value === AntiAliasType.NORMAL ? AntiAliasType.NORMAL : AntiAliasType.ADVANCED;
    textController._explicitStyle.antiAliasType = antiAliasType;
    textController._field.antiAliasType = antiAliasType;
    textController.refreshTextImage();
  }
  static setAlwaysShowSelection(textController, value) {
    textController._field.alwaysShowSelection = !!value;
  }
  static setTextBackground(textController, value) {
    textController.background = !!value;
  }
  static setTextBackgroundColor(textController, value) {
    textController.color = Number(value);
  }
  static setBorder(textController, value) {
    textController._field.border = !!value;
    textController.refreshTextImage();
  }
  static setBorderColor(textController, value) {
    textController._field.borderColor = Number(value);
    textController.refreshTextImage();
  }
  static setCondenseWhite(textController, value) {
    textController._field.condenseWhite = !!value;
    textController.refreshTextImage();
  }
  static setDefaultTextFormat(textController, textFormat) {
    if (textFormat instanceof FlashTextFormat) {
      textController._field.defaultTextFormat = textFormat;
      textController.refreshTextImage();
    }
  }
  static setEmbedFonts(textController, value) {
    textController._field.embedFonts = !!value;
  }
  static setGridFitType(textController, value) {
    textController._field.gridFitType = String(value);
    textController.refreshTextImage();
  }
  static setMaxChars(textController, value) {
    textController._field.maxChars = Number(value);
    textController.refreshTextImage();
  }
  static setMouseWheelEnabled(textController, value) {
    textController._field.mouseWheelEnabled = !!value;
  }
  static setMultiline(textController, value) {
    textController._field.multiline = !!value;
    textController.refreshTextImage();
  }
  static setRestrict(textController, value) {
    textController._field.restrict = value == null ? null : String(value);
  }
  static setSharpness(textController, value) {
    textController._field.sharpness = Number(value);
    textController.refreshTextImage();
    textController._explicitStyle.sharpness = Number(value);
  }
  static setTextColor(textController, value) {
    textController._field.textColor = Number(value);
    textController.refreshTextImage();
    textController._explicitStyle.color = Number(value);
  }
  static setThickness(textController, value) {
    textController._field.thickness = Number(value);
    textController.refreshTextImage();
    textController._explicitStyle.thickness = Number(value);
  }
  static setWordWrap(textController, value) {
    textController._field.wordWrap = !!value;
    textController.refreshTextImage();
  }
  static setOverflowReplace(textController, value) {
    textController._overFlowReplace = String(value ?? "");
    textController.refreshTextImage();
  }
  static setEtchingColor(textController, value) {
    textController._etchingColor = Number(value);
    textController.refreshTextImage();
    textController._explicitStyle.etchingColor = textController._etchingColor;
  }
  static setEtchingPosition(textController, value) {
    textController._etchingPosition = String(value);
    textController.refreshTextImage();
    textController._explicitStyle.etchingPosition = textController._etchingPosition;
  }
  dispatchScrolledEvent() {
    if (this._events != null) {
      let windowEvent = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_SCROLL, this, null);
      this._events.dispatchEvent(windowEvent);
      windowEvent.recycle();
    }
  }
  static setAutoSize(textController, value) {
    let autoSize = String(value);
    if (autoSize === textController._autoSize) return;
    textController._autoSize = autoSize;
    textController._field.autoSize =
      autoSize !== TextFieldAutoSize.NONE ? TextFieldAutoSize.LEFT : TextFieldAutoSize.NONE;
    let textFormat = textController.defaultTextFormat.clone();
    switch (autoSize) {
      case TextFieldAutoSize.CENTER:
        textFormat.align = TextFormatAlign.CENTER;
        break;
      case TextFieldAutoSize.RIGHT:
        textFormat.align = TextFormatAlign.RIGHT;
        break;
      default:
        textFormat.align = TextFormatAlign.LEFT;
    }
    textController.setTextFormat(TextController.cloneTextFormat(textFormat));
    textController.defaultTextFormat = textFormat;
    textController.refreshTextImage();
  }
  static setBold(textController, value) {
    let textFormat = textController.defaultTextFormat.clone();
    textFormat.bold = !!value;
    textController.setTextFormat(TextController.cloneTextFormat(textFormat));
    textController.defaultTextFormat = textFormat;
    textController._explicitStyle.fontWeight = TextStyle.BOLD;
  }
  static setFontFace(textController, value) {
    let textFormat = textController.defaultTextFormat.clone();
    textFormat.font = String(value);
    textController.setTextFormat(TextController.cloneTextFormat(textFormat));
    textController._field.embedFonts = FontEnum.isEmbeddedFont(String(value));
    textController.defaultTextFormat = textFormat;
    textController._explicitStyle.fontFamily = String(value);
  }
  static setFontSize(textController, value) {
    let textFormat = textController.defaultTextFormat.clone();
    textFormat.size = Number(value);
    textController.setTextFormat(TextController.cloneTextFormat(textFormat));
    textController.defaultTextFormat = textFormat;
    textController._explicitStyle.fontSize = Number(value);
  }
  static setHtmlText(textController, value) {
    if (value != null) {
      if (textController._localized) {
        textController.context?.removeLocalizationListener(
          textController._caption.slice(2, textController._caption.indexOf("}")),
          textController,
        );
        textController._localized = false;
      }
      textController._caption = String(value);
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
  static setItalic(textController, value) {
    let textFormat = textController.defaultTextFormat.clone();
    textFormat.italic = !!value;
    textController.setTextFormat(TextController.cloneTextFormat(textFormat));
    textController.defaultTextFormat = textFormat;
    textController._explicitStyle.fontStyle = value ? TextStyle.ITALIC : TextStyle.NORMAL;
  }
  static setKerning(textController, value) {
    let textFormat = textController.defaultTextFormat.clone();
    textFormat.kerning = !!value;
    let clonedFormat = TextController.cloneTextFormat(textFormat);
    clonedFormat.kerning = !!value;
    textController.setTextFormat(clonedFormat);
    textController.defaultTextFormat = textFormat;
    textController._explicitStyle.kerning = !!value;
  }
  static setTextMarginMap(textController, map) {
    let marginMap = map;
    if (textController._margins) {
      textController._margins.assign(
        Number(marginMap.left),
        Number(marginMap.top),
        Number(marginMap.right),
        Number(marginMap.bottom),
        (textMargins) => textController.setTextMargins(textMargins),
      );
    } else {
      textController._margins = new TextMargins(
        Number(marginMap.left),
        Number(marginMap.top),
        Number(marginMap.right),
        Number(marginMap.bottom),
        (textMargins) => textController.setTextMargins(textMargins),
      );
    }
    textController.refreshTextImage();
  }
  static setMarginLeft(textController, value) {
    if (textController._margins && textController._margins.left !== Number(value)) {
      textController.margins.left = Number(value);
    }
  }
  static setMarginTop(textController, value) {
    if (textController._margins && textController._margins.top !== Number(value)) {
      textController.margins.top = Number(value);
    }
  }
  static setMarginRight(textController, value) {
    if (textController._margins && textController._margins.right !== Number(value)) {
      textController.margins.right = Number(value);
    }
  }
  static setMarginBottom(textController, value) {
    if (textController._margins && textController._margins.bottom !== Number(value)) {
      textController.margins.bottom = Number(value);
    }
  }
  static setMaxLines(textController, value) {
    textController._maxLines = Number(value);
    textController.refreshTextImage();
  }
  static setLeading(textController, value) {
    let textFormat = textController.defaultTextFormat.clone();
    textFormat.leading = Number(value);
    let clonedFormat = TextController.cloneTextFormat(textFormat);
    clonedFormat.leading = Number(value);
    textController.setTextFormat(clonedFormat);
    textController.defaultTextFormat = textFormat;
    textController._explicitStyle.leading = Number(value);
  }
  static setSpacing(textController, value) {
    let textFormat = textController.defaultTextFormat.clone();
    textFormat.letterSpacing = Number(value);
    let clonedFormat = TextController.cloneTextFormat(textFormat);
    clonedFormat.letterSpacing = Number(value);
    textController.setTextFormat(clonedFormat);
    textController.defaultTextFormat = textFormat;
    textController._explicitStyle.letterSpacing = Number(value);
  }
  static setTextStyle(textController, textStyle) {
    if (!(textStyle instanceof TextStyle)) return;
    let matchingStyle = TextStyleManager.getStyle(textStyle.name);
    if (matchingStyle && !matchingStyle.equals(textStyle)) {
      matchingStyle = TextStyleManager.findMatchingTextStyle(textStyle.toString()) ?? null;
    }
    if (matchingStyle) {
      textController._textStyleName = matchingStyle.name;
      TextController.setTextFormatting(textController);
      textController.refreshTextImage();
    }
  }
  static setTextStyleString(textController, value) {
    let styleString = String(value);
    let style = TextStyleManager.getStyle(styleString) ?? TextStyleManager.findMatchingTextStyle(styleString) ?? null;
    if (style) {
      textController._textStyleName = style.name;
      TextController.setTextFormatting(textController);
      textController.refreshTextImage();
    } else {
      style = TextStyleManager.parseCSS(styleString)[0];
      if (style) {
        if (!TextStyleManager.getStyle(style.name)) {
          TextStyleManager.setStyle(style.name, style);
        }
        TextController.setTextStyle(textController, style);
      }
    }
    if (textController._autoSize === TextFieldAutoSize.CENTER) {
      let flashTextFormat = new FlashTextFormat();
      flashTextFormat.align = TextFormatAlign.CENTER;
      textController._field.setTextFormat(flashTextFormat);
    }
  }
  static setUnderline(textController, value) {
    let textFormat = textController.defaultTextFormat.clone();
    textFormat.underline = !!value;
    textController.setTextFormat(TextController.cloneTextFormat(textFormat));
    textController.defaultTextFormat = textFormat;
    textController._explicitStyle.textDecoration = value ? TextStyle.UNDERLINE : TextStyle.NONE;
  }
};
