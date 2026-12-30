var TextField = class TextField extends DisplayObject {
  static {
    __name(this, "TextField");
  }
  _isKeyboardFocusable = true;
  static defaultStageQuality = "high";
  static LOG_FONT_METRICS = false;
  static _hoveredField = null;
  static SUPERSAMPLE_SCALE = 2;
  static CALIBRATION_SUPERSAMPLE_SCALE = 6;
  static _verticalCalibration = new TextVerticalCalibration();
  static DEFAULT_FONT_FAMILY = "Arial";
  static DEFAULT_FONT_SIZE = 12;
  static GUTTER_TOP = 2;
  static GUTTER_RIGHT = 1;
  static GUTTER_BOTTOM = 1;
  static GUTTER_LEFT = 2;
  static SURFACE_EXTRA_HEIGHT = 3;
  static EMPTY_FIELD_MIN_SIZE = 4;
  static EMPTY_INPUT_MIN_WIDTH = 8;
  static PIXI_TEXT_PADDING = 0;
  static INPUT_CARET_MARGIN = 2;
  static UNDERLINE_EXTRA_WIDTH = 1;
  static WORD_SEPARATOR_PATTERN = /[~%&!\\;:"',<>?#\s.\-()=\[\]{}\^_]/;
  static TEXT_WIDTH_CACHE_LIMIT = 4096;
  static _measureCanvas = createCanvasSurface(1, 1);
  static _measureContext = getCanvasContext2d(TextField._measureCanvas);
  _pixiText;
  _surfaceSprite;
  _underlineGraphics;
  _selectionGraphics;
  _contentMask;
  _selectionMask;
  _pixelFontRenderer = new PixelFontRenderer();
  _text = "";
  _appliedTextFormat = null;
  _htmlText = "";
  _htmlHasFormatting = false;
  _inlineImages = new InlineTextImages(() => {
    this.invalidateTextLayout();
    this.updateStyle();
    this.dispatchEvent(new FlashEvent(FlashEvent.SCROLL));
  });
  allowedImageHosts = [];
  _htmlRuns = null;
  _linkRanges = [];
  _textColor = null;
  _fieldWidth = 100;
  _fieldHeight = 20;
  _selectionBeginIndex = 0;
  _selectionEndIndex = 0;
  _caretIndex = 0;
  _selectionAnchorIndex = 0;
  _selectionFocusIndex = 0;
  _preferredCaretX = 0;
  _hasFocus = false;
  _dragSelecting = false;
  _dragSelectionUnit = "character";
  _dragAnchorRange = null;
  _appliedCursor = MouseCursor.AUTO;
  _lastMetricsLogKey = null;
  _caretVisible = false;
  _caretBlinkTime = 0;
  _caretResetTime = 0;
  _stageDragActive = false;
  _listenedStage = null;
  _textSurfaceCanvas = createCanvasSurface(1, 1);
  _surfaceContext = this._textSurfaceCanvas != null ? getCanvasContext2d(this._textSurfaceCanvas) : null;
  _textSurfaceTexture;
  _surfaceRenderPending = false;
  _fieldDisposed = false;
  _renderColorTransform = null;
  _clippedSurfaceTexture = null;
  _richLayoutCache = null;
  _richLayoutCacheKey = null;
  _plainLayoutCache = null;
  _plainLayoutCacheState = null;
  _textWidthCache = new Map();
  _visibleClipRect = null;
  _lastMaskWorldX = Number.NaN;
  _lastMaskWorldY = Number.NaN;
  _scrollH = 0;
  _scrollV = 1;
  type = TextFieldType.DYNAMIC;
  _editable = true;
  selectable = true;
  multiline = false;
  _wordWrap = false;
  _autoSize = TextFieldAutoSize.NONE;
  antiAliasType = "advanced";
  gridFitType = "pixel";
  sharpness = 0;
  thickness = 0;
  embedFonts = false;
  border = false;
  borderColor = 0;
  maxChars = 0;
  background = false;
  backgroundColor = 16777215;
  mouseWheelEnabled = true;
  alwaysShowSelection = false;
  condenseWhite = false;
  restrict = null;
  inputTextFilter = null;
  displayAsPassword = false;
  keepsFocusOnOutsideClick = false;
  nativeInputMode = "overlay";
  _styleSheet = null;
  defaultTextFormat = new FlashTextFormat(TextField.DEFAULT_FONT_FAMILY, TextField.DEFAULT_FONT_SIZE, 0);
  constructor() {
    let pixiText = new PixiText({ text: "", resolution: 1, roundPixels: true });
    super();
    let texture =
      this._textSurfaceCanvas != null
        ? Texture.from({ resource: this._textSurfaceCanvas, autoGarbageCollect: true }, true)
        : Texture.EMPTY;
    texture.dynamic = true;
    let sprite = new Sprite(texture);
    let graphics = new Graphics();
    let selectionGraphics = new Graphics();
    let contentMask = new Graphics();
    let selectionMask = new Graphics();
    this._pixiText = pixiText;
    this._surfaceSprite = sprite;
    this._underlineGraphics = graphics;
    this._selectionGraphics = selectionGraphics;
    this._contentMask = contentMask;
    this._selectionMask = selectionMask;
    this._textSurfaceTexture = texture;
    this.getPixiContainer().addChild(this._pixiText);
    this.getPixiContainer().addChild(this._surfaceSprite);
    this.getPixiContainer().addChild(this._underlineGraphics);
    this.getPixiContainer().addChild(this._selectionGraphics);
    this.getPixiContainer().addChild(this._contentMask);
    this.getPixiContainer().addChild(this._selectionMask);
    this._pixiText.mask = this._contentMask;
    this._surfaceSprite.mask = this._contentMask;
    this._underlineGraphics.mask = this._contentMask;
    this._selectionGraphics.mask = this._selectionMask;
    this._pixiText.resolution = 1;
    this._pixiText.roundPixels = true;
    let textureStyle = this._pixiText.textureStyle;
    if (textureStyle != null) {
      textureStyle.scaleMode = "nearest";
    }
    let pixiText2 = this._pixiText;
    pixiText2.eventMode = "none";
    pixiText2.cursor = "default";
    let surfaceSprite = this._surfaceSprite;
    surfaceSprite.eventMode = "none";
    surfaceSprite.cursor = "default";
    surfaceSprite.roundPixels = true;
    let underlineGraphics = this._underlineGraphics;
    underlineGraphics.eventMode = "none";
    underlineGraphics.cursor = "default";
    let pixiContainer = this.getPixiContainer();
    pixiContainer.eventMode = "static";
    pixiContainer.cursor = "default";
    pixiContainer.on?.("pointertap", this.onPointerTap);
    pixiContainer.on?.("pointerdown", this.onPointerDown);
    pixiContainer.on?.("pointermove", this.onPointerMove);
    pixiContainer.on?.("pointerup", this.onPointerUp);
    pixiContainer.on?.("pointerupoutside", this.onPointerUp);
    pixiContainer.on?.("pointerover", this.onPointerOver);
    pixiContainer.on?.("pointerout", this.onPointerOut);
    pixiContainer.on?.("dblclick", this.onPointerDoubleClick);
    pixiContainer.on?.("added", this.onAddedToPixiParent);
    this.addEventListener(FlashFocusEvent.FOCUS_IN, this.onFocusIn);
    this.addEventListener(FlashFocusEvent.FOCUS_OUT, this.onFocusOut);
    this.addEventListener(FlashEvent.ENTER_FRAME, this.onEnterFrame);
    this.addEventListener(FlashMouseEvent.MOUSE_DOWN, this.onMouseDown);
    this.addEventListener(FlashMouseEvent.MOUSE_MOVE, this.onMouseMove);
    this.addEventListener(FlashMouseEvent.MOUSE_UP, this.onMouseUp);
    this.addEventListener(FlashMouseEvent.DOUBLE_CLICK, this.onFieldDoubleClick);
    this._surfaceSprite.visible = false;
    this._fieldWidth = Math.max(1, this._pixiText.width || 100);
    this._fieldHeight = Math.max(1, this._pixiText.height || 20);
    this.resetCaretBlink();
    this.updateStyle();
  }
  usesPointerEventBinding() {
    return false;
  }
  dispose() {
    if (!this._fieldDisposed) {
      this._fieldDisposed = true;
      this._inlineImages.clear();
      this.releaseCursor();
      if (this._listenedStage?.focus === this) {
        this._listenedStage.focus = null;
      }
      this.parent?.removeChild(this);
      this.stage = null;
      this.mask = null;
      this.scrollRect = null;
      this.getPixiContainer().destroy({ children: true });
      this._clippedSurfaceTexture?.destroy(false);
      this._clippedSurfaceTexture = null;
      if (this._textSurfaceTexture !== Texture.EMPTY) {
        this._textSurfaceTexture.destroy(true);
      }
      this._textSurfaceTexture = Texture.EMPTY;
      if (this._textSurfaceCanvas != null) {
        this._textSurfaceCanvas.width = 1;
        this._textSurfaceCanvas.height = 1;
      }
      this._textSurfaceCanvas = null;
      this._surfaceContext = null;
    }
  }
  clearInlineImages() {
    this._inlineImages.clear();
    this.invalidateTextLayout();
  }
  isSurfaceRendered() {
    return this.needsSurfaceRendering();
  }
  setVisibleClipRect(rect) {
    let clipRect =
      rect == null
        ? null
        : new FlashRectangle(Math.trunc(rect.x), Math.trunc(rect.y), Math.trunc(rect.width), Math.trunc(rect.height));
    if (!this.rectanglesEqual(this._visibleClipRect, clipRect)) {
      this._visibleClipRect = clipRect;
      if (this.needsSurfaceRendering()) {
        this.renderTextSurface();
        this.updateChrome();
      }
    }
  }
  applyMaskTarget(maskTarget) {
    this._surfaceSprite.mask = this._contentMask;
    this._underlineGraphics.mask = this._contentMask;
    this.getPixiContainer().mask = maskTarget;
  }
  get text() {
    return this._text;
  }
  set text(text) {
    let previousScroll = this.captureScrollExtents();
    this._appliedTextFormat = null;
    this._inlineImages.clear();
    this._htmlText = "";
    this._htmlHasFormatting = false;
    this._htmlRuns = null;
    this._linkRanges = [];
    this.setHtmlPlainText(text, previousScroll);
  }
  get htmlText() {
    return this._htmlText;
  }
  set htmlText(htmlText) {
    let previousScroll = this.captureScrollExtents();
    this._appliedTextFormat = null;
    this._htmlText = htmlText ?? "";
    let parsed = HtmlTextParser.parseHtmlText(this._htmlText, this._styleSheet);
    this._linkRanges = parsed.linkRanges;
    this._htmlRuns = parsed.runs;
    this._htmlHasFormatting = parsed.hasFormatting;
    this._inlineImages.set(parsed.images, this.allowedImageHosts);
    this.setHtmlPlainText(parsed.text, previousScroll);
  }
  get styleSheet() {
    return this._styleSheet;
  }
  set styleSheet(styleSheet) {
    if (this._styleSheet !== styleSheet) {
      this._styleSheet = styleSheet;
      this.invalidateTextLayout();
      this.updateStyle();
    }
  }
  get stage() {
    return super.stage;
  }
  set stage(listenedStage) {
    if (super.stage !== listenedStage) {
      this.releaseCursor();
      this.removeStageListeners(this._listenedStage);
      this._dragSelecting = false;
      this._stageDragActive = false;
      super.stage = listenedStage;
      this._listenedStage = listenedStage;
      this.addStageListeners(listenedStage);
    }
  }
  get width() {
    return this.usesRichLayout()
      ? this.wordWrap && this._fieldWidth > 0
        ? this._fieldWidth
        : this.autoSize === TextFieldAutoSize.NONE
          ? this._fieldWidth
          : this.getRichLayout().width
      : this.wordWrap && this._fieldWidth > 0
        ? this._fieldWidth
        : this.autoSize === TextFieldAutoSize.NONE
          ? this._fieldWidth
          : this.getPlainLayout().width;
  }
  set width(width) {
    this._fieldWidth = Math.max(0, width);
    this.invalidateTextLayout();
    this.updateStyle();
  }
  get height() {
    return this.usesRichLayout()
      ? this.autoSize === TextFieldAutoSize.NONE
        ? this._fieldHeight
        : this.getRichLayout().height
      : this.autoSize === TextFieldAutoSize.NONE
        ? this._fieldHeight
        : this.getPlainLayout().height;
  }
  set height(height) {
    if (this.autoSize === TextFieldAutoSize.NONE) {
      this._fieldHeight = Math.max(0, height);
      this.invalidateTextLayout();
      this.updateStyle();
    }
  }
  get wordWrap() {
    return this._wordWrap;
  }
  set wordWrap(wordWrap) {
    if (this._wordWrap !== wordWrap) {
      this._wordWrap = wordWrap;
      this.invalidateTextLayout();
      if (wordWrap && this._scrollH > 0) {
        this.scrollH = 0;
      } else {
        this.updateStyle();
      }
    }
  }
  get autoSize() {
    return this._autoSize;
  }
  set autoSize(autoSize) {
    if (this._autoSize === autoSize) return;
    let previousAutoSize = this._autoSize;
    let previousWidth = previousAutoSize === TextFieldAutoSize.NONE ? this._fieldWidth : this.width;
    let previousHeight = previousAutoSize === TextFieldAutoSize.NONE ? this._fieldHeight : this.height;
    this._autoSize = autoSize;
    if (autoSize === TextFieldAutoSize.NONE && previousAutoSize !== TextFieldAutoSize.NONE) {
      this._fieldWidth = previousWidth;
      this._fieldHeight = previousHeight;
    }
    this.invalidateTextLayout();
    this.updateStyle();
  }
  get textColor() {
    return this._textColor ?? (typeof this.activeTextFormat.color == "number" ? this.activeTextFormat.color : 0);
  }
  set textColor(textColor) {
    this._textColor = textColor;
    this.updateStyle();
  }
  get textWidth() {
    return this.usesRichLayout()
      ? Math.max(0, this.getRichLayout().textWidth)
      : Math.max(0, this.getPlainLayout().textWidth);
  }
  get textHeight() {
    return this.usesRichLayout()
      ? Math.max(0, this.getRichLayout().textHeight)
      : Math.max(0, this.getPlainLayout().textHeight);
  }
  get scrollH() {
    return this._scrollH;
  }
  set scrollH(scrollH) {
    let clampedScrollH = Math.max(0, Math.min(Math.trunc(scrollH), this.maxScrollH));
    if (this._scrollH !== clampedScrollH) {
      this._scrollH = clampedScrollH;
      this.resetCaretBlink();
      this.updateStyle();
      this.dispatchEvent(new FlashEvent(FlashEvent.SCROLL));
    }
  }
  get scrollV() {
    return this._scrollV;
  }
  set scrollV(scrollV) {
    let clampedScrollV = Math.max(1, Math.min(Math.trunc(scrollV), this.maxScrollV));
    if (this._scrollV !== clampedScrollV) {
      this._scrollV = clampedScrollV;
      this.resetCaretBlink();
      this.updateStyle();
      this.dispatchEvent(new FlashEvent(FlashEvent.SCROLL));
    }
  }
  get length() {
    return this._text.length;
  }
  get numLines() {
    return this.getLayoutLines().length;
  }
  get bottomScrollV() {
    return this.getScrollWindow().bottomScrollV;
  }
  get maxScrollH() {
    if (this.wordWrap) return 0;
    let viewWidth = Math.max(1, this.width - (TextField.GUTTER_LEFT + this.getRightGutter()));
    let overflow = Math.max(0, this.textWidth - viewWidth);
    return Math.ceil(overflow);
  }
  get maxScrollV() {
    return this.getScrollWindow().maxScrollV;
  }
  get selectionBeginIndex() {
    return this._selectionBeginIndex;
  }
  get selectionEndIndex() {
    return this._selectionEndIndex;
  }
  get caretIndex() {
    return this._caretIndex;
  }
  set caretIndex(caretIndex) {
    this.setCaretIndex(caretIndex);
  }
  get editable() {
    return this._editable;
  }
  set editable(editable) {
    this._editable = editable;
  }
  canEditSelection() {
    return this.isInputField() && this.selectable && this._editable;
  }
  replaceRangeWithText() {
    return this.selectable && this.isMouseInteractive();
  }
  replaceSelectionRange(beginIndex, endIndex, text) {
    return this.canEditSelection()
      ? (this.setSelection(beginIndex, endIndex), text.length > 0 ? this.insertText(text) : this.deleteSelectedText())
      : false;
  }
  appendText(text) {
    this.text = this._text + text;
  }
  replaceText(beginIndex, endIndex, newText) {
    let clampedBegin = Math.max(0, beginIndex);
    let clampedEnd = Math.max(clampedBegin, endIndex);
    this.text = this._text.slice(0, clampedBegin) + newText + this._text.slice(clampedEnd);
  }
  getTextFormat(beginIndex = -1, endIndex = -1) {
    return this.activeTextFormat.clone();
  }
  get activeTextFormat() {
    return this._appliedTextFormat ?? this.defaultTextFormat;
  }
  setTextFormat(textFormat, beginIndex = -1, endIndex = -1) {
    if (this.length) {
      this._appliedTextFormat = this.activeTextFormat.withChanges(textFormat);
      this.invalidateTextLayout();
      this.updateStyle();
    }
  }
  setSelection(beginIndex, endIndex) {
    this._selectionBeginIndex = Math.max(0, Math.min(beginIndex, this.length));
    this._selectionEndIndex = Math.max(this._selectionBeginIndex, Math.min(endIndex, this.length));
    this._selectionAnchorIndex = this._selectionBeginIndex;
    this._selectionFocusIndex = this._selectionEndIndex;
    this._caretIndex = this._selectionEndIndex;
    this.resetCaretBlink();
    this.ensureCaretVisible();
    this.updateChrome();
  }
  setCaretIndex(index, keepSelection = false) {
    let clampedIndex = Math.max(0, Math.min(Math.trunc(index), this.length));
    this._caretIndex = clampedIndex;
    if (!keepSelection) {
      this._selectionAnchorIndex = clampedIndex;
      this._selectionFocusIndex = clampedIndex;
      this._selectionBeginIndex = clampedIndex;
      this._selectionEndIndex = clampedIndex;
    }
    this.resetCaretBlink();
    this.ensureCaretVisible();
    this.updateChrome();
  }
  setSelectionRange(anchorIndex, focusIndex) {
    let clampedAnchorIndex = Math.max(0, Math.min(Math.trunc(anchorIndex), this.length));
    let clampedFocusIndex = Math.max(0, Math.min(Math.trunc(focusIndex), this.length));
    this._selectionAnchorIndex = clampedAnchorIndex;
    this._selectionFocusIndex = clampedFocusIndex;
    this._selectionBeginIndex = Math.min(clampedAnchorIndex, clampedFocusIndex);
    this._selectionEndIndex = Math.max(clampedAnchorIndex, clampedFocusIndex);
    this._caretIndex = clampedFocusIndex;
    this.resetCaretBlink();
    this.ensureCaretVisible();
    this.updateChrome();
  }
  collapseSelectionToCaret() {
    this.setSelectionRange(this._caretIndex, this._caretIndex);
    this.updateChrome();
  }
  hasSelectedText() {
    return this._selectionBeginIndex !== this._selectionEndIndex;
  }
  getSelectedText() {
    return this.hasSelectedText() ? this._text.slice(this._selectionBeginIndex, this._selectionEndIndex) : "";
  }
  isInputField() {
    return this.type === TextFieldType.INPUT;
  }
  isEditableInput() {
    return this.isInputField() && this._editable;
  }
  sanitizeInputText(text) {
    let sanitized = text ?? "";
    if (!this.multiline) {
      sanitized = sanitized.replace(/[\r\n]+/g, "");
    }
    if (this.restrict != null && this.restrict.length > 0) {
      let regExp = new RegExp(`[^${this.restrict}]`, "g");
      sanitized = sanitized.replace(regExp, "");
    }
    return sanitized;
  }
  replaceSelectedText(requestedText) {
    let sanitized = this.sanitizeInputText(requestedText);
    let selectionBeginIndex = this._selectionBeginIndex;
    let selectionEndIndex = this._selectionEndIndex;
    let text = this._text;
    let newText = text.slice(0, selectionBeginIndex) + sanitized + text.slice(selectionEndIndex);
    if (this.maxChars > 0 && newText.length > this.maxChars) {
      let remaining = Math.max(0, this.maxChars - (text.length - (selectionEndIndex - selectionBeginIndex)));
      if (remaining <= 0) return false;
      let truncated = sanitized.slice(0, remaining);
      let filtered = this.inputTextFilter?.(truncated) ?? truncated;
      return filtered.length > 0 && this.replaceSelectedText(filtered);
    }
    return this.inputTextFilter != null && this.inputTextFilter(newText) !== newText
      ? false
      : newText === text
        ? (this.setCaretIndex(selectionBeginIndex + sanitized.length), false)
        : ((this._text = newText),
          this._inlineImages.clear(),
          (this._htmlText = ""),
          (this._htmlHasFormatting = false),
          (this._htmlRuns = null),
          (this._linkRanges = []),
          this.invalidateTextLayout(),
          (this._selectionBeginIndex = selectionBeginIndex + sanitized.length),
          (this._selectionEndIndex = this._selectionBeginIndex),
          (this._selectionAnchorIndex = this._selectionBeginIndex),
          (this._selectionFocusIndex = this._selectionEndIndex),
          (this._caretIndex = this._selectionEndIndex),
          this.resetCaretBlink(),
          this.updateStyle(),
          this.dispatchEvent(new FlashEvent(FlashEvent.CHANGE)),
          this.ensureCaretVisible(),
          this.updateChrome(),
          true);
  }
  insertText(text) {
    if (!this.isEditableInput()) return false;
    let sanitized = this.sanitizeInputText(this.inputTextFilter?.(text) ?? text);
    if (sanitized.length === 0) return false;
    let flashTextEvent = new FlashTextEvent(FlashTextEvent.TEXT_INPUT, true, true, sanitized);
    return !this.dispatchEvent(flashTextEvent) || flashTextEvent.isDefaultPrevented()
      ? false
      : this.replaceSelectedText(flashTextEvent.text);
  }
  deleteSelectedText() {
    if (!this.hasSelectedText()) return false;
    let remainingText = this._text.slice(0, this._selectionBeginIndex) + this._text.slice(this._selectionEndIndex);
    let filteredText = this.inputTextFilter?.(remainingText) ?? remainingText;
    let caretIndex = this._selectionBeginIndex;
    if (filteredText !== remainingText)
      for (
        caretIndex = 0;
        caretIndex < this._selectionBeginIndex &&
        caretIndex < filteredText.length &&
        remainingText[caretIndex] === filteredText[caretIndex];
      )
        caretIndex++;
    this._text = filteredText;
    this._inlineImages.clear();
    this._htmlText = "";
    this._htmlHasFormatting = false;
    this._htmlRuns = null;
    this._linkRanges = [];
    this.invalidateTextLayout();
    this._caretIndex = caretIndex;
    this._selectionBeginIndex = caretIndex;
    this._selectionEndIndex = caretIndex;
    this._selectionAnchorIndex = caretIndex;
    this._selectionFocusIndex = caretIndex;
    this.resetCaretBlink();
    this.updateStyle();
    this.dispatchEvent(new FlashEvent(FlashEvent.CHANGE));
    this.ensureCaretVisible();
    this.updateChrome();
    return true;
  }
  moveCaretTo(index, extendSelection = false) {
    let clampedIndex = Math.max(0, Math.min(Math.trunc(index), this.length));
    if (extendSelection) {
      this.setSelectionRange(this._selectionAnchorIndex, clampedIndex);
      return;
    }
    this.setCaretIndex(clampedIndex);
  }
  dispatchEvent(event) {
    let dispatched = super.dispatchEvent(event);
    if (!(
      !(event instanceof FlashKeyboardEvent) ||
      event.target !== this ||
      event.isDefaultPrevented() ||
      event.handledByNativeInput
    )) {
      if (event.type === FlashKeyboardEvent.KEY_DOWN) {
        this.handleKeyDown(event);
      }
    }
    return dispatched;
  }
  getLinkAtPoint(x, y) {
    if (this._linkRanges.length === 0) return null;
    let charIndexAtPoint = this.getCharIndexAtPoint(x, y);
    if (charIndexAtPoint < 0) return null;
    for (let linkRange of this._linkRanges)
      if (charIndexAtPoint >= linkRange.start && charIndexAtPoint < linkRange.end) return linkRange.href;
    return null;
  }
  onFocusIn = __name((event) => {
    this._hasFocus = true;
    this.resetCaretBlink();
    this.ensureCaretVisible();
    this.updateStyle();
  }, "onFocusIn");
  onFocusOut = __name((event) => {
    this._hasFocus = false;
    this._dragSelecting = false;
    this._stageDragActive = false;
    this._caretVisible = false;
    this.updateStyle();
  }, "onFocusOut");
  onEnterFrame = __name((event) => {
    this.refreshMasksOnMove();
    if (TextField._hoveredField === this && !this.isMouseInteractive()) {
      this.releaseCursor();
    }
    if (!this._hasFocus || (!this.selectable && !this.isEditableInput())) return;
    let now = Date.now();
    let caretVisible =
      now - this._caretResetTime < 500
        ? true
        : now - this._caretBlinkTime < 500
          ? this._caretVisible
          : !this._caretVisible;
    if (caretVisible !== this._caretVisible) {
      this._caretVisible = caretVisible;
      this._caretBlinkTime = now;
      this.drawSelectionAndCaret();
      return;
    }
  }, "onEnterFrame");
  handleKeyDown(event) {
    if (!this.isInputField() && !this.selectable) return;
    this.resetCaretBlink();
    if (event.shortcutModifierKey)
      switch (event.keyCode) {
        case 65:
          if (this.selectable) {
            this.setSelectionRange(0, this.length);
          }
          return;
        case 67:
          if (this.hasSelectedText()) {
            System.setClipboard(this.getSelectedText());
          }
          return;
        case 88:
          if (this.isEditableInput() && this.hasSelectedText()) {
            System.setClipboard(this.getSelectedText());
            this.deleteSelectedText();
          }
          return;
        case 86:
          if (!event.forwardedFromDom && this.isEditableInput()) {
            this.pasteFromClipboard();
          }
          return;
      }
    switch (event.keyCode) {
      case 9:
        event.preventDefault();
        this.stage?.moveFocusToNextTextField(this, event.shiftKey);
        return;
      case 8:
        if (this.isEditableInput() && !this.deleteSelectedText() && this._caretIndex > 0) {
          this.setSelectionRange(
            event.ctrlKey ? this.previousWordBoundary(this._caretIndex) : this._caretIndex - 1,
            this._caretIndex,
          );
          this.deleteSelectedText();
        }
        return;
      case 46:
        if (this.isEditableInput() && !this.deleteSelectedText() && this._caretIndex < this.length) {
          this.setSelectionRange(this._caretIndex, this._caretIndex + 1);
          this.deleteSelectedText();
        }
        return;
      case 37:
        this.moveCaretTo(
          event.ctrlKey ? this.previousWordBoundary(this._caretIndex) : this.previousCaretIndex(this._caretIndex),
          event.shiftKey,
        );
        return;
      case 39:
        this.moveCaretTo(
          event.ctrlKey ? this.nextWordBoundary(this._caretIndex) : this.nextCaretIndex(this._caretIndex),
          event.shiftKey,
        );
        return;
      case 36:
        this.moveCaretTo(this.getLineStartIndex(this._caretIndex), event.shiftKey);
        return;
      case 35:
        this.moveCaretTo(this.getLineEndIndex(this._caretIndex), event.shiftKey);
        return;
      case 38:
        if (this.multiline || this.wordWrap) {
          this.moveCaretTo(this.getIndexOneLineUp(this._caretIndex), event.shiftKey);
        }
        return;
      case 40:
        if (this.multiline || this.wordWrap) {
          this.moveCaretTo(this.getIndexOneLineDown(this._caretIndex), event.shiftKey);
        }
        return;
      case 13:
        if (this.isEditableInput() && this.multiline) {
          this.insertText(`
`);
        }
        return;
      default:
        break;
    }
    if (!this.isEditableInput()) return;
    let char = event.charCode > 0 ? String.fromCharCode(event.charCode) : "";
    if (char.length === 1) {
      this.insertText(char);
    }
  }
  onMouseDown = __name((event) => {
    if (!this.replaceRangeWithText()) return;
    let localMousePoint = this.getLocalMousePoint(event);
    this.resetCaretBlink();
    this.requestStageFocus();
    let caretIndexAtPoint = this.getCaretIndexAtPoint(localMousePoint.x, localMousePoint.y);
    let eventClickCount = this.getEventClickCount(event);
    this._dragSelecting = true;
    this._stageDragActive = this.stage != null;
    this._dragSelectionUnit = "character";
    this._dragAnchorRange = null;
    if (event.shiftKey) {
      this.setSelectionRange(this._selectionAnchorIndex, caretIndexAtPoint);
      return;
    }
    if (eventClickCount >= 3) {
      let lineRangeAtPoint = this.getLineRangeAtPoint(localMousePoint.x, localMousePoint.y);
      this._dragSelectionUnit = "line";
      this._dragAnchorRange = lineRangeAtPoint;
      this.setSelectionRange(lineRangeAtPoint.start, lineRangeAtPoint.end);
      return;
    }
    if (eventClickCount === 2) {
      let wordRangeAtPoint = this.getWordRangeAtPoint(localMousePoint.x, localMousePoint.y);
      this._dragSelectionUnit = "word";
      this._dragAnchorRange = wordRangeAtPoint;
      this.setSelectionRange(wordRangeAtPoint.start, wordRangeAtPoint.end);
      return;
    }
    this.setSelectionRange(caretIndexAtPoint, caretIndexAtPoint);
  }, "onMouseDown");
  onMouseMove = __name((event) => {
    if (!this._dragSelecting || !this.selectable || !this.isMouseInteractive()) return;
    let localMousePoint = this.getLocalMousePoint(event);
    this.resetCaretBlink();
    if (this._dragSelectionUnit === "word" && this._dragAnchorRange != null) {
      this.extendWordSelectionTo(localMousePoint.x, localMousePoint.y);
      return;
    }
    if (this._dragSelectionUnit === "line" && this._dragAnchorRange != null) {
      this.extendLineSelectionTo(localMousePoint.x, localMousePoint.y);
      return;
    }
    this.setSelectionRange(this._selectionAnchorIndex, this.getCaretIndexAtPoint(localMousePoint.x, localMousePoint.y));
  }, "onMouseMove");
  onMouseUp = __name((event) => {
    this._dragSelecting = false;
    this._stageDragActive = false;
    this._dragSelectionUnit = "character";
    this._dragAnchorRange = null;
    this.resetCaretBlink();
  }, "onMouseUp");
  onFieldDoubleClick = __name((event) => {
    if (!this.selectable || !this.isMouseInteractive() || event.clickCount >= 2) return;
    let localMousePoint = this.getLocalMousePoint(event);
    this.requestStageFocus();
    this.selectWordAtPoint(localMousePoint.x, localMousePoint.y);
  }, "onFieldDoubleClick");
  onPointerOver = __name((event) => {
    if (this.isMouseInteractive()) {
      TextField._hoveredField = this;
      this.updateCursor();
    }
  }, "onPointerOver");
  onPointerOut = __name((event) => {
    this.releaseCursor();
  }, "onPointerOut");
  onStageMouseDownOverField = __name((event) => {
    if (this.isStageEventOverField(event)) {
      this._stageDragActive = true;
      this.onMouseDown(this.createLocalMouseEvent(FlashMouseEvent.MOUSE_DOWN, event, true));
    }
  }, "onStageMouseDownOverField");
  onStageMouseMoveWhileDragging = __name((event) => {
    if (this._stageDragActive) {
      this.onMouseMove(this.createLocalMouseEvent(FlashMouseEvent.MOUSE_MOVE, event, true));
    }
  }, "onStageMouseMoveWhileDragging");
  onStageMouseUp = __name((event) => {
    if (this._stageDragActive) {
      this._stageDragActive = false;
      this.onMouseUp(this.createLocalMouseEvent(FlashMouseEvent.MOUSE_UP, event, false));
    }
  }, "onStageMouseUp");
  onStageDoubleClick = __name((event) => {
    if (this.isStageEventOverField(event)) {
      this.onFieldDoubleClick(this.createLocalMouseEvent(FlashMouseEvent.DOUBLE_CLICK, event, false));
    }
  }, "onStageDoubleClick");
  onPointerDown = __name((event) => {
    if (!TextField.isPrimaryPointerButton(event)) return;
    let pointerGlobalPosition = TextField.getPointerGlobalPosition(event);
    if (pointerGlobalPosition == null) return;
    let localPoint = this.getPixiContainer().toLocal(pointerGlobalPosition);
    this.onMouseDown(
      new FlashMouseEvent(
        FlashMouseEvent.MOUSE_DOWN,
        false,
        false,
        localPoint.x,
        localPoint.y,
        null,
        false,
        false,
        false,
        true,
        0,
        pointerGlobalPosition.x,
        pointerGlobalPosition.y,
        TextField.getPointerClickCount(event),
      ),
    );
  }, "onPointerDown");
  onPointerMove = __name((event) => {
    let pointerGlobalPosition = TextField.getPointerGlobalPosition(event);
    if (pointerGlobalPosition == null) return;
    let localPoint = this.getPixiContainer().toLocal(pointerGlobalPosition);
    this.onMouseMove(
      new FlashMouseEvent(
        FlashMouseEvent.MOUSE_MOVE,
        false,
        false,
        localPoint.x,
        localPoint.y,
        null,
        false,
        false,
        false,
        true,
        0,
        pointerGlobalPosition.x,
        pointerGlobalPosition.y,
        TextField.getPointerClickCount(event),
      ),
    );
  }, "onPointerMove");
  onPointerUp = __name((event) => {
    if ((event?.button ?? 0) !== 0) return;
    let pointerGlobalPosition = TextField.getPointerGlobalPosition(event);
    if (pointerGlobalPosition == null) return;
    let localPoint = this.getPixiContainer().toLocal(pointerGlobalPosition);
    this.onMouseUp(
      new FlashMouseEvent(
        FlashMouseEvent.MOUSE_UP,
        false,
        false,
        localPoint.x,
        localPoint.y,
        null,
        false,
        false,
        false,
        false,
        0,
        pointerGlobalPosition.x,
        pointerGlobalPosition.y,
        TextField.getPointerClickCount(event),
      ),
    );
  }, "onPointerUp");
  onPointerDoubleClick = __name((event) => {
    if (!TextField.isPrimaryPointerButton(event)) return;
    let pointerGlobalPosition = TextField.getPointerGlobalPosition(event);
    if (pointerGlobalPosition == null) return;
    let localPoint = this.getPixiContainer().toLocal(pointerGlobalPosition);
    this.onFieldDoubleClick(
      new FlashMouseEvent(
        FlashMouseEvent.DOUBLE_CLICK,
        false,
        false,
        localPoint.x,
        localPoint.y,
        null,
        false,
        false,
        false,
        false,
        0,
        pointerGlobalPosition.x,
        pointerGlobalPosition.y,
        TextField.getPointerClickCount(event),
      ),
    );
  }, "onPointerDoubleClick");
  selectWordAtPoint(x, y) {
    if (!this.selectable) return;
    let wordRangeAtPoint = this.getWordRangeAtPoint(x, y);
    this.setSelectionRange(wordRangeAtPoint.start, wordRangeAtPoint.end);
  }
  requestStageFocus() {
    let stage = this.stage;
    if (stage != null && stage.focus !== this) {
      stage.focus = this;
    }
  }
  addStageListeners(stage) {
    if (stage != null) {
      stage.addEventListener(FlashMouseEvent.MOUSE_DOWN, this.onStageMouseDownOverField);
      stage.addEventListener(FlashMouseEvent.MOUSE_MOVE, this.onStageMouseMoveWhileDragging);
      stage.addEventListener(FlashMouseEvent.MOUSE_UP, this.onStageMouseUp);
      stage.addEventListener(FlashMouseEvent.DOUBLE_CLICK, this.onStageDoubleClick);
    }
  }
  removeStageListeners(stage) {
    if (stage != null) {
      stage.removeEventListener(FlashMouseEvent.MOUSE_DOWN, this.onStageMouseDownOverField);
      stage.removeEventListener(FlashMouseEvent.MOUSE_MOVE, this.onStageMouseMoveWhileDragging);
      stage.removeEventListener(FlashMouseEvent.MOUSE_UP, this.onStageMouseUp);
      stage.removeEventListener(FlashMouseEvent.DOUBLE_CLICK, this.onStageDoubleClick);
    }
  }
  isStageEventOverField(event) {
    if (!this.selectable || !this.isMouseInteractive() || this.stage == null) return false;
    let pixiContainer = this.getPixiContainer();
    for (let target = this.stage.resolveNativeHitTarget(event); target != null; target = target.parent)
      if (target === pixiContainer) return true;
    return false;
  }
  resetCaretBlink() {
    let now = Date.now();
    this._caretVisible = this.selectable || this.isEditableInput();
    this._caretResetTime = now;
    this._caretBlinkTime = now;
  }
  updateCursor() {
    let cursor =
      this._linkRanges.length > 0
        ? MouseCursor.BUTTON
        : this.isInputField() && this._editable
          ? MouseCursor.IBEAM
          : MouseCursor.AUTO;
    let pixiContainer = this.getPixiContainer();
    pixiContainer.cursor =
      cursor === MouseCursor.BUTTON ? "pointer" : cursor === MouseCursor.IBEAM ? "text" : "default";
    if (TextField._hoveredField === this) {
      if (!this.isMouseInteractive()) {
        this.releaseCursor();
        return;
      }
      this._appliedCursor = cursor;
      Mouse.cursor = cursor;
    }
  }
  releaseCursor() {
    if (TextField._hoveredField === this) {
      TextField._hoveredField = null;
      if (Mouse.cursor === this._appliedCursor) {
        Mouse.cursor = MouseCursor.AUTO;
      }
    }
  }
  isMouseInteractive() {
    if (this._fieldDisposed || !this.mouseEnabled) return false;
    for (let node = this; node != null; node = node.parent)
      if (!node.visible || (node.parent != null && !node.parent.mouseChildren)) return false;
    return true;
  }
  getFieldRect() {
    let width = Math.max(
      1,
      this.autoSize === TextFieldAutoSize.NONE
        ? this._fieldWidth
        : this.usesRichLayout()
          ? this.getRichLayout().width
          : this.getPlainLayout().width,
    );
    let height = Math.max(
      1,
      this.autoSize === TextFieldAutoSize.NONE
        ? this._fieldHeight
        : this.usesRichLayout()
          ? this.getRichLayout().height
          : this.getPlainLayout().height,
    );
    return new FlashRectangle(0, 0, width, height);
  }
  getLocalMousePoint(event) {
    return this.stage != null && Number.isFinite(event.stageX) && Number.isFinite(event.stageY)
      ? this.globalToLocal(new FlashPoint(event.stageX, event.stageY))
      : new FlashPoint(event.localX, event.localY);
  }
  createLocalMouseEvent(type, event, buttonDown) {
    let localMousePoint = this.getLocalMousePoint(event);
    return new FlashMouseEvent(
      type,
      false,
      false,
      localMousePoint.x,
      localMousePoint.y,
      null,
      event.ctrlKey,
      event.altKey,
      event.shiftKey,
      buttonDown,
      event.delta,
      event.stageX,
      event.stageY,
      event.clickCount,
    );
  }
  getEventClickCount(event) {
    return event.clickCount > 0 ? Math.max(1, Math.trunc(event.clickCount)) : 1;
  }
  async pasteFromClipboard() {
    let text = await globalThis.navigator?.clipboard?.readText?.();
    if (typeof text == "string" && text.length > 0) {
      this.insertText(text);
    }
  }
  getCharBoundaries(index) {
    if (index < 0 || index >= this.length) return null;
    let charLayoutRect = this.getCharLayoutRect(index);
    return new FlashRectangle(
      charLayoutRect.x - this.scrollH,
      charLayoutRect.y - this.getScrollOffsetY(),
      charLayoutRect.width,
      charLayoutRect.height,
    );
  }
  getCharIndexAtPoint(x, y) {
    if (
      this.usesRichLayout() &&
      this.getRichLayout().images?.some(
        (image) =>
          x + this.scrollH >= TextField.GUTTER_LEFT + image.x &&
          x + this.scrollH < TextField.GUTTER_LEFT + image.x + image.width &&
          y + this.getScrollOffsetY() >= TextField.GUTTER_TOP + image.y &&
          y + this.getScrollOffsetY() < TextField.GUTTER_TOP + image.y + image.height,
      )
    )
      return -1;
    let layoutLines = this.getLayoutLines();
    let contentX = x + this.scrollH;
    let contentY = y + this.getScrollOffsetY();
    for (let line of layoutLines)
      if (contentY >= line.y && contentY < line.y + line.height) {
        if (!this.usesRichLayout()) {
          let lineGlyphPositions = this.getLineGlyphPositions(line);
          let lineLeft = this.getLineLeft(line);
          for (let i = 0; i < line.text.length; i++) {
            let glyphLeft = lineLeft + lineGlyphPositions[i];
            let glyphRight = lineLeft + Math.max(lineGlyphPositions[i] + 1, lineGlyphPositions[i + 1]);
            if (contentX >= glyphLeft && contentX < glyphRight) return line.start + i;
          }
          return line.start + Math.max(0, line.text.length - 1);
        }
        for (let i = 0; i < line.text.length; i++) {
          let charLayoutRect = this.getCharLayoutRect(line.start + i);
          if (contentX >= charLayoutRect.x && contentX < charLayoutRect.x + charLayoutRect.width) return line.start + i;
        }
        return this.getRichLayout().images?.length ? -1 : line.start + Math.max(0, line.text.length - 1);
      }
    return -1;
  }
  getFirstCharInParagraph(index) {
    let clampedIndex = Math.max(0, Math.min(index, this.length));
    let newlineIndex = this._text.lastIndexOf(
      `
`,
      Math.max(0, clampedIndex - 1),
    );
    return newlineIndex >= 0 ? newlineIndex + 1 : 0;
  }
  getImageReference(id) {
    return null;
  }
  getLineIndexAtPoint(x, y) {
    let layoutLines = this.getLayoutLines();
    let contentY = y + this.getScrollOffsetY();
    return layoutLines.findIndex((line) => contentY >= line.y && contentY < line.y + line.height);
  }
  getLineIndexOfChar(index) {
    return this.getLayoutLines().findIndex((line) => index >= line.start && index < line.start + line.text.length);
  }
  getLineLength(lineIndex) {
    return this.getLayoutLine(lineIndex)?.text.length ?? 0;
  }
  getLineMetrics(lineIndex) {
    let layoutLine = this.getLayoutLine(lineIndex);
    let metrics = layoutLine?.metrics ?? this.getStyleLineMetrics();
    return this.usesNativeFont()
      ? new TextLineMetrics(
          2,
          layoutLine?.width ?? 0,
          metrics.lineHeight,
          metrics.ascent,
          metrics.descent,
          this.getLeading(),
        )
      : createTextLineMetrics(layoutLine?.width ?? 0, metrics, this.getLeading());
  }
  getLineOffset(lineIndex) {
    return this.getLayoutLine(lineIndex)?.start ?? -1;
  }
  getLineText(lineIndex) {
    return this.getLayoutLine(lineIndex)?.text ?? "";
  }
  getParagraphLength(charIndex) {
    let firstCharInParagraph = this.getFirstCharInParagraph(charIndex);
    let index = this._text.indexOf(
      `
`,
      firstCharInParagraph,
    );
    return (index >= 0 ? index : this.length) - firstCharInParagraph;
  }
  previousCaretIndex(index) {
    return Math.max(0, Math.min(this.length, Math.trunc(index) - 1));
  }
  nextCaretIndex(index) {
    return Math.max(0, Math.min(this.length, Math.trunc(index) + 1));
  }
  previousWordBoundary(index) {
    let position = Math.max(0, Math.min(this.length, Math.trunc(index)));
    for (; position > 0 && this.isWordSeparator(this._text.charAt(position - 1));) position--;
    for (; position > 0 && !this.isWordSeparator(this._text.charAt(position - 1));) position--;
    return position;
  }
  nextWordBoundary(index) {
    let position = Math.max(0, Math.min(this.length, Math.trunc(index)));
    for (; position < this.length && this.isWordSeparator(this._text.charAt(position));) position++;
    for (; position < this.length && !this.isWordSeparator(this._text.charAt(position));) position++;
    return position;
  }
  isWordSeparator(char) {
    return char.length === 0 || TextField.WORD_SEPARATOR_PATTERN.test(char);
  }
  getWordRangeAtPoint(x, y) {
    if (this.length === 0) return { start: 0, end: 0 };
    let charIndexAtPoint = this.getCharIndexAtPoint(x, y);
    if (charIndexAtPoint >= 0 && !this.isWordSeparator(this._text.charAt(charIndexAtPoint)))
      return this.getWordRangeAt(charIndexAtPoint, "forward");
    let caretIndexAtPoint = this.getCaretIndexAtPoint(x, y);
    let direction = caretIndexAtPoint <= 0 ? "forward" : "backward";
    return this.getWordRangeAtCaret(caretIndexAtPoint, direction);
  }
  getWordRangeAt(index, direction) {
    if (this.length === 0) return { start: 0, end: 0 };
    let position = Math.max(0, Math.min(Math.trunc(index), this.length - 1));
    if (this.isWordSeparator(this._text.charAt(position)))
      if (direction === "forward") {
        for (; position < this.length && this.isWordSeparator(this._text.charAt(position));) position++;
        if (position >= this.length) return { start: this.length, end: this.length };
      } else {
        for (; position >= 0 && this.isWordSeparator(this._text.charAt(position));) position--;
        if (position < 0) return { start: 0, end: 0 };
      }
    let start = position;
    let end = position + 1;
    for (; start > 0 && !this.isWordSeparator(this._text.charAt(start - 1));) start--;
    for (; end < this.length && !this.isWordSeparator(this._text.charAt(end));) end++;
    return { start, end };
  }
  getWordRangeAtCaret(caretIndex, direction) {
    let clampedIndex = Math.max(0, Math.min(Math.trunc(caretIndex), this.length));
    return this.length === 0
      ? { start: 0, end: 0 }
      : direction === "backward"
        ? clampedIndex <= 0
          ? { start: 0, end: 0 }
          : this.getWordRangeAt(clampedIndex - 1, "backward")
        : clampedIndex >= this.length
          ? { start: this.length, end: this.length }
          : this.getWordRangeAt(clampedIndex, "forward");
  }
  getLineRangeAtPoint(x, y) {
    let layoutLines = this.getLayoutLines();
    if (layoutLines.length === 0) return { start: 0, end: 0 };
    let lineIndexAtPoint = this.getLineIndexAtPoint(x, y);
    let line =
      lineIndexAtPoint >= 0
        ? layoutLines[lineIndexAtPoint]
        : y < layoutLines[0].y
          ? layoutLines[0]
          : layoutLines[layoutLines.length - 1];
    return line == null ? { start: 0, end: 0 } : { start: line.start, end: line.start + line.text.length };
  }
  extendWordSelectionTo(x, y) {
    let dragAnchorRange = this._dragAnchorRange;
    if (dragAnchorRange == null) return;
    let caretIndexAtPoint = this.getCaretIndexAtPoint(x, y);
    if (caretIndexAtPoint < dragAnchorRange.start) {
      this.selectFromAnchorRange(dragAnchorRange, this.getWordRangeAtCaret(caretIndexAtPoint, "backward"));
      return;
    }
    if (caretIndexAtPoint > dragAnchorRange.end) {
      this.selectFromAnchorRange(dragAnchorRange, this.getWordRangeAtCaret(caretIndexAtPoint, "forward"));
      return;
    }
    this.setSelectionRange(dragAnchorRange.start, dragAnchorRange.end);
  }
  extendLineSelectionTo(x, y) {
    let dragAnchorRange = this._dragAnchorRange;
    if (dragAnchorRange != null) {
      this.selectFromAnchorRange(dragAnchorRange, this.getLineRangeAtPoint(x, y));
    }
  }
  selectFromAnchorRange(anchorRange, range) {
    if (range.end <= anchorRange.start) {
      this.setSelectionRange(anchorRange.end, range.start);
      return;
    }
    if (range.start >= anchorRange.end) {
      this.setSelectionRange(anchorRange.start, range.end);
      return;
    }
    if (range.start < anchorRange.start) {
      this.setSelectionRange(anchorRange.end, range.start);
      return;
    }
    if (range.end > anchorRange.end) {
      this.setSelectionRange(anchorRange.start, range.end);
      return;
    }
    this.setSelectionRange(anchorRange.start, anchorRange.end);
  }
  getLineStartIndex(index) {
    return this.getLayoutLineOfIndex(index)?.start ?? 0;
  }
  getLineEndIndex(index) {
    let layoutLineOfIndex = this.getLayoutLineOfIndex(index);
    return layoutLineOfIndex == null ? this.length : layoutLineOfIndex.start + layoutLineOfIndex.text.length;
  }
  getIndexOneLineUp(index) {
    let lineNumberOfIndex = this.getLineNumberOfIndex(index);
    if (lineNumberOfIndex <= 0) return this.getLineStartIndex(index);
    let layoutLine = this.getLayoutLine(lineNumberOfIndex - 1);
    return layoutLine == null
      ? this.getLineStartIndex(index)
      : this.getCaretIndexInLine(layoutLine, this.getCaretLayoutRect(index).x);
  }
  getIndexOneLineDown(index) {
    let lineNumberOfIndex = this.getLineNumberOfIndex(index);
    let layoutLines = this.getLayoutLines();
    if (lineNumberOfIndex < 0 || lineNumberOfIndex >= layoutLines.length - 1) return this.getLineEndIndex(index);
    let nextLine = layoutLines[lineNumberOfIndex + 1] ?? null;
    return nextLine == null
      ? this.getLineEndIndex(index)
      : this.getCaretIndexInLine(nextLine, this.getCaretLayoutRect(index).x);
  }
  getLineNumberOfIndex(index) {
    let clampedIndex = Math.max(0, Math.min(Math.trunc(index), this.length));
    let layoutLines = this.getLayoutLines();
    for (let i = 0; i < layoutLines.length; i++) {
      let line = layoutLines[i];
      let lineEnd = line.start + line.text.length;
      let nextLine = layoutLines[i + 1] ?? null;
      if (clampedIndex < line.start || clampedIndex < lineEnd) return i;
      if (clampedIndex === lineEnd) {
        if (nextLine != null && nextLine.start === clampedIndex) continue;
        return i;
      }
    }
    return Math.max(0, layoutLines.length - 1);
  }
  getLayoutLineOfIndex(index) {
    let layoutLines = this.getLayoutLines();
    let clampedIndex = Math.max(0, Math.min(Math.trunc(index), this.length));
    for (let i = 0; i < layoutLines.length; i++) {
      let line = layoutLines[i];
      let lineEnd = line.start + line.text.length;
      let nextLine = layoutLines[i + 1] ?? null;
      if (clampedIndex < line.start || clampedIndex < lineEnd) return line;
      if (clampedIndex === lineEnd) {
        if (nextLine != null && nextLine.start === clampedIndex) continue;
        return line;
      }
    }
    return layoutLines[layoutLines.length - 1] ?? null;
  }
  getCaretIndexAtPoint(x, y) {
    let layoutLines = this.getLayoutLines();
    if (layoutLines.length === 0) return 0;
    let lineIndexAtPoint = this.getLineIndexAtPoint(x, y);
    let line =
      lineIndexAtPoint >= 0
        ? layoutLines[lineIndexAtPoint]
        : y < layoutLines[0].y
          ? layoutLines[0]
          : layoutLines[layoutLines.length - 1];
    return line == null ? 0 : this.getCaretIndexInLine(line, x + this.scrollH);
  }
  getCaretIndexInLine(layoutLine, x) {
    if (layoutLine.text.length === 0) return layoutLine.start;
    let lineLeft = this.getLineLeft(layoutLine);
    let relativeX = x - lineLeft;
    if (!this.usesRichLayout()) {
      let lineGlyphPositions = this.getLineGlyphPositions(layoutLine);
      for (let i = 0; i < layoutLine.text.length; i++) {
        let glyphLeft = lineGlyphPositions[i];
        let glyphRight = Math.max(glyphLeft + 1, lineGlyphPositions[i + 1]);
        let glyphMiddle = glyphLeft + (glyphRight - glyphLeft) / 2;
        if (relativeX < glyphMiddle) return layoutLine.start + i;
      }
      return layoutLine.start + layoutLine.text.length;
    }
    for (let i = 0; i < layoutLine.text.length; i++) {
      let charIndex = layoutLine.start + i;
      let charLayoutRect = this.getCharLayoutRect(charIndex);
      let charMiddle = charLayoutRect.x + Math.max(1, charLayoutRect.width) / 2;
      if (x < charMiddle) return charIndex;
    }
    return layoutLine.start + layoutLine.text.length;
  }
  getCaretLayoutRect(index) {
    let layoutLineOfIndex = this.getLayoutLineOfIndex(index);
    if (layoutLineOfIndex == null)
      return { x: TextField.GUTTER_LEFT, y: TextField.GUTTER_TOP, width: 1, height: this.getDefaultLineHeight() };
    let offsetInLine = Math.max(
      0,
      Math.min(Math.trunc(index) - layoutLineOfIndex.start, layoutLineOfIndex.text.length),
    );
    let x = this.getLineLeft(layoutLineOfIndex) + this.getOffsetXInLine(layoutLineOfIndex, offsetInLine);
    let y = layoutLineOfIndex.y;
    return { x: Math.round(x), y: Math.round(y), width: 1, height: layoutLineOfIndex.height };
  }
  getCaretViewRect(index) {
    let caretLayoutRect = this.getCaretLayoutRect(index);
    let x = Math.round(caretLayoutRect.x - this.scrollH);
    if (this.wordWrap && this.isInputField()) {
      x = Math.min(x, TextField.GUTTER_LEFT + Math.floor(this.getContentWidth()));
    }
    return {
      x,
      y: Math.round(caretLayoutRect.y - this.getScrollOffsetY()),
      width: caretLayoutRect.width,
      height: caretLayoutRect.height,
    };
  }
  getSelectionRects(beginIndex, endIndex) {
    let rangeStart = Math.max(0, Math.min(beginIndex, endIndex));
    let rangeEnd = Math.max(rangeStart, Math.max(beginIndex, endIndex));
    if (rangeStart === rangeEnd) return [];
    let rects = [];
    for (let line of this.getLayoutLines()) {
      let start = line.start;
      let lineEnd = line.start + line.text.length;
      let clippedStart = Math.max(rangeStart, start);
      let clippedEnd = Math.min(rangeEnd, lineEnd);
      if (clippedStart >= clippedEnd) continue;
      let startOffset = clippedStart - start;
      let endOffset = clippedEnd - start;
      let left = this.getLineLeft(line) + this.getOffsetXInLine(line, startOffset) - this.scrollH;
      let right = this.getLineLeft(line) + this.getOffsetXInLine(line, endOffset) - this.scrollH;
      rects.push({
        x: Math.round(left),
        y: Math.round(line.y - this.getScrollOffsetY()),
        width: Math.max(1, Math.round(right - left)),
        height: line.height,
      });
    }
    return rects;
  }
  ensureCaretVisible() {
    if (!this.selectable && !this.isEditableInput()) return;
    let caretLayoutRect = this.getCaretLayoutRect(this._caretIndex);
    let activeLayout = this.getActiveLayout();
    let scrollWindow = this.getScrollWindow(activeLayout);
    let viewWidth = Math.max(1, this.width - (TextField.GUTTER_LEFT + this.getRightGutter()));
    let activeVisibleTextHeight = this.getActiveVisibleTextHeight();
    let GUTTER_LEFT = TextField.GUTTER_LEFT;
    let rightEdge = TextField.GUTTER_LEFT + viewWidth - 1;
    let minScrollH = Math.max(0, Math.ceil(caretLayoutRect.x - rightEdge));
    let maxScrollH = Math.max(0, Math.floor(caretLayoutRect.x - GUTTER_LEFT));
    if (this.scrollH < minScrollH) {
      this.scrollH = minScrollH;
    } else {
      if (this.scrollH > maxScrollH) {
        this.scrollH = maxScrollH;
      }
    }
    let lineNumberOfIndex = this.getLineNumberOfIndex(this._caretIndex);
    let caretLine = activeLayout.lines[lineNumberOfIndex] ?? null;
    if (lineNumberOfIndex < scrollWindow.firstVisibleLine) {
      this.scrollV = Math.max(1, lineNumberOfIndex + 1);
      return;
    }
    if (caretLine == null) {
      this.scrollV = Math.max(1, lineNumberOfIndex + 1);
      return;
    }
    if (!this.isLineVisible(caretLine, scrollWindow.scrollOffsetY, activeVisibleTextHeight)) {
      let scrollOffset = this.computeScrollOffsetForLine(caretLine, activeLayout, activeVisibleTextHeight);
      this.scrollV = this.scrollVForOffset(scrollOffset, activeLayout);
    }
  }
  getScrollOffsetY() {
    return this.getScrollWindow().scrollOffsetY;
  }
  getViewportHeight() {
    return Math.max(1, this.height - (TextField.GUTTER_TOP + this.getBottomGutter()));
  }
  getVisibleTextHeight(layout = this.getActiveLayout(), scrollOffsetY = 0) {
    let visibleOffsetY = scrollOffsetY;
    let viewportHeight = this.getViewportHeight();
    this.usesRichLayout();
    return viewportHeight;
  }
  getActiveVisibleTextHeight() {
    return this.getVisibleTextHeight(this.getActiveLayout(), this.getScrollOffsetY());
  }
  getActiveLayout() {
    return this.usesRichLayout() ? this.getRichLayout() : this.getPlainLayout();
  }
  getTextTopForOffset(scrollOffsetY = this.getScrollOffsetY()) {
    return TextField.GUTTER_TOP;
  }
  getPlainVisibleTextHeight(layout = this.getPlainLayout(), scrollOffsetY = this.getScrollOffsetY()) {
    return this.getVisibleTextHeight(layout, scrollOffsetY);
  }
  getTextTop(scrollOffsetY = this.getScrollOffsetY()) {
    return this.getTextTopForOffset(scrollOffsetY);
  }
  getPositionedPlainLines(layout = this.getPlainLayout(), textTop = this.getTextTop()) {
    return textTop === TextField.GUTTER_TOP && layout.positionedLines != null
      ? layout.positionedLines
      : layout.lines.map((line) => ({
          text: line.text,
          start: line.start,
          width: line.width,
          height: line.height,
          y: line.y + textTop,
          metrics: line.metrics,
          fragments: line.fragments,
          measureGlyphPositions: line.measureGlyphPositions,
        }));
  }
  findLineIndexAtOffset(offsetY, lines) {
    let lineIndex = 0;
    for (let index = 1; index < lines.length && lines[index].y <= offsetY; index++) lineIndex = index;
    return lineIndex;
  }
  scrollVForOffset(offsetY, layout = this.getActiveLayout()) {
    let lines = layout.lines;
    return lines.length === 0
      ? 1
      : Math.min(this.computeMaxScrollV(layout), this.findLineIndexAtOffset(offsetY, lines) + 1);
  }
  computeMaxScrollV(layout = this.getActiveLayout()) {
    let lines = layout.lines;
    if (lines.length === 0) return 1;
    if (!this.usesRichLayout()) {
      let visibleLineCount = this.countVisibleLines(layout);
      return Math.max(1, lines.length - visibleLineCount + 1);
    }
    let maxScrollOffsetY = this.computeMaxScrollOffsetY(layout);
    return this.findLineIndexAtOffset(maxScrollOffsetY, lines) + 1;
  }
  computeMaxScrollOffsetY(layout = this.getActiveLayout()) {
    if (!this.usesRichLayout()) {
      let maxScrollV = this.computeMaxScrollV(layout);
      let line = layout.lines[Math.max(0, maxScrollV - 1)] ?? null;
      return Math.max(0, line?.y ?? 0);
    }
    return Math.max(0, layout.textHeight - this.getVisibleTextHeight(layout, 0));
  }
  getVisibleLineHeight(line, scrollOffsetY, visibleHeight) {
    let windowTop = scrollOffsetY;
    let windowBottom = scrollOffsetY + visibleHeight;
    let visibleTop = Math.max(line.y, windowTop);
    let visibleBottom = Math.min(line.y + line.height, windowBottom);
    return Math.max(0, visibleBottom - visibleTop);
  }
  getMinVisibleLineHeight(line, visibleHeight) {
    let cappedHeight = Math.min(line.height, visibleHeight);
    return Math.max(1, cappedHeight - 0.5);
  }
  isLineVisible(line, scrollOffsetY, visibleHeight) {
    return (
      this.getVisibleLineHeight(line, scrollOffsetY, visibleHeight) >= this.getMinVisibleLineHeight(line, visibleHeight)
    );
  }
  computeScrollOffsetForLine(line, layout, visibleHeight) {
    let maxScrollOffsetY = this.computeMaxScrollOffsetY(layout);
    return this.usesRichLayout()
      ? Math.max(0, Math.min(line.y + line.height - visibleHeight, maxScrollOffsetY))
      : Math.max(0, Math.min(line.y, maxScrollOffsetY));
  }
  countVisibleLines(layout = this.getPlainLayout()) {
    let lines = layout.lines;
    if (lines.length === 0) return 1;
    let visibleTextHeight = this.getVisibleTextHeight(layout, 0);
    let count = 0;
    for (let line of lines) {
      if (!this.isLineVisible(line, 0, visibleTextHeight)) break;
      count++;
    }
    return Math.max(1, count);
  }
  getScrollWindow(layout = this.getActiveLayout()) {
    let lines = layout.lines;
    if (lines.length === 0)
      return {
        firstVisibleLine: 0,
        endVisibleLine: 0,
        visibleLineCount: 1,
        scrollOffsetY: 0,
        bottomScrollV: 1,
        maxScrollV: 1,
      };
    if (!this.usesRichLayout()) {
      let maxScrollV = this.computeMaxScrollV(layout);
      let firstVisibleLine = Math.max(0, Math.min(this._scrollV - 1, maxScrollV - 1));
      let scrollOffsetY = Math.max(0, lines[firstVisibleLine]?.y ?? 0);
      let visibleTextHeight = this.getVisibleTextHeight(layout, scrollOffsetY);
      let endVisibleLine = firstVisibleLine;
      for (
        ;
        endVisibleLine < lines.length && this.isLineVisible(lines[endVisibleLine], scrollOffsetY, visibleTextHeight);
      )
        endVisibleLine++;
      if (endVisibleLine === firstVisibleLine) {
        endVisibleLine = Math.min(lines.length, firstVisibleLine + 1);
      }
      return {
        firstVisibleLine,
        endVisibleLine,
        visibleLineCount: Math.max(1, endVisibleLine - firstVisibleLine),
        scrollOffsetY,
        bottomScrollV: Math.max(1, endVisibleLine),
        maxScrollV,
      };
    }
    let maxScrollV = this.computeMaxScrollV(layout);
    let firstLine = Math.max(0, Math.min(this._scrollV - 1, maxScrollV - 1));
    let maxOffsetY = this.computeMaxScrollOffsetY(layout);
    let firstLineY = Math.max(0, lines[firstLine]?.y ?? 0);
    let offsetY = firstLine === maxScrollV - 1 ? maxOffsetY : firstLineY;
    let visibleTextHeight = this.getVisibleTextHeight(layout, offsetY);
    let bottomY = offsetY + visibleTextHeight;
    let endLine = firstLine;
    for (; endLine < lines.length && !(lines[endLine].y >= bottomY);) endLine++;
    if (endLine === firstLine) {
      endLine = Math.min(lines.length, firstLine + 1);
    }
    return {
      firstVisibleLine: firstLine,
      endVisibleLine: endLine,
      visibleLineCount: Math.max(1, endLine - firstLine),
      scrollOffsetY: offsetY,
      bottomScrollV: Math.max(1, endLine),
      maxScrollV,
    };
  }
  getLineLeft(line) {
    let contentWidth = this.getContentWidth();
    return TextField.GUTTER_LEFT + this.getAlignOffset(line.width, contentWidth);
  }
  getLineGlyphPositions(line) {
    if (line.measureGlyphPositions != null) return line.measureGlyphPositions;
    let nativePositions = NativeFontText.measureGlyphPositions(line.text, this.toNativeTextFormat());
    if (nativePositions) {
      line.measureGlyphPositions = nativePositions;
      return nativePositions;
    }
    let positions = new Array(line.text.length + 1);
    positions[0] = 0;
    for (let i = 1; i <= line.text.length; i++) positions[i] = this.measureTextWidth(line.text.slice(0, i));
    line.measureGlyphPositions = positions;
    return positions;
  }
  getOffsetXInLine(line, offset) {
    let clampedOffset = Math.max(0, Math.min(Math.trunc(offset), line.text.length));
    if (this.usesRichLayout()) {
      let fragments = line.fragments ?? [];
      let x = 0;
      let charIndex = line.start + clampedOffset;
      for (let fragment of fragments) {
        if (charIndex <= fragment.start) break;
        let fragmentEnd = Math.min(charIndex, fragment.end);
        let fragmentStart = Math.max(fragment.start, 0);
        let fragmentText = fragment.text.slice(0, Math.max(0, fragmentEnd - fragmentStart));
        x =
          fragment.x +
          (fragment.text === "	" ? fragment.width : this.measureStyledTextWidth(fragmentText, fragment.style));
        if (charIndex < fragment.end) break;
      }
      return x;
    }
    return this.getLineGlyphPositions(line)[clampedOffset];
  }
  updateStyle() {
    let displayText = this.displayAsPassword ? "*".repeat(this._text.length) : this._text;
    let font = this.activeTextFormat.font ?? TextField.DEFAULT_FONT_FAMILY;
    let fontSize = this.getFontSize();
    let color = toRgb24(
      this._textColor ?? (typeof this.activeTextFormat.color == "number" ? this.activeTextFormat.color : 0),
    );
    let wrapWidth = Math.max(1, this._fieldWidth - (TextField.GUTTER_LEFT + this.getRightGutter()));
    let surfaceRendering = this.needsSurfaceRendering();
    let lineWrapping = this.usesLineWrapping(surfaceRendering);
    let fixedSize = lineWrapping && this.hasFixedSize();
    let wrappedText = lineWrapping ? this.getWrappedText(fixedSize) : displayText;
    this._pixiText.style = new PixiTextStyleRef({
      fontFamily: font,
      fontSize,
      fill: color,
      fontWeight: this.activeTextFormat.bold ? "bold" : "normal",
      fontStyle: this.activeTextFormat.italic ? "italic" : "normal",
      wordWrap: this.wordWrap && !lineWrapping,
      wordWrapWidth: this.wordWrap && !lineWrapping && this._fieldWidth > 0 ? wrapWidth : void 0,
      align: typeof this.activeTextFormat.align == "string" ? this.activeTextFormat.align : "left",
      breakWords: false,
      stroke: { width: 0, join: "miter", miterLimit: 10 },
      padding: TextField.PIXI_TEXT_PADDING,
      lineHeight: this.getLineHeight(),
    });
    this._pixiText.resolution = 1;
    this._pixiText.roundPixels = true;
    let textureStyle = this._pixiText.textureStyle;
    if (textureStyle != null) {
      textureStyle.scaleMode = "nearest";
    }
    this.updateCursor();
    if (surfaceRendering) {
      this._pixiText.visible = false;
      this._surfaceSprite.visible = true;
      this._pixiText.text = "";
      this.renderTextSurface();
    } else {
      this._surfaceSprite.visible = false;
      this.positionSurfaceSprite(1, 0);
      this._pixiText.visible = true;
      this._pixiText.text = wrappedText;
      this._pixiText.x = Math.round(TextField.GUTTER_LEFT - this.scrollH);
      this._pixiText.y = fixedSize ? this.getTextTop() : this.getTextTop() - this.getScrollOffsetY();
    }
    this.updateChrome();
    this.refreshMasksOnMove(true);
  }
  canDrawNativeDirect() {
    return this.antiAliasType !== "advanced" ||
      this.background ||
      this.border ||
      this._hasFocus ||
      this.hasSelectedText()
      ? false
      : this.usesRichLayout()
        ? this.resolveRunStyles().every((run) =>
            NativeFontText.supports(this.toNativeTextFormat(run.style), run.text.replace(/[\r\n]/g, "")),
          )
        : NativeFontText.supports(
            this.toNativeTextFormat(),
            (this.displayAsPassword ? "*".repeat(this._text.length) : this._text).replace(/[\r\n]/g, ""),
          );
  }
  drawNativeTextInto(context, x, y, colorTransform, clipRect) {
    if (!this.canDrawNativeDirect() || !Number.isInteger(x) || !Number.isInteger(y)) return false;
    let left = Math.max(0, x, Math.ceil(clipRect?.x ?? 0));
    let top = Math.max(0, y, Math.ceil(clipRect?.y ?? 0));
    let padding = this.autoSize === TextFieldAutoSize.NONE ? 0 : 2;
    let right = Math.min(
      context.canvas.width,
      x + Math.ceil(this.width) + padding,
      Math.floor(clipRect?.right ?? context.canvas.width),
    );
    let bottom = Math.min(
      context.canvas.height,
      y + this.getSurfaceHeight(),
      Math.floor(clipRect?.bottom ?? context.canvas.height),
    );
    if (right <= left || bottom <= top) return true;
    if ((right - left) * (bottom - top) > 2 * 1024 * 1024) return false;
    let imageData = context.getImageData(left, top, right - left, bottom - top);
    NativeFontText.premultiply(imageData.data);
    let activeLayout = this.getActiveLayout();
    let scrollWindow = this.getScrollWindow(activeLayout);
    let renderText = __name((text, style, textX, baselineY) => {
      let nativeFormat = { ...this.toNativeTextFormat(style), ...(colorTransform ? { colorTransform } : {}) };
      let metrics = NativeFontText.metrics(nativeFormat);
      NativeFontText.renderIntoTarget(text, nativeFormat, {
        pixels: imageData.data,
        width: imageData.width,
        height: imageData.height,
        offsetX: x + Math.round(textX) - 2 - left,
        offsetY: y + Math.round(baselineY) - (metrics.baseline + 2) - top,
      });
    }, "render");
    for (let i = scrollWindow.firstVisibleLine; i < scrollWindow.endVisibleLine; i++) {
      let line = activeLayout.lines[i];
      let baselineY = TextField.GUTTER_TOP + line.y + line.metrics.baseline - scrollWindow.scrollOffsetY;
      let lineLeft = TextField.GUTTER_LEFT + this.getAlignOffset(line.width, this.getContentWidth()) - this.scrollH;
      if (this.usesRichLayout()) {
        for (let fragment of line.fragments)
          if (fragment.text !== "	") {
            renderText(fragment.text, fragment.style, lineLeft + fragment.x, baselineY);
          }
      } else renderText(line.text, this.getBaseTextStyle(), lineLeft, baselineY);
    }
    NativeFontText.unpremultiply(imageData.data);
    context.putImageData(imageData, left, top);
    return true;
  }
  renderToCanvas(renderColorTransform = null) {
    let previousColorTransform = this._renderColorTransform;
    this._renderColorTransform = renderColorTransform;
    try {
      return this.renderFieldCanvas();
    } finally {
      this._renderColorTransform = previousColorTransform;
    }
  }
  renderFieldCanvas() {
    let width = Math.max(1, Math.ceil(this.width || 1));
    let height = Math.max(1, Math.ceil(this.height || 1));
    let surfaceHeight = this.getSurfaceHeight();
    let canvasSurface = createCanvasSurface(width, surfaceHeight);
    let canvasContext2d = getCanvasContext2d(canvasSurface);
    if (canvasSurface == null || canvasContext2d == null) return null;
    let supersampleScale = this.getSupersampleScale();
    if (supersampleScale <= 1) {
      this.paintField(canvasSurface, canvasContext2d, width, height);
      return canvasSurface;
    }
    let supersampledSurface = createCanvasSurface(
      Math.max(1, Math.ceil(width * supersampleScale)),
      Math.max(1, Math.ceil(surfaceHeight * supersampleScale)),
    );
    let canvasContext2d2 = getCanvasContext2d(supersampledSurface);
    return supersampledSurface == null || canvasContext2d2 == null
      ? (this.paintField(canvasSurface, canvasContext2d, width, height), canvasSurface)
      : (this.paintField(supersampledSurface, canvasContext2d2, width, height, supersampleScale),
        canvasContext2d.setTransform(1, 0, 0, 1, 0, 0),
        canvasContext2d.clearRect(0, 0, width, height),
        (canvasContext2d.imageSmoothingEnabled = true),
        (canvasContext2d.imageSmoothingQuality = "high"),
        canvasContext2d.drawImage(supersampledSurface, 0, 0, width, surfaceHeight),
        this.paintsUnderlinesSeparately() && this.paintUnderlineRects(canvasContext2d, width, height),
        canvasSurface);
  }
  onPointerTap = __name((event) => {
    if (!TextField.isPrimaryPointerButton(event) || this._linkRanges.length === 0) return;
    let pointerGlobalPosition = TextField.getPointerGlobalPosition(event);
    if (pointerGlobalPosition == null) return;
    let localPoint = this.getPixiContainer().toLocal(pointerGlobalPosition);
    let charIndexAtPoint = this.getCharIndexAtPoint(localPoint.x, localPoint.y);
    if (!(charIndexAtPoint < 0)) {
      for (let linkRange of this._linkRanges)
        if (!(charIndexAtPoint < linkRange.start || charIndexAtPoint >= linkRange.end)) {
          this.dispatchEvent(new FlashTextEvent(FlashTextEvent.LINK, false, false, linkRange.href));
          break;
        }
    }
  }, "onPointerTap");
  static isPrimaryPointerButton(event) {
    let mouseEvent = event;
    return (mouseEvent?.button ?? 0) === 0 && !isMacControlClick(mouseEvent);
  }
  static getPointerClickCount(event) {
    let detail = Number(event?.detail);
    return !Number.isFinite(detail) || detail <= 0 ? 0 : Math.trunc(detail);
  }
  static getPointerGlobalPosition(event) {
    let global = event?.global ?? event?.data?.global ?? null;
    return global == null ? null : { x: global.x, y: global.y };
  }
  updateChrome() {
    let surfaceRendering = this.needsSurfaceRendering();
    let maskTarget = this.resolveMaskTarget();
    let width = Math.max(
      1,
      this.autoSize === TextFieldAutoSize.NONE
        ? this._fieldWidth
        : surfaceRendering
          ? this.getSurfaceWidth()
          : this._pixiText.width,
    );
    let height = Math.max(
      1,
      this.autoSize === TextFieldAutoSize.NONE
        ? this._fieldHeight
        : surfaceRendering
          ? this.getLayoutHeight()
          : this._pixiText.height,
    );
    this.graphics.clear();
    this.graphics.endFill();
    this.graphics.lineStyle(0, 0, 0);
    this._underlineGraphics.clear();
    if (this.background) {
      this.graphics.beginFill(this.backgroundColor);
      this.graphics.drawRect(0, 0, width, height);
      this.graphics.endFill();
    }
    if (this.border) {
      this.graphics.lineStyle(1, this.borderColor);
      this.graphics.drawRect(0.5, 0.5, Math.max(0, width - 1), Math.max(0, height - 1));
      this.graphics.lineStyle(0, 0, 0);
    }
    if (!this.needsSurfaceRendering() && this.activeTextFormat.underline === true) {
      this.drawPlainUnderlines();
    }
    if (this.paintsUnderlinesSeparately()) {
      this.drawUnderlineRects(width, height);
    }
    let viewWidth = Math.max(1, width - (TextField.GUTTER_LEFT + this.getRightGutter()));
    let plainLayout = surfaceRendering ? null : this.getPlainLayout();
    let scrollOffsetY = surfaceRendering ? 0 : this.getScrollOffsetY();
    let visibleHeight =
      !surfaceRendering && plainLayout != null
        ? this.getPlainVisibleTextHeight(plainLayout, scrollOffsetY)
        : Math.max(1, this.getSurfaceHeight() - TextField.GUTTER_TOP);
    let textTop = surfaceRendering ? TextField.GUTTER_TOP : this.getTextTopForOffset(scrollOffsetY);
    let pixiContainer = this.getPixiContainer();
    let clipRect = surfaceRendering ? this._visibleClipRect : null;
    pixiContainer.hitArea = {
      contains: __name(
        (x, y) => x >= 0 && y >= 0 && x < width && y < height && (clipRect == null || clipRect.contains(x, y)),
        "contains",
      ),
    };
    this._contentMask.clear();
    this.fillRectOn(this._contentMask, TextField.GUTTER_LEFT, textTop, viewWidth, visibleHeight, 16777215, 1);
    this.applyMaskTarget(maskTarget);
    this._selectionMask.clear();
    this.fillRectOn(
      this._selectionMask,
      TextField.GUTTER_LEFT,
      textTop,
      viewWidth + (this.isInputField() ? TextField.INPUT_CARET_MARGIN : 0),
      visibleHeight,
      16777215,
      1,
    );
    this.drawSelectionAndCaret();
  }
  onMasksRefreshed() {}
  fillRectOn(graphics, x, y, width, height, color, alpha = 1) {
    graphics.rect(x, y, width, height).fill({ color: toRgb24(color), alpha });
  }
  refreshMasksOnMove(force = false) {
    if (!this.needsSurfaceRendering()) {
      this._lastMaskWorldX = Number.NaN;
      this._lastMaskWorldY = Number.NaN;
      return;
    }
    if (this._surfaceSprite.mask !== this._contentMask || this._underlineGraphics.mask !== this._contentMask) {
      this._lastMaskWorldX = Number.NaN;
      this._lastMaskWorldY = Number.NaN;
      return;
    }
    let worldTransform = this._surfaceSprite.worldTransform ?? null;
    let worldX = worldTransform?.tx ?? 0;
    let worldY = worldTransform?.ty ?? 0;
    if (!(!force && this._lastMaskWorldX === worldX && this._lastMaskWorldY === worldY)) {
      this._lastMaskWorldX = worldX;
      this._lastMaskWorldY = worldY;
      this._surfaceSprite.mask = null;
      this._surfaceSprite.mask = this._contentMask;
      this._underlineGraphics.mask = null;
      this._underlineGraphics.mask = this._contentMask;
    }
  }
  drawSelectionAndCaret() {
    this._selectionGraphics.clear();
    if (!(!this._hasFocus && !this.alwaysShowSelection)) {
      if (this.hasSelectedText()) {
        let selectionRects = this.getSelectionRects(this._selectionBeginIndex, this._selectionEndIndex);
        if (selectionRects.length > 0) {
          let baseColor = this.isInputField() ? 689407 : 30935;
          let color = this._hasFocus ? baseColor : 8947848;
          for (let rect of selectionRects)
            this.fillRectOn(this._selectionGraphics, rect.x, rect.y, rect.width, rect.height, color, 0.35);
        }
      }
      if (this._hasFocus && this._caretVisible && (this.isInputField() || this.selectable)) {
        let caretViewRect = this.getCaretViewRect(this._caretIndex);
        this.fillRectOn(
          this._selectionGraphics,
          Math.round(caretViewRect.x),
          Math.round(caretViewRect.y),
          1,
          Math.max(1, Math.round(caretViewRect.height)),
          this.textColor,
          1,
        );
      }
    }
  }
  getFontSize() {
    return typeof this.activeTextFormat.size == "number" ? this.activeTextFormat.size : TextField.DEFAULT_FONT_SIZE;
  }
  getLeading() {
    return Number(this.activeTextFormat.leading ?? 0);
  }
  getLineHeight() {
    return Math.max(1, this.getStyleLineMetrics().lineHeight);
  }
  getStyleLineMetrics(style = this.getBaseTextStyle()) {
    let nativeMetrics = NativeFontText.metrics(this.toNativeTextFormat(style));
    if (nativeMetrics) return nativeMetrics;
    let fontFamily = style.fontFamily;
    let weight = style.bold ? "700" : "400";
    let fontStyle = style.italic ? "italic" : "normal";
    let fontVerticalMetrics = getFontVerticalMetrics(fontFamily, weight, fontStyle);
    if (fontVerticalMetrics != null) {
      let scaledMetrics = scaleFontMetrics(fontVerticalMetrics, style.fontSize, style.leading);
      this.logFontMetrics(
        fontFamily,
        weight,
        fontStyle,
        style.fontSize,
        style.leading,
        fontVerticalMetrics,
        scaledMetrics,
      );
      return scaledMetrics;
    }
    let canvasMetrics = this.measureCanvasFontMetrics(style);
    this.logFontMetrics(fontFamily, weight, fontStyle, style.fontSize, style.leading, null, canvasMetrics);
    return canvasMetrics;
  }
  measureCanvasFontMetrics(style) {
    let measured = CanvasTextMetricsExport.measureFont(this.toCanvasFont(style));
    let ascent = Math.max(0, measured.ascent ?? style.fontSize);
    let descent = Math.max(0, measured.descent ?? 0);
    return { ascent, descent, lineGap: 0, lineHeight: ascent + descent + style.leading, baseline: ascent };
  }
  logFontMetrics(family, weight, style, fontSize, leading, parsedMetrics, pixelMetrics) {
    if (!TextField.LOG_FONT_METRICS) return;
    let key = [family, weight, style, parsedMetrics?.source ?? "fallback-canvas", fontSize, leading].join("|");
    if (this._lastMetricsLogKey !== key) {
      this._lastMetricsLogKey = key;
      console.debug("[TextField.fontMetrics]", {
        family,
        weight,
        style,
        fontSize,
        leading,
        source: parsedMetrics?.source ?? "fallback-canvas",
        parsedMetrics,
        pixelMetrics,
      });
    }
  }
  getLayoutLines() {
    return this.usesRichLayout()
      ? this.getRichLayout().lines.map((line) => ({
          text: line.text,
          start: line.start,
          width: line.width,
          height: line.height,
          y: line.y + TextField.GUTTER_TOP,
          metrics: line.metrics,
          fragments: line.fragments,
          measureGlyphPositions: line.measureGlyphPositions,
        }))
      : this.getPositionedPlainLines();
  }
  getLayoutLine(index) {
    return this.getLayoutLines()[index] ?? null;
  }
  getCharLayoutRect(index) {
    if (this.usesRichLayout()) return this.getRichCharLayoutRect(index);
    let layoutLines = this.getLayoutLines();
    for (let line of layoutLines) {
      let lineEnd = line.start + line.text.length;
      if (index >= line.start && index < lineEnd) {
        let offset = index - line.start;
        let lineGlyphPositions = this.getLineGlyphPositions(line);
        let x = this.getLineLeft(line) + lineGlyphPositions[offset];
        let width = Math.max(1, lineGlyphPositions[offset + 1] - lineGlyphPositions[offset]);
        return { x, y: line.y, width, height: line.height };
      }
    }
    return {
      x: 0,
      y: 0,
      width: Math.max(1, this.measureTextWidth(" ")),
      height: this.getStyleLineMetrics().lineHeight,
    };
  }
  wrapParagraph(paragraph, start, maxWidth) {
    if (paragraph.length === 0) return [{ text: "", start, width: 0 }];
    let words = paragraph.split(/(\s+)/).filter((part) => part.length > 0);
    let lines = [];
    let lineText = "";
    let lineWidth = 0;
    let lineStart = start;
    let nextStart = start;
    let pushLine = __name(() => {
      lines.push({ text: lineText, start: lineStart, width: lineWidth });
      lineText = "";
      lineWidth = 0;
      lineStart = nextStart;
    }, "pushLine");
    let lineWidthWith = __name((text) => this.measureTextWidth(lineText + text), "lineWidthWith");
    for (let word of words) {
      let isWhitespace = /^\s+$/.test(word);
      let remaining = word;
      for (; remaining.length > 0;) {
        let fullWidth = lineWidthWith(remaining);
        if (fullWidth <= maxWidth || /^ +$/.test(remaining)) {
          lineText += remaining;
          lineWidth = fullWidth;
          nextStart += remaining.length;
          remaining = "";
          break;
        }
        if (lineText.length > 0) {
          if (isWhitespace) {
            let fitCount = this.countFittingChars(lineText, remaining, maxWidth);
            if (fitCount > 0) {
              let prefix = remaining.slice(0, fitCount);
              lineText += prefix;
              lineWidth = this.measureTextWidth(lineText);
              nextStart += fitCount;
              remaining = remaining.slice(fitCount);
            }
          }
          pushLine();
          continue;
        }
        let charCount = this.countFittingChars("", remaining, maxWidth);
        if (charCount <= 0) {
          charCount = 1;
        }
        let chunk = remaining.slice(0, charCount);
        lineText = chunk;
        lineWidth = this.measureTextWidth(chunk);
        nextStart += charCount;
        remaining = remaining.slice(charCount);
        if (remaining.length > 0) {
          pushLine();
        }
      }
    }
    if (lineText.length > 0 || lines.length === 0) {
      lines.push({ text: lineText, start: lineStart, width: lineWidth });
    }
    return lines;
  }
  countFittingChars(prefix, text, maxWidth) {
    let low = 0;
    let high = text.length;
    for (; low < high;) {
      let mid = Math.floor((low + high + 1) / 2);
      let candidate = prefix + text.slice(0, mid);
      if (this.measureTextWidth(candidate) <= maxWidth) {
        low = mid;
      } else {
        high = mid - 1;
      }
    }
    return low;
  }
  measureTextWidth(text) {
    return this.measureStyledTextWidth(text, this.getBaseTextStyle());
  }
  measureStyledTextWidth(text, style) {
    if (text.length === 0) return 0;
    let cacheKey = `${this.createStyleKey(style)}|${text}`;
    let cachedWidth = this._textWidthCache.get(cacheKey);
    if (cachedWidth != null) return cachedWidth;
    let nativeWidth = NativeFontText.measure(text, this.toNativeTextFormat(style));
    if (nativeWidth != null) {
      this.storeTextWidth(cacheKey, nativeWidth);
      return nativeWidth;
    }
    let pixelWidth = this._pixelFontRenderer.measureTextWidth(text, this.toPixelFontStyle(style));
    if (pixelWidth != null) {
      this.storeTextWidth(cacheKey, pixelWidth);
      return pixelWidth;
    }
    let measureContext = TextField._measureContext;
    if (measureContext == null) return 0;
    measureContext.font = this.toCanvasFont(style);
    let metrics = measureContext.measureText(text);
    let letterSpacing = Number(this.activeTextFormat.letterSpacing ?? 0);
    let spacingTotal = letterSpacing !== 0 && text.length > 1 ? letterSpacing * (text.length - 1) : 0;
    let width = Math.max(0, Math.ceil(metrics.width + spacingTotal));
    this.storeTextWidth(cacheKey, width);
    return width;
  }
  toCanvasFont(style) {
    let fontSize = style.fontSize;
    let fontFamily = style.fontFamily;
    let italic = style.italic ? "italic " : "";
    let bold = style.bold ? "bold " : "";
    return `${italic}${bold}${fontSize}px ${fontFamily}`;
  }
  getLetterSpacing() {
    return Number(this.activeTextFormat.letterSpacing ?? 0);
  }
  toPixelFontStyle(style) {
    return {
      fontFamily: style.fontFamily,
      fontSize: style.fontSize,
      bold: style.bold,
      italic: style.italic,
      color: style.color,
      antiAliasType: this.antiAliasType,
      letterSpacing: this.getLetterSpacing(),
    };
  }
  createStyleKey(style) {
    return [
      style.fontFamily,
      style.fontSize,
      style.bold === true ? 1 : 0,
      style.italic === true ? 1 : 0,
      style.leading,
      this.getLetterSpacing(),
      this.antiAliasType,
      this.gridFitType,
      this.activeTextFormat.kerning,
      this.activeTextFormat.align,
      this.activeTextFormat.tabStops?.join(","),
      this.stage?.quality ?? TextField.defaultStageQuality,
      NativeFontText.revision,
    ].join("|");
  }
  storeTextWidth(key, width) {
    for (
      this._textWidthCache.has(key) && this._textWidthCache.delete(key), this._textWidthCache.set(key, width);
      this._textWidthCache.size > TextField.TEXT_WIDTH_CACHE_LIMIT;
    ) {
      let value = this._textWidthCache.keys().next().value;
      if (value == null) break;
      this._textWidthCache.delete(value);
    }
  }
  captureScrollExtents() {
    return this._scrollH > 0 || this._scrollV > 1
      ? { previousMaxScrollH: this.maxScrollH, previousMaxScrollV: this.maxScrollV }
      : null;
  }
  setHtmlPlainText(text, previousScroll) {
    let plainText = text ?? "";
    if (this.restrict != null && this.restrict.length > 0) {
      let regExp = new RegExp(`[^${this.restrict}]`, "g");
      plainText = plainText.replace(regExp, "");
    }
    if (this.maxChars > 0) {
      plainText = plainText.slice(0, this.maxChars);
    }
    this._text = plainText;
    if (this._selectionBeginIndex > plainText.length) {
      this._selectionBeginIndex = plainText.length;
    }
    if (this._selectionEndIndex > plainText.length) {
      this._selectionEndIndex = plainText.length;
    }
    if (this._caretIndex > plainText.length) {
      this._caretIndex = plainText.length;
    }
    if (this._selectionAnchorIndex > plainText.length) {
      this._selectionAnchorIndex = plainText.length;
    }
    if (this._selectionFocusIndex > plainText.length) {
      this._selectionFocusIndex = plainText.length;
    }
    this._selectionAnchorIndex = this._selectionBeginIndex;
    this._selectionFocusIndex = this._selectionEndIndex;
    this.invalidateTextLayout();
    let scrollChanged = false;
    if (previousScroll !== null) {
      let maxScrollH = this.maxScrollH;
      let maxScrollV = this.maxScrollV;
      let clampedScrollH = Math.min(this._scrollH, maxScrollH);
      let clampedScrollV = Math.min(this._scrollV, maxScrollV);
      let scrollClamped = clampedScrollH !== this._scrollH || clampedScrollV !== this._scrollV;
      this._scrollH = clampedScrollH;
      this._scrollV = clampedScrollV;
      if (scrollClamped) {
        this.resetCaretBlink();
      }
      scrollChanged =
        scrollClamped ||
        maxScrollH !== previousScroll.previousMaxScrollH ||
        maxScrollV !== previousScroll.previousMaxScrollV;
    }
    this.updateStyle();
    if (scrollChanged) {
      this.dispatchEvent(new FlashEvent(FlashEvent.SCROLL));
    }
  }
  usesRichLayout() {
    return (
      !this.displayAsPassword &&
      (this._htmlHasFormatting || ((this.activeTextFormat.tabStops?.length ?? 0) > 0 && this._text.includes("	")))
    );
  }
  needsSurfaceRendering() {
    return this.usesNativeFont() || this.usesRichLayout() || this.usesPixelFont() || this.usesSupersampling();
  }
  usesLineWrapping(surfaceRendering) {
    return !surfaceRendering && this.wordWrap && this._fieldWidth > 0;
  }
  hasFixedSize() {
    return this.autoSize === TextFieldAutoSize.NONE;
  }
  getVisiblePlainLines(layout = this.getPlainLayout()) {
    let scrollWindow = this.getScrollWindow(layout);
    return this.getPositionedPlainLines(layout).slice(scrollWindow.firstVisibleLine, scrollWindow.endVisibleLine);
  }
  getWrappedText(visibleOnly = false) {
    return visibleOnly
      ? this.getVisiblePlainLines().map((line) => line.text).join(`
`)
      : this.getLayoutLines().map((line) => line.text).join(`
`);
  }
  getClippedSurfaceRect(width, height) {
    let clampedWidth = Math.max(1, Math.trunc(width));
    let clampedHeight = Math.max(1, Math.trunc(height));
    if (this._visibleClipRect == null) return new FlashRectangle(0, 0, clampedWidth, clampedHeight);
    let clipX = Math.max(0, Math.min(clampedWidth - 1, Math.trunc(this._visibleClipRect.x)));
    let clipY = Math.max(0, Math.min(clampedHeight - 1, Math.trunc(this._visibleClipRect.y)));
    let clipWidth = Math.max(1, Math.min(clampedWidth - clipX, Math.trunc(this._visibleClipRect.width)));
    let clipHeight = Math.max(1, Math.min(clampedHeight - clipY, Math.trunc(this._visibleClipRect.height)));
    return new FlashRectangle(clipX, clipY, clipWidth, clipHeight);
  }
  rectanglesEqual(first, second) {
    return first == null || second == null
      ? first == null && second == null
      : first.x === second.x && first.y === second.y && first.width === second.width && first.height === second.height;
  }
  usesSupersampling() {
    return TextField.SUPERSAMPLE_SCALE > 1 && !this.usesNativeFont() && !this.usesPixelFont();
  }
  getSupersampleScale() {
    return this.usesSupersampling() ? TextField.SUPERSAMPLE_SCALE : 1;
  }
  getInverseScale(scale) {
    return 1 / Math.max(1, scale);
  }
  getVerticalScaleFor(style) {
    return this.usesNativeFont(style) || !this.usesSupersampling()
      ? 1
      : TextField._verticalCalibration.getCalibratedScaleY(this.toCalibrationRequest(style));
  }
  applyBaselineShift(baselineY, ascent, style) {
    if (this.usesNativeFont(style) || !this.usesSupersampling()) return baselineY;
    let request = this.toCalibrationRequest(style);
    let baselineShift = TextField._verticalCalibration.getBaselineShift(request);
    return TextVerticalCalibration.positiveDifference(baselineY, baselineShift);
  }
  toCalibrationRequest(style) {
    let normalStyle = { ...style, italic: false };
    return {
      fontFamily: normalStyle.fontFamily,
      fontSize: normalStyle.fontSize,
      bold: normalStyle.bold,
      font: this.toCanvasFont(normalStyle),
      textRenderScale: this.getSupersampleScale(),
      supersampleScale: Math.max(this.getSupersampleScale(), TextField.CALIBRATION_SUPERSAMPLE_SCALE),
    };
  }
  usesPixelFont() {
    return this._pixelFontRenderer.supportsFontFamily(this.activeTextFormat.font);
  }
  toNativeTextFormat(style = this.getBaseTextStyle()) {
    return {
      ...(this._renderColorTransform ? { colorTransform: this._renderColorTransform } : {}),
      ...style,
      antiAliasType: this.antiAliasType,
      gridFitType: this.gridFitType,
      sharpness: this.sharpness,
      thickness: this.thickness,
      letterSpacing: this.getLetterSpacing(),
      kerning: this.activeTextFormat.kerning === true,
      textAlign: this.activeTextFormat.align ?? "left",
      stageQuality: (this.stage?.quality ?? TextField.defaultStageQuality).toLowerCase() === "low" ? "low" : "high",
    };
  }
  usesNativeFont(style = this.getBaseTextStyle()) {
    return NativeFontText.supports(this.toNativeTextFormat(style));
  }
  canDrawNativeText(style, text) {
    return this.antiAliasType === "advanced" && NativeFontText.supports(this.toNativeTextFormat(style), text);
  }
  getRightGutter() {
    return this.usesNativeFont() ? 2 : TextField.GUTTER_RIGHT;
  }
  getBottomGutter() {
    return this.usesNativeFont() ? 2 : TextField.GUTTER_BOTTOM;
  }
  toFieldWidth(textWidth) {
    return this.usesNativeFont()
      ? Math.round(
          (textWidth + 4 + (this._text.length ? NativeFontText.getItalicOverhang(this.toNativeTextFormat()) : 0)) * 20,
        ) / 20
      : Math.ceil(textWidth + TextField.GUTTER_LEFT + this.getRightGutter());
  }
  toFieldHeight(textHeight) {
    return this.usesNativeFont()
      ? textHeight + 4
      : Math.ceil(textHeight + TextField.GUTTER_TOP + this.getBottomGutter());
  }
  invalidateTextLayout() {
    this._richLayoutCache = null;
    this._richLayoutCacheKey = null;
    this._plainLayoutCache = null;
    this._plainLayoutCacheState = null;
  }
  createLayoutState() {
    return {
      text: this.displayAsPassword ? "*".repeat(this._text.length) : this._text,
      multiline: this.multiline,
      wordWrap: this.wordWrap,
      autoSize: this.autoSize,
      explicitWidth: this._fieldWidth,
      explicitHeight: this._fieldHeight,
      styleKey: this.createStyleKey(this.getBaseTextStyle()),
    };
  }
  layoutStateEquals(previous, current) {
    return (
      previous != null &&
      previous.text === current.text &&
      previous.multiline === current.multiline &&
      previous.wordWrap === current.wordWrap &&
      previous.autoSize === current.autoSize &&
      previous.explicitWidth === current.explicitWidth &&
      previous.explicitHeight === current.explicitHeight &&
      previous.styleKey === current.styleKey
    );
  }
  getBaseTextStyle() {
    return {
      bold: this.activeTextFormat.bold === true,
      italic: this.activeTextFormat.italic === true,
      underline: this.activeTextFormat.underline === true,
      color: this.textColor,
      href: null,
      cssClass: null,
      fontFamily: this.activeTextFormat.font ?? TextField.DEFAULT_FONT_FAMILY,
      fontSize: this.getFontSize(),
      leading: this.getLeading(),
    };
  }
  getSurfaceWidth() {
    return this.getLayoutWidth();
  }
  getLayoutHeight() {
    return this.usesRichLayout() ? this.getRichLayout().height : this.getPlainLayout().height;
  }
  getSurfaceHeight() {
    let height = Math.max(1, Math.ceil(this.height || 1));
    return this.autoSize === TextFieldAutoSize.NONE ? height + TextField.SURFACE_EXTRA_HEIGHT : height;
  }
  getLayoutWidth() {
    return this.autoSize === TextFieldAutoSize.NONE
      ? this._fieldWidth
      : this.wordWrap && this._fieldWidth > 0
        ? this._fieldWidth
        : this.usesRichLayout()
          ? this.getRichLayout().width
          : this.getPlainLayout().width;
  }
  getContentWidth() {
    return Math.max(1, this.getLayoutWidth() - (TextField.GUTTER_LEFT + this.getRightGutter()));
  }
  renderTextSurface() {
    if (this.getPixiContainer().parent == null && this.usesNativeFont()) {
      this._surfaceRenderPending = true;
      return;
    }
    this._surfaceRenderPending = false;
    let width = Math.max(
      1,
      Math.ceil(this.autoSize === TextFieldAutoSize.NONE ? this._fieldWidth : this.getSurfaceWidth()),
    );
    let height = Math.max(
      1,
      Math.ceil(this.autoSize === TextFieldAutoSize.NONE ? this._fieldHeight : this.getLayoutHeight()),
    );
    let supersampleScale = this.getSupersampleScale();
    let canvasWidth = Math.max(1, Math.ceil(width * supersampleScale));
    let surfaceHeight = this.getSurfaceHeight();
    let canvasHeight = Math.max(1, Math.ceil(surfaceHeight * supersampleScale));
    if (this._textSurfaceCanvas == null) {
      this._textSurfaceCanvas = createCanvasSurface(canvasWidth, canvasHeight);
      this._surfaceContext = this._textSurfaceCanvas != null ? getCanvasContext2d(this._textSurfaceCanvas) : null;
    }
    if (this._textSurfaceCanvas == null || this._surfaceContext == null) return;
    if (this._textSurfaceCanvas.width !== canvasWidth || this._textSurfaceCanvas.height !== canvasHeight) {
      this._textSurfaceCanvas.width = canvasWidth;
      this._textSurfaceCanvas.height = canvasHeight;
    }
    this.paintField(this._textSurfaceCanvas, this._surfaceContext, width, height, supersampleScale, false);
    let textSurfaceTexture = this._textSurfaceTexture;
    textSurfaceTexture.source?.update?.();
    textSurfaceTexture.update?.();
    this.updateSurfaceTextureFrame(width, surfaceHeight, supersampleScale);
    this.positionSurfaceSprite(supersampleScale, width, surfaceHeight);
  }
  onAddedToPixiParent = __name(() => {
    if (this._surfaceRenderPending && !this._fieldDisposed) {
      this.renderTextSurface();
      this.refreshMasksOnMove(true);
    }
  }, "onAddedToPixiParent");
  updateSurfaceTextureFrame(width, height, scale) {
    let clippedSurfaceRect = this.getClippedSurfaceRect(width, height);
    if (!(
      clippedSurfaceRect.x > 0 ||
      clippedSurfaceRect.y > 0 ||
      clippedSurfaceRect.width < width ||
      clippedSurfaceRect.height < height
    )) {
      this._clippedSurfaceTexture?.destroy(false);
      this._clippedSurfaceTexture = null;
      this._surfaceSprite.texture = this._textSurfaceTexture;
      return;
    }
    this._clippedSurfaceTexture?.destroy(false);
    this._clippedSurfaceTexture = null;
    let rectangle = new Rectangle(
      clippedSurfaceRect.x * scale,
      clippedSurfaceRect.y * scale,
      clippedSurfaceRect.width * scale,
      clippedSurfaceRect.height * scale,
    );
    let originalRect = new Rectangle(0, 0, rectangle.width, rectangle.height);
    let texture = new Texture({
      source: this._textSurfaceTexture.source,
      frame: rectangle,
      orig: originalRect,
      dynamic: true,
    });
    this._clippedSurfaceTexture = texture;
    this._surfaceSprite.texture = texture;
  }
  positionSurfaceSprite(scale, width = 0, height = 0) {
    let surfaceSprite = this._surfaceSprite;
    let inverseScale = this.getInverseScale(scale);
    let clippedSurfaceRect = this.getClippedSurfaceRect(width, height);
    if (surfaceSprite.scale?.set != null) {
      surfaceSprite.scale.set(inverseScale, inverseScale);
    } else {
      if (surfaceSprite.scale != null) {
        surfaceSprite.scale.x = inverseScale;
        surfaceSprite.scale.y = inverseScale;
      }
    }
    this._surfaceSprite.x = clippedSurfaceRect.x;
    this._surfaceSprite.y = clippedSurfaceRect.y;
    surfaceSprite.roundPixels = true;
    let source = this._textSurfaceTexture.source;
    if (source != null) {
      source.scaleMode = scale > 1 ? "linear" : "nearest";
    }
  }
  paintField(canvas, context, width, height, scale = 1, drawSelection = !this.isInputField()) {
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.imageSmoothingEnabled = false;
    context.setTransform(scale, 0, 0, scale, 0, 0);
    if (this.background) {
      context.fillStyle = `#${toRgb24(this.backgroundColor).toString(16).padStart(6, "0")}`;
      context.fillRect(0, 0, width, height);
    }
    if (this.border) {
      context.strokeStyle = `#${toRgb24(this.borderColor).toString(16).padStart(6, "0")}`;
      context.lineWidth = 1;
      context.strokeRect(0.5, 0.5, Math.max(0, width - 1), Math.max(0, height - 1));
    }
    context.textBaseline = "alphabetic";
    if (this.usesRichLayout()) {
      this.paintRichLayout(context, width, height, scale, drawSelection);
      context.setTransform(1, 0, 0, 1, 0, 0);
      return;
    }
    let plainLayout = this.getPlainLayout();
    let baseTextStyle = this.getBaseTextStyle();
    let positionedPlainLines = this.getPositionedPlainLines(plainLayout);
    let scrollWindow = this.getScrollWindow(plainLayout);
    if (drawSelection && (this.alwaysShowSelection || this._hasFocus) && this.hasSelectedText()) {
      let selectionColor = this._hasFocus ? "rgba(0, 120, 215, 0.35)" : "rgba(136, 136, 136, 0.35)";
      for (let selectionRect of this.getSelectionRects(this._selectionBeginIndex, this._selectionEndIndex))
        if (!(selectionRect.y + selectionRect.height < 0 || selectionRect.y > height)) {
          context.fillStyle = selectionColor;
          context.fillRect(selectionRect.x, selectionRect.y, selectionRect.width, selectionRect.height);
        }
    }
    context.font = this.toCanvasFont(baseTextStyle);
    context.fillStyle = `#${toRgb24(baseTextStyle.color).toString(16).padStart(6, "0")}`;
    for (let i = scrollWindow.firstVisibleLine; i < scrollWindow.endVisibleLine; i++) {
      let plainLine = positionedPlainLines[i];
      let metrics = plainLine.metrics ?? this.getStyleLineMetrics(baseTextStyle);
      let rawBaselineY = plainLine.y + metrics.baseline - scrollWindow.scrollOffsetY;
      let baselineY = this.usesNativeFont(baseTextStyle) ? rawBaselineY : Math.round(rawBaselineY);
      let lineLeft = Math.round(this.getLineLeft(plainLine) - this.scrollH);
      let verticalScale = this.getVerticalScaleFor(baseTextStyle);
      let shiftedBaselineY = this.applyBaselineShift(baselineY, metrics.ascent, baseTextStyle);
      this.drawWithVerticalScale(context, scale, shiftedBaselineY, verticalScale, () => {
        this.drawTextRun(context, baseTextStyle, plainLine.text, lineLeft, baselineY, metrics);
      });
      if (
        !this.paintsUnderlinesSeparately() &&
        !this.canDrawNativeText(baseTextStyle, plainLine.text) &&
        baseTextStyle.underline &&
        plainLine.text.trim().length > 0
      ) {
        let underlineY = Math.round(baselineY + Math.max(1, Math.round(metrics.descent * 0.5))) + 0.5;
        context.beginPath();
        context.strokeStyle = `#${toRgb24(baseTextStyle.color).toString(16).padStart(6, "0")}`;
        context.lineWidth = 1;
        context.moveTo(lineLeft, underlineY);
        context.lineTo(Math.round(lineLeft + plainLine.width + TextField.UNDERLINE_EXTRA_WIDTH), underlineY);
        context.stroke();
      }
    }
    if (drawSelection && this.selectable && this._hasFocus) {
      let caretViewRect = this.getCaretViewRect(this._caretIndex);
      let caretX = Math.round(caretViewRect.x);
      let caretY = Math.round(caretViewRect.y);
      let caretHeight = Math.max(1, caretViewRect.height);
      if (this._caretVisible) {
        context.fillStyle = `#${toRgb24(this.textColor).toString(16).padStart(6, "0")}`;
        context.fillRect(caretX, caretY, 1, caretHeight);
      }
    }
  }
  drawPlainUnderlines() {
    let layoutLines = this.getLayoutLines();
    let contentWidth = Math.max(1, this.width - (TextField.GUTTER_LEFT + this.getRightGutter()));
    let color = toRgb24(this.textColor);
    this.graphics.beginFill(color);
    for (let line of layoutLines) {
      if (line.text.trim().length === 0 || line.width <= 0) continue;
      let alignOffset = this.getAlignOffset(line.width, contentWidth);
      let x = Math.round(TextField.GUTTER_LEFT + alignOffset - this.scrollH);
      let y =
        Math.round(
          line.y +
            (line.metrics?.baseline ?? line.height) +
            Math.max(1, Math.round((line.metrics?.descent ?? 0) * 0.5)) -
            this.getScrollOffsetY(),
        ) + 0.5;
      this.graphics.drawRect(x, y, Math.max(1, Math.round(line.width) + TextField.UNDERLINE_EXTRA_WIDTH), 1);
    }
    this.graphics.endFill();
  }
  paintRichLayout(context, width, height, scale, drawSelection) {
    let richLayout = this.getRichLayout();
    let scrollWindow = this.getScrollWindow(richLayout);
    if (drawSelection && (this.alwaysShowSelection || this._hasFocus) && this.hasSelectedText())
      for (let selectionRect of this.getSelectionRects(this._selectionBeginIndex, this._selectionEndIndex))
        if (!(selectionRect.y + selectionRect.height < 0 || selectionRect.y > height)) {
          context.fillStyle = this._hasFocus ? "rgba(0, 120, 215, 0.35)" : "rgba(136, 136, 136, 0.35)";
          context.fillRect(selectionRect.x, selectionRect.y, selectionRect.width, selectionRect.height);
        }
    for (let i = scrollWindow.firstVisibleLine; i < scrollWindow.endVisibleLine; i++) {
      let layoutLine = richLayout.lines[i];
      let alignOffset = this.getAlignOffset(layoutLine.width, this.getContentWidth());
      let baselineY = TextField.GUTTER_TOP + layoutLine.y + layoutLine.metrics.baseline - scrollWindow.scrollOffsetY;
      let roundedBaselineY = this.usesNativeFont() ? baselineY : Math.round(baselineY);
      for (let fragment of layoutLine.fragments) {
        if (fragment.text === "	") continue;
        let x = Math.round(TextField.GUTTER_LEFT + alignOffset + fragment.x - this.scrollH);
        let color = toRgb24(fragment.style.color);
        let verticalScale = this.getVerticalScaleFor(fragment.style);
        let shiftedBaselineY = this.applyBaselineShift(roundedBaselineY, layoutLine.metrics.ascent, fragment.style);
        this.drawWithVerticalScale(context, scale, shiftedBaselineY, verticalScale, () => {
          context.font = this.toCanvasFont(fragment.style);
          context.fillStyle = `#${color.toString(16).padStart(6, "0")}`;
          this.drawTextRun(context, fragment.style, fragment.text, x, roundedBaselineY, layoutLine.metrics);
        });
        if (
          !this.paintsUnderlinesSeparately() &&
          !this.canDrawNativeText(fragment.style, fragment.text) &&
          fragment.style.underline &&
          fragment.text.trim().length > 0
        ) {
          let underlineY =
            Math.round(roundedBaselineY + Math.max(1, Math.round(layoutLine.metrics.descent * 0.5))) + 0.5;
          context.beginPath();
          context.strokeStyle = `#${color.toString(16).padStart(6, "0")}`;
          context.lineWidth = 1;
          context.moveTo(x, underlineY);
          context.lineTo(Math.round(x + fragment.width + TextField.UNDERLINE_EXTRA_WIDTH), underlineY);
          context.stroke();
        }
      }
    }
    for (let placedImage of richLayout.images ?? []) {
      let imageY = TextField.GUTTER_TOP + placedImage.y - scrollWindow.scrollOffsetY;
      if (!(imageY + placedImage.height < 0 || imageY > height || placedImage.entry.bitmap == null)) {
        context.drawImage(
          placedImage.entry.bitmap,
          TextField.GUTTER_LEFT + placedImage.x - this.scrollH,
          imageY,
          placedImage.width,
          placedImage.height,
        );
      }
    }
    if (drawSelection && this.selectable && this._hasFocus) {
      let caretViewRect = this.getCaretViewRect(this._caretIndex);
      context.fillStyle = `#${toRgb24(this.textColor).toString(16).padStart(6, "0")}`;
      if (this._caretVisible) {
        context.fillRect(
          Math.round(caretViewRect.x),
          Math.round(caretViewRect.y),
          1,
          Math.max(1, caretViewRect.height),
        );
      }
    }
    context.setTransform(1, 0, 0, 1, 0, 0);
  }
  getAlignOffset(width, contentWidth) {
    switch (this.activeTextFormat.align) {
      case "center":
        return Math.max(0, (contentWidth - width) / 2);
      case "right":
        return Math.max(0, contentWidth - width);
      default:
        return 0;
    }
  }
  getRichLayout() {
    let layoutCacheKey = JSON.stringify([this.createLayoutState(), this.textColor]);
    if (this._richLayoutCache != null && this._richLayoutCacheKey === layoutCacheKey) return this._richLayoutCache;
    let baseTextStyle = this.getBaseTextStyle(),
      runs = this.resolveRunStyles(),
      wrapWidth =
        this.wordWrap && this._fieldWidth > 0
          ? Math.max(1, this._fieldWidth - (TextField.GUTTER_LEFT + this.getRightGutter()))
          : Number.POSITIVE_INFINITY,
      lines = [],
      placedImages = [],
      contentWidth = Math.max(1, this._fieldWidth - (TextField.GUTTER_LEFT + this.getRightGutter())),
      fragments = [],
      lineText = "",
      penX = 0,
      lineLeading = baseTextStyle.leading,
      lineMetrics = this.getStyleLineMetrics(baseTextStyle),
      lineHeight = lineMetrics.lineHeight,
      lineY = 0,
      charIndex = 0,
      lineStart = 0,
      availableWidth = wrapWidth,
      startLine = __name(() => {
        if (((penX = 0), (availableWidth = wrapWidth), !!this.multiline))
          for (let image of placedImages)
            lineY >= image.y + image.height + image.entry.image.vspace ||
              (image.entry.image.align === "left"
                ? (penX = Math.max(penX, image.x + image.width + image.entry.image.hspace))
                : (availableWidth = Math.min(availableWidth, image.x - image.entry.image.hspace)));
      }, "startLine"),
      pushRichLine = __name(() => {
        (lines.push({
          start: lineStart,
          text: lineText,
          width: penX,
          height: lineHeight,
          y: lineY,
          metrics: lineMetrics,
          fragments,
        }),
          (lineY += lineHeight),
          (fragments = []),
          (lineText = ""),
          (penX = 0),
          (lineLeading = baseTextStyle.leading),
          (lineMetrics = this.getStyleLineMetrics(baseTextStyle)),
          (lineHeight = lineMetrics.lineHeight),
          (lineStart = charIndex),
          startLine());
      }, "pushRichLine"),
      addStyleMetrics = __name((style) => {
        let styleLineMetrics = this.getStyleLineMetrics(style);
        (fragments.length === 0 && lineText.length === 0
          ? ((lineLeading = style.leading), (lineMetrics = styleLineMetrics))
          : (lineMetrics = combineLineMetrics([lineMetrics, styleLineMetrics], lineLeading)),
          (lineHeight = lineMetrics.lineHeight));
      }, "addStyleMetrics"),
      findMergeableFragment = __name((style) => {
        let lastFragment = fragments[fragments.length - 1] ?? null;
        return lastFragment != null &&
          lastFragment.style.bold === style.bold &&
          lastFragment.style.italic === style.italic &&
          lastFragment.style.underline === style.underline &&
          lastFragment.style.color === style.color &&
          lastFragment.style.href === style.href &&
          lastFragment.style.cssClass === style.cssClass &&
          lastFragment.style.fontFamily === style.fontFamily &&
          lastFragment.style.fontSize === style.fontSize &&
          lastFragment.style.leading === style.leading &&
          lastFragment.end === charIndex &&
          lastFragment.text !== "	"
          ? lastFragment
          : null;
      }, "lastFragmentIf"),
      measureAppendedWidth = __name((text, style) => {
        let mergeableFragment = findMergeableFragment(style);
        return mergeableFragment != null
          ? mergeableFragment.x + this.measureStyledTextWidth(mergeableFragment.text + text, style)
          : penX + this.measureStyledTextWidth(text, style);
      }, "fragmentEndX"),
      appendText = __name((text, style) => {
        if (text.length === 0) return;
        addStyleMetrics(style);
        let endX = measureAppendedWidth(text, style),
          mergeableFragment = findMergeableFragment(style);
        (mergeableFragment != null
          ? ((mergeableFragment.text += text),
            (mergeableFragment.end += text.length),
            (mergeableFragment.width = endX - mergeableFragment.x))
          : fragments.push({
              text,
              start: charIndex,
              end: charIndex + text.length,
              x: penX,
              width: endX - penX,
              style,
            }),
          (lineText += text),
          (penX = endX),
          (charIndex += text.length));
      }, "appendText");
    for (let item of this._inlineImages.content(runs)) {
      if (item.kind === "image") {
        let entry = item.entry;
        if (entry.bitmap == null) continue;
        lineText.length > 0 && pushRichLine();
        let width = entry.image.width ?? entry.bitmap.width,
          height = entry.image.height ?? entry.bitmap.height,
          imageClearY = placedImages
            .filter((placed) => placed.entry.image.align === entry.image.align)
            .reduce(
              (maxBottom, placed) => Math.max(maxBottom, placed.y + placed.height + placed.entry.image.vspace),
              lineY,
            );
        for (; lineY < imageClearY;) pushRichLine();
        let imageX = entry.image.align === "right" ? contentWidth - width - entry.image.hspace : entry.image.hspace;
        if ((placedImages.push({ entry, x: imageX, y: lineY + entry.image.vspace, width, height }), !this.multiline))
          for (; lineY < placedImages[placedImages.length - 1].y + height + entry.image.vspace;) pushRichLine();
        startLine();
        continue;
      }
      let run = item.run;
      for (let segment of run.text.split(/(\n|\t)/)) {
        if (
          segment ===
          `
`
        ) {
          (addStyleMetrics(run.style), pushRichLine(), (charIndex += 1), (lineStart = charIndex));
          continue;
        }
        if (segment === "	" && (this.activeTextFormat.tabStops?.length ?? 0) > 0) {
          addStyleMetrics(run.style);
          let nextTabStop = this.activeTextFormat.tabStops.find((candidate) => candidate > penX),
            tabWidth = Math.max(1, this.measureStyledTextWidth("    ", run.style)),
            tabEndX = nextTabStop ?? (Math.floor(penX / tabWidth) + 1) * tabWidth;
          (fragments.push({
            text: "	",
            start: charIndex,
            end: charIndex + 1,
            x: penX,
            width: tabEndX - penX,
            style: run.style,
          }),
            (lineText += "	"),
            (penX = tabEndX),
            charIndex++);
          continue;
        }
        for (let word of segment.split(/(\s+)/)) {
          if (word.length === 0) continue;
          let isWhitespace = /^\s+$/.test(word);
          for (
            ;
            lineText.length === 0 &&
            (penX >= availableWidth ||
              (!isWhitespace &&
                (penX > 0 || availableWidth < wrapWidth) &&
                measureAppendedWidth(word.charAt(0), run.style) > availableWidth));
          )
            pushRichLine();
          if (
            (this.wordWrap &&
              Number.isFinite(wrapWidth) &&
              !isWhitespace &&
              lineText.length > 0 &&
              measureAppendedWidth(word, run.style) > availableWidth &&
              pushRichLine(),
            isWhitespace && lineText.length === 0)
          ) {
            ((charIndex += word.length), (lineStart = charIndex));
            continue;
          }
          if (
            this.wordWrap &&
            Number.isFinite(wrapWidth) &&
            !isWhitespace &&
            measureAppendedWidth(word, run.style) > availableWidth
          ) {
            for (let character of word) {
              for (
                lineText.length > 0 && measureAppendedWidth(character, run.style) > availableWidth && pushRichLine();
                lineText.length === 0 &&
                (penX > 0 || availableWidth < wrapWidth) &&
                measureAppendedWidth(character, run.style) > availableWidth;
              )
                pushRichLine();
              appendText(character, run.style);
            }
            continue;
          }
          appendText(word, run.style);
        }
      }
    }
    let imagesBottom = placedImages.reduce(
      (bottom, placed) => Math.max(bottom, placed.y + placed.height + placed.entry.image.vspace),
      0,
    );
    for (; lineY + lineHeight < imagesBottom;) pushRichLine();
    (fragments.length > 0 || lines.length === 0 || lineY < imagesBottom) && pushRichLine();
    let isEmptyContent = this._text.length === 0 && placedImages.length === 0,
      isEmptyInput = isEmptyContent && this.isInputField(),
      textWidth = placedImages.reduce(
        (maxRight, placed) => Math.max(maxRight, placed.x + placed.width + placed.entry.image.hspace),
        lines.reduce((maxWidth, line) => Math.max(maxWidth, line.width), 0),
      ),
      textHeight = isEmptyContent && !isEmptyInput ? 0 : lines.reduce((total, line) => total + line.height, 0);
    return (
      (this._richLayoutCacheKey = layoutCacheKey),
      (this._richLayoutCache = {
        width:
          this.autoSize === TextFieldAutoSize.NONE
            ? this._fieldWidth
            : Math.max(
                isEmptyInput ? TextField.EMPTY_INPUT_MIN_WIDTH : isEmptyContent ? TextField.EMPTY_FIELD_MIN_SIZE : 1,
                this.toFieldWidth(textWidth),
              ),
        height:
          this.autoSize === TextFieldAutoSize.NONE
            ? this._fieldHeight
            : Math.max(
                isEmptyContent && !isEmptyInput ? TextField.EMPTY_FIELD_MIN_SIZE : 1,
                this.toFieldHeight(textHeight),
              ),
        textWidth,
        textHeight,
        lines,
        images: placedImages,
      }),
      this._richLayoutCache
    );
  }
  getPlainLayout() {
    let layoutState = this.createLayoutState();
    if (this._plainLayoutCache != null && this.layoutStateEquals(this._plainLayoutCacheState, layoutState))
      return this._plainLayoutCache;
    let text = layoutState.text;
    let paragraphs = text.length > 0 ? text.split(/\r\n|\r|\n/) : [""];
    let baseTextStyle = this.getBaseTextStyle();
    let styleLineMetrics = this.getStyleLineMetrics(baseTextStyle);
    let contentWidth = Math.max(1, this._fieldWidth - (TextField.GUTTER_LEFT + this.getRightGutter()));
    let wrapWidth = this.wordWrap && this._fieldWidth > 0 ? contentWidth : Number.POSITIVE_INFINITY;
    let lines = [];
    let positionedLines = [];
    let lineY = 0;
    let textOffset = 0;
    for (let paragraph of paragraphs) {
      let segments = this.multiline ? [paragraph] : [paragraph.replace(/[\r\n]+/g, "")];
      for (let segment of segments) {
        let wrappedLines =
          this.wordWrap && Number.isFinite(wrapWidth)
            ? this.wrapParagraph(segment, textOffset, wrapWidth)
            : [{ text: segment, start: textOffset, width: this.measureTextWidth(segment) }];
        for (let wrappedLine of wrappedLines) {
          lines.push({
            start: wrappedLine.start,
            text: wrappedLine.text,
            width: wrappedLine.width,
            height: styleLineMetrics.lineHeight,
            y: lineY,
            metrics: styleLineMetrics,
            fragments: [],
            measureGlyphPositions: null,
          });
          positionedLines.push({
            text: wrappedLine.text,
            start: wrappedLine.start,
            width: wrappedLine.width,
            height: styleLineMetrics.lineHeight,
            y: lineY + TextField.GUTTER_TOP,
            metrics: styleLineMetrics,
            measureGlyphPositions: null,
          });
          lineY += styleLineMetrics.lineHeight;
        }
        textOffset += segment.length + 1;
      }
    }
    if (lines.length === 0) {
      lines.push({
        start: 0,
        text: "",
        width: 0,
        height: styleLineMetrics.lineHeight,
        y: 0,
        metrics: styleLineMetrics,
        fragments: [],
        measureGlyphPositions: null,
      });
      positionedLines.push({
        text: "",
        start: 0,
        width: 0,
        height: styleLineMetrics.lineHeight,
        y: TextField.GUTTER_TOP,
        metrics: styleLineMetrics,
        measureGlyphPositions: null,
      });
    }
    let isEmptyText = text.length === 0;
    let isEmptyInput = isEmptyText && this.isInputField();
    let textWidth = 0;
    let textHeight = 0;
    for (let layoutLine of lines) {
      textWidth = Math.max(textWidth, layoutLine.width);
      if (!isEmptyText || isEmptyInput) {
        textHeight = Math.max(textHeight, layoutLine.y + layoutLine.height);
      }
    }
    this._plainLayoutCache = {
      width:
        this.autoSize === TextFieldAutoSize.NONE
          ? this._fieldWidth
          : Math.max(
              isEmptyInput ? TextField.EMPTY_INPUT_MIN_WIDTH : isEmptyText ? TextField.EMPTY_FIELD_MIN_SIZE : 1,
              this.toFieldWidth(textWidth),
            ),
      height:
        this.autoSize === TextFieldAutoSize.NONE
          ? this._fieldHeight
          : Math.max(isEmptyText && !isEmptyInput ? TextField.EMPTY_FIELD_MIN_SIZE : 1, this.toFieldHeight(textHeight)),
      textWidth,
      textHeight,
      lines,
      positionedLines,
    };
    this._plainLayoutCacheState = layoutState;
    return this._plainLayoutCache;
  }
  resolveRunStyles() {
    let baseTextStyle = this.getBaseTextStyle();
    return HtmlTextParser.resolveRunStyles(this._htmlRuns, this._text, baseTextStyle, this.styleSheet);
  }
  getStyleLineHeight(style) {
    return this.getStyleLineMetrics(style).lineHeight;
  }
  getDefaultLineHeight() {
    return this.getStyleLineMetrics().lineHeight;
  }
  drawTextRun(context, style, text, x, baselineY, metrics) {
    if (NativeFontText.draw(context, text, x, baselineY, this.toNativeTextFormat(style))) return;
    let fillRun = __name(() => {
      context.fillText(text, x, Math.round(baselineY));
    }, "fillRun");
    if (
      !this._pixelFontRenderer.drawPixelText(
        context,
        text,
        x,
        baselineY,
        metrics,
        this.toPixelFontStyle(style),
        fillRun,
      )
    ) {
      fillRun();
    }
  }
  drawWithVerticalScale(context, scale, baselineY, verticalScale, draw) {
    if (!Number.isFinite(verticalScale) || Math.abs(verticalScale - 1) <= Number.EPSILON) {
      draw();
      return;
    }
    let safeScale = Math.max(1, scale);
    let scaleY = safeScale * safeScale * verticalScale;
    let anchorY = Math.max(0, baselineY);
    let translateY = safeScale * anchorY * (1 - safeScale * verticalScale);
    context.save();
    context.setTransform(safeScale, 0, 0, scaleY, 0, translateY);
    draw();
    context.restore();
  }
  paintsUnderlinesSeparately() {
    return this.usesSupersampling();
  }
  drawUnderlineRects(width, height) {
    let rects = this.collectUnderlineRects(width, height);
    if (rects.length !== 0)
      for (let rect of rects) this.fillRectOn(this._underlineGraphics, rect.x, rect.y, rect.width, 1, rect.color);
  }
  paintUnderlineRects(context, width, height) {
    let rects = this.collectUnderlineRects(width, height);
    if (rects.length !== 0) {
      context.save();
      context.setTransform(1, 0, 0, 1, 0, 0);
      context.imageSmoothingEnabled = false;
      for (let rect of rects) {
        context.fillStyle = `#${toRgb24(rect.color).toString(16).padStart(6, "0")}`;
        context.fillRect(rect.x, rect.y, rect.width, 1);
      }
      context.restore();
    }
  }
  collectUnderlineRects(width, height) {
    if (!this.needsSurfaceRendering()) return [];
    if (this.usesRichLayout()) return this.collectRichUnderlineRects(width, height);
    let baseTextStyle = this.getBaseTextStyle();
    if (!baseTextStyle.underline) return [];
    let rects = [];
    let plainLayout = this.getPlainLayout();
    let positionedPlainLines = this.getPositionedPlainLines(plainLayout);
    let scrollWindow = this.getScrollWindow(plainLayout);
    for (let i = scrollWindow.firstVisibleLine; i < scrollWindow.endVisibleLine; i++) {
      let line = positionedPlainLines[i];
      let metrics = line.metrics ?? this.getStyleLineMetrics(baseTextStyle);
      if (line.text.trim().length === 0 || line.width <= 0) continue;
      let x = Math.round(this.getLineLeft(line) - this.scrollH);
      let underlineY = this.getUnderlineY(
        Math.round(line.y + metrics.baseline - scrollWindow.scrollOffsetY),
        metrics.descent,
      );
      this.pushUnderlineRect(rects, x, underlineY, line.width, baseTextStyle.color, width, height);
    }
    return rects;
  }
  collectRichUnderlineRects(width, height) {
    let richLayout = this.getRichLayout();
    let rects = [];
    let scrollWindow = this.getScrollWindow(richLayout);
    for (let i = scrollWindow.firstVisibleLine; i < scrollWindow.endVisibleLine; i++) {
      let line = richLayout.lines[i];
      let alignOffset = this.getAlignOffset(line.width, this.getContentWidth());
      let baselineY = Math.round(TextField.GUTTER_TOP + line.y + line.metrics.baseline - scrollWindow.scrollOffsetY);
      let underlineY = this.getUnderlineY(baselineY, line.metrics.descent);
      for (let fragment of line.fragments) {
        if (!fragment.style.underline || fragment.text.trim().length === 0 || fragment.width <= 0) continue;
        let x = Math.round(TextField.GUTTER_LEFT + alignOffset + fragment.x - this.scrollH);
        this.pushUnderlineRect(rects, x, underlineY, fragment.width, fragment.style.color, width, height);
      }
    }
    return rects;
  }
  pushUnderlineRect(rects, x, y, width, color, surfaceWidth, surfaceHeight) {
    let top = Math.round(y);
    let left = Math.max(0, Math.round(x));
    let right = Math.min(surfaceWidth, Math.round(x + Math.max(1, width) + TextField.UNDERLINE_EXTRA_WIDTH));
    if (!(top < 0 || top >= surfaceHeight || right <= left)) {
      rects.push({ x: left, y: top, width: right - left, color });
    }
  }
  getUnderlineY(baselineY, descent) {
    return Math.round(baselineY + Math.max(1, Math.round(descent * 0.5)));
  }
  getRichCharLayoutRect(index) {
    let richLayout = this.getRichLayout();
    for (let line of richLayout.lines) {
      let alignOffset = this.getAlignOffset(line.width, this.getContentWidth());
      for (let fragment of line.fragments) {
        if (index < fragment.start || index >= fragment.end) continue;
        let offset = index - fragment.start;
        let before = fragment.text.slice(0, offset);
        let char = fragment.text.charAt(offset);
        let x = TextField.GUTTER_LEFT + alignOffset + fragment.x + this.measureStyledTextWidth(before, fragment.style);
        let width = Math.max(
          1,
          fragment.text === "	" ? fragment.width : this.measureStyledTextWidth(char, fragment.style),
        );
        return { x, y: TextField.GUTTER_TOP + line.y, width, height: line.height };
      }
    }
    return { x: 0, y: 0, width: Math.max(1, this.measureTextWidth(" ")), height: this.getDefaultLineHeight() };
  }
};
