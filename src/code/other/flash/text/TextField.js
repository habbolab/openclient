var TextField = class TextField extends DisplayObject {
  static {
    __name(this, "TextField");
  }
  _r50f488a3218447 = true;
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
  wordWrap = false;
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
    let t =
      this._textSurfaceCanvas != null
        ? Texture.from({ resource: this._textSurfaceCanvas, autoGarbageCollect: true }, true)
        : Texture.EMPTY;
    t.dynamic = true;
    let sprite = new Sprite(t);
    let graphics = new Graphics();
    let graphics2 = new Graphics();
    let graphics3 = new Graphics();
    let d = new Graphics();
    this._pixiText = pixiText;
    this._surfaceSprite = sprite;
    this._underlineGraphics = graphics;
    this._selectionGraphics = graphics2;
    this._contentMask = graphics3;
    this._selectionMask = d;
    this._textSurfaceTexture = t;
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
  setVisibleClipRect(e) {
    let t =
      e == null
        ? null
        : new FlashRectangle(Math.trunc(e.x), Math.trunc(e.y), Math.trunc(e.width), Math.trunc(e.height));
    if (!this.rectanglesEqual(this._visibleClipRect, t)) {
      this._visibleClipRect = t;
      if (this.needsSurfaceRendering()) {
        this.renderTextSurface();
        this.updateChrome();
      }
    }
  }
  applyMaskTarget(e) {
    this._surfaceSprite.mask = this._contentMask;
    this._underlineGraphics.mask = this._contentMask;
    this.getPixiContainer().mask = e;
  }
  get text() {
    return this._text;
  }
  set text(e) {
    let t = this._rb95fa6edd5c267();
    this._appliedTextFormat = null;
    this._inlineImages.clear();
    this._htmlText = "";
    this._htmlHasFormatting = false;
    this._htmlRuns = null;
    this._linkRanges = [];
    this.setHtmlPlainText(e, t);
  }
  get htmlText() {
    return this._htmlText;
  }
  set htmlText(e) {
    let t = this._rb95fa6edd5c267();
    this._appliedTextFormat = null;
    this._htmlText = e ?? "";
    let r = HtmlTextParser.parseHtmlText(this._htmlText, this._styleSheet);
    this._linkRanges = r.linkRanges;
    this._htmlRuns = r.runs;
    this._htmlHasFormatting = r.hasFormatting;
    this._inlineImages.set(r.images, this.allowedImageHosts);
    this.setHtmlPlainText(r.text, t);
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
  set width(e) {
    this._fieldWidth = Math.max(0, e);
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
  set height(e) {
    if (this.autoSize === TextFieldAutoSize.NONE) {
      this._fieldHeight = Math.max(0, e);
      this.invalidateTextLayout();
      this.updateStyle();
    }
  }
  get autoSize() {
    return this._autoSize;
  }
  set autoSize(autoSize) {
    if (this._autoSize === autoSize) return;
    let autoSize2 = this._autoSize;
    let r = autoSize2 === TextFieldAutoSize.NONE ? this._fieldWidth : this.width;
    let a = autoSize2 === TextFieldAutoSize.NONE ? this._fieldHeight : this.height;
    this._autoSize = autoSize;
    if (autoSize === TextFieldAutoSize.NONE && autoSize2 !== TextFieldAutoSize.NONE) {
      this._fieldWidth = r;
      this._fieldHeight = a;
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
  set scrollH(e) {
    let t = Math.max(0, Math.min(Math.trunc(e), this.maxScrollH));
    if (this._scrollH !== t) {
      this._scrollH = t;
      this.resetCaretBlink();
      this.updateStyle();
      this.dispatchEvent(new FlashEvent(FlashEvent.SCROLL));
    }
  }
  get scrollV() {
    return this._scrollV;
  }
  set scrollV(e) {
    let t = Math.max(1, Math.min(Math.trunc(e), this.maxScrollV));
    if (this._scrollV !== t) {
      this._scrollV = t;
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
    let e = Math.max(1, this.width - (TextField.GUTTER_LEFT + this.getRightGutter()));
    let t = Math.max(0, this.textWidth - e);
    return Math.ceil(t);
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
  set caretIndex(e) {
    this.setCaretIndex(e);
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
  _r48648951991421(e, t, r) {
    return this.canEditSelection()
      ? (this.setSelection(e, t), r.length > 0 ? this.insertText(r) : this.deleteSelectedText())
      : false;
  }
  appendText(e) {
    this.text = this._text + e;
  }
  replaceText(e, t, r) {
    let a = Math.max(0, e);
    let s = Math.max(a, t);
    this.text = this._text.slice(0, a) + r + this._text.slice(s);
  }
  getTextFormat(e = -1, t = -1) {
    return this.activeTextFormat.clone();
  }
  get activeTextFormat() {
    return this._appliedTextFormat ?? this.defaultTextFormat;
  }
  setTextFormat(e, t = -1, r = -1) {
    if (this.length) {
      this._appliedTextFormat = this.activeTextFormat.withChanges(e);
      this.invalidateTextLayout();
      this.updateStyle();
    }
  }
  setSelection(e, t) {
    this._selectionBeginIndex = Math.max(0, Math.min(e, this.length));
    this._selectionEndIndex = Math.max(this._selectionBeginIndex, Math.min(t, this.length));
    this._selectionAnchorIndex = this._selectionBeginIndex;
    this._selectionFocusIndex = this._selectionEndIndex;
    this._caretIndex = this._selectionEndIndex;
    this.resetCaretBlink();
    this.ensureCaretVisible();
    this.updateChrome();
  }
  setCaretIndex(e, t = false) {
    let r = Math.max(0, Math.min(Math.trunc(e), this.length));
    this._caretIndex = r;
    if (!t) {
      this._selectionAnchorIndex = r;
      this._selectionFocusIndex = r;
      this._selectionBeginIndex = r;
      this._selectionEndIndex = r;
    }
    this.resetCaretBlink();
    this.ensureCaretVisible();
    this.updateChrome();
  }
  setSelectionRange(e, t) {
    let r = Math.max(0, Math.min(Math.trunc(e), this.length));
    let a = Math.max(0, Math.min(Math.trunc(t), this.length));
    this._selectionAnchorIndex = r;
    this._selectionFocusIndex = a;
    this._selectionBeginIndex = Math.min(r, a);
    this._selectionEndIndex = Math.max(r, a);
    this._caretIndex = a;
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
  sanitizeInputText(e) {
    let t = e ?? "";
    if (!this.multiline) {
      t = t.replace(/[\r\n]+/g, "");
    }
    if (this.restrict != null && this.restrict.length > 0) {
      let regExp = new RegExp(`[^${this.restrict}]`, "g");
      t = t.replace(regExp, "");
    }
    return t;
  }
  replaceSelectedText(e) {
    let t = this.sanitizeInputText(e);
    let selectionBeginIndex = this._selectionBeginIndex;
    let selectionEndIndex = this._selectionEndIndex;
    let text = this._text;
    let o = text.slice(0, selectionBeginIndex) + t + text.slice(selectionEndIndex);
    if (this.maxChars > 0 && o.length > this.maxChars) {
      let d = Math.max(0, this.maxChars - (text.length - (selectionEndIndex - selectionBeginIndex)));
      if (d <= 0) return false;
      let c = t.slice(0, d);
      let f = this.inputTextFilter?.(c) ?? c;
      return f.length > 0 && this.replaceSelectedText(f);
    }
    return this.inputTextFilter != null && this.inputTextFilter(o) !== o
      ? false
      : o === text
        ? (this.setCaretIndex(selectionBeginIndex + t.length), false)
        : ((this._text = o),
          this._inlineImages.clear(),
          (this._htmlText = ""),
          (this._htmlHasFormatting = false),
          (this._htmlRuns = null),
          (this._linkRanges = []),
          this.invalidateTextLayout(),
          (this._selectionBeginIndex = selectionBeginIndex + t.length),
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
  insertText(e) {
    if (!this.isEditableInput()) return false;
    let t = this.sanitizeInputText(this.inputTextFilter?.(e) ?? e);
    if (t.length === 0) return false;
    let flashTextEvent = new FlashTextEvent(FlashTextEvent.TEXT_INPUT, true, true, t);
    return !this.dispatchEvent(flashTextEvent) || flashTextEvent.isDefaultPrevented()
      ? false
      : this.replaceSelectedText(flashTextEvent.text);
  }
  deleteSelectedText() {
    if (!this.hasSelectedText()) return false;
    let e = this._text.slice(0, this._selectionBeginIndex) + this._text.slice(this._selectionEndIndex);
    let t = this.inputTextFilter?.(e) ?? e;
    let r = this._selectionBeginIndex;
    if (t !== e) for (r = 0; r < this._selectionBeginIndex && r < t.length && e[r] === t[r];) r++;
    this._text = t;
    this._inlineImages.clear();
    this._htmlText = "";
    this._htmlHasFormatting = false;
    this._htmlRuns = null;
    this._linkRanges = [];
    this.invalidateTextLayout();
    this._caretIndex = r;
    this._selectionBeginIndex = r;
    this._selectionEndIndex = r;
    this._selectionAnchorIndex = r;
    this._selectionFocusIndex = r;
    this.resetCaretBlink();
    this.updateStyle();
    this.dispatchEvent(new FlashEvent(FlashEvent.CHANGE));
    this.ensureCaretVisible();
    this.updateChrome();
    return true;
  }
  moveCaretTo(e, t = false) {
    let r = Math.max(0, Math.min(Math.trunc(e), this.length));
    if (t) {
      this.setSelectionRange(this._selectionAnchorIndex, r);
      return;
    }
    this.setCaretIndex(r);
  }
  dispatchEvent(e) {
    let t = super.dispatchEvent(e);
    if (!(
      !(e instanceof FlashKeyboardEvent) ||
      e.target !== this ||
      e.isDefaultPrevented() ||
      e.handledByNativeInput
    )) {
      if (e.type === FlashKeyboardEvent.KEY_DOWN) {
        this.handleKeyDown(e);
      }
    }
    return t;
  }
  getLinkAtPoint(e, t) {
    if (this._linkRanges.length === 0) return null;
    let charIndexAtPoint = this.getCharIndexAtPoint(e, t);
    if (charIndexAtPoint < 0) return null;
    for (let a of this._linkRanges) if (charIndexAtPoint >= a.start && charIndexAtPoint < a.end) return a.href;
    return null;
  }
  onFocusIn = __name((e) => {
    this._hasFocus = true;
    this.resetCaretBlink();
    this.ensureCaretVisible();
    this.updateStyle();
  }, "onFocusIn");
  onFocusOut = __name((e) => {
    this._hasFocus = false;
    this._dragSelecting = false;
    this._stageDragActive = false;
    this._caretVisible = false;
    this.updateStyle();
  }, "onFocusOut");
  onEnterFrame = __name((e) => {
    this.refreshMasksOnMove();
    if (TextField._hoveredField === this && !this.isMouseInteractive()) {
      this.releaseCursor();
    }
    if (!this._hasFocus || (!this.selectable && !this.isEditableInput())) return;
    let t = Date.now();
    let r =
      t - this._caretResetTime < 500 ? true : t - this._caretBlinkTime < 500 ? this._caretVisible : !this._caretVisible;
    if (r !== this._caretVisible) {
      this._caretVisible = r;
      this._caretBlinkTime = t;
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
    let t = event.charCode > 0 ? String.fromCharCode(event.charCode) : "";
    if (t.length === 1) {
      this.insertText(t);
    }
  }
  onMouseDown = __name((e) => {
    if (!this.replaceRangeWithText()) return;
    let localMousePoint = this.getLocalMousePoint(e);
    this.resetCaretBlink();
    this.requestStageFocus();
    let caretIndexAtPoint = this.getCaretIndexAtPoint(localMousePoint.x, localMousePoint.y);
    let eventClickCount = this.getEventClickCount(e);
    this._dragSelecting = true;
    this._stageDragActive = this.stage != null;
    this._dragSelectionUnit = "character";
    this._dragAnchorRange = null;
    if (e.shiftKey) {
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
  onMouseMove = __name((e) => {
    if (!this._dragSelecting || !this.selectable || !this.isMouseInteractive()) return;
    let localMousePoint = this.getLocalMousePoint(e);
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
  onMouseUp = __name((e) => {
    this._dragSelecting = false;
    this._stageDragActive = false;
    this._dragSelectionUnit = "character";
    this._dragAnchorRange = null;
    this.resetCaretBlink();
  }, "onMouseUp");
  onFieldDoubleClick = __name((e) => {
    if (!this.selectable || !this.isMouseInteractive() || e.clickCount >= 2) return;
    let localMousePoint = this.getLocalMousePoint(e);
    this.requestStageFocus();
    this.selectWordAtPoint(localMousePoint.x, localMousePoint.y);
  }, "onFieldDoubleClick");
  onPointerOver = __name((e) => {
    if (this.isMouseInteractive()) {
      TextField._hoveredField = this;
      this.updateCursor();
    }
  }, "onPointerOver");
  onPointerOut = __name((e) => {
    this.releaseCursor();
  }, "onPointerOut");
  onStageMouseDownOverField = __name((e) => {
    if (this.isStageEventOverField(e)) {
      this._stageDragActive = true;
      this.onMouseDown(this.createLocalMouseEvent(FlashMouseEvent.MOUSE_DOWN, e, true));
    }
  }, "onStageMouseDownOverField");
  onStageMouseMoveWhileDragging = __name((e) => {
    if (this._stageDragActive) {
      this.onMouseMove(this.createLocalMouseEvent(FlashMouseEvent.MOUSE_MOVE, e, true));
    }
  }, "onStageMouseMoveWhileDragging");
  onStageMouseUp = __name((e) => {
    if (this._stageDragActive) {
      this._stageDragActive = false;
      this.onMouseUp(this.createLocalMouseEvent(FlashMouseEvent.MOUSE_UP, e, false));
    }
  }, "onStageMouseUp");
  onStageDoubleClick = __name((e) => {
    if (this.isStageEventOverField(e)) {
      this.onFieldDoubleClick(this.createLocalMouseEvent(FlashMouseEvent.DOUBLE_CLICK, e, false));
    }
  }, "onStageDoubleClick");
  onPointerDown = __name((e) => {
    if (!TextField._r5e01667e27f8b9(e)) return;
    let pointerGlobalPosition = TextField.getPointerGlobalPosition(e);
    if (pointerGlobalPosition == null) return;
    let r = this.getPixiContainer().toLocal(pointerGlobalPosition);
    this.onMouseDown(
      new FlashMouseEvent(
        FlashMouseEvent.MOUSE_DOWN,
        false,
        false,
        r.x,
        r.y,
        null,
        false,
        false,
        false,
        true,
        0,
        pointerGlobalPosition.x,
        pointerGlobalPosition.y,
        TextField.getPointerClickCount(e),
      ),
    );
  }, "onPointerDown");
  onPointerMove = __name((e) => {
    let pointerGlobalPosition = TextField.getPointerGlobalPosition(e);
    if (pointerGlobalPosition == null) return;
    let r = this.getPixiContainer().toLocal(pointerGlobalPosition);
    this.onMouseMove(
      new FlashMouseEvent(
        FlashMouseEvent.MOUSE_MOVE,
        false,
        false,
        r.x,
        r.y,
        null,
        false,
        false,
        false,
        true,
        0,
        pointerGlobalPosition.x,
        pointerGlobalPosition.y,
        TextField.getPointerClickCount(e),
      ),
    );
  }, "onPointerMove");
  onPointerUp = __name((e) => {
    if ((e?.button ?? 0) !== 0) return;
    let pointerGlobalPosition = TextField.getPointerGlobalPosition(e);
    if (pointerGlobalPosition == null) return;
    let r = this.getPixiContainer().toLocal(pointerGlobalPosition);
    this.onMouseUp(
      new FlashMouseEvent(
        FlashMouseEvent.MOUSE_UP,
        false,
        false,
        r.x,
        r.y,
        null,
        false,
        false,
        false,
        false,
        0,
        pointerGlobalPosition.x,
        pointerGlobalPosition.y,
        TextField.getPointerClickCount(e),
      ),
    );
  }, "onPointerUp");
  onPointerDoubleClick = __name((e) => {
    if (!TextField._r5e01667e27f8b9(e)) return;
    let pointerGlobalPosition = TextField.getPointerGlobalPosition(e);
    if (pointerGlobalPosition == null) return;
    let r = this.getPixiContainer().toLocal(pointerGlobalPosition);
    this.onFieldDoubleClick(
      new FlashMouseEvent(
        FlashMouseEvent.DOUBLE_CLICK,
        false,
        false,
        r.x,
        r.y,
        null,
        false,
        false,
        false,
        false,
        0,
        pointerGlobalPosition.x,
        pointerGlobalPosition.y,
        TextField.getPointerClickCount(e),
      ),
    );
  }, "onPointerDoubleClick");
  selectWordAtPoint(e, t) {
    if (!this.selectable) return;
    let wordRangeAtPoint = this.getWordRangeAtPoint(e, t);
    this.setSelectionRange(wordRangeAtPoint.start, wordRangeAtPoint.end);
  }
  requestStageFocus() {
    let stage = this.stage;
    if (stage != null && stage.focus !== this) {
      stage.focus = this;
    }
  }
  addStageListeners(e) {
    if (e != null) {
      e.addEventListener(FlashMouseEvent.MOUSE_DOWN, this.onStageMouseDownOverField);
      e.addEventListener(FlashMouseEvent.MOUSE_MOVE, this.onStageMouseMoveWhileDragging);
      e.addEventListener(FlashMouseEvent.MOUSE_UP, this.onStageMouseUp);
      e.addEventListener(FlashMouseEvent.DOUBLE_CLICK, this.onStageDoubleClick);
    }
  }
  removeStageListeners(e) {
    if (e != null) {
      e.removeEventListener(FlashMouseEvent.MOUSE_DOWN, this.onStageMouseDownOverField);
      e.removeEventListener(FlashMouseEvent.MOUSE_MOVE, this.onStageMouseMoveWhileDragging);
      e.removeEventListener(FlashMouseEvent.MOUSE_UP, this.onStageMouseUp);
      e.removeEventListener(FlashMouseEvent.DOUBLE_CLICK, this.onStageDoubleClick);
    }
  }
  isStageEventOverField(e) {
    if (!this.selectable || !this.isMouseInteractive() || this.stage == null) return false;
    let pixiContainer = this.getPixiContainer();
    for (let r = this.stage.resolveNativeHitTarget(e); r != null; r = r.parent) if (r === pixiContainer) return true;
    return false;
  }
  resetCaretBlink() {
    let e = Date.now();
    this._caretVisible = this.selectable || this.isEditableInput();
    this._caretResetTime = e;
    this._caretBlinkTime = e;
  }
  updateCursor() {
    let e =
      this._linkRanges.length > 0
        ? MouseCursor.BUTTON
        : this.isInputField() && this._editable
          ? MouseCursor.IBEAM
          : MouseCursor.AUTO;
    let pixiContainer = this.getPixiContainer();
    pixiContainer.cursor = e === MouseCursor.BUTTON ? "pointer" : e === MouseCursor.IBEAM ? "text" : "default";
    if (TextField._hoveredField === this) {
      if (!this.isMouseInteractive()) {
        this.releaseCursor();
        return;
      }
      this._appliedCursor = e;
      Mouse.cursor = e;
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
    for (let e = this; e != null; e = e.parent)
      if (!e.visible || (e.parent != null && !e.parent.mouseChildren)) return false;
    return true;
  }
  getFieldRect() {
    let e = Math.max(
      1,
      this.autoSize === TextFieldAutoSize.NONE
        ? this._fieldWidth
        : this.usesRichLayout()
          ? this.getRichLayout().width
          : this.getPlainLayout().width,
    );
    let t = Math.max(
      1,
      this.autoSize === TextFieldAutoSize.NONE
        ? this._fieldHeight
        : this.usesRichLayout()
          ? this.getRichLayout().height
          : this.getPlainLayout().height,
    );
    return new FlashRectangle(0, 0, e, t);
  }
  getLocalMousePoint(e) {
    return this.stage != null && Number.isFinite(e.stageX) && Number.isFinite(e.stageY)
      ? this.globalToLocal(new FlashPoint(e.stageX, e.stageY))
      : new FlashPoint(e.localX, e.localY);
  }
  createLocalMouseEvent(e, t, r) {
    let localMousePoint = this.getLocalMousePoint(t);
    return new FlashMouseEvent(
      e,
      false,
      false,
      localMousePoint.x,
      localMousePoint.y,
      null,
      t.ctrlKey,
      t.altKey,
      t.shiftKey,
      r,
      t.delta,
      t.stageX,
      t.stageY,
      t.clickCount,
    );
  }
  getEventClickCount(e) {
    return e.clickCount > 0 ? Math.max(1, Math.trunc(e.clickCount)) : 1;
  }
  async pasteFromClipboard() {
    let e = await globalThis.navigator?.clipboard?.readText?.();
    if (typeof e == "string" && e.length > 0) {
      this.insertText(e);
    }
  }
  getCharBoundaries(e) {
    if (e < 0 || e >= this.length) return null;
    let charLayoutRect = this.getCharLayoutRect(e);
    return new FlashRectangle(
      charLayoutRect.x - this.scrollH,
      charLayoutRect.y - this.getScrollOffsetY(),
      charLayoutRect.width,
      charLayoutRect.height,
    );
  }
  getCharIndexAtPoint(e, t) {
    if (
      this.usesRichLayout() &&
      this.getRichLayout().images?.some(
        (o) =>
          e + this.scrollH >= TextField.GUTTER_LEFT + o.x &&
          e + this.scrollH < TextField.GUTTER_LEFT + o.x + o.width &&
          t + this.getScrollOffsetY() >= TextField.GUTTER_TOP + o.y &&
          t + this.getScrollOffsetY() < TextField.GUTTER_TOP + o.y + o.height,
      )
    )
      return -1;
    let layoutLines = this.getLayoutLines();
    let a = e + this.scrollH;
    let s = t + this.getScrollOffsetY();
    for (let o of layoutLines)
      if (s >= o.y && s < o.y + o.height) {
        if (!this.usesRichLayout()) {
          let lineGlyphPositions = this.getLineGlyphPositions(o);
          let lineLeft = this.getLineLeft(o);
          for (let i = 0; i < o.text.length; i++) {
            let l = lineLeft + lineGlyphPositions[i];
            let b = lineLeft + Math.max(lineGlyphPositions[i] + 1, lineGlyphPositions[i + 1]);
            if (a >= l && a < b) return o.start + i;
          }
          return o.start + Math.max(0, o.text.length - 1);
        }
        for (let i = 0; i < o.text.length; i++) {
          let charLayoutRect = this.getCharLayoutRect(o.start + i);
          if (a >= charLayoutRect.x && a < charLayoutRect.x + charLayoutRect.width) return o.start + i;
        }
        return this.getRichLayout().images?.length ? -1 : o.start + Math.max(0, o.text.length - 1);
      }
    return -1;
  }
  getFirstCharInParagraph(e) {
    let t = Math.max(0, Math.min(e, this.length));
    let r = this._text.lastIndexOf(
      `
`,
      Math.max(0, t - 1),
    );
    return r >= 0 ? r + 1 : 0;
  }
  getImageReference(e) {
    return null;
  }
  getLineIndexAtPoint(e, t) {
    let layoutLines = this.getLayoutLines();
    let a = t + this.getScrollOffsetY();
    return layoutLines.findIndex((s) => a >= s.y && a < s.y + s.height);
  }
  getLineIndexOfChar(e) {
    return this.getLayoutLines().findIndex((t) => e >= t.start && e < t.start + t.text.length);
  }
  getLineLength(e) {
    return this.getLayoutLine(e)?.text.length ?? 0;
  }
  getLineMetrics(e) {
    let layoutLine = this.getLayoutLine(e);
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
  getLineOffset(e) {
    return this.getLayoutLine(e)?.start ?? -1;
  }
  getLineText(e) {
    return this.getLayoutLine(e)?.text ?? "";
  }
  getParagraphLength(e) {
    let firstCharInParagraph = this.getFirstCharInParagraph(e);
    let index = this._text.indexOf(
      `
`,
      firstCharInParagraph,
    );
    return (index >= 0 ? index : this.length) - firstCharInParagraph;
  }
  previousCaretIndex(e) {
    return Math.max(0, Math.min(this.length, Math.trunc(e) - 1));
  }
  nextCaretIndex(e) {
    return Math.max(0, Math.min(this.length, Math.trunc(e) + 1));
  }
  previousWordBoundary(e) {
    let t = Math.max(0, Math.min(this.length, Math.trunc(e)));
    for (; t > 0 && this.isWordSeparator(this._text.charAt(t - 1));) t--;
    for (; t > 0 && !this.isWordSeparator(this._text.charAt(t - 1));) t--;
    return t;
  }
  nextWordBoundary(e) {
    let t = Math.max(0, Math.min(this.length, Math.trunc(e)));
    for (; t < this.length && this.isWordSeparator(this._text.charAt(t));) t++;
    for (; t < this.length && !this.isWordSeparator(this._text.charAt(t));) t++;
    return t;
  }
  isWordSeparator(e) {
    return e.length === 0 || TextField.WORD_SEPARATOR_PATTERN.test(e);
  }
  getWordRangeAtPoint(e, t) {
    if (this.length === 0) return { start: 0, end: 0 };
    let charIndexAtPoint = this.getCharIndexAtPoint(e, t);
    if (charIndexAtPoint >= 0 && !this.isWordSeparator(this._text.charAt(charIndexAtPoint)))
      return this.getWordRangeAt(charIndexAtPoint, "forward");
    let caretIndexAtPoint = this.getCaretIndexAtPoint(e, t);
    let s = caretIndexAtPoint <= 0 ? "forward" : "backward";
    return this.getWordRangeAtCaret(caretIndexAtPoint, s);
  }
  getWordRangeAt(e, t) {
    if (this.length === 0) return { start: 0, end: 0 };
    let r = Math.max(0, Math.min(Math.trunc(e), this.length - 1));
    if (this.isWordSeparator(this._text.charAt(r)))
      if (t === "forward") {
        for (; r < this.length && this.isWordSeparator(this._text.charAt(r));) r++;
        if (r >= this.length) return { start: this.length, end: this.length };
      } else {
        for (; r >= 0 && this.isWordSeparator(this._text.charAt(r));) r--;
        if (r < 0) return { start: 0, end: 0 };
      }
    let a = r;
    let s = r + 1;
    for (; a > 0 && !this.isWordSeparator(this._text.charAt(a - 1));) a--;
    for (; s < this.length && !this.isWordSeparator(this._text.charAt(s));) s++;
    return { start: a, end: s };
  }
  getWordRangeAtCaret(e, t) {
    let r = Math.max(0, Math.min(Math.trunc(e), this.length));
    return this.length === 0
      ? { start: 0, end: 0 }
      : t === "backward"
        ? r <= 0
          ? { start: 0, end: 0 }
          : this.getWordRangeAt(r - 1, "backward")
        : r >= this.length
          ? { start: this.length, end: this.length }
          : this.getWordRangeAt(r, "forward");
  }
  getLineRangeAtPoint(e, t) {
    let layoutLines = this.getLayoutLines();
    if (layoutLines.length === 0) return { start: 0, end: 0 };
    let lineIndexAtPoint = this.getLineIndexAtPoint(e, t);
    let s =
      lineIndexAtPoint >= 0
        ? layoutLines[lineIndexAtPoint]
        : t < layoutLines[0].y
          ? layoutLines[0]
          : layoutLines[layoutLines.length - 1];
    return s == null ? { start: 0, end: 0 } : { start: s.start, end: s.start + s.text.length };
  }
  extendWordSelectionTo(e, t) {
    let dragAnchorRange = this._dragAnchorRange;
    if (dragAnchorRange == null) return;
    let caretIndexAtPoint = this.getCaretIndexAtPoint(e, t);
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
  extendLineSelectionTo(e, t) {
    let dragAnchorRange = this._dragAnchorRange;
    if (dragAnchorRange != null) {
      this.selectFromAnchorRange(dragAnchorRange, this.getLineRangeAtPoint(e, t));
    }
  }
  selectFromAnchorRange(e, t) {
    if (t.end <= e.start) {
      this.setSelectionRange(e.end, t.start);
      return;
    }
    if (t.start >= e.end) {
      this.setSelectionRange(e.start, t.end);
      return;
    }
    if (t.start < e.start) {
      this.setSelectionRange(e.end, t.start);
      return;
    }
    if (t.end > e.end) {
      this.setSelectionRange(e.start, t.end);
      return;
    }
    this.setSelectionRange(e.start, e.end);
  }
  getLineStartIndex(e) {
    return this.getLayoutLineOfIndex(e)?.start ?? 0;
  }
  getLineEndIndex(e) {
    let layoutLineOfIndex = this.getLayoutLineOfIndex(e);
    return layoutLineOfIndex == null ? this.length : layoutLineOfIndex.start + layoutLineOfIndex.text.length;
  }
  getIndexOneLineUp(e) {
    let lineNumberOfIndex = this.getLineNumberOfIndex(e);
    if (lineNumberOfIndex <= 0) return this.getLineStartIndex(e);
    let caretViewRect = this.getCaretViewRect(e);
    let layoutLine = this.getLayoutLine(lineNumberOfIndex - 1);
    return layoutLine == null
      ? this.getLineStartIndex(e)
      : this.getCaretIndexInLine(layoutLine, caretViewRect.x + this.scrollH);
  }
  getIndexOneLineDown(e) {
    let lineNumberOfIndex = this.getLineNumberOfIndex(e);
    let layoutLines = this.getLayoutLines();
    if (lineNumberOfIndex < 0 || lineNumberOfIndex >= layoutLines.length - 1) return this.getLineEndIndex(e);
    let caretViewRect = this.getCaretViewRect(e);
    let s = layoutLines[lineNumberOfIndex + 1] ?? null;
    return s == null ? this.getLineEndIndex(e) : this.getCaretIndexInLine(s, caretViewRect.x + this.scrollH);
  }
  getLineNumberOfIndex(e) {
    let t = Math.max(0, Math.min(Math.trunc(e), this.length));
    let layoutLines = this.getLayoutLines();
    for (let i = 0; i < layoutLines.length; i++) {
      let s = layoutLines[i];
      let o = s.start + s.text.length;
      let d = layoutLines[i + 1] ?? null;
      if (t < s.start || t < o) return i;
      if (t === o) {
        if (d != null && d.start === t) continue;
        return i;
      }
    }
    return Math.max(0, layoutLines.length - 1);
  }
  getLayoutLineOfIndex(e) {
    let layoutLines = this.getLayoutLines();
    let r = Math.max(0, Math.min(Math.trunc(e), this.length));
    for (let i = 0; i < layoutLines.length; i++) {
      let s = layoutLines[i];
      let o = s.start + s.text.length;
      let d = layoutLines[i + 1] ?? null;
      if (r < s.start || r < o) return s;
      if (r === o) {
        if (d != null && d.start === r) continue;
        return s;
      }
    }
    return layoutLines[layoutLines.length - 1] ?? null;
  }
  getCaretIndexAtPoint(e, t) {
    let layoutLines = this.getLayoutLines();
    if (layoutLines.length === 0) return 0;
    let lineIndexAtPoint = this.getLineIndexAtPoint(e, t);
    let s =
      lineIndexAtPoint >= 0
        ? layoutLines[lineIndexAtPoint]
        : t < layoutLines[0].y
          ? layoutLines[0]
          : layoutLines[layoutLines.length - 1];
    return s == null ? 0 : this.getCaretIndexInLine(s, e + this.scrollH);
  }
  getCaretIndexInLine(e, t) {
    if (e.text.length === 0) return e.start;
    let lineLeft = this.getLineLeft(e);
    let a = t - lineLeft;
    if (!this.usesRichLayout()) {
      let lineGlyphPositions = this.getLineGlyphPositions(e);
      for (let i = 0; i < e.text.length; i++) {
        let d = lineGlyphPositions[i];
        let c = Math.max(d + 1, lineGlyphPositions[i + 1]);
        let f = d + (c - d) / 2;
        if (a < f) return e.start + i;
      }
      return e.start + e.text.length;
    }
    for (let i = 0; i < e.text.length; i++) {
      let o = e.start + i;
      let charLayoutRect = this.getCharLayoutRect(o);
      let c = charLayoutRect.x + Math.max(1, charLayoutRect.width) / 2;
      if (t < c) return o;
    }
    return e.start + e.text.length;
  }
  getCaretLayoutRect(e) {
    let layoutLineOfIndex = this.getLayoutLineOfIndex(e);
    if (layoutLineOfIndex == null)
      return { x: TextField.GUTTER_LEFT, y: TextField.GUTTER_TOP, width: 1, height: this.getDefaultLineHeight() };
    let r = Math.max(0, Math.min(Math.trunc(e) - layoutLineOfIndex.start, layoutLineOfIndex.text.length));
    let a = this.getLineLeft(layoutLineOfIndex) + this.getOffsetXInLine(layoutLineOfIndex, r);
    let s = layoutLineOfIndex.y;
    return { x: Math.round(a), y: Math.round(s), width: 1, height: layoutLineOfIndex.height };
  }
  getCaretViewRect(e) {
    let caretLayoutRect = this.getCaretLayoutRect(e);
    return {
      x: Math.round(caretLayoutRect.x - this.scrollH),
      y: Math.round(caretLayoutRect.y - this.getScrollOffsetY()),
      width: caretLayoutRect.width,
      height: caretLayoutRect.height,
    };
  }
  getSelectionRects(e, t) {
    let r = Math.max(0, Math.min(e, t));
    let a = Math.max(r, Math.max(e, t));
    if (r === a) return [];
    let s = [];
    for (let o of this.getLayoutLines()) {
      let start = o.start;
      let c = o.start + o.text.length;
      let f = Math.max(r, start);
      let l = Math.min(a, c);
      if (f >= l) continue;
      let b = f - start;
      let _ = l - start;
      let u = this.getLineLeft(o) + this.getOffsetXInLine(o, b) - this.scrollH;
      let p = this.getLineLeft(o) + this.getOffsetXInLine(o, _) - this.scrollH;
      s.push({
        x: Math.round(u),
        y: Math.round(o.y - this.getScrollOffsetY()),
        width: Math.max(1, Math.round(p - u)),
        height: o.height,
      });
    }
    return s;
  }
  ensureCaretVisible() {
    if (!this.selectable && !this.isEditableInput()) return;
    let caretLayoutRect = this.getCaretLayoutRect(this._caretIndex);
    let activeLayout = this.getActiveLayout();
    let scrollWindow = this.getScrollWindow(activeLayout);
    let a = Math.max(1, this.width - (TextField.GUTTER_LEFT + this.getRightGutter()));
    let activeVisibleTextHeight = this.getActiveVisibleTextHeight();
    let GUTTER_LEFT = TextField.GUTTER_LEFT;
    let d = TextField.GUTTER_LEFT + a - 1;
    let c = Math.max(0, Math.ceil(caretLayoutRect.x - d));
    let f = Math.max(0, Math.floor(caretLayoutRect.x - GUTTER_LEFT));
    if (this.scrollH < c) {
      this.scrollH = c;
    } else {
      if (this.scrollH > f) {
        this.scrollH = f;
      }
    }
    let lineNumberOfIndex = this.getLineNumberOfIndex(this._caretIndex);
    let b = activeLayout.lines[lineNumberOfIndex] ?? null;
    if (lineNumberOfIndex < scrollWindow.firstVisibleLine) {
      this.scrollV = Math.max(1, lineNumberOfIndex + 1);
      return;
    }
    if (b == null) {
      this.scrollV = Math.max(1, lineNumberOfIndex + 1);
      return;
    }
    if (!this.isLineVisible(b, scrollWindow.scrollOffsetY, activeVisibleTextHeight)) {
      let _ = this.computeScrollOffsetForLine(b, activeLayout, activeVisibleTextHeight);
      this.scrollV = this.scrollVForOffset(_, activeLayout);
    }
  }
  getScrollOffsetY() {
    return this.getScrollWindow().scrollOffsetY;
  }
  getViewportHeight() {
    return Math.max(1, this.height - (TextField.GUTTER_TOP + this.getBottomGutter()));
  }
  getVisibleTextHeight(e = this.getActiveLayout(), t = 0) {
    let r = t;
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
  getTextTopForOffset(e = this.getScrollOffsetY()) {
    return TextField.GUTTER_TOP;
  }
  getPlainVisibleTextHeight(e = this.getPlainLayout(), t = this.getScrollOffsetY()) {
    return this.getVisibleTextHeight(e, t);
  }
  getTextTop(e = this.getScrollOffsetY()) {
    return this.getTextTopForOffset(e);
  }
  getPositionedPlainLines(e = this.getPlainLayout(), t = this.getTextTop()) {
    return t === TextField.GUTTER_TOP && e.positionedLines != null
      ? e.positionedLines
      : e.lines.map((r) => ({
          text: r.text,
          start: r.start,
          width: r.width,
          height: r.height,
          y: r.y + t,
          metrics: r.metrics,
          fragments: r.fragments,
          measureGlyphPositions: r.measureGlyphPositions,
        }));
  }
  findLineIndexAtOffset(e, t) {
    let r = 0;
    for (let a = 1; a < t.length && t[a].y <= e; a++) r = a;
    return r;
  }
  scrollVForOffset(e, t = this.getActiveLayout()) {
    let lines = t.lines;
    return lines.length === 0 ? 1 : Math.min(this.computeMaxScrollV(t), this.findLineIndexAtOffset(e, lines) + 1);
  }
  computeMaxScrollV(e = this.getActiveLayout()) {
    let lines = e.lines;
    if (lines.length === 0) return 1;
    if (!this.usesRichLayout()) {
      let a = this.countVisibleLines(e);
      return Math.max(1, lines.length - a + 1);
    }
    let r = this.computeMaxScrollOffsetY(e);
    return this.findLineIndexAtOffset(r, lines) + 1;
  }
  computeMaxScrollOffsetY(e = this.getActiveLayout()) {
    if (!this.usesRichLayout()) {
      let t = this.computeMaxScrollV(e);
      let r = e.lines[Math.max(0, t - 1)] ?? null;
      return Math.max(0, r?.y ?? 0);
    }
    return Math.max(0, e.textHeight - this.getVisibleTextHeight(e, 0));
  }
  getVisibleLineHeight(e, t, r) {
    let a = t;
    let s = t + r;
    let o = Math.max(e.y, a);
    let d = Math.min(e.y + e.height, s);
    return Math.max(0, d - o);
  }
  getMinVisibleLineHeight(e, t) {
    let r = Math.min(e.height, t);
    return Math.max(1, r - 0.5);
  }
  isLineVisible(e, t, r) {
    return this.getVisibleLineHeight(e, t, r) >= this.getMinVisibleLineHeight(e, r);
  }
  computeScrollOffsetForLine(e, t, r) {
    let a = this.computeMaxScrollOffsetY(t);
    return this.usesRichLayout() ? Math.max(0, Math.min(e.y + e.height - r, a)) : Math.max(0, Math.min(e.y, a));
  }
  countVisibleLines(e = this.getPlainLayout()) {
    let lines = e.lines;
    if (lines.length === 0) return 1;
    let visibleTextHeight = this.getVisibleTextHeight(e, 0);
    let a = 0;
    for (let s of lines) {
      if (!this.isLineVisible(s, 0, visibleTextHeight)) break;
      a++;
    }
    return Math.max(1, a);
  }
  getScrollWindow(e = this.getActiveLayout()) {
    let lines = e.lines;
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
      let b = this.computeMaxScrollV(e);
      let _ = Math.max(0, Math.min(this._scrollV - 1, b - 1));
      let u = Math.max(0, lines[_]?.y ?? 0);
      let visibleTextHeight = this.getVisibleTextHeight(e, u);
      let m = _;
      for (; m < lines.length && this.isLineVisible(lines[m], u, visibleTextHeight);) m++;
      if (m === _) {
        m = Math.min(lines.length, _ + 1);
      }
      return {
        firstVisibleLine: _,
        endVisibleLine: m,
        visibleLineCount: Math.max(1, m - _),
        scrollOffsetY: u,
        bottomScrollV: Math.max(1, m),
        maxScrollV: b,
      };
    }
    let r = this.computeMaxScrollV(e);
    let a = Math.max(0, Math.min(this._scrollV - 1, r - 1));
    let s = this.computeMaxScrollOffsetY(e);
    let o = Math.max(0, lines[a]?.y ?? 0);
    let d = a === r - 1 ? s : o;
    let visibleTextHeight = this.getVisibleTextHeight(e, d);
    let f = d + visibleTextHeight;
    let l = a;
    for (; l < lines.length && !(lines[l].y >= f);) l++;
    if (l === a) {
      l = Math.min(lines.length, a + 1);
    }
    return {
      firstVisibleLine: a,
      endVisibleLine: l,
      visibleLineCount: Math.max(1, l - a),
      scrollOffsetY: d,
      bottomScrollV: Math.max(1, l),
      maxScrollV: r,
    };
  }
  getLineLeft(e) {
    let contentWidth = this.getContentWidth();
    return TextField.GUTTER_LEFT + this.getAlignOffset(e.width, contentWidth);
  }
  getLineGlyphPositions(e) {
    if (e.measureGlyphPositions != null) return e.measureGlyphPositions;
    let t = NativeFontText.measureGlyphPositions(e.text, this.toNativeTextFormat());
    if (t) {
      e.measureGlyphPositions = t;
      return t;
    }
    let r = new Array(e.text.length + 1);
    r[0] = 0;
    for (let i = 1; i <= e.text.length; i++) r[i] = this.measureTextWidth(e.text.slice(0, i));
    e.measureGlyphPositions = r;
    return r;
  }
  getOffsetXInLine(e, t) {
    let r = Math.max(0, Math.min(Math.trunc(t), e.text.length));
    if (this.usesRichLayout()) {
      let fragments = e.fragments ?? [];
      let s = 0;
      let o = e.start + r;
      for (let d of fragments) {
        if (o <= d.start) break;
        let c = Math.min(o, d.end);
        let f = Math.max(d.start, 0);
        let l = d.text.slice(0, Math.max(0, c - f));
        s = d.x + (d.text === "	" ? d.width : this.measureStyledTextWidth(l, d.style));
        if (o < d.end) break;
      }
      return s;
    }
    return this.getLineGlyphPositions(e)[r];
  }
  updateStyle() {
    let e = this.displayAsPassword ? "*".repeat(this._text.length) : this._text;
    let font = this.activeTextFormat.font ?? TextField.DEFAULT_FONT_FAMILY;
    let fontSize = this.getFontSize();
    let a = toRgb24(
      this._textColor ?? (typeof this.activeTextFormat.color == "number" ? this.activeTextFormat.color : 0),
    );
    let s = Math.max(1, this._fieldWidth - (TextField.GUTTER_LEFT + this.getRightGutter()));
    let o = this.needsSurfaceRendering();
    let d = this.usesLineWrapping(o);
    let c = d && this.hasFixedSize();
    let f = d ? this.getWrappedText(c) : e;
    this._pixiText.style = new PixiTextStyleRef({
      fontFamily: font,
      fontSize,
      fill: a,
      fontWeight: this.activeTextFormat.bold ? "bold" : "normal",
      fontStyle: this.activeTextFormat.italic ? "italic" : "normal",
      wordWrap: this.wordWrap && !d,
      wordWrapWidth: this.wordWrap && !d && this._fieldWidth > 0 ? s : void 0,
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
    if (o) {
      this._pixiText.visible = false;
      this._surfaceSprite.visible = true;
      this._pixiText.text = "";
      this.renderTextSurface();
    } else {
      this._surfaceSprite.visible = false;
      this.positionSurfaceSprite(1, 0);
      this._pixiText.visible = true;
      this._pixiText.text = f;
      this._pixiText.x = Math.round(TextField.GUTTER_LEFT - this.scrollH);
      this._pixiText.y = c ? this.getTextTop() : this.getTextTop() - this.getScrollOffsetY();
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
        ? this.resolveRunStyles().every((e) =>
            NativeFontText.supports(this.toNativeTextFormat(e.style), e.text.replace(/[\r\n]/g, "")),
          )
        : NativeFontText.supports(
            this.toNativeTextFormat(),
            (this.displayAsPassword ? "*".repeat(this._text.length) : this._text).replace(/[\r\n]/g, ""),
          );
  }
  drawNativeTextInto(e, t, r, a, s) {
    if (!this.canDrawNativeDirect() || !Number.isInteger(t) || !Number.isInteger(r)) return false;
    let o = Math.max(0, t, Math.ceil(s?.x ?? 0));
    let d = Math.max(0, r, Math.ceil(s?.y ?? 0));
    let c = this.autoSize === TextFieldAutoSize.NONE ? 0 : 2;
    let f = Math.min(e.canvas.width, t + Math.ceil(this.width) + c, Math.floor(s?.right ?? e.canvas.width));
    let l = Math.min(e.canvas.height, r + this.getSurfaceHeight(), Math.floor(s?.bottom ?? e.canvas.height));
    if (f <= o || l <= d) return true;
    if ((f - o) * (l - d) > 2 * 1024 * 1024) return false;
    let imageData = e.getImageData(o, d, f - o, l - d);
    NativeFontText.premultiply(imageData.data);
    let activeLayout = this.getActiveLayout();
    let scrollWindow = this.getScrollWindow(activeLayout);
    let p = __name((m, v, w, I) => {
      let C = { ...this.toNativeTextFormat(v), ...(a ? { colorTransform: a } : {}) };
      let W = NativeFontText.metrics(C);
      NativeFontText.renderIntoTarget(m, C, {
        pixels: imageData.data,
        width: imageData.width,
        height: imageData.height,
        offsetX: t + Math.round(w) - 2 - o,
        offsetY: r + Math.round(I) - (W.baseline + 2) - d,
      });
    }, "render");
    for (let i = scrollWindow.firstVisibleLine; i < scrollWindow.endVisibleLine; i++) {
      let v = activeLayout.lines[i];
      let w = TextField.GUTTER_TOP + v.y + v.metrics.baseline - scrollWindow.scrollOffsetY;
      let I = TextField.GUTTER_LEFT + this.getAlignOffset(v.width, this.getContentWidth()) - this.scrollH;
      if (this.usesRichLayout()) {
        for (let C of v.fragments)
          if (C.text !== "	") {
            p(C.text, C.style, I + C.x, w);
          }
      } else p(v.text, this.getBaseTextStyle(), I, w);
    }
    NativeFontText.unpremultiply(imageData.data);
    e.putImageData(imageData, o, d);
    return true;
  }
  renderToCanvas(renderColorTransform = null) {
    let renderColorTransform2 = this._renderColorTransform;
    this._renderColorTransform = renderColorTransform;
    try {
      return this.renderFieldCanvas();
    } finally {
      this._renderColorTransform = renderColorTransform2;
    }
  }
  renderFieldCanvas() {
    let e = Math.max(1, Math.ceil(this.width || 1));
    let t = Math.max(1, Math.ceil(this.height || 1));
    let surfaceHeight = this.getSurfaceHeight();
    let canvasSurface = createCanvasSurface(e, surfaceHeight);
    let canvasContext2d = getCanvasContext2d(canvasSurface);
    if (canvasSurface == null || canvasContext2d == null) return null;
    let supersampleScale = this.getSupersampleScale();
    if (supersampleScale <= 1) {
      this.paintField(canvasSurface, canvasContext2d, e, t);
      return canvasSurface;
    }
    let canvasSurface2 = createCanvasSurface(
      Math.max(1, Math.ceil(e * supersampleScale)),
      Math.max(1, Math.ceil(surfaceHeight * supersampleScale)),
    );
    let canvasContext2d2 = getCanvasContext2d(canvasSurface2);
    return canvasSurface2 == null || canvasContext2d2 == null
      ? (this.paintField(canvasSurface, canvasContext2d, e, t), canvasSurface)
      : (this.paintField(canvasSurface2, canvasContext2d2, e, t, supersampleScale),
        canvasContext2d.setTransform(1, 0, 0, 1, 0, 0),
        canvasContext2d.clearRect(0, 0, e, t),
        (canvasContext2d.imageSmoothingEnabled = true),
        (canvasContext2d.imageSmoothingQuality = "high"),
        canvasContext2d.drawImage(canvasSurface2, 0, 0, e, surfaceHeight),
        this.paintsUnderlinesSeparately() && this.paintUnderlineRects(canvasContext2d, e, t),
        canvasSurface);
  }
  onPointerTap = __name((e) => {
    if (!TextField._r5e01667e27f8b9(e) || this._linkRanges.length === 0) return;
    let pointerGlobalPosition = TextField.getPointerGlobalPosition(e);
    if (pointerGlobalPosition == null) return;
    let r = this.getPixiContainer().toLocal(pointerGlobalPosition);
    let charIndexAtPoint = this.getCharIndexAtPoint(r.x, r.y);
    if (!(charIndexAtPoint < 0)) {
      for (let s of this._linkRanges)
        if (!(charIndexAtPoint < s.start || charIndexAtPoint >= s.end)) {
          this.dispatchEvent(new FlashTextEvent(FlashTextEvent.LINK, false, false, s.href));
          break;
        }
    }
  }, "onPointerTap");
  static _r5e01667e27f8b9(e) {
    let t = e;
    return (t?.button ?? 0) === 0 && !isMacControlClick(t);
  }
  static getPointerClickCount(e) {
    let t = Number(e?.detail);
    return !Number.isFinite(t) || t <= 0 ? 0 : Math.trunc(t);
  }
  static getPointerGlobalPosition(e) {
    let global = e?.global ?? e?.data?.global ?? null;
    return global == null ? null : { x: global.x, y: global.y };
  }
  updateChrome() {
    let e = this.needsSurfaceRendering();
    let t = this.resolveMaskTarget();
    let r = Math.max(
      1,
      this.autoSize === TextFieldAutoSize.NONE ? this._fieldWidth : e ? this.getSurfaceWidth() : this._pixiText.width,
    );
    let a = Math.max(
      1,
      this.autoSize === TextFieldAutoSize.NONE ? this._fieldHeight : e ? this.getLayoutHeight() : this._pixiText.height,
    );
    this.graphics.clear();
    this.graphics.endFill();
    this.graphics.lineStyle(0, 0, 0);
    this._underlineGraphics.clear();
    if (this.background) {
      this.graphics.beginFill(this.backgroundColor);
      this.graphics.drawRect(0, 0, r, a);
      this.graphics.endFill();
    }
    if (this.border) {
      this.graphics.lineStyle(1, this.borderColor);
      this.graphics.drawRect(0.5, 0.5, Math.max(0, r - 1), Math.max(0, a - 1));
      this.graphics.lineStyle(0, 0, 0);
    }
    if (!this.needsSurfaceRendering() && this.activeTextFormat.underline === true) {
      this.drawPlainUnderlines();
    }
    if (this.paintsUnderlinesSeparately()) {
      this.drawUnderlineRects(r, a);
    }
    let s = Math.max(1, r - (TextField.GUTTER_LEFT + this.getRightGutter()));
    let o = e ? null : this.getPlainLayout();
    let d = e ? 0 : this.getScrollOffsetY();
    let c =
      !e && o != null
        ? this.getPlainVisibleTextHeight(o, d)
        : Math.max(1, this.getSurfaceHeight() - TextField.GUTTER_TOP);
    let f = e ? TextField.GUTTER_TOP : this.getTextTopForOffset(d);
    let pixiContainer = this.getPixiContainer();
    let b = e ? this._visibleClipRect : null;
    pixiContainer.hitArea = {
      contains: __name((_, u) => _ >= 0 && u >= 0 && _ < r && u < a && (b == null || b.contains(_, u)), "contains"),
    };
    this._contentMask.clear();
    this.fillRectOn(this._contentMask, TextField.GUTTER_LEFT, f, s, c, 16777215, 1);
    this.applyMaskTarget(t);
    this._selectionMask.clear();
    this.fillRectOn(
      this._selectionMask,
      TextField.GUTTER_LEFT,
      f,
      s + (this.isInputField() ? TextField.INPUT_CARET_MARGIN : 0),
      c,
      16777215,
      1,
    );
    this.drawSelectionAndCaret();
  }
  onMasksRefreshed() {}
  fillRectOn(e, t, r, a, s, o, alpha = 1) {
    e.rect(t, r, a, s).fill({ color: toRgb24(o), alpha });
  }
  refreshMasksOnMove(e = false) {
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
    let r = worldTransform?.tx ?? 0;
    let a = worldTransform?.ty ?? 0;
    if (!(!e && this._lastMaskWorldX === r && this._lastMaskWorldY === a)) {
      this._lastMaskWorldX = r;
      this._lastMaskWorldY = a;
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
          let t = this.isInputField() ? 689407 : 30935;
          let r = this._hasFocus ? t : 8947848;
          for (let a of selectionRects) this.fillRectOn(this._selectionGraphics, a.x, a.y, a.width, a.height, r, 0.35);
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
  getStyleLineMetrics(e = this.getBaseTextStyle()) {
    let t = NativeFontText.metrics(this.toNativeTextFormat(e));
    if (t) return t;
    let fontFamily = e.fontFamily;
    let a = e.bold ? "700" : "400";
    let s = e.italic ? "italic" : "normal";
    let fontVerticalMetrics = getFontVerticalMetrics(fontFamily, a, s);
    if (fontVerticalMetrics != null) {
      let c = scaleFontMetrics(fontVerticalMetrics, e.fontSize, e.leading);
      this.logFontMetrics(fontFamily, a, s, e.fontSize, e.leading, fontVerticalMetrics, c);
      return c;
    }
    let d = this.measureCanvasFontMetrics(e);
    this.logFontMetrics(fontFamily, a, s, e.fontSize, e.leading, null, d);
    return d;
  }
  measureCanvasFontMetrics(e) {
    let t = CanvasTextMetricsExport.measureFont(this.toCanvasFont(e));
    let r = Math.max(0, t.ascent ?? e.fontSize);
    let a = Math.max(0, t.descent ?? 0);
    return { ascent: r, descent: a, lineGap: 0, lineHeight: r + a + e.leading, baseline: r };
  }
  logFontMetrics(e, t, r, a, s, o, pixelMetrics) {
    if (!TextField.LOG_FONT_METRICS) return;
    let c = [e, t, r, o?.source ?? "fallback-canvas", a, s].join("|");
    if (this._lastMetricsLogKey !== c) {
      this._lastMetricsLogKey = c;
      console.debug("[TextField.fontMetrics]", {
        family: e,
        weight: t,
        style: r,
        fontSize: a,
        leading: s,
        source: o?.source ?? "fallback-canvas",
        parsedMetrics: o,
        pixelMetrics,
      });
    }
  }
  getLayoutLines() {
    return this.usesRichLayout()
      ? this.getRichLayout().lines.map((e) => ({
          text: e.text,
          start: e.start,
          width: e.width,
          height: e.height,
          y: e.y + TextField.GUTTER_TOP,
          metrics: e.metrics,
          fragments: e.fragments,
          measureGlyphPositions: e.measureGlyphPositions,
        }))
      : this.getPositionedPlainLines();
  }
  getLayoutLine(e) {
    return this.getLayoutLines()[e] ?? null;
  }
  getCharLayoutRect(e) {
    if (this.usesRichLayout()) return this.getRichCharLayoutRect(e);
    let layoutLines = this.getLayoutLines();
    for (let r of layoutLines) {
      let a = r.start + r.text.length;
      if (e >= r.start && e < a) {
        let s = e - r.start;
        let lineGlyphPositions = this.getLineGlyphPositions(r);
        let d = this.getLineLeft(r) + lineGlyphPositions[s];
        let c = Math.max(1, lineGlyphPositions[s + 1] - lineGlyphPositions[s]);
        return { x: d, y: r.y, width: c, height: r.height };
      }
    }
    return {
      x: 0,
      y: 0,
      width: Math.max(1, this.measureTextWidth(" ")),
      height: this.getStyleLineMetrics().lineHeight,
    };
  }
  wrapParagraph(e, t, r) {
    if (e.length === 0) return [{ text: "", start: t, width: 0 }];
    let a = e.split(/(\s+)/).filter((_) => _.length > 0);
    let s = [];
    let o = "";
    let d = 0;
    let c = t;
    let f = t;
    let l = __name(() => {
      s.push({ text: o, start: c, width: d });
      o = "";
      d = 0;
      c = f;
    }, "pushLine");
    let b = __name((_) => this.measureTextWidth(o + _), "lineWidthWith");
    for (let _ of a) {
      let u = /^\s+$/.test(_);
      let p = _;
      for (; p.length > 0;) {
        let m = b(p);
        if (m <= r) {
          o += p;
          d = m;
          f += p.length;
          p = "";
          break;
        }
        if (o.length > 0) {
          if (u) {
            let I = this.countFittingChars(o, p, r);
            if (I > 0) {
              let C = p.slice(0, I);
              o += C;
              d = this.measureTextWidth(o);
              f += I;
              p = p.slice(I);
            }
          }
          l();
          continue;
        }
        let v = this.countFittingChars("", p, r);
        if (v <= 0) {
          v = 1;
        }
        let w = p.slice(0, v);
        o = w;
        d = this.measureTextWidth(w);
        f += v;
        p = p.slice(v);
        l();
      }
    }
    if (o.length > 0 || s.length === 0) {
      s.push({ text: o, start: c, width: d });
    }
    return s;
  }
  countFittingChars(e, t, r) {
    let a = 0;
    let s = t.length;
    for (; a < s;) {
      let o = Math.floor((a + s + 1) / 2);
      let d = e + t.slice(0, o);
      if (this.measureTextWidth(d) <= r) {
        a = o;
      } else {
        s = o - 1;
      }
    }
    return a;
  }
  measureTextWidth(e) {
    return this.measureStyledTextWidth(e, this.getBaseTextStyle());
  }
  measureStyledTextWidth(e, t) {
    if (e.length === 0) return 0;
    let r = `${this.createStyleKey(t)}|${e}`;
    let a = this._textWidthCache.get(r);
    if (a != null) return a;
    let s = NativeFontText.measure(e, this.toNativeTextFormat(t));
    if (s != null) {
      this.storeTextWidth(r, s);
      return s;
    }
    let o = this._pixelFontRenderer.measureTextWidth(e, this.toPixelFontStyle(t));
    if (o != null) {
      this.storeTextWidth(r, o);
      return o;
    }
    let measureContext = TextField._measureContext;
    if (measureContext == null) return 0;
    measureContext.font = this.toCanvasFont(t);
    let c = measureContext.measureText(e);
    let f = Number(this.activeTextFormat.letterSpacing ?? 0);
    let l = f !== 0 && e.length > 1 ? f * (e.length - 1) : 0;
    let b = Math.max(0, Math.ceil(c.width + l));
    this.storeTextWidth(r, b);
    return b;
  }
  toCanvasFont(e) {
    let fontSize = e.fontSize;
    let fontFamily = e.fontFamily;
    let a = e.italic ? "italic " : "";
    let s = e.bold ? "bold " : "";
    return `${a}${s}${fontSize}px ${fontFamily}`;
  }
  getLetterSpacing() {
    return Number(this.activeTextFormat.letterSpacing ?? 0);
  }
  toPixelFontStyle(e) {
    return {
      fontFamily: e.fontFamily,
      fontSize: e.fontSize,
      bold: e.bold,
      italic: e.italic,
      color: e.color,
      antiAliasType: this.antiAliasType,
      letterSpacing: this.getLetterSpacing(),
    };
  }
  createStyleKey(e) {
    return [
      e.fontFamily,
      e.fontSize,
      e.bold === true ? 1 : 0,
      e.italic === true ? 1 : 0,
      e.leading,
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
  storeTextWidth(e, t) {
    for (
      this._textWidthCache.has(e) && this._textWidthCache.delete(e), this._textWidthCache.set(e, t);
      this._textWidthCache.size > TextField.TEXT_WIDTH_CACHE_LIMIT;
    ) {
      let value = this._textWidthCache.keys().next().value;
      if (value == null) break;
      this._textWidthCache.delete(value);
    }
  }
  _rb95fa6edd5c267() {
    return this._scrollH > 0 || this._scrollV > 1
      ? { _reb14f6651129bb: this.maxScrollH, _rfe0437ee73e83e: this.maxScrollV }
      : null;
  }
  setHtmlPlainText(e, t) {
    let r = e ?? "";
    if (this.restrict != null && this.restrict.length > 0) {
      let regExp = new RegExp(`[^${this.restrict}]`, "g");
      r = r.replace(regExp, "");
    }
    if (this.maxChars > 0) {
      r = r.slice(0, this.maxChars);
    }
    this._text = r;
    if (this._selectionBeginIndex > r.length) {
      this._selectionBeginIndex = r.length;
    }
    if (this._selectionEndIndex > r.length) {
      this._selectionEndIndex = r.length;
    }
    if (this._caretIndex > r.length) {
      this._caretIndex = r.length;
    }
    if (this._selectionAnchorIndex > r.length) {
      this._selectionAnchorIndex = r.length;
    }
    if (this._selectionFocusIndex > r.length) {
      this._selectionFocusIndex = r.length;
    }
    this._selectionAnchorIndex = this._selectionBeginIndex;
    this._selectionFocusIndex = this._selectionEndIndex;
    this.invalidateTextLayout();
    let a = false;
    if (t !== null) {
      let maxScrollH = this.maxScrollH;
      let maxScrollV = this.maxScrollV;
      let d = Math.min(this._scrollH, maxScrollH);
      let c = Math.min(this._scrollV, maxScrollV);
      let f = d !== this._scrollH || c !== this._scrollV;
      this._scrollH = d;
      this._scrollV = c;
      if (f) {
        this.resetCaretBlink();
      }
      a = f || maxScrollH !== t._reb14f6651129bb || maxScrollV !== t._rfe0437ee73e83e;
    }
    this.updateStyle();
    if (a) {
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
  usesLineWrapping(e) {
    return !e && this.wordWrap && this._fieldWidth > 0;
  }
  hasFixedSize() {
    return this.autoSize === TextFieldAutoSize.NONE;
  }
  getVisiblePlainLines(e = this.getPlainLayout()) {
    let scrollWindow = this.getScrollWindow(e);
    return this.getPositionedPlainLines(e).slice(scrollWindow.firstVisibleLine, scrollWindow.endVisibleLine);
  }
  getWrappedText(e = false) {
    return e
      ? this.getVisiblePlainLines().map((t) => t.text).join(`
`)
      : this.getLayoutLines().map((t) => t.text).join(`
`);
  }
  getClippedSurfaceRect(e, t) {
    let r = Math.max(1, Math.trunc(e));
    let a = Math.max(1, Math.trunc(t));
    if (this._visibleClipRect == null) return new FlashRectangle(0, 0, r, a);
    let s = Math.max(0, Math.min(r - 1, Math.trunc(this._visibleClipRect.x)));
    let o = Math.max(0, Math.min(a - 1, Math.trunc(this._visibleClipRect.y)));
    let d = Math.max(1, Math.min(r - s, Math.trunc(this._visibleClipRect.width)));
    let c = Math.max(1, Math.min(a - o, Math.trunc(this._visibleClipRect.height)));
    return new FlashRectangle(s, o, d, c);
  }
  rectanglesEqual(e, t) {
    return e == null || t == null
      ? e == null && t == null
      : e.x === t.x && e.y === t.y && e.width === t.width && e.height === t.height;
  }
  usesSupersampling() {
    return TextField.SUPERSAMPLE_SCALE > 1 && !this.usesNativeFont() && !this.usesPixelFont();
  }
  getSupersampleScale() {
    return this.usesSupersampling() ? TextField.SUPERSAMPLE_SCALE : 1;
  }
  getInverseScale(e) {
    return 1 / Math.max(1, e);
  }
  getVerticalScaleFor(e) {
    return this.usesNativeFont(e) || !this.usesSupersampling()
      ? 1
      : TextField._verticalCalibration.getCalibratedScaleY(this.toCalibrationRequest(e));
  }
  applyBaselineShift(e, t, r) {
    if (this.usesNativeFont(r) || !this.usesSupersampling()) return e;
    let a = this.toCalibrationRequest(r);
    let baselineShift = TextField._verticalCalibration.getBaselineShift(a);
    return TextVerticalCalibration.positiveDifference(e, baselineShift);
  }
  toCalibrationRequest(e) {
    let t = { ...e, italic: false };
    return {
      fontFamily: t.fontFamily,
      fontSize: t.fontSize,
      bold: t.bold,
      font: this.toCanvasFont(t),
      textRenderScale: this.getSupersampleScale(),
      supersampleScale: Math.max(this.getSupersampleScale(), TextField.CALIBRATION_SUPERSAMPLE_SCALE),
    };
  }
  usesPixelFont() {
    return this._pixelFontRenderer.supportsFontFamily(this.activeTextFormat.font);
  }
  toNativeTextFormat(e = this.getBaseTextStyle()) {
    return {
      ...(this._renderColorTransform ? { colorTransform: this._renderColorTransform } : {}),
      ...e,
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
  usesNativeFont(e = this.getBaseTextStyle()) {
    return NativeFontText.supports(this.toNativeTextFormat(e));
  }
  canDrawNativeText(e, t) {
    return this.antiAliasType === "advanced" && NativeFontText.supports(this.toNativeTextFormat(e), t);
  }
  getRightGutter() {
    return this.usesNativeFont() ? 2 : TextField.GUTTER_RIGHT;
  }
  getBottomGutter() {
    return this.usesNativeFont() ? 2 : TextField.GUTTER_BOTTOM;
  }
  toFieldWidth(e) {
    return this.usesNativeFont()
      ? Math.round(
          (e + 4 + (this._text.length ? NativeFontText.getItalicOverhang(this.toNativeTextFormat()) : 0)) * 20,
        ) / 20
      : Math.ceil(e + TextField.GUTTER_LEFT + this.getRightGutter());
  }
  toFieldHeight(e) {
    return this.usesNativeFont() ? e + 4 : Math.ceil(e + TextField.GUTTER_TOP + this.getBottomGutter());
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
  layoutStateEquals(e, t) {
    return (
      e != null &&
      e.text === t.text &&
      e.multiline === t.multiline &&
      e.wordWrap === t.wordWrap &&
      e.autoSize === t.autoSize &&
      e.explicitWidth === t.explicitWidth &&
      e.explicitHeight === t.explicitHeight &&
      e.styleKey === t.styleKey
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
    let e = Math.max(1, Math.ceil(this.height || 1));
    return this.autoSize === TextFieldAutoSize.NONE ? e + TextField.SURFACE_EXTRA_HEIGHT : e;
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
    let e = Math.max(
      1,
      Math.ceil(this.autoSize === TextFieldAutoSize.NONE ? this._fieldWidth : this.getSurfaceWidth()),
    );
    let t = Math.max(
      1,
      Math.ceil(this.autoSize === TextFieldAutoSize.NONE ? this._fieldHeight : this.getLayoutHeight()),
    );
    let supersampleScale = this.getSupersampleScale();
    let a = Math.max(1, Math.ceil(e * supersampleScale));
    let surfaceHeight = this.getSurfaceHeight();
    let o = Math.max(1, Math.ceil(surfaceHeight * supersampleScale));
    if (this._textSurfaceCanvas == null) {
      this._textSurfaceCanvas = createCanvasSurface(a, o);
      this._surfaceContext = this._textSurfaceCanvas != null ? getCanvasContext2d(this._textSurfaceCanvas) : null;
    }
    if (this._textSurfaceCanvas == null || this._surfaceContext == null) return;
    if (this._textSurfaceCanvas.width !== a || this._textSurfaceCanvas.height !== o) {
      this._textSurfaceCanvas.width = a;
      this._textSurfaceCanvas.height = o;
    }
    this.paintField(this._textSurfaceCanvas, this._surfaceContext, e, t, supersampleScale, false);
    let textSurfaceTexture = this._textSurfaceTexture;
    textSurfaceTexture.source?.update?.();
    textSurfaceTexture.update?.();
    this.updateSurfaceTextureFrame(e, surfaceHeight, supersampleScale);
    this.positionSurfaceSprite(supersampleScale, e, surfaceHeight);
  }
  onAddedToPixiParent = __name(() => {
    if (this._surfaceRenderPending && !this._fieldDisposed) {
      this.renderTextSurface();
      this.refreshMasksOnMove(true);
    }
  }, "onAddedToPixiParent");
  updateSurfaceTextureFrame(e, t, r) {
    let clippedSurfaceRect = this.getClippedSurfaceRect(e, t);
    if (!(
      clippedSurfaceRect.x > 0 ||
      clippedSurfaceRect.y > 0 ||
      clippedSurfaceRect.width < e ||
      clippedSurfaceRect.height < t
    )) {
      this._clippedSurfaceTexture?.destroy(false);
      this._clippedSurfaceTexture = null;
      this._surfaceSprite.texture = this._textSurfaceTexture;
      return;
    }
    this._clippedSurfaceTexture?.destroy(false);
    this._clippedSurfaceTexture = null;
    let rectangle = new Rectangle(
      clippedSurfaceRect.x * r,
      clippedSurfaceRect.y * r,
      clippedSurfaceRect.width * r,
      clippedSurfaceRect.height * r,
    );
    let rectangle2 = new Rectangle(0, 0, rectangle.width, rectangle.height);
    let texture = new Texture({
      source: this._textSurfaceTexture.source,
      frame: rectangle,
      orig: rectangle2,
      dynamic: true,
    });
    this._clippedSurfaceTexture = texture;
    this._surfaceSprite.texture = texture;
  }
  positionSurfaceSprite(e, t = 0, r = 0) {
    let surfaceSprite = this._surfaceSprite;
    let inverseScale = this.getInverseScale(e);
    let clippedSurfaceRect = this.getClippedSurfaceRect(t, r);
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
      source.scaleMode = e > 1 ? "linear" : "nearest";
    }
  }
  paintField(e, t, r, a, s = 1, o = !this.isInputField()) {
    t.setTransform(1, 0, 0, 1, 0, 0);
    t.clearRect(0, 0, e.width, e.height);
    t.imageSmoothingEnabled = false;
    t.setTransform(s, 0, 0, s, 0, 0);
    if (this.background) {
      t.fillStyle = `#${toRgb24(this.backgroundColor).toString(16).padStart(6, "0")}`;
      t.fillRect(0, 0, r, a);
    }
    if (this.border) {
      t.strokeStyle = `#${toRgb24(this.borderColor).toString(16).padStart(6, "0")}`;
      t.lineWidth = 1;
      t.strokeRect(0.5, 0.5, Math.max(0, r - 1), Math.max(0, a - 1));
    }
    t.textBaseline = "alphabetic";
    if (this.usesRichLayout()) {
      this.paintRichLayout(t, r, a, s, o);
      t.setTransform(1, 0, 0, 1, 0, 0);
      return;
    }
    let plainLayout = this.getPlainLayout();
    let baseTextStyle = this.getBaseTextStyle();
    let positionedPlainLines = this.getPositionedPlainLines(plainLayout);
    let scrollWindow = this.getScrollWindow(plainLayout);
    if (o && (this.alwaysShowSelection || this._hasFocus) && this.hasSelectedText()) {
      let b = this._hasFocus ? "rgba(0, 120, 215, 0.35)" : "rgba(136, 136, 136, 0.35)";
      for (let _ of this.getSelectionRects(this._selectionBeginIndex, this._selectionEndIndex))
        if (!(_.y + _.height < 0 || _.y > a)) {
          t.fillStyle = b;
          t.fillRect(_.x, _.y, _.width, _.height);
        }
    }
    t.font = this.toCanvasFont(baseTextStyle);
    t.fillStyle = `#${toRgb24(baseTextStyle.color).toString(16).padStart(6, "0")}`;
    for (let i = scrollWindow.firstVisibleLine; i < scrollWindow.endVisibleLine; i++) {
      let _ = positionedPlainLines[i];
      let metrics = _.metrics ?? this.getStyleLineMetrics(baseTextStyle);
      let p = _.y + metrics.baseline - scrollWindow.scrollOffsetY;
      let m = this.usesNativeFont(baseTextStyle) ? p : Math.round(p);
      let v = Math.round(this.getLineLeft(_) - this.scrollH);
      let w = this.getVerticalScaleFor(baseTextStyle);
      let I = this.applyBaselineShift(m, metrics.ascent, baseTextStyle);
      this.drawWithVerticalScale(t, s, I, w, () => {
        this.drawTextRun(t, baseTextStyle, _.text, v, m, metrics);
      });
      if (
        !this.paintsUnderlinesSeparately() &&
        !this.canDrawNativeText(baseTextStyle, _.text) &&
        baseTextStyle.underline &&
        _.text.trim().length > 0
      ) {
        let C = Math.round(m + Math.max(1, Math.round(metrics.descent * 0.5))) + 0.5;
        t.beginPath();
        t.strokeStyle = `#${toRgb24(baseTextStyle.color).toString(16).padStart(6, "0")}`;
        t.lineWidth = 1;
        t.moveTo(v, C);
        t.lineTo(Math.round(v + _.width + TextField.UNDERLINE_EXTRA_WIDTH), C);
        t.stroke();
      }
    }
    if (o && this.selectable && this._hasFocus) {
      let caretViewRect = this.getCaretViewRect(this._caretIndex);
      let _ = Math.round(caretViewRect.x);
      let u = Math.round(caretViewRect.y);
      let p = Math.max(1, caretViewRect.height);
      if (this._caretVisible) {
        t.fillStyle = `#${toRgb24(this.textColor).toString(16).padStart(6, "0")}`;
        t.fillRect(_, u, 1, p);
      }
    }
  }
  drawPlainUnderlines() {
    let layoutLines = this.getLayoutLines();
    let t = Math.max(1, this.width - (TextField.GUTTER_LEFT + this.getRightGutter()));
    let r = toRgb24(this.textColor);
    this.graphics.beginFill(r);
    for (let a of layoutLines) {
      if (a.text.trim().length === 0 || a.width <= 0) continue;
      let alignOffset = this.getAlignOffset(a.width, t);
      let o = Math.round(TextField.GUTTER_LEFT + alignOffset - this.scrollH);
      let d =
        Math.round(
          a.y +
            (a.metrics?.baseline ?? a.height) +
            Math.max(1, Math.round((a.metrics?.descent ?? 0) * 0.5)) -
            this.getScrollOffsetY(),
        ) + 0.5;
      this.graphics.drawRect(o, d, Math.max(1, Math.round(a.width) + TextField.UNDERLINE_EXTRA_WIDTH), 1);
    }
    this.graphics.endFill();
  }
  paintRichLayout(e, t, r, a, s) {
    let richLayout = this.getRichLayout();
    let scrollWindow = this.getScrollWindow(richLayout);
    if (s && (this.alwaysShowSelection || this._hasFocus) && this.hasSelectedText())
      for (let c of this.getSelectionRects(this._selectionBeginIndex, this._selectionEndIndex))
        if (!(c.y + c.height < 0 || c.y > r)) {
          e.fillStyle = this._hasFocus ? "rgba(0, 120, 215, 0.35)" : "rgba(136, 136, 136, 0.35)";
          e.fillRect(c.x, c.y, c.width, c.height);
        }
    for (let i = scrollWindow.firstVisibleLine; i < scrollWindow.endVisibleLine; i++) {
      let f = richLayout.lines[i];
      let alignOffset = this.getAlignOffset(f.width, this.getContentWidth());
      let b = TextField.GUTTER_TOP + f.y + f.metrics.baseline - scrollWindow.scrollOffsetY;
      let _ = this.usesNativeFont() ? b : Math.round(b);
      for (let u of f.fragments) {
        if (u.text === "	") continue;
        let p = Math.round(TextField.GUTTER_LEFT + alignOffset + u.x - this.scrollH);
        let m = toRgb24(u.style.color);
        let v = this.getVerticalScaleFor(u.style);
        let w = this.applyBaselineShift(_, f.metrics.ascent, u.style);
        this.drawWithVerticalScale(e, a, w, v, () => {
          e.font = this.toCanvasFont(u.style);
          e.fillStyle = `#${m.toString(16).padStart(6, "0")}`;
          this.drawTextRun(e, u.style, u.text, p, _, f.metrics);
        });
        if (
          !this.paintsUnderlinesSeparately() &&
          !this.canDrawNativeText(u.style, u.text) &&
          u.style.underline &&
          u.text.trim().length > 0
        ) {
          let I = Math.round(_ + Math.max(1, Math.round(f.metrics.descent * 0.5))) + 0.5;
          e.beginPath();
          e.strokeStyle = `#${m.toString(16).padStart(6, "0")}`;
          e.lineWidth = 1;
          e.moveTo(p, I);
          e.lineTo(Math.round(p + u.width + TextField.UNDERLINE_EXTRA_WIDTH), I);
          e.stroke();
        }
      }
    }
    for (let c of richLayout.images ?? []) {
      let f = TextField.GUTTER_TOP + c.y - scrollWindow.scrollOffsetY;
      if (!(f + c.height < 0 || f > r || c.entry.bitmap == null)) {
        e.drawImage(c.entry.bitmap, TextField.GUTTER_LEFT + c.x - this.scrollH, f, c.width, c.height);
      }
    }
    if (s && this.selectable && this._hasFocus) {
      let caretViewRect = this.getCaretViewRect(this._caretIndex);
      e.fillStyle = `#${toRgb24(this.textColor).toString(16).padStart(6, "0")}`;
      if (this._caretVisible) {
        e.fillRect(Math.round(caretViewRect.x), Math.round(caretViewRect.y), 1, Math.max(1, caretViewRect.height));
      }
    }
    e.setTransform(1, 0, 0, 1, 0, 0);
  }
  getAlignOffset(e, t) {
    switch (this.activeTextFormat.align) {
      case "center":
        return Math.max(0, (t - e) / 2);
      case "right":
        return Math.max(0, t - e);
      default:
        return 0;
    }
  }
  getRichLayout() {
    let e = JSON.stringify([this.createLayoutState(), this.textColor]);
    if (this._richLayoutCache != null && this._richLayoutCacheKey === e) return this._richLayoutCache;
    let baseTextStyle = this.getBaseTextStyle(),
      r = this.resolveRunStyles(),
      a =
        this.wordWrap && this._fieldWidth > 0
          ? Math.max(1, this._fieldWidth - (TextField.GUTTER_LEFT + this.getRightGutter()))
          : Number.POSITIVE_INFINITY,
      s = [],
      o = [],
      d = Math.max(1, this._fieldWidth - (TextField.GUTTER_LEFT + this.getRightGutter())),
      c = [],
      f = "",
      l = 0,
      b = baseTextStyle.leading,
      _ = this.getStyleLineMetrics(baseTextStyle),
      u = _.lineHeight,
      p = 0,
      m = 0,
      v = 0,
      w = a,
      I = __name(() => {
        if (((l = 0), (w = a), !!this.multiline))
          for (let J of o)
            p >= J.y + J.height + J.entry.image.vspace ||
              (J.entry.image.align === "left"
                ? (l = Math.max(l, J.x + J.width + J.entry.image.hspace))
                : (w = Math.min(w, J.x - J.entry.image.hspace)));
      }, "startLine"),
      C = __name(() => {
        (s.push({ start: v, text: f, width: l, height: u, y: p, metrics: _, fragments: c }),
          (p += u),
          (c = []),
          (f = ""),
          (l = 0),
          (b = baseTextStyle.leading),
          (_ = this.getStyleLineMetrics(baseTextStyle)),
          (u = _.lineHeight),
          (v = m),
          I());
      }, "pushRichLine"),
      W = __name((J) => {
        let styleLineMetrics = this.getStyleLineMetrics(J);
        (c.length === 0 && f.length === 0
          ? ((b = J.leading), (_ = styleLineMetrics))
          : (_ = combineLineMetrics([_, styleLineMetrics], b)),
          (u = _.lineHeight));
      }, "addStyleMetrics"),
      T = __name((J) => {
        let ce = c[c.length - 1] ?? null;
        return ce != null &&
          ce.style.bold === J.bold &&
          ce.style.italic === J.italic &&
          ce.style.underline === J.underline &&
          ce.style.color === J.color &&
          ce.style.href === J.href &&
          ce.style.cssClass === J.cssClass &&
          ce.style.fontFamily === J.fontFamily &&
          ce.style.fontSize === J.fontSize &&
          ce.style.leading === J.leading &&
          ce.end === m &&
          ce.text !== "	"
          ? ce
          : null;
      }, "lastFragmentIf"),
      k = __name((J, ce) => {
        let Ue = T(ce);
        return Ue != null
          ? Ue.x + this.measureStyledTextWidth(Ue.text + J, ce)
          : l + this.measureStyledTextWidth(J, ce);
      }, "fragmentEndX"),
      S = __name((J, ce) => {
        if (J.length === 0) return;
        W(ce);
        let Ue = k(J, ce),
          me = T(ce);
        (me != null
          ? ((me.text += J), (me.end += J.length), (me.width = Ue - me.x))
          : c.push({ text: J, start: m, end: m + J.length, x: l, width: Ue - l, style: ce }),
          (f += J),
          (l = Ue),
          (m += J.length));
      }, "appendText");
    for (let J of this._inlineImages.content(r)) {
      if (J.kind === "image") {
        let entry = J.entry;
        if (entry.bitmap == null) continue;
        f.length > 0 && C();
        let width = entry.image.width ?? entry.bitmap.width,
          height = entry.image.height ?? entry.bitmap.height,
          Ct = o
            .filter((pe) => pe.entry.image.align === entry.image.align)
            .reduce((pe, De) => Math.max(pe, De.y + De.height + De.entry.image.vspace), p);
        for (; p < Ct;) C();
        let q = entry.image.align === "right" ? d - width - entry.image.hspace : entry.image.hspace;
        if ((o.push({ entry, x: q, y: p + entry.image.vspace, width, height }), !this.multiline))
          for (; p < o[o.length - 1].y + height + entry.image.vspace;) C();
        I();
        continue;
      }
      let run = J.run;
      for (let Ue of run.text.split(/(\n|\t)/)) {
        if (
          Ue ===
          `
`
        ) {
          (W(run.style), C(), (m += 1), (v = m));
          continue;
        }
        if (Ue === "	" && (this.activeTextFormat.tabStops?.length ?? 0) > 0) {
          W(run.style);
          let Ye = this.activeTextFormat.tabStops.find((pe) => pe > l),
            Ct = Math.max(1, this.measureStyledTextWidth("    ", run.style)),
            q = Ye ?? (Math.floor(l / Ct) + 1) * Ct;
          (c.push({ text: "	", start: m, end: m + 1, x: l, width: q - l, style: run.style }), (f += "	"), (l = q), m++);
          continue;
        }
        for (let me of Ue.split(/(\s+)/)) {
          if (me.length === 0) continue;
          let Ye = /^\s+$/.test(me);
          for (; f.length === 0 && (l >= w || (!Ye && (l > 0 || w < a) && k(me.charAt(0), run.style) > w));) C();
          if (
            (this.wordWrap && Number.isFinite(a) && !Ye && f.length > 0 && k(me, run.style) > w && C(),
            Ye && f.length === 0)
          ) {
            ((m += me.length), (v = m));
            continue;
          }
          if (this.wordWrap && Number.isFinite(a) && !Ye && k(me, run.style) > w) {
            for (let Ct of me) {
              for (
                f.length > 0 && k(Ct, run.style) > w && C();
                f.length === 0 && (l > 0 || w < a) && k(Ct, run.style) > w;
              )
                C();
              S(Ct, run.style);
            }
            continue;
          }
          S(me, run.style);
        }
      }
    }
    let V = o.reduce((J, ce) => Math.max(J, ce.y + ce.height + ce.entry.image.vspace), 0);
    for (; p + u < V;) C();
    (c.length > 0 || s.length === 0 || p < V) && C();
    let z = this._text.length === 0 && o.length === 0,
      X = z && this.isInputField(),
      Y = o.reduce(
        (J, ce) => Math.max(J, ce.x + ce.width + ce.entry.image.hspace),
        s.reduce((J, ce) => Math.max(J, ce.width), 0),
      ),
      te = z && !X ? 0 : s.reduce((J, ce) => J + ce.height, 0);
    return (
      (this._richLayoutCacheKey = e),
      (this._richLayoutCache = {
        width:
          this.autoSize === TextFieldAutoSize.NONE
            ? this._fieldWidth
            : Math.max(
                X ? TextField.EMPTY_INPUT_MIN_WIDTH : z ? TextField.EMPTY_FIELD_MIN_SIZE : 1,
                this.toFieldWidth(Y),
              ),
        height:
          this.autoSize === TextFieldAutoSize.NONE
            ? this._fieldHeight
            : Math.max(z && !X ? TextField.EMPTY_FIELD_MIN_SIZE : 1, this.toFieldHeight(te)),
        textWidth: Y,
        textHeight: te,
        lines: s,
        images: o,
      }),
      this._richLayoutCache
    );
  }
  getPlainLayout() {
    let layoutState = this.createLayoutState();
    if (this._plainLayoutCache != null && this.layoutStateEquals(this._plainLayoutCacheState, layoutState))
      return this._plainLayoutCache;
    let text = layoutState.text;
    let r = text.length > 0 ? text.split(/\r\n|\r|\n/) : [""];
    let baseTextStyle = this.getBaseTextStyle();
    let styleLineMetrics = this.getStyleLineMetrics(baseTextStyle);
    let o = Math.max(1, this._fieldWidth - (TextField.GUTTER_LEFT + this.getRightGutter()));
    let d = this.wordWrap && this._fieldWidth > 0 ? o : Number.POSITIVE_INFINITY;
    let c = [];
    let f = [];
    let l = 0;
    let b = 0;
    for (let v of r) {
      let w = this.multiline ? [v] : [v.replace(/[\r\n]+/g, "")];
      for (let I of w) {
        let C =
          this.wordWrap && Number.isFinite(d)
            ? this.wrapParagraph(I, b, d)
            : [{ text: I, start: b, width: this.measureTextWidth(I) }];
        for (let W of C) {
          c.push({
            start: W.start,
            text: W.text,
            width: W.width,
            height: styleLineMetrics.lineHeight,
            y: l,
            metrics: styleLineMetrics,
            fragments: [],
            measureGlyphPositions: null,
          });
          f.push({
            text: W.text,
            start: W.start,
            width: W.width,
            height: styleLineMetrics.lineHeight,
            y: l + TextField.GUTTER_TOP,
            metrics: styleLineMetrics,
            measureGlyphPositions: null,
          });
          l += styleLineMetrics.lineHeight;
        }
        b += I.length + 1;
      }
    }
    if (c.length === 0) {
      c.push({
        start: 0,
        text: "",
        width: 0,
        height: styleLineMetrics.lineHeight,
        y: 0,
        metrics: styleLineMetrics,
        fragments: [],
        measureGlyphPositions: null,
      });
      f.push({
        text: "",
        start: 0,
        width: 0,
        height: styleLineMetrics.lineHeight,
        y: TextField.GUTTER_TOP,
        metrics: styleLineMetrics,
        measureGlyphPositions: null,
      });
    }
    let _ = text.length === 0;
    let u = _ && this.isInputField();
    let p = 0;
    let m = 0;
    for (let v of c) {
      p = Math.max(p, v.width);
      if (!_ || u) {
        m = Math.max(m, v.y + v.height);
      }
    }
    this._plainLayoutCache = {
      width:
        this.autoSize === TextFieldAutoSize.NONE
          ? this._fieldWidth
          : Math.max(
              u ? TextField.EMPTY_INPUT_MIN_WIDTH : _ ? TextField.EMPTY_FIELD_MIN_SIZE : 1,
              this.toFieldWidth(p),
            ),
      height:
        this.autoSize === TextFieldAutoSize.NONE
          ? this._fieldHeight
          : Math.max(_ && !u ? TextField.EMPTY_FIELD_MIN_SIZE : 1, this.toFieldHeight(m)),
      textWidth: p,
      textHeight: m,
      lines: c,
      positionedLines: f,
    };
    this._plainLayoutCacheState = layoutState;
    return this._plainLayoutCache;
  }
  resolveRunStyles() {
    let baseTextStyle = this.getBaseTextStyle();
    return HtmlTextParser.resolveRunStyles(this._htmlRuns, this._text, baseTextStyle, this.styleSheet);
  }
  getStyleLineHeight(e) {
    return this.getStyleLineMetrics(e).lineHeight;
  }
  getDefaultLineHeight() {
    return this.getStyleLineMetrics().lineHeight;
  }
  drawTextRun(e, t, r, a, s, o) {
    if (NativeFontText.draw(e, r, a, s, this.toNativeTextFormat(t))) return;
    let d = __name(() => {
      e.fillText(r, a, Math.round(s));
    }, "fillRun");
    if (!this._pixelFontRenderer.drawPixelText(e, r, a, s, o, this.toPixelFontStyle(t), d)) {
      d();
    }
  }
  drawWithVerticalScale(e, t, r, a, s) {
    if (!Number.isFinite(a) || Math.abs(a - 1) <= Number.EPSILON) {
      s();
      return;
    }
    let o = Math.max(1, t);
    let d = o * o * a;
    let c = Math.max(0, r);
    let f = o * c * (1 - o * a);
    e.save();
    e.setTransform(o, 0, 0, d, 0, f);
    s();
    e.restore();
  }
  paintsUnderlinesSeparately() {
    return this.usesSupersampling();
  }
  drawUnderlineRects(e, t) {
    let r = this.collectUnderlineRects(e, t);
    if (r.length !== 0) for (let a of r) this.fillRectOn(this._underlineGraphics, a.x, a.y, a.width, 1, a.color);
  }
  paintUnderlineRects(e, t, r) {
    let a = this.collectUnderlineRects(t, r);
    if (a.length !== 0) {
      e.save();
      e.setTransform(1, 0, 0, 1, 0, 0);
      e.imageSmoothingEnabled = false;
      for (let s of a) {
        e.fillStyle = `#${toRgb24(s.color).toString(16).padStart(6, "0")}`;
        e.fillRect(s.x, s.y, s.width, 1);
      }
      e.restore();
    }
  }
  collectUnderlineRects(e, t) {
    if (!this.needsSurfaceRendering()) return [];
    if (this.usesRichLayout()) return this.collectRichUnderlineRects(e, t);
    let baseTextStyle = this.getBaseTextStyle();
    if (!baseTextStyle.underline) return [];
    let a = [];
    let plainLayout = this.getPlainLayout();
    let positionedPlainLines = this.getPositionedPlainLines(plainLayout);
    let scrollWindow = this.getScrollWindow(plainLayout);
    for (let i = scrollWindow.firstVisibleLine; i < scrollWindow.endVisibleLine; i++) {
      let f = positionedPlainLines[i];
      let metrics = f.metrics ?? this.getStyleLineMetrics(baseTextStyle);
      if (f.text.trim().length === 0 || f.width <= 0) continue;
      let b = Math.round(this.getLineLeft(f) - this.scrollH);
      let underlineY = this.getUnderlineY(
        Math.round(f.y + metrics.baseline - scrollWindow.scrollOffsetY),
        metrics.descent,
      );
      this.pushUnderlineRect(a, b, underlineY, f.width, baseTextStyle.color, e, t);
    }
    return a;
  }
  collectRichUnderlineRects(e, t) {
    let richLayout = this.getRichLayout();
    let a = [];
    let scrollWindow = this.getScrollWindow(richLayout);
    for (let i = scrollWindow.firstVisibleLine; i < scrollWindow.endVisibleLine; i++) {
      let d = richLayout.lines[i];
      let alignOffset = this.getAlignOffset(d.width, this.getContentWidth());
      let f = Math.round(TextField.GUTTER_TOP + d.y + d.metrics.baseline - scrollWindow.scrollOffsetY);
      let underlineY = this.getUnderlineY(f, d.metrics.descent);
      for (let b of d.fragments) {
        if (!b.style.underline || b.text.trim().length === 0 || b.width <= 0) continue;
        let _ = Math.round(TextField.GUTTER_LEFT + alignOffset + b.x - this.scrollH);
        this.pushUnderlineRect(a, _, underlineY, b.width, b.style.color, e, t);
      }
    }
    return a;
  }
  pushUnderlineRect(e, t, r, a, color, o, d) {
    let c = Math.round(r);
    let f = Math.max(0, Math.round(t));
    let l = Math.min(o, Math.round(t + Math.max(1, a) + TextField.UNDERLINE_EXTRA_WIDTH));
    if (!(c < 0 || c >= d || l <= f)) {
      e.push({ x: f, y: c, width: l - f, color });
    }
  }
  getUnderlineY(e, t) {
    return Math.round(e + Math.max(1, Math.round(t * 0.5)));
  }
  getRichCharLayoutRect(e) {
    let richLayout = this.getRichLayout();
    for (let r of richLayout.lines) {
      let alignOffset = this.getAlignOffset(r.width, this.getContentWidth());
      for (let s of r.fragments) {
        if (e < s.start || e >= s.end) continue;
        let o = e - s.start;
        let d = s.text.slice(0, o);
        let c = s.text.charAt(o);
        let f = TextField.GUTTER_LEFT + alignOffset + s.x + this.measureStyledTextWidth(d, s.style);
        let l = Math.max(1, s.text === "	" ? s.width : this.measureStyledTextWidth(c, s.style));
        return { x: f, y: TextField.GUTTER_TOP + r.y, width: l, height: r.height };
      }
    }
    return { x: 0, y: 0, width: Math.max(1, this.measureTextWidth(" ")), height: this.getDefaultLineHeight() };
  }
};
