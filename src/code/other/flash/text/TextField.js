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
    let e = new PixiText({ text: "", resolution: 1, roundPixels: true });
    super();
    let t =
      this._textSurfaceCanvas != null
        ? Texture.from({ resource: this._textSurfaceCanvas, autoGarbageCollect: true }, true)
        : Texture.EMPTY;
    t.dynamic = true;
    let r = new Sprite(t);
    let a = new Graphics();
    let s = new Graphics();
    let o = new Graphics();
    let d = new Graphics();
    this._pixiText = e;
    this._surfaceSprite = r;
    this._underlineGraphics = a;
    this._selectionGraphics = s;
    this._contentMask = o;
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
    let c = this._pixiText.textureStyle;
    if (c != null) {
      c.scaleMode = "nearest";
    }
    let f = this._pixiText;
    f.eventMode = "none";
    f.cursor = "default";
    let l = this._surfaceSprite;
    l.eventMode = "none";
    l.cursor = "default";
    l.roundPixels = true;
    let b = this._underlineGraphics;
    b.eventMode = "none";
    b.cursor = "default";
    let _ = this.getPixiContainer();
    _.eventMode = "static";
    _.cursor = "default";
    _.on?.("pointertap", this.onPointerTap);
    _.on?.("pointerdown", this.onPointerDown);
    _.on?.("pointermove", this.onPointerMove);
    _.on?.("pointerup", this.onPointerUp);
    _.on?.("pointerupoutside", this.onPointerUp);
    _.on?.("pointerover", this.onPointerOver);
    _.on?.("pointerout", this.onPointerOut);
    _.on?.("dblclick", this.onPointerDoubleClick);
    _.on?.("added", this.onAddedToPixiParent);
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
  set styleSheet(e) {
    if (this._styleSheet !== e) {
      this._styleSheet = e;
      this.invalidateTextLayout();
      this.updateStyle();
    }
  }
  get stage() {
    return super.stage;
  }
  set stage(e) {
    if (super.stage !== e) {
      this.releaseCursor();
      this.removeStageListeners(this._listenedStage);
      this._dragSelecting = false;
      this._stageDragActive = false;
      super.stage = e;
      this._listenedStage = e;
      this.addStageListeners(e);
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
  set autoSize(e) {
    if (this._autoSize === e) return;
    let t = this._autoSize;
    let r = t === TextFieldAutoSize.NONE ? this._fieldWidth : this.width;
    let a = t === TextFieldAutoSize.NONE ? this._fieldHeight : this.height;
    this._autoSize = e;
    if (e === TextFieldAutoSize.NONE && t !== TextFieldAutoSize.NONE) {
      this._fieldWidth = r;
      this._fieldHeight = a;
    }
    this.invalidateTextLayout();
    this.updateStyle();
  }
  get textColor() {
    return this._textColor ?? (typeof this.activeTextFormat.color == "number" ? this.activeTextFormat.color : 0);
  }
  set textColor(e) {
    this._textColor = e;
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
  set editable(e) {
    this._editable = e;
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
      let r = new RegExp(`[^${this.restrict}]`, "g");
      t = t.replace(r, "");
    }
    return t;
  }
  replaceSelectedText(e) {
    let t = this.sanitizeInputText(e);
    let r = this._selectionBeginIndex;
    let a = this._selectionEndIndex;
    let s = this._text;
    let o = s.slice(0, r) + t + s.slice(a);
    if (this.maxChars > 0 && o.length > this.maxChars) {
      let d = Math.max(0, this.maxChars - (s.length - (a - r)));
      if (d <= 0) return false;
      let c = t.slice(0, d);
      let f = this.inputTextFilter?.(c) ?? c;
      return f.length > 0 && this.replaceSelectedText(f);
    }
    return this.inputTextFilter != null && this.inputTextFilter(o) !== o
      ? false
      : o === s
        ? (this.setCaretIndex(r + t.length), false)
        : ((this._text = o),
          this._inlineImages.clear(),
          (this._htmlText = ""),
          (this._htmlHasFormatting = false),
          (this._htmlRuns = null),
          (this._linkRanges = []),
          this.invalidateTextLayout(),
          (this._selectionBeginIndex = r + t.length),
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
    let r = new FlashTextEvent(FlashTextEvent.TEXT_INPUT, true, true, t);
    return !this.dispatchEvent(r) || r.isDefaultPrevented() ? false : this.replaceSelectedText(r.text);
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
    let r = this.getCharIndexAtPoint(e, t);
    if (r < 0) return null;
    for (let a of this._linkRanges) if (r >= a.start && r < a.end) return a.href;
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
  handleKeyDown(e) {
    if (!this.isInputField() && !this.selectable) return;
    this.resetCaretBlink();
    if (e.shortcutModifierKey)
      switch (e.keyCode) {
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
          if (!e.forwardedFromDom && this.isEditableInput()) {
            this.pasteFromClipboard();
          }
          return;
      }
    switch (e.keyCode) {
      case 9:
        e.preventDefault();
        this.stage?.moveFocusToNextTextField(this, e.shiftKey);
        return;
      case 8:
        if (this.isEditableInput() && !this.deleteSelectedText() && this._caretIndex > 0) {
          this.setSelectionRange(
            e.ctrlKey ? this.previousWordBoundary(this._caretIndex) : this._caretIndex - 1,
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
          e.ctrlKey ? this.previousWordBoundary(this._caretIndex) : this.previousCaretIndex(this._caretIndex),
          e.shiftKey,
        );
        return;
      case 39:
        this.moveCaretTo(
          e.ctrlKey ? this.nextWordBoundary(this._caretIndex) : this.nextCaretIndex(this._caretIndex),
          e.shiftKey,
        );
        return;
      case 36:
        this.moveCaretTo(this.getLineStartIndex(this._caretIndex), e.shiftKey);
        return;
      case 35:
        this.moveCaretTo(this.getLineEndIndex(this._caretIndex), e.shiftKey);
        return;
      case 38:
        if (this.multiline || this.wordWrap) {
          this.moveCaretTo(this.getIndexOneLineUp(this._caretIndex), e.shiftKey);
        }
        return;
      case 40:
        if (this.multiline || this.wordWrap) {
          this.moveCaretTo(this.getIndexOneLineDown(this._caretIndex), e.shiftKey);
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
    let t = e.charCode > 0 ? String.fromCharCode(e.charCode) : "";
    if (t.length === 1) {
      this.insertText(t);
    }
  }
  onMouseDown = __name((e) => {
    if (!this.replaceRangeWithText()) return;
    let t = this.getLocalMousePoint(e);
    this.resetCaretBlink();
    this.requestStageFocus();
    let r = this.getCaretIndexAtPoint(t.x, t.y);
    let a = this.getEventClickCount(e);
    this._dragSelecting = true;
    this._stageDragActive = this.stage != null;
    this._dragSelectionUnit = "character";
    this._dragAnchorRange = null;
    if (e.shiftKey) {
      this.setSelectionRange(this._selectionAnchorIndex, r);
      return;
    }
    if (a >= 3) {
      let s = this.getLineRangeAtPoint(t.x, t.y);
      this._dragSelectionUnit = "line";
      this._dragAnchorRange = s;
      this.setSelectionRange(s.start, s.end);
      return;
    }
    if (a === 2) {
      let s = this.getWordRangeAtPoint(t.x, t.y);
      this._dragSelectionUnit = "word";
      this._dragAnchorRange = s;
      this.setSelectionRange(s.start, s.end);
      return;
    }
    this.setSelectionRange(r, r);
  }, "onMouseDown");
  onMouseMove = __name((e) => {
    if (!this._dragSelecting || !this.selectable || !this.isMouseInteractive()) return;
    let t = this.getLocalMousePoint(e);
    this.resetCaretBlink();
    if (this._dragSelectionUnit === "word" && this._dragAnchorRange != null) {
      this.extendWordSelectionTo(t.x, t.y);
      return;
    }
    if (this._dragSelectionUnit === "line" && this._dragAnchorRange != null) {
      this.extendLineSelectionTo(t.x, t.y);
      return;
    }
    this.setSelectionRange(this._selectionAnchorIndex, this.getCaretIndexAtPoint(t.x, t.y));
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
    let t = this.getLocalMousePoint(e);
    this.requestStageFocus();
    this.selectWordAtPoint(t.x, t.y);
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
    let t = TextField.getPointerGlobalPosition(e);
    if (t == null) return;
    let r = this.getPixiContainer().toLocal(t);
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
        t.x,
        t.y,
        TextField.getPointerClickCount(e),
      ),
    );
  }, "onPointerDown");
  onPointerMove = __name((e) => {
    let t = TextField.getPointerGlobalPosition(e);
    if (t == null) return;
    let r = this.getPixiContainer().toLocal(t);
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
        t.x,
        t.y,
        TextField.getPointerClickCount(e),
      ),
    );
  }, "onPointerMove");
  onPointerUp = __name((e) => {
    if ((e?.button ?? 0) !== 0) return;
    let t = TextField.getPointerGlobalPosition(e);
    if (t == null) return;
    let r = this.getPixiContainer().toLocal(t);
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
        t.x,
        t.y,
        TextField.getPointerClickCount(e),
      ),
    );
  }, "onPointerUp");
  onPointerDoubleClick = __name((e) => {
    if (!TextField._r5e01667e27f8b9(e)) return;
    let t = TextField.getPointerGlobalPosition(e);
    if (t == null) return;
    let r = this.getPixiContainer().toLocal(t);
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
        t.x,
        t.y,
        TextField.getPointerClickCount(e),
      ),
    );
  }, "onPointerDoubleClick");
  selectWordAtPoint(e, t) {
    if (!this.selectable) return;
    let r = this.getWordRangeAtPoint(e, t);
    this.setSelectionRange(r.start, r.end);
  }
  requestStageFocus() {
    let e = this.stage;
    if (e != null && e.focus !== this) {
      e.focus = this;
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
    let t = this.getPixiContainer();
    for (let r = this.stage.resolveNativeHitTarget(e); r != null; r = r.parent) if (r === t) return true;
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
    let t = this.getPixiContainer();
    t.cursor = e === MouseCursor.BUTTON ? "pointer" : e === MouseCursor.IBEAM ? "text" : "default";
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
    let a = this.getLocalMousePoint(t);
    return new FlashMouseEvent(
      e,
      false,
      false,
      a.x,
      a.y,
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
    let t = this.getCharLayoutRect(e);
    return new FlashRectangle(t.x - this.scrollH, t.y - this.getScrollOffsetY(), t.width, t.height);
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
    let r = this.getLayoutLines();
    let a = e + this.scrollH;
    let s = t + this.getScrollOffsetY();
    for (let o of r)
      if (s >= o.y && s < o.y + o.height) {
        if (!this.usesRichLayout()) {
          let d = this.getLineGlyphPositions(o);
          let c = this.getLineLeft(o);
          for (let f = 0; f < o.text.length; f++) {
            let l = c + d[f];
            let b = c + Math.max(d[f] + 1, d[f + 1]);
            if (a >= l && a < b) return o.start + f;
          }
          return o.start + Math.max(0, o.text.length - 1);
        }
        for (let d = 0; d < o.text.length; d++) {
          let c = this.getCharLayoutRect(o.start + d);
          if (a >= c.x && a < c.x + c.width) return o.start + d;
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
    let r = this.getLayoutLines();
    let a = t + this.getScrollOffsetY();
    return r.findIndex((s) => a >= s.y && a < s.y + s.height);
  }
  getLineIndexOfChar(e) {
    return this.getLayoutLines().findIndex((t) => e >= t.start && e < t.start + t.text.length);
  }
  getLineLength(e) {
    return this.getLayoutLine(e)?.text.length ?? 0;
  }
  getLineMetrics(e) {
    let t = this.getLayoutLine(e);
    let r = t?.metrics ?? this.getStyleLineMetrics();
    return this.usesNativeFont()
      ? new TextLineMetrics(2, t?.width ?? 0, r.lineHeight, r.ascent, r.descent, this.getLeading())
      : createTextLineMetrics(t?.width ?? 0, r, this.getLeading());
  }
  getLineOffset(e) {
    return this.getLayoutLine(e)?.start ?? -1;
  }
  getLineText(e) {
    return this.getLayoutLine(e)?.text ?? "";
  }
  getParagraphLength(e) {
    let t = this.getFirstCharInParagraph(e);
    let r = this._text.indexOf(
      `
`,
      t,
    );
    return (r >= 0 ? r : this.length) - t;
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
    let r = this.getCharIndexAtPoint(e, t);
    if (r >= 0 && !this.isWordSeparator(this._text.charAt(r))) return this.getWordRangeAt(r, "forward");
    let a = this.getCaretIndexAtPoint(e, t);
    let s = a <= 0 ? "forward" : "backward";
    return this.getWordRangeAtCaret(a, s);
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
    let r = this.getLayoutLines();
    if (r.length === 0) return { start: 0, end: 0 };
    let a = this.getLineIndexAtPoint(e, t);
    let s = a >= 0 ? r[a] : t < r[0].y ? r[0] : r[r.length - 1];
    return s == null ? { start: 0, end: 0 } : { start: s.start, end: s.start + s.text.length };
  }
  extendWordSelectionTo(e, t) {
    let r = this._dragAnchorRange;
    if (r == null) return;
    let a = this.getCaretIndexAtPoint(e, t);
    if (a < r.start) {
      this.selectFromAnchorRange(r, this.getWordRangeAtCaret(a, "backward"));
      return;
    }
    if (a > r.end) {
      this.selectFromAnchorRange(r, this.getWordRangeAtCaret(a, "forward"));
      return;
    }
    this.setSelectionRange(r.start, r.end);
  }
  extendLineSelectionTo(e, t) {
    let r = this._dragAnchorRange;
    if (r != null) {
      this.selectFromAnchorRange(r, this.getLineRangeAtPoint(e, t));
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
    let t = this.getLayoutLineOfIndex(e);
    return t == null ? this.length : t.start + t.text.length;
  }
  getIndexOneLineUp(e) {
    let t = this.getLineNumberOfIndex(e);
    if (t <= 0) return this.getLineStartIndex(e);
    let r = this.getCaretViewRect(e);
    let a = this.getLayoutLine(t - 1);
    return a == null ? this.getLineStartIndex(e) : this.getCaretIndexInLine(a, r.x + this.scrollH);
  }
  getIndexOneLineDown(e) {
    let t = this.getLineNumberOfIndex(e);
    let r = this.getLayoutLines();
    if (t < 0 || t >= r.length - 1) return this.getLineEndIndex(e);
    let a = this.getCaretViewRect(e);
    let s = r[t + 1] ?? null;
    return s == null ? this.getLineEndIndex(e) : this.getCaretIndexInLine(s, a.x + this.scrollH);
  }
  getLineNumberOfIndex(e) {
    let t = Math.max(0, Math.min(Math.trunc(e), this.length));
    let r = this.getLayoutLines();
    for (let a = 0; a < r.length; a++) {
      let s = r[a];
      let o = s.start + s.text.length;
      let d = r[a + 1] ?? null;
      if (t < s.start || t < o) return a;
      if (t === o) {
        if (d != null && d.start === t) continue;
        return a;
      }
    }
    return Math.max(0, r.length - 1);
  }
  getLayoutLineOfIndex(e) {
    let t = this.getLayoutLines();
    let r = Math.max(0, Math.min(Math.trunc(e), this.length));
    for (let a = 0; a < t.length; a++) {
      let s = t[a];
      let o = s.start + s.text.length;
      let d = t[a + 1] ?? null;
      if (r < s.start || r < o) return s;
      if (r === o) {
        if (d != null && d.start === r) continue;
        return s;
      }
    }
    return t[t.length - 1] ?? null;
  }
  getCaretIndexAtPoint(e, t) {
    let r = this.getLayoutLines();
    if (r.length === 0) return 0;
    let a = this.getLineIndexAtPoint(e, t);
    let s = a >= 0 ? r[a] : t < r[0].y ? r[0] : r[r.length - 1];
    return s == null ? 0 : this.getCaretIndexInLine(s, e + this.scrollH);
  }
  getCaretIndexInLine(e, t) {
    if (e.text.length === 0) return e.start;
    let r = this.getLineLeft(e);
    let a = t - r;
    if (!this.usesRichLayout()) {
      let s = this.getLineGlyphPositions(e);
      for (let o = 0; o < e.text.length; o++) {
        let d = s[o];
        let c = Math.max(d + 1, s[o + 1]);
        let f = d + (c - d) / 2;
        if (a < f) return e.start + o;
      }
      return e.start + e.text.length;
    }
    for (let s = 0; s < e.text.length; s++) {
      let o = e.start + s;
      let d = this.getCharLayoutRect(o);
      let c = d.x + Math.max(1, d.width) / 2;
      if (t < c) return o;
    }
    return e.start + e.text.length;
  }
  getCaretLayoutRect(e) {
    let t = this.getLayoutLineOfIndex(e);
    if (t == null)
      return { x: TextField.GUTTER_LEFT, y: TextField.GUTTER_TOP, width: 1, height: this.getDefaultLineHeight() };
    let r = Math.max(0, Math.min(Math.trunc(e) - t.start, t.text.length));
    let a = this.getLineLeft(t) + this.getOffsetXInLine(t, r);
    let s = t.y;
    return { x: Math.round(a), y: Math.round(s), width: 1, height: t.height };
  }
  getCaretViewRect(e) {
    let t = this.getCaretLayoutRect(e);
    return {
      x: Math.round(t.x - this.scrollH),
      y: Math.round(t.y - this.getScrollOffsetY()),
      width: t.width,
      height: t.height,
    };
  }
  getSelectionRects(e, t) {
    let r = Math.max(0, Math.min(e, t));
    let a = Math.max(r, Math.max(e, t));
    if (r === a) return [];
    let s = [];
    for (let o of this.getLayoutLines()) {
      let d = o.start;
      let c = o.start + o.text.length;
      let f = Math.max(r, d);
      let l = Math.min(a, c);
      if (f >= l) continue;
      let b = f - d;
      let _ = l - d;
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
    let e = this.getCaretLayoutRect(this._caretIndex);
    let t = this.getActiveLayout();
    let r = this.getScrollWindow(t);
    let a = Math.max(1, this.width - (TextField.GUTTER_LEFT + this.getRightGutter()));
    let s = this.getActiveVisibleTextHeight();
    let o = TextField.GUTTER_LEFT;
    let d = TextField.GUTTER_LEFT + a - 1;
    let c = Math.max(0, Math.ceil(e.x - d));
    let f = Math.max(0, Math.floor(e.x - o));
    if (this.scrollH < c) {
      this.scrollH = c;
    } else {
      if (this.scrollH > f) {
        this.scrollH = f;
      }
    }
    let l = this.getLineNumberOfIndex(this._caretIndex);
    let b = t.lines[l] ?? null;
    if (l < r.firstVisibleLine) {
      this.scrollV = Math.max(1, l + 1);
      return;
    }
    if (b == null) {
      this.scrollV = Math.max(1, l + 1);
      return;
    }
    if (!this.isLineVisible(b, r.scrollOffsetY, s)) {
      let _ = this.computeScrollOffsetForLine(b, t, s);
      this.scrollV = this.scrollVForOffset(_, t);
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
    let a = this.getViewportHeight();
    this.usesRichLayout();
    return a;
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
    let r = t.lines;
    return r.length === 0 ? 1 : Math.min(this.computeMaxScrollV(t), this.findLineIndexAtOffset(e, r) + 1);
  }
  computeMaxScrollV(e = this.getActiveLayout()) {
    let t = e.lines;
    if (t.length === 0) return 1;
    if (!this.usesRichLayout()) {
      let a = this.countVisibleLines(e);
      return Math.max(1, t.length - a + 1);
    }
    let r = this.computeMaxScrollOffsetY(e);
    return this.findLineIndexAtOffset(r, t) + 1;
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
    let t = e.lines;
    if (t.length === 0) return 1;
    let r = this.getVisibleTextHeight(e, 0);
    let a = 0;
    for (let s of t) {
      if (!this.isLineVisible(s, 0, r)) break;
      a++;
    }
    return Math.max(1, a);
  }
  getScrollWindow(e = this.getActiveLayout()) {
    let t = e.lines;
    if (t.length === 0)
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
      let u = Math.max(0, t[_]?.y ?? 0);
      let p = this.getVisibleTextHeight(e, u);
      let m = _;
      for (; m < t.length && this.isLineVisible(t[m], u, p);) m++;
      if (m === _) {
        m = Math.min(t.length, _ + 1);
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
    let o = Math.max(0, t[a]?.y ?? 0);
    let d = a === r - 1 ? s : o;
    let c = this.getVisibleTextHeight(e, d);
    let f = d + c;
    let l = a;
    for (; l < t.length && !(t[l].y >= f);) l++;
    if (l === a) {
      l = Math.min(t.length, a + 1);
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
    let t = this.getContentWidth();
    return TextField.GUTTER_LEFT + this.getAlignOffset(e.width, t);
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
    for (let a = 1; a <= e.text.length; a++) r[a] = this.measureTextWidth(e.text.slice(0, a));
    e.measureGlyphPositions = r;
    return r;
  }
  getOffsetXInLine(e, t) {
    let r = Math.max(0, Math.min(Math.trunc(t), e.text.length));
    if (this.usesRichLayout()) {
      let a = e.fragments ?? [];
      let s = 0;
      let o = e.start + r;
      for (let d of a) {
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
    let t = this.activeTextFormat.font ?? TextField.DEFAULT_FONT_FAMILY;
    let r = this.getFontSize();
    let a = toRgb24(
      this._textColor ?? (typeof this.activeTextFormat.color == "number" ? this.activeTextFormat.color : 0),
    );
    let s = Math.max(1, this._fieldWidth - (TextField.GUTTER_LEFT + this.getRightGutter()));
    let o = this.needsSurfaceRendering();
    let d = this.usesLineWrapping(o);
    let c = d && this.hasFixedSize();
    let f = d ? this.getWrappedText(c) : e;
    this._pixiText.style = new PixiTextStyleRef({
      fontFamily: t,
      fontSize: r,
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
    let l = this._pixiText.textureStyle;
    if (l != null) {
      l.scaleMode = "nearest";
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
    let b = e.getImageData(o, d, f - o, l - d);
    NativeFontText.premultiply(b.data);
    let _ = this.getActiveLayout();
    let u = this.getScrollWindow(_);
    let p = __name((m, v, w, I) => {
      let C = { ...this.toNativeTextFormat(v), ...(a ? { colorTransform: a } : {}) };
      let W = NativeFontText.metrics(C);
      NativeFontText.renderIntoTarget(m, C, {
        pixels: b.data,
        width: b.width,
        height: b.height,
        offsetX: t + Math.round(w) - 2 - o,
        offsetY: r + Math.round(I) - (W.baseline + 2) - d,
      });
    }, "render");
    for (let m = u.firstVisibleLine; m < u.endVisibleLine; m++) {
      let v = _.lines[m];
      let w = TextField.GUTTER_TOP + v.y + v.metrics.baseline - u.scrollOffsetY;
      let I = TextField.GUTTER_LEFT + this.getAlignOffset(v.width, this.getContentWidth()) - this.scrollH;
      if (this.usesRichLayout()) {
        for (let C of v.fragments)
          if (C.text !== "	") {
            p(C.text, C.style, I + C.x, w);
          }
      } else p(v.text, this.getBaseTextStyle(), I, w);
    }
    NativeFontText.unpremultiply(b.data);
    e.putImageData(b, o, d);
    return true;
  }
  renderToCanvas(e = null) {
    let t = this._renderColorTransform;
    this._renderColorTransform = e;
    try {
      return this.renderFieldCanvas();
    } finally {
      this._renderColorTransform = t;
    }
  }
  renderFieldCanvas() {
    let e = Math.max(1, Math.ceil(this.width || 1));
    let t = Math.max(1, Math.ceil(this.height || 1));
    let r = this.getSurfaceHeight();
    let a = createCanvasSurface(e, r);
    let s = getCanvasContext2d(a);
    if (a == null || s == null) return null;
    let o = this.getSupersampleScale();
    if (o <= 1) {
      this.paintField(a, s, e, t);
      return a;
    }
    let d = createCanvasSurface(Math.max(1, Math.ceil(e * o)), Math.max(1, Math.ceil(r * o)));
    let c = getCanvasContext2d(d);
    return d == null || c == null
      ? (this.paintField(a, s, e, t), a)
      : (this.paintField(d, c, e, t, o),
        s.setTransform(1, 0, 0, 1, 0, 0),
        s.clearRect(0, 0, e, t),
        (s.imageSmoothingEnabled = true),
        (s.imageSmoothingQuality = "high"),
        s.drawImage(d, 0, 0, e, r),
        this.paintsUnderlinesSeparately() && this.paintUnderlineRects(s, e, t),
        a);
  }
  onPointerTap = __name((e) => {
    if (!TextField._r5e01667e27f8b9(e) || this._linkRanges.length === 0) return;
    let t = TextField.getPointerGlobalPosition(e);
    if (t == null) return;
    let r = this.getPixiContainer().toLocal(t);
    let a = this.getCharIndexAtPoint(r.x, r.y);
    if (!(a < 0)) {
      for (let s of this._linkRanges)
        if (!(a < s.start || a >= s.end)) {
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
    let t = e?.global ?? e?.data?.global ?? null;
    return t == null ? null : { x: t.x, y: t.y };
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
    let l = this.getPixiContainer();
    let b = e ? this._visibleClipRect : null;
    l.hitArea = {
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
  fillRectOn(e, t, r, a, s, o, d = 1) {
    e.rect(t, r, a, s).fill({ color: toRgb24(o), alpha: d });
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
    let t = this._surfaceSprite.worldTransform ?? null;
    let r = t?.tx ?? 0;
    let a = t?.ty ?? 0;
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
        let e = this.getSelectionRects(this._selectionBeginIndex, this._selectionEndIndex);
        if (e.length > 0) {
          let t = this.isInputField() ? 689407 : 30935;
          let r = this._hasFocus ? t : 8947848;
          for (let a of e) this.fillRectOn(this._selectionGraphics, a.x, a.y, a.width, a.height, r, 0.35);
        }
      }
      if (this._hasFocus && this._caretVisible && (this.isInputField() || this.selectable)) {
        let e = this.getCaretViewRect(this._caretIndex);
        this.fillRectOn(
          this._selectionGraphics,
          Math.round(e.x),
          Math.round(e.y),
          1,
          Math.max(1, Math.round(e.height)),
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
    let r = e.fontFamily;
    let a = e.bold ? "700" : "400";
    let s = e.italic ? "italic" : "normal";
    let o = getFontVerticalMetrics(r, a, s);
    if (o != null) {
      let c = scaleFontMetrics(o, e.fontSize, e.leading);
      this.logFontMetrics(r, a, s, e.fontSize, e.leading, o, c);
      return c;
    }
    let d = this.measureCanvasFontMetrics(e);
    this.logFontMetrics(r, a, s, e.fontSize, e.leading, null, d);
    return d;
  }
  measureCanvasFontMetrics(e) {
    let t = CanvasTextMetricsExport.measureFont(this.toCanvasFont(e));
    let r = Math.max(0, t.ascent ?? e.fontSize);
    let a = Math.max(0, t.descent ?? 0);
    return { ascent: r, descent: a, lineGap: 0, lineHeight: r + a + e.leading, baseline: r };
  }
  logFontMetrics(e, t, r, a, s, o, d) {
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
        pixelMetrics: d,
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
    let t = this.getLayoutLines();
    for (let r of t) {
      let a = r.start + r.text.length;
      if (e >= r.start && e < a) {
        let s = e - r.start;
        let o = this.getLineGlyphPositions(r);
        let d = this.getLineLeft(r) + o[s];
        let c = Math.max(1, o[s + 1] - o[s]);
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
    let d = TextField._measureContext;
    if (d == null) return 0;
    d.font = this.toCanvasFont(t);
    let c = d.measureText(e);
    let f = Number(this.activeTextFormat.letterSpacing ?? 0);
    let l = f !== 0 && e.length > 1 ? f * (e.length - 1) : 0;
    let b = Math.max(0, Math.ceil(c.width + l));
    this.storeTextWidth(r, b);
    return b;
  }
  toCanvasFont(e) {
    let t = e.fontSize;
    let r = e.fontFamily;
    let a = e.italic ? "italic " : "";
    let s = e.bold ? "bold " : "";
    return `${a}${s}${t}px ${r}`;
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
      let r = this._textWidthCache.keys().next().value;
      if (r == null) break;
      this._textWidthCache.delete(r);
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
      let s = new RegExp(`[^${this.restrict}]`, "g");
      r = r.replace(s, "");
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
      let s = this.maxScrollH;
      let o = this.maxScrollV;
      let d = Math.min(this._scrollH, s);
      let c = Math.min(this._scrollV, o);
      let f = d !== this._scrollH || c !== this._scrollV;
      this._scrollH = d;
      this._scrollV = c;
      if (f) {
        this.resetCaretBlink();
      }
      a = f || s !== t._reb14f6651129bb || o !== t._rfe0437ee73e83e;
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
    let t = this.getScrollWindow(e);
    return this.getPositionedPlainLines(e).slice(t.firstVisibleLine, t.endVisibleLine);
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
    let s = TextField._verticalCalibration.getBaselineShift(a);
    return TextVerticalCalibration.positiveDifference(e, s);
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
    let r = this.getSupersampleScale();
    let a = Math.max(1, Math.ceil(e * r));
    let s = this.getSurfaceHeight();
    let o = Math.max(1, Math.ceil(s * r));
    if (this._textSurfaceCanvas == null) {
      this._textSurfaceCanvas = createCanvasSurface(a, o);
      this._surfaceContext = this._textSurfaceCanvas != null ? getCanvasContext2d(this._textSurfaceCanvas) : null;
    }
    if (this._textSurfaceCanvas == null || this._surfaceContext == null) return;
    if (this._textSurfaceCanvas.width !== a || this._textSurfaceCanvas.height !== o) {
      this._textSurfaceCanvas.width = a;
      this._textSurfaceCanvas.height = o;
    }
    this.paintField(this._textSurfaceCanvas, this._surfaceContext, e, t, r, false);
    let d = this._textSurfaceTexture;
    d.source?.update?.();
    d.update?.();
    this.updateSurfaceTextureFrame(e, s, r);
    this.positionSurfaceSprite(r, e, s);
  }
  onAddedToPixiParent = __name(() => {
    if (this._surfaceRenderPending && !this._fieldDisposed) {
      this.renderTextSurface();
      this.refreshMasksOnMove(true);
    }
  }, "onAddedToPixiParent");
  updateSurfaceTextureFrame(e, t, r) {
    let a = this.getClippedSurfaceRect(e, t);
    if (!(a.x > 0 || a.y > 0 || a.width < e || a.height < t)) {
      this._clippedSurfaceTexture?.destroy(false);
      this._clippedSurfaceTexture = null;
      this._surfaceSprite.texture = this._textSurfaceTexture;
      return;
    }
    this._clippedSurfaceTexture?.destroy(false);
    this._clippedSurfaceTexture = null;
    let o = new Rectangle(a.x * r, a.y * r, a.width * r, a.height * r);
    let d = new Rectangle(0, 0, o.width, o.height);
    let c = new Texture({ source: this._textSurfaceTexture.source, frame: o, orig: d, dynamic: true });
    this._clippedSurfaceTexture = c;
    this._surfaceSprite.texture = c;
  }
  positionSurfaceSprite(e, t = 0, r = 0) {
    let a = this._surfaceSprite;
    let s = this.getInverseScale(e);
    let o = this.getClippedSurfaceRect(t, r);
    if (a.scale?.set != null) {
      a.scale.set(s, s);
    } else {
      if (a.scale != null) {
        a.scale.x = s;
        a.scale.y = s;
      }
    }
    this._surfaceSprite.x = o.x;
    this._surfaceSprite.y = o.y;
    a.roundPixels = true;
    let d = this._textSurfaceTexture.source;
    if (d != null) {
      d.scaleMode = e > 1 ? "linear" : "nearest";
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
    let d = this.getPlainLayout();
    let c = this.getBaseTextStyle();
    let f = this.getPositionedPlainLines(d);
    let l = this.getScrollWindow(d);
    if (o && (this.alwaysShowSelection || this._hasFocus) && this.hasSelectedText()) {
      let b = this._hasFocus ? "rgba(0, 120, 215, 0.35)" : "rgba(136, 136, 136, 0.35)";
      for (let _ of this.getSelectionRects(this._selectionBeginIndex, this._selectionEndIndex))
        if (!(_.y + _.height < 0 || _.y > a)) {
          t.fillStyle = b;
          t.fillRect(_.x, _.y, _.width, _.height);
        }
    }
    t.font = this.toCanvasFont(c);
    t.fillStyle = `#${toRgb24(c.color).toString(16).padStart(6, "0")}`;
    for (let b = l.firstVisibleLine; b < l.endVisibleLine; b++) {
      let _ = f[b];
      let u = _.metrics ?? this.getStyleLineMetrics(c);
      let p = _.y + u.baseline - l.scrollOffsetY;
      let m = this.usesNativeFont(c) ? p : Math.round(p);
      let v = Math.round(this.getLineLeft(_) - this.scrollH);
      let w = this.getVerticalScaleFor(c);
      let I = this.applyBaselineShift(m, u.ascent, c);
      this.drawWithVerticalScale(t, s, I, w, () => {
        this.drawTextRun(t, c, _.text, v, m, u);
      });
      if (
        !this.paintsUnderlinesSeparately() &&
        !this.canDrawNativeText(c, _.text) &&
        c.underline &&
        _.text.trim().length > 0
      ) {
        let C = Math.round(m + Math.max(1, Math.round(u.descent * 0.5))) + 0.5;
        t.beginPath();
        t.strokeStyle = `#${toRgb24(c.color).toString(16).padStart(6, "0")}`;
        t.lineWidth = 1;
        t.moveTo(v, C);
        t.lineTo(Math.round(v + _.width + TextField.UNDERLINE_EXTRA_WIDTH), C);
        t.stroke();
      }
    }
    if (o && this.selectable && this._hasFocus) {
      let b = this.getCaretViewRect(this._caretIndex);
      let _ = Math.round(b.x);
      let u = Math.round(b.y);
      let p = Math.max(1, b.height);
      if (this._caretVisible) {
        t.fillStyle = `#${toRgb24(this.textColor).toString(16).padStart(6, "0")}`;
        t.fillRect(_, u, 1, p);
      }
    }
  }
  drawPlainUnderlines() {
    let e = this.getLayoutLines();
    let t = Math.max(1, this.width - (TextField.GUTTER_LEFT + this.getRightGutter()));
    let r = toRgb24(this.textColor);
    this.graphics.beginFill(r);
    for (let a of e) {
      if (a.text.trim().length === 0 || a.width <= 0) continue;
      let s = this.getAlignOffset(a.width, t);
      let o = Math.round(TextField.GUTTER_LEFT + s - this.scrollH);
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
    let o = this.getRichLayout();
    let d = this.getScrollWindow(o);
    if (s && (this.alwaysShowSelection || this._hasFocus) && this.hasSelectedText())
      for (let c of this.getSelectionRects(this._selectionBeginIndex, this._selectionEndIndex))
        if (!(c.y + c.height < 0 || c.y > r)) {
          e.fillStyle = this._hasFocus ? "rgba(0, 120, 215, 0.35)" : "rgba(136, 136, 136, 0.35)";
          e.fillRect(c.x, c.y, c.width, c.height);
        }
    for (let c = d.firstVisibleLine; c < d.endVisibleLine; c++) {
      let f = o.lines[c];
      let l = this.getAlignOffset(f.width, this.getContentWidth());
      let b = TextField.GUTTER_TOP + f.y + f.metrics.baseline - d.scrollOffsetY;
      let _ = this.usesNativeFont() ? b : Math.round(b);
      for (let u of f.fragments) {
        if (u.text === "	") continue;
        let p = Math.round(TextField.GUTTER_LEFT + l + u.x - this.scrollH);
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
    for (let c of o.images ?? []) {
      let f = TextField.GUTTER_TOP + c.y - d.scrollOffsetY;
      if (!(f + c.height < 0 || f > r || c.entry.bitmap == null)) {
        e.drawImage(c.entry.bitmap, TextField.GUTTER_LEFT + c.x - this.scrollH, f, c.width, c.height);
      }
    }
    if (s && this.selectable && this._hasFocus) {
      let c = this.getCaretViewRect(this._caretIndex);
      e.fillStyle = `#${toRgb24(this.textColor).toString(16).padStart(6, "0")}`;
      if (this._caretVisible) {
        e.fillRect(Math.round(c.x), Math.round(c.y), 1, Math.max(1, c.height));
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
    let t = this.getBaseTextStyle(),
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
      b = t.leading,
      _ = this.getStyleLineMetrics(t),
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
          (b = t.leading),
          (_ = this.getStyleLineMetrics(t)),
          (u = _.lineHeight),
          (v = m),
          I());
      }, "pushRichLine"),
      W = __name((J) => {
        let ce = this.getStyleLineMetrics(J);
        (c.length === 0 && f.length === 0 ? ((b = J.leading), (_ = ce)) : (_ = combineLineMetrics([_, ce], b)),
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
        let Ue = J.entry;
        if (Ue.bitmap == null) continue;
        f.length > 0 && C();
        let me = Ue.image.width ?? Ue.bitmap.width,
          Ye = Ue.image.height ?? Ue.bitmap.height,
          Ct = o
            .filter((pe) => pe.entry.image.align === Ue.image.align)
            .reduce((pe, De) => Math.max(pe, De.y + De.height + De.entry.image.vspace), p);
        for (; p < Ct;) C();
        let q = Ue.image.align === "right" ? d - me - Ue.image.hspace : Ue.image.hspace;
        if ((o.push({ entry: Ue, x: q, y: p + Ue.image.vspace, width: me, height: Ye }), !this.multiline))
          for (; p < o[o.length - 1].y + Ye + Ue.image.vspace;) C();
        I();
        continue;
      }
      let ce = J.run;
      for (let Ue of ce.text.split(/(\n|\t)/)) {
        if (
          Ue ===
          `
`
        ) {
          (W(ce.style), C(), (m += 1), (v = m));
          continue;
        }
        if (Ue === "	" && (this.activeTextFormat.tabStops?.length ?? 0) > 0) {
          W(ce.style);
          let Ye = this.activeTextFormat.tabStops.find((pe) => pe > l),
            Ct = Math.max(1, this.measureStyledTextWidth("    ", ce.style)),
            q = Ye ?? (Math.floor(l / Ct) + 1) * Ct;
          (c.push({ text: "	", start: m, end: m + 1, x: l, width: q - l, style: ce.style }), (f += "	"), (l = q), m++);
          continue;
        }
        for (let me of Ue.split(/(\s+)/)) {
          if (me.length === 0) continue;
          let Ye = /^\s+$/.test(me);
          for (; f.length === 0 && (l >= w || (!Ye && (l > 0 || w < a) && k(me.charAt(0), ce.style) > w));) C();
          if (
            (this.wordWrap && Number.isFinite(a) && !Ye && f.length > 0 && k(me, ce.style) > w && C(),
            Ye && f.length === 0)
          ) {
            ((m += me.length), (v = m));
            continue;
          }
          if (this.wordWrap && Number.isFinite(a) && !Ye && k(me, ce.style) > w) {
            for (let Ct of me) {
              for (
                f.length > 0 && k(Ct, ce.style) > w && C();
                f.length === 0 && (l > 0 || w < a) && k(Ct, ce.style) > w;
              )
                C();
              S(Ct, ce.style);
            }
            continue;
          }
          S(me, ce.style);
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
    let e = this.createLayoutState();
    if (this._plainLayoutCache != null && this.layoutStateEquals(this._plainLayoutCacheState, e))
      return this._plainLayoutCache;
    let t = e.text;
    let r = t.length > 0 ? t.split(/\r\n|\r|\n/) : [""];
    let a = this.getBaseTextStyle();
    let s = this.getStyleLineMetrics(a);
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
            height: s.lineHeight,
            y: l,
            metrics: s,
            fragments: [],
            measureGlyphPositions: null,
          });
          f.push({
            text: W.text,
            start: W.start,
            width: W.width,
            height: s.lineHeight,
            y: l + TextField.GUTTER_TOP,
            metrics: s,
            measureGlyphPositions: null,
          });
          l += s.lineHeight;
        }
        b += I.length + 1;
      }
    }
    if (c.length === 0) {
      c.push({
        start: 0,
        text: "",
        width: 0,
        height: s.lineHeight,
        y: 0,
        metrics: s,
        fragments: [],
        measureGlyphPositions: null,
      });
      f.push({
        text: "",
        start: 0,
        width: 0,
        height: s.lineHeight,
        y: TextField.GUTTER_TOP,
        metrics: s,
        measureGlyphPositions: null,
      });
    }
    let _ = t.length === 0;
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
    this._plainLayoutCacheState = e;
    return this._plainLayoutCache;
  }
  resolveRunStyles() {
    let e = this.getBaseTextStyle();
    return HtmlTextParser.resolveRunStyles(this._htmlRuns, this._text, e, this.styleSheet);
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
    let r = this.getBaseTextStyle();
    if (!r.underline) return [];
    let a = [];
    let s = this.getPlainLayout();
    let o = this.getPositionedPlainLines(s);
    let d = this.getScrollWindow(s);
    for (let c = d.firstVisibleLine; c < d.endVisibleLine; c++) {
      let f = o[c];
      let l = f.metrics ?? this.getStyleLineMetrics(r);
      if (f.text.trim().length === 0 || f.width <= 0) continue;
      let b = Math.round(this.getLineLeft(f) - this.scrollH);
      let _ = this.getUnderlineY(Math.round(f.y + l.baseline - d.scrollOffsetY), l.descent);
      this.pushUnderlineRect(a, b, _, f.width, r.color, e, t);
    }
    return a;
  }
  collectRichUnderlineRects(e, t) {
    let r = this.getRichLayout();
    let a = [];
    let s = this.getScrollWindow(r);
    for (let o = s.firstVisibleLine; o < s.endVisibleLine; o++) {
      let d = r.lines[o];
      let c = this.getAlignOffset(d.width, this.getContentWidth());
      let f = Math.round(TextField.GUTTER_TOP + d.y + d.metrics.baseline - s.scrollOffsetY);
      let l = this.getUnderlineY(f, d.metrics.descent);
      for (let b of d.fragments) {
        if (!b.style.underline || b.text.trim().length === 0 || b.width <= 0) continue;
        let _ = Math.round(TextField.GUTTER_LEFT + c + b.x - this.scrollH);
        this.pushUnderlineRect(a, _, l, b.width, b.style.color, e, t);
      }
    }
    return a;
  }
  pushUnderlineRect(e, t, r, a, s, o, d) {
    let c = Math.round(r);
    let f = Math.max(0, Math.round(t));
    let l = Math.min(o, Math.round(t + Math.max(1, a) + TextField.UNDERLINE_EXTRA_WIDTH));
    if (!(c < 0 || c >= d || l <= f)) {
      e.push({ x: f, y: c, width: l - f, color: s });
    }
  }
  getUnderlineY(e, t) {
    return Math.round(e + Math.max(1, Math.round(t * 0.5)));
  }
  getRichCharLayoutRect(e) {
    let t = this.getRichLayout();
    for (let r of t.lines) {
      let a = this.getAlignOffset(r.width, this.getContentWidth());
      for (let s of r.fragments) {
        if (e < s.start || e >= s.end) continue;
        let o = e - s.start;
        let d = s.text.slice(0, o);
        let c = s.text.charAt(o);
        let f = TextField.GUTTER_LEFT + a + s.x + this.measureStyledTextWidth(d, s.style);
        let l = Math.max(1, s.text === "	" ? s.width : this.measureStyledTextWidth(c, s.style));
        return { x: f, y: TextField.GUTTER_TOP + r.y, width: l, height: r.height };
      }
    }
    return { x: 0, y: 0, width: Math.max(1, this.measureTextWidth(" ")), height: this.getDefaultLineHeight() };
  }
};
