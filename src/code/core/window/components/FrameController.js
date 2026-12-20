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
      let title = this.title;
      if (title !== null) {
        title.text = e;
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
    let content = this.content;
    return content !== null && this._ready ? content.iterator : new ContainerIterator(this);
  }
  constructWindow(e, t, r, a, s, o, d, c = null, f = null, l = null, b = 0, _ = "") {
    a |= WindowParam.WINDOW_PARAM_INPUT_EVENT_PROCESSOR;
    a &= ~WindowParam.WINDOW_PARAM_USE_PARENT_GRAPHIC_CONTEXT;
    super.constructWindow(e, t, r, a, s, o, d, c, f, l, b, _);
    this._ready = true;
    this.activate();
    this.setupScaling();
    let childByName = this.findChildByName("header_button_help");
    if (childByName !== null) {
      childByName.procedure = this._helpButtonProc;
    }
    this.helpPage = this._helpPage;
    this.menuButtonVisible = false;
  }
  set helpButtonAction(helpButtonAction) {
    this._helpButtonAction = helpButtonAction;
  }
  get helpPage() {
    return this._helpPage;
  }
  set helpPage(helpPage) {
    this._helpPage = helpPage;
    let childByName = this.findChildByName("header_button_help");
    if (childByName !== null) {
      childByName.visible = this._helpPage !== "";
    }
  }
  get menuButton() {
    return this.findChildByName("header_button_menu");
  }
  get menuButtonVisible() {
    let menuButton = this.menuButton;
    return menuButton !== null && menuButton.visible;
  }
  set menuButtonVisible(e) {
    let menuButton = this.menuButton;
    if (menuButton !== null) {
      menuButton.visible = e;
    }
  }
  helpButtonProcedure(windowEvent, windowModel) {
    if (windowEvent.type === WindowMouseEvent.CLICK && this._helpPage !== "" && this._helpButtonAction !== null) {
      this._helpButtonAction(this._helpPage);
    }
  }
  buildFromXML(e, map = null) {
    let content = this.content;
    let context = this.context;
    let s =
      content !== null && context !== null && context.getWindowParser().parseAndConstruct(e, content, map) !== null;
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
    let scaler = this.scaler;
    let t = this.testParamFlag(WindowParam.WINDOW_PARAM_MOUSE_SCALING_TARGET);
    let r = this.testParamFlag(WindowParam.WINDOW_PARAM_VERTICAL_MOUSE_SCALING_TRIGGER);
    let a = this.testParamFlag(WindowParam.WINDOW_PARAM_HORIZONTAL_MOUSE_SCALING_TRIGGER);
    if (scaler !== null) {
      scaler.setParamFlag(WindowParam.WINDOW_PARAM_VERTICAL_MOUSE_SCALING_TRIGGER, r || t);
      scaler.setParamFlag(WindowParam.WINDOW_PARAM_HORIZONTAL_MOUSE_SCALING_TRIGGER, a || t);
      scaler.visible = r || a || t;
    }
  }
  resizeToFitContent() {
    let content = this.content;
    if (content !== null) {
      WindowController.resizeToAccommodateChildren(content);
    }
  }
  marginsCallback(margins) {
    let content = this.content;
    if (content === null) return;
    let param = content.param;
    let a =
      content.param &
      (WindowParam.WINDOW_PARAM_RELATIVE_HORIZONTAL_SCALE_MASK | WindowParam.WINDOW_PARAM_RELATIVE_VERTICAL_SCALE_MASK);
    if (a) {
      content.setParamFlag(
        WindowParam.WINDOW_PARAM_RELATIVE_HORIZONTAL_SCALE_MASK | WindowParam.WINDOW_PARAM_RELATIVE_VERTICAL_SCALE_MASK,
        false,
      );
    }
    let s = content.param & WindowParam.WINDOW_PARAM_REFLECT_RESIZE_TO_PARENT;
    if (s) {
      content.setParamFlag(WindowParam.WINDOW_PARAM_REFLECT_RESIZE_TO_PARENT, false);
    }
    content.rectangle = new FlashRectangle(
      margins.left,
      margins.top,
      margins.right - margins.left,
      margins.bottom - margins.top,
    );
    if (a || s) {
      content.setParamFlag(4294967295, false);
      content.setParamFlag(param, true);
    }
  }
  get properties() {
    let properties = super.properties;
    let t = this._margins !== null;
    let content = this.content;
    properties.push(
      new PropertyStruct(PropertyKeys.HELP_PAGE, this._helpPage, PropertyStruct.STRING, this._helpPage !== ""),
    );
    if (content !== null) {
      properties.push(new PropertyStruct(PropertyKeys.MARGIN_LEFT, content.left, PropertyStruct.INT, t));
      properties.push(new PropertyStruct(PropertyKeys.MARGIN_TOP, content.top, PropertyStruct.INT, t));
      properties.push(
        new PropertyStruct(PropertyKeys.MARGIN_RIGHT, this._modelWidth - content.right, PropertyStruct.INT, t),
      );
      properties.push(
        new PropertyStruct(PropertyKeys.MARGIN_BOTTOM, this._modelHeight - content.bottom, PropertyStruct.INT, t),
      );
    }
    return properties;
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
    let content = this._content ?? this.findChildByTag(FrameController.TAG_CONTENT_ELEMENT);
    return content === null
      ? null
      : ((this._content = content),
        this._margins == null &&
          (this._margins = new TextMargins(
            content.left,
            content.top,
            content.right,
            content.bottom,
            this.marginsCallback.bind(this),
          )),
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
    let pendingProperties = this._pendingProperties;
    if (!(pendingProperties === null || this.resolveMargins() === null)) {
      this._pendingProperties = null;
      for (let t of pendingProperties) this.applyMarginProperty(t);
    }
  }
};
