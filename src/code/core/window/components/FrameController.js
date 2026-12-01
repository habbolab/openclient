var FrameController = class FrameController extends ContainerController {
  static {
    __name(this, "FrameController");
  }
  static TAG_TITLE_ELEMENT = "_TITLE";
  static TAG_HEADER_ELEMENT = "_HEADER";
  static TAG_CONTENT_ELEMENT = "_CONTENT";
  static TAG_SCALER_ELEMENT = "_SCALER";
  _title = null;
  _header = null;
  _content = null;
  _margins = null;
  _pendingProperties = null;
  _ready = false;
  _helpPage = "";
  _helpButtonAction = null;
  _helpButtonProc = __name((e, t) => this.helpButtonProcedure(e, t), "_helpButtonProc");
  get title() {
    if (this._title == null) {
      this._title = this.findChildByTag(FrameController.TAG_TITLE_ELEMENT);
    }
    return this._title;
  }
  get header() {
    if (this._header == null) {
      this._header = this.findChildByTag(FrameController.TAG_HEADER_ELEMENT);
    }
    return this._header;
  }
  get content() {
    if (this._content == null) {
      this._content = this.findChildByTag(FrameController.TAG_CONTENT_ELEMENT);
      this.applyPendingProperties();
    }
    return this._content;
  }
  get scaler() {
    return this.findChildByTag(FrameController.TAG_SCALER_ELEMENT);
  }
  get margins() {
    return this.resolveMargins();
  }
  get caption() {
    return super.caption;
  }
  set caption(e) {
    super.caption = e;
    try {
      let t = this.title;
      if (t !== null) {
        t.text = e;
      }
    } catch {}
  }
  get color() {
    return super.color;
  }
  set color(e) {
    super.color = e;
    let t = [];
    this.groupChildrenWithTag(WindowController.TAG_COLORIZE, t);
    for (let r of t) r.color = e;
  }
  get iterator() {
    let e = this.content;
    return e !== null && this._ready ? e.iterator : new ContainerIterator(this);
  }
  constructWindow(e, t, r, a, s, o, d, c = null, f = null, l = null, b = 0, _ = "") {
    a |= WindowParam.WINDOW_PARAM_INPUT_EVENT_PROCESSOR;
    a &= ~WindowParam.WINDOW_PARAM_USE_PARENT_GRAPHIC_CONTEXT;
    super.constructWindow(e, t, r, a, s, o, d, c, f, l, b, _);
    this._ready = true;
    this.activate();
    this.setupScaling();
    let u = this.findChildByName("header_button_help");
    if (u !== null) {
      u.procedure = this._helpButtonProc;
    }
    this.helpPage = this._helpPage;
    this.menuButtonVisible = false;
  }
  set helpButtonAction(e) {
    this._helpButtonAction = e;
  }
  get helpPage() {
    return this._helpPage;
  }
  set helpPage(e) {
    this._helpPage = e;
    let t = this.findChildByName("header_button_help");
    if (t !== null) {
      t.visible = this._helpPage !== "";
    }
  }
  get menuButton() {
    return this.findChildByName("header_button_menu");
  }
  get menuButtonVisible() {
    let e = this.menuButton;
    return e !== null && e.visible;
  }
  set menuButtonVisible(e) {
    let t = this.menuButton;
    if (t !== null) {
      t.visible = e;
    }
  }
  helpButtonProcedure(e, t) {
    if (e.type === WindowMouseEvent.CLICK && this._helpPage !== "" && this._helpButtonAction !== null) {
      this._helpButtonAction(this._helpPage);
    }
  }
  buildFromXML(e, t = null) {
    let r = this.content;
    let a = this.context;
    let s = r !== null && a !== null && a.getWindowParser().parseAndConstruct(e, r, t) !== null;
    if (s) {
      this.applyPendingProperties();
    }
    return s;
  }
  setParamFlag(e, t = true) {
    super.setParamFlag(e, t);
    this.setupScaling();
  }
  setupScaling() {
    let e = this.scaler;
    let t = this.testParamFlag(WindowParam.WINDOW_PARAM_MOUSE_SCALING_TARGET);
    let r = this.testParamFlag(WindowParam.WINDOW_PARAM_VERTICAL_MOUSE_SCALING_TRIGGER);
    let a = this.testParamFlag(WindowParam.WINDOW_PARAM_HORIZONTAL_MOUSE_SCALING_TRIGGER);
    if (e !== null) {
      e.setParamFlag(WindowParam.WINDOW_PARAM_VERTICAL_MOUSE_SCALING_TRIGGER, r || t);
      e.setParamFlag(WindowParam.WINDOW_PARAM_HORIZONTAL_MOUSE_SCALING_TRIGGER, a || t);
      e.visible = r || a || t;
    }
  }
  resizeToFitContent() {
    let e = this.content;
    if (e !== null) {
      WindowController.resizeToAccommodateChildren(e);
    }
  }
  marginsCallback(e) {
    let t = this.content;
    if (t === null) return;
    let r = t.param;
    let a =
      t.param &
      (WindowParam.WINDOW_PARAM_RELATIVE_HORIZONTAL_SCALE_MASK | WindowParam.WINDOW_PARAM_RELATIVE_VERTICAL_SCALE_MASK);
    if (a) {
      t.setParamFlag(
        WindowParam.WINDOW_PARAM_RELATIVE_HORIZONTAL_SCALE_MASK | WindowParam.WINDOW_PARAM_RELATIVE_VERTICAL_SCALE_MASK,
        false,
      );
    }
    let s = t.param & WindowParam.WINDOW_PARAM_REFLECT_RESIZE_TO_PARENT;
    if (s) {
      t.setParamFlag(WindowParam.WINDOW_PARAM_REFLECT_RESIZE_TO_PARENT, false);
    }
    t.rectangle = new FlashRectangle(e.left, e.top, e.right - e.left, e.bottom - e.top);
    if (a || s) {
      t.setParamFlag(4294967295, false);
      t.setParamFlag(r, true);
    }
  }
  get properties() {
    let e = super.properties;
    let t = this._margins !== null;
    let r = this.content;
    e.push(new PropertyStruct(PropertyKeys.HELP_PAGE, this._helpPage, PropertyStruct.STRING, this._helpPage !== ""));
    if (r !== null) {
      e.push(new PropertyStruct(PropertyKeys.MARGIN_LEFT, r.left, PropertyStruct.INT, t));
      e.push(new PropertyStruct(PropertyKeys.MARGIN_TOP, r.top, PropertyStruct.INT, t));
      e.push(new PropertyStruct(PropertyKeys.MARGIN_RIGHT, this._modelWidth - r.right, PropertyStruct.INT, t));
      e.push(new PropertyStruct(PropertyKeys.MARGIN_BOTTOM, this._modelHeight - r.bottom, PropertyStruct.INT, t));
    }
    return e;
  }
  set properties(e) {
    let t = [];
    for (let r of e)
      switch (r.key) {
        case PropertyKeys.HELP_PAGE:
          this.helpPage = r.value;
          break;
        case PropertyKeys.MARGIN_LEFT:
          if (!this.applyMarginProperty(r)) {
            t.push(r);
          }
          break;
        case PropertyKeys.MARGIN_TOP:
          if (!this.applyMarginProperty(r)) {
            t.push(r);
          }
          break;
        case PropertyKeys.MARGIN_RIGHT:
          if (!this.applyMarginProperty(r)) {
            t.push(r);
          }
          break;
        case PropertyKeys.MARGIN_BOTTOM:
          if (!this.applyMarginProperty(r)) {
            t.push(r);
          }
          break;
      }
    if (t.length > 0) {
      this._pendingProperties = (this._pendingProperties ?? []).concat(t);
    }
    super.properties = e;
  }
  resolveMargins() {
    let e = this._content ?? this.findChildByTag(FrameController.TAG_CONTENT_ELEMENT);
    return e === null
      ? null
      : ((this._content = e),
        this._margins == null &&
          (this._margins = new TextMargins(e.left, e.top, e.right, e.bottom, this.marginsCallback.bind(this))),
        this._margins);
  }
  applyMarginProperty(e) {
    let t = this.resolveMargins();
    if (t === null) return false;
    switch (e.key) {
      case PropertyKeys.MARGIN_LEFT:
        t.left = e.value;
        break;
      case PropertyKeys.MARGIN_TOP:
        t.top = e.value;
        break;
      case PropertyKeys.MARGIN_RIGHT:
        t.right = this._modelWidth - e.value;
        break;
      case PropertyKeys.MARGIN_BOTTOM:
        t.bottom = this._modelHeight - e.value;
        break;
    }
    return true;
  }
  applyPendingProperties() {
    let e = this._pendingProperties;
    if (!(e === null || this.resolveMargins() === null)) {
      this._pendingProperties = null;
      for (let t of e) this.applyMarginProperty(t);
    }
  }
};
