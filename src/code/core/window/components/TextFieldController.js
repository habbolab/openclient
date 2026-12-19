var TextFieldController = class TextFieldController extends TextController {
  static {
    __name(this, "TextFieldController");
  }
  static _WORD_DELIMS = /[~%&!\\;:"',<>?#\s.\-()=\[\]{}\^_]/g;
  _etchingFilter;
  _toolTipDelay = 500;
  _toolTipCaption = "";
  _toolTipIsDynamic = false;
  _interactiveCursorDisabled = false;
  _focusCapturer = false;
  _editable = true;
  _initialized = false;
  _filters;
  _filtersChanged = false;
  _mouseCursorByState = new Map();
  constructWindow(e, t, r, a, s, o, d, c, f = null, l = null, b = 0, _ = "") {
    let u = true;
    if (f != null) {
      for (let p of f)
        if (p.key === PropertyKeys.EDITABLE) {
          u = p.value;
          break;
        }
    }
    if (u) {
      a &= ~WindowParam.WINDOW_PARAM_USE_PARENT_GRAPHIC_CONTEXT;
      a |= WindowParam.WINDOW_PARAM_INPUT_EVENT_PROCESSOR;
    }
    this._x = o.x;
    this._y = o.y;
    this._modelWidth = o.width;
    this._modelHeight = o.height;
    this._field = this.getGraphicContext(true).getDisplayObject();
    this._field.antiAliasType = ___i.ADVANCED;
    this._field.gridFitType = GridFitType.PIXEL;
    if (u) {
      this._field.addEventListener(FlashEvent.ADDED_TO_STAGE, this.onAddedToStageEvent);
    }
    super.constructWindow(e, t, r, a, s, o, d, c, f, l, b, _);
    this._etchingFilter ??= new FlashDropShadowFilter(1, 90, 16777215, 1, 0, 0);
    this._filters ??= [];
    if (u) {
      this._field.addEventListener(FlashTextEvent.TEXT_INPUT, this.onTextInputEvent);
      this._field.addEventListener(FlashKeyboardEvent.KEY_DOWN, this.onKeyDownEvent);
      this._field.addEventListener(FlashKeyboardEvent.KEY_UP, this.onKeyUpEvent);
      this._field.addEventListener(FlashEvent.CHANGE, this.onChangeEvent);
      this._field.addEventListener(FlashFocusEvent.FOCUS_IN, this.onFocusEvent);
      this._field.addEventListener(FlashFocusEvent.FOCUS_OUT, this.onFocusEvent);
      this._field.addEventListener(FlashEvent.REMOVED_FROM_STAGE, this.onRemovedEvent);
    }
    this.antiAliasType = ___i.ADVANCED;
    this.gridFitType = GridFitType.PIXEL;
    this._pixelHitTestEnabled = false;
    this._initialized = true;
    this.refreshTextImage();
  }
  get focused() {
    return this._field.stage?.focus === this._field;
  }
  enable() {
    return super.enable()
      ? ((this._field.type = this._editable ? TextFieldType.INPUT : TextFieldType.DYNAMIC), true)
      : ((this._field.type = TextFieldType.DYNAMIC), false);
  }
  disable() {
    return super.disable()
      ? ((this._field.type = TextFieldType.DYNAMIC), true)
      : ((this._field.type = this._editable ? TextFieldType.INPUT : TextFieldType.DYNAMIC), false);
  }
  get editable() {
    return this._editable;
  }
  set editable(e) {
    if (!this._editable && e && this.getParamFlag(WindowParam.WINDOW_PARAM_USE_PARENT_GRAPHIC_CONTEXT))
      throw new Error("Editable text field needs its own graphics context");
    this._editable = e;
    this._field.type = e && this.isEnabled() ? TextFieldType.INPUT : TextFieldType.DYNAMIC;
  }
  get autoSize() {
    return super.autoSize;
  }
  get background() {
    return this._field.background;
  }
  get text() {
    return this._field.text;
  }
  get etchingColor() {
    return super.etchingColor;
  }
  get immediateClickMode() {
    return super.immediateClickMode;
  }
  set immediateClickMode(e) {
    super.immediateClickMode = e;
  }
  get inputTextFilter() {
    return this._field.inputTextFilter;
  }
  set inputTextFilter(e) {
    this._field.inputTextFilter = e;
  }
  get selectable() {
    return this._field.selectable;
  }
  set selectable(e) {
    this._field.selectable = e;
  }
  get displayAsPassword() {
    return this._field.displayAsPassword;
  }
  set displayAsPassword(e) {
    this._field.displayAsPassword = e;
  }
  get mouseCursorType() {
    return 0;
  }
  set mouseCursorType(e) {}
  get toolTipCaption() {
    return this._toolTipCaption ?? "";
  }
  set toolTipCaption(e) {
    this._toolTipCaption = e ?? "";
  }
  get toolTipDelay() {
    return this._toolTipDelay ?? 0;
  }
  set toolTipDelay(e) {
    this._toolTipDelay = e;
  }
  get toolTipIsDynamic() {
    return this._toolTipIsDynamic ?? false;
  }
  set toolTipIsDynamic(e) {
    this._toolTipIsDynamic = e;
  }
  get interactiveCursorDisabled() {
    return this._interactiveCursorDisabled ?? false;
  }
  set interactiveCursorDisabled(e) {
    this._interactiveCursorDisabled = e;
  }
  get displayRaw() {
    return this._displayRaw;
  }
  set displayRaw(e) {
    this._displayRaw = e;
  }
  get selectionBeginIndex() {
    return this._field.selectionBeginIndex;
  }
  get selectionEndIndex() {
    return this._field.selectionEndIndex;
  }
  ensureCaretVisible() {
    let e = this._field.caretIndex;
    if (e < 0) return;
    let t = e === this._field.length ? this._field.numLines : this._field.getLineIndexOfChar(e) + 1;
    if (t < this._field.scrollV) {
      this._field.scrollV = t;
    } else {
      if (t > this._field.bottomScrollV) {
        this._field.scrollV = Math.min(this._field.maxScrollV, this._field.scrollV + t - this._field.bottomScrollV);
      }
    }
  }
  setMouseCursorForState(e, t) {
    let r = this._mouseCursorByState.get(e) ?? MouseCursorType.DEFAULT;
    if (t === MouseCursorType.DEFAULT || t === -1) {
      this._mouseCursorByState.delete(e);
    } else {
      this._mouseCursorByState.set(e, t);
    }
    return r;
  }
  getMouseCursorByState(e) {
    let t = this._mouseCursorByState.get(e) ?? MouseCursorType.DEFAULT;
    return t !== MouseCursorType.DEFAULT
      ? t
      : !this._interactiveCursorDisabled && this.selectable && this.isEnabled()
        ? MouseCursorType.IBEAM
        : MouseCursorType.DEFAULT;
  }
  showToolTip(e) {
    throw new Error("Unimplemented method!");
  }
  hideToolTip() {
    throw new Error("Unimplemented method!");
  }
  set autoSize(e) {
    super.autoSize = e;
    this.refreshAutoSize();
  }
  set background(e) {
    this._field.background = e;
    this._background = e;
    this._fillColor = this._background ? this._fillColor | this._alphaColor : this._fillColor & 16777215;
  }
  setSelection(e, t) {
    this._field.setSelection(e, t);
  }
  getGraphicContext(e) {
    if (e && !this._graphics) {
      this._graphics = new GraphicContext(`GC {${this._name}}`, GraphicContext.GC_TYPE_TEXTFIELD, this.rectangle);
    }
    return this._graphics;
  }
  dispose() {
    if (!this._disposed) {
      this._context.getWindowServices().getFocusManagerService().removeFocusWindow(this);
      this._focusCapturer = false;
      if (this._field) {
        this._field.keepsFocusOnOutsideClick = false;
        if (this.focused) {
          this.unfocus();
        }
        this._field.removeEventListener(FlashKeyboardEvent.KEY_DOWN, this.onKeyDownEvent);
        this._field.removeEventListener(FlashKeyboardEvent.KEY_UP, this.onKeyUpEvent);
        this._field.removeEventListener(FlashEvent.CHANGE, this.onChangeEvent);
        this._field.removeEventListener(FlashFocusEvent.FOCUS_IN, this.onFocusEvent);
        this._field.removeEventListener(FlashFocusEvent.FOCUS_OUT, this.onFocusEvent);
        this._field.removeEventListener(FlashEvent.ADDED_TO_STAGE, this.onAddedToStageEvent);
        this._field.removeEventListener(FlashEvent.REMOVED_FROM_STAGE, this.onRemovedEvent);
      }
      super.dispose();
    }
  }
  set text(e) {
    super.text = e;
    this.refreshAutoSize();
  }
  focus() {
    let e = super.focus();
    if (e && this._field.stage && this._field.stage.focus !== this._field) {
      this._field.stage.focus = this._field;
    }
    return e;
  }
  unfocus() {
    if (this._field.stage?.focus === this._field) {
      this._field.stage.focus = null;
    }
    return super.unfocus();
  }
  update(e, t) {
    let r = super.update(e, t);
    switch (t.type) {
      case WindowEvent.WINDOW_EVENT_ACTIVATED:
      case WindowMouseEvent.DOWN:
        this.focus();
        break;
      case WindowEvent.WINDOW_EVENT_RESIZED:
        if (e === this) {
          this._field.width = this.width;
          this._field.height = this.height;
        }
        break;
    }
    if (e === this) {
      InteractiveController.processInteractiveWindowEvents(this, t);
    }
    return r;
  }
  refreshAutoSize() {
    if (
      !(!this._initialized || this.autoSize === TextFieldAutoSize.NONE || !this.allowsAutoSizeRefresh()) &&
      (this._modelWidth !== this._field.width || this._modelHeight !== this._field.height)
    ) {
      let e = this._field.localToGlobal(new FlashPoint(this._field.x, this._field.y));
      let t = new FlashPoint();
      this.getGlobalPosition(t);
      let r = new FlashPoint(e.x - t.x, e.y - t.y);
      this.setRectangle(this._x + r.x, this._y + r.y, this._field.width, this._field.height);
    }
  }
  allowsAutoSizeRefresh() {
    return true;
  }
  set filters(e) {
    this._filtersChanged = true;
    this._filters = e;
    this.updateFilters();
  }
  get filters() {
    return this._filters;
  }
  set etchingColor(e) {
    this._filtersChanged = true;
    super.etchingColor = e;
  }
  refreshTextImage(e = false) {
    let t = false;
    this.updateFilters();
    if (this._modelWidth !== this._field.width) {
      if (this.autoSize !== TextFieldAutoSize.NONE) {
        this.width = this._field.width;
        t = true;
      } else {
        this._field.width = this.width;
      }
    }
    if (this._modelHeight !== this._field.height) {
      if (this.autoSize !== TextFieldAutoSize.NONE) {
        this.height = this._field.height;
        t = true;
      } else {
        this._field.height = this.height;
      }
    }
    if (!t && !e && this._events) {
      let r = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_RESIZED, this, null);
      this._events.dispatchEvent(r);
      r.recycle();
    }
  }
  requestChangeEvent() {
    this.onChangeEvent(null);
  }
  set localization(e) {
    super.localization = this._displayRaw ? this._caption : e;
  }
  getWordAt(e, t) {
    let r = this.getCharIndexAtPoint(e, t);
    let a = this._field.text;
    let s = TextFieldController.getWordPositions(a);
    let o = "";
    for (let d = 0; d < s.length; d++) {
      let c = s[d];
      let f = a.length;
      if (d + 1 < s.length) {
        f = s[d + 1] - 1;
      }
      if (r >= c && r <= f) {
        o = a.substring(c, f);
        break;
      }
    }
    return o;
  }
  get properties() {
    let e = InteractiveController.writeInteractiveWindowProperties(this, super.properties);
    e.push(this.createProperty(PropertyKeys.EDITABLE, this._editable));
    e.push(this.createProperty(PropertyKeys.FOCUS_CAPTURER, this._focusCapturer));
    e.push(this.createProperty(PropertyKeys.SELECTABLE, this._field.selectable));
    e.push(this.createProperty(PropertyKeys.DISPLAY_AS_PASSWORD, this._field.displayAsPassword));
    e.push(this.createProperty(PropertyKeys.DISPLAY_RAW, this._displayRaw));
    return e;
  }
  set properties(e) {
    InteractiveController.readInteractiveWindowProperties(this, e);
    for (let t of e)
      switch (t.key) {
        case PropertyKeys.FOCUS_CAPTURER:
          this._focusCapturer = t.value;
          if (this._focusCapturer) {
            this._context.getWindowServices().getFocusManagerService().registerFocusWindow(this);
          }
          this._field.keepsFocusOnOutsideClick = this._focusCapturer;
          break;
        case PropertyKeys.SELECTABLE:
          this._field.selectable = t.value;
          break;
        case PropertyKeys.EDITABLE:
          this.editable = t.value;
          break;
        case PropertyKeys.DISPLAY_AS_PASSWORD:
          this._field.displayAsPassword = t.value;
          break;
        case PropertyKeys.DISPLAY_RAW:
          this._displayRaw = t.value;
          break;
      }
    super.properties = e;
  }
  static getWordPositions(e) {
    let t = [0];
    let r;
    let a = new RegExp(TextFieldController._WORD_DELIMS);
    for (; (r = a.exec(e)) != null;)
      if (r.index < e.length) {
        t.push(r.index + 1);
      }
    return t;
  }
  updateFilters() {
    if (this._filtersChanged)
      if (
        ((this._filtersChanged = false),
        (this._etchingFilter ??= new FlashDropShadowFilter(1, 90, 16777215, 1, 0, 0)),
        (this._filters ??= []),
        (this._etchingColor & 4278190080) !== 0)
      ) {
        this._etchingFilter.color = this._etchingColor & 16777215;
        this._etchingFilter.alpha = ((this._etchingColor >> 24) & 255) / 255;
        let e = this._filters.slice();
        e.push(this._etchingFilter);
        this.getGraphicContext(true).filters = e;
      } else this.getGraphicContext(true).filters = this._filters;
  }
  hasTooManyLines(e) {
    let t = false;
    if (this.multiline && this.maxLines > 0 && ((t = this.numLines > this.maxLines), e != null)) {
      let r = this._field.text;
      let a = this._field.caretIndex;
      this._field.text = r.substring(0, a) + e + r.substring(a, r.length);
      if (this.numLines > this.maxLines) {
        t = true;
      }
      this._field.text = r;
    }
    return t;
  }
  onTextInputEvent = __name((e) => {
    if (this.hasTooManyLines(e.text)) {
      e.preventDefault();
    }
  }, "onTextInputEvent");
  onKeyDownEvent = __name((e) => {
    try {
      this._caption = this._field.text;
      let t = WindowKeyboardEvent.allocate(WindowKeyboardEvent.WINDOW_EVENT_KEY_DOWN, e, this, null);
      this.update(this, t);
      if (this.disposed) return;
      for (let r of this._context?.inputEventTrackers ?? []) r.eventReceived(t, this);
      t.recycle();
    } catch (t) {
      this._context.handleError(
        WindowContext.ERROR_DURING_EVENT_HANDLING,
        t instanceof Error ? t : new Error(String(t)),
      );
    }
  }, "onKeyDownEvent");
  onKeyUpEvent = __name((e) => {
    try {
      this._caption = this._field.text;
      let t = WindowKeyboardEvent.allocate(WindowKeyboardEvent.WINDOW_EVENT_KEY_UP, e, this, null);
      this.update(this, t);
      if (this.disposed) return;
      for (let r of this._context?.inputEventTrackers ?? []) r.eventReceived(t, this);
      t.recycle();
    } catch (t) {
      this._context.handleError(
        WindowContext.ERROR_DURING_EVENT_HANDLING,
        t instanceof Error ? t : new Error(String(t)),
      );
    }
  }, "onKeyUpEvent");
  onChangeEvent = __name((e) => {
    try {
      this._caption = this._field.text;
      this.refreshAutoSize();
      let t = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_CHANGE, this, null);
      this.update(this, t);
      t.recycle();
    } catch (t) {
      this._context.handleError(
        WindowContext.ERROR_DURING_EVENT_HANDLING,
        t instanceof Error ? t : new Error(String(t)),
      );
    }
  }, "onChangeEvent");
  onFocusEvent = __name((e) => {
    try {
      if (e.type === FlashFocusEvent.FOCUS_IN) {
        if (!this.getStateFlag(WindowState.WINDOW_STATE_FOCUSED)) {
          this.focus();
        }
      } else {
        if (e.type === FlashFocusEvent.FOCUS_OUT && this.getStateFlag(WindowState.WINDOW_STATE_FOCUSED)) {
          this.unfocus();
        }
      }
    } catch (t) {
      this._context.handleError(
        WindowContext.ERROR_DURING_EVENT_HANDLING,
        t instanceof Error ? t : new Error(String(t)),
      );
    }
  }, "onFocusEvent");
  onAddedToStageEvent = __name(() => {
    if (this._focusCapturer && this._field.stage != null && this._field.stage.focus == null) {
      this.focus();
    }
  }, "onAddedToStageEvent");
  onRemovedEvent = __name((e) => {
    try {
      if (this.getStateFlag(WindowState.WINDOW_STATE_FOCUSED)) {
        this.unfocus();
      }
    } catch (t) {
      this._context.handleError(
        WindowContext.ERROR_DURING_EVENT_HANDLING,
        t instanceof Error ? t : new Error(String(t)),
      );
    }
  }, "onRemovedEvent");
};
