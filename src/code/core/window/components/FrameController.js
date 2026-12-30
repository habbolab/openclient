var FrameController = class FrameController extends ContainerController {
  static {
    __name(this, "FrameController");
  }
  static TAG_DIALOG_HOST = "_DIALOG_HOST";
  static TAG_TITLE_ELEMENT = "_TITLE";
  static TAG_HEADER_ELEMENT = "_HEADER";
  static TAG_CONTENT_ELEMENT = "_CONTENT";
  static TAG_SCALER_ELEMENT = "_SCALER";
  keepFullHeightVisible = false;
  _title = null;
  _header = null;
  _content = null;
  _margins = null;
  _pendingProperties = null;
  _ready = false;
  _helpPage = "";
  _helpButtonAction = null;
  _helpButtonProc = __name(
    (windowEvent, windowModel) => this.helpButtonProcedure(windowEvent, windowModel),
    "_helpButtonProc",
  );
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
  set caption(caption) {
    super.caption = caption;
    try {
      let title = this.title;
      if (title !== null) {
        title.text = caption;
      }
    } catch {}
  }
  get color() {
    return super.color;
  }
  set color(color) {
    super.color = color;
    let colorizedChildren = [];
    this.groupChildrenWithTag(WindowController.TAG_COLORIZE, colorizedChildren);
    for (let child of colorizedChildren) child.color = color;
  }
  get iterator() {
    let content = this.content;
    return content !== null && this._ready ? content.iterator : new ContainerIterator(this);
  }
  constructWindow(
    name,
    type,
    style,
    param,
    context,
    rectangle,
    parent,
    procedure = null,
    properties = null,
    tags = null,
    id = 0,
    dynamicStyle = "",
  ) {
    param |= WindowParam.WINDOW_PARAM_INPUT_EVENT_PROCESSOR;
    param &= ~WindowParam.WINDOW_PARAM_USE_PARENT_GRAPHIC_CONTEXT;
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
    this._ready = true;
    this.activate();
    this.setupScaling();
    let headerButtonHelp = this.findChildByName("header_button_help");
    if (headerButtonHelp !== null) {
      headerButtonHelp.procedure = this._helpButtonProc;
    }
    this.helpPage = this._helpPage;
    this.menuButtonVisible = false;
    this.keepOnScreen();
  }
  getConstrainedPosition(x, y, width, height) {
    let parent = this.parent;
    if (
      !this._ready ||
      !this.visible ||
      this.type !== WindowType.WINDOW_TYPE_FRAME ||
      parent === null ||
      (this.isChildWindow() && !parent.tags.includes(FrameController.TAG_DIALOG_HOST))
    )
      return null;
    let titlebar = this.getChildByName("titlebar");
    if (!titlebar?.visible) return null;
    let constrainedX = Math.min(Math.max(0, x), parent.width - width);
    let visibleHeight = this.keepFullHeightVisible ? height : titlebar.bottom;
    let constrainedY = Math.max(0, Math.min(y, parent.height - visibleHeight));
    return constrainedX === x && constrainedY === y ? null : new FlashPoint(constrainedX, constrainedY);
  }
  keepOnScreen() {
    let constrainedPosition = this.getConstrainedPosition(this.x, this.y, this.width, this.height);
    if (constrainedPosition !== null) {
      this.position = constrainedPosition;
    }
  }
  update(sender, windowEvent) {
    let result = super.update(sender, windowEvent);
    if (
      !this.disposed &&
      (windowEvent.type === WindowEvent.WINDOW_EVENT_PARENT_ADDED ||
        windowEvent.type === WindowEvent.WINDOW_EVENT_PARENT_RESIZED ||
        (sender === this && windowEvent.type === WindowEvent.WINDOW_EVENT_CHILD_VISIBILITY))
    ) {
      this.keepOnScreen();
    }
    return result;
  }
  set helpButtonAction(helpButtonAction) {
    this._helpButtonAction = helpButtonAction;
  }
  get helpPage() {
    return this._helpPage;
  }
  set helpPage(helpPage) {
    this._helpPage = helpPage;
    let headerButtonHelp = this.findChildByName("header_button_help");
    if (headerButtonHelp !== null) {
      headerButtonHelp.visible = this._helpPage !== "";
    }
  }
  get menuButton() {
    return this.findChildByName("header_button_menu");
  }
  get menuButtonVisible() {
    let menuButton = this.menuButton;
    return menuButton !== null && menuButton.visible;
  }
  set menuButtonVisible(visible) {
    let menuButton = this.menuButton;
    if (menuButton !== null) {
      menuButton.visible = visible;
    }
  }
  helpButtonProcedure(windowEvent, windowModel) {
    if (windowEvent.type === WindowMouseEvent.CLICK && this._helpPage !== "" && this._helpButtonAction !== null) {
      this._helpButtonAction(this._helpPage);
    }
  }
  buildFromXML(xml, map = null) {
    let content = this.content;
    let context = this.context;
    let built =
      content !== null && context !== null && context.getWindowParser().parseAndConstruct(xml, content, map) !== null;
    if (built) {
      this.applyPendingProperties();
    }
    return built;
  }
  setParamFlag(flag, value = true) {
    super.setParamFlag(flag, value);
    this.setupScaling();
  }
  setupScaling() {
    let scaler = this.scaler;
    let scalingTarget = this.testParamFlag(WindowParam.WINDOW_PARAM_MOUSE_SCALING_TARGET);
    let verticalTrigger = this.testParamFlag(WindowParam.WINDOW_PARAM_VERTICAL_MOUSE_SCALING_TRIGGER);
    let horizontalTrigger = this.testParamFlag(WindowParam.WINDOW_PARAM_HORIZONTAL_MOUSE_SCALING_TRIGGER);
    if (scaler !== null) {
      scaler.setParamFlag(WindowParam.WINDOW_PARAM_VERTICAL_MOUSE_SCALING_TRIGGER, verticalTrigger || scalingTarget);
      scaler.setParamFlag(
        WindowParam.WINDOW_PARAM_HORIZONTAL_MOUSE_SCALING_TRIGGER,
        horizontalTrigger || scalingTarget,
      );
      scaler.visible = verticalTrigger || horizontalTrigger || scalingTarget;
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
    let relativeScaleFlags =
      content.param &
      (WindowParam.WINDOW_PARAM_RELATIVE_HORIZONTAL_SCALE_MASK | WindowParam.WINDOW_PARAM_RELATIVE_VERTICAL_SCALE_MASK);
    if (relativeScaleFlags) {
      content.setParamFlag(
        WindowParam.WINDOW_PARAM_RELATIVE_HORIZONTAL_SCALE_MASK | WindowParam.WINDOW_PARAM_RELATIVE_VERTICAL_SCALE_MASK,
        false,
      );
    }
    let reflectResizeFlag = content.param & WindowParam.WINDOW_PARAM_REFLECT_RESIZE_TO_PARENT;
    if (reflectResizeFlag) {
      content.setParamFlag(WindowParam.WINDOW_PARAM_REFLECT_RESIZE_TO_PARENT, false);
    }
    content.rectangle = new FlashRectangle(
      margins.left,
      margins.top,
      margins.right - margins.left,
      margins.bottom - margins.top,
    );
    if (relativeScaleFlags || reflectResizeFlag) {
      content.setParamFlag(4294967295, false);
      content.setParamFlag(param, true);
    }
  }
  get properties() {
    let properties = super.properties;
    let hasMargins = this._margins !== null;
    let content = this.content;
    properties.push(
      new PropertyStruct(PropertyKeys.HELP_PAGE, this._helpPage, PropertyStruct.STRING, this._helpPage !== ""),
    );
    if (content !== null) {
      properties.push(new PropertyStruct(PropertyKeys.MARGIN_LEFT, content.left, PropertyStruct.INT, hasMargins));
      properties.push(new PropertyStruct(PropertyKeys.MARGIN_TOP, content.top, PropertyStruct.INT, hasMargins));
      properties.push(
        new PropertyStruct(PropertyKeys.MARGIN_RIGHT, this._modelWidth - content.right, PropertyStruct.INT, hasMargins),
      );
      properties.push(
        new PropertyStruct(
          PropertyKeys.MARGIN_BOTTOM,
          this._modelHeight - content.bottom,
          PropertyStruct.INT,
          hasMargins,
        ),
      );
    }
    return properties;
  }
  set properties(properties) {
    let unappliedProperties = [];
    for (let property of properties)
      switch (property.key) {
        case PropertyKeys.HELP_PAGE:
          this.helpPage = property.value;
          break;
        case PropertyKeys.MARGIN_LEFT:
          if (!this.applyMarginProperty(property)) {
            unappliedProperties.push(property);
          }
          break;
        case PropertyKeys.MARGIN_TOP:
          if (!this.applyMarginProperty(property)) {
            unappliedProperties.push(property);
          }
          break;
        case PropertyKeys.MARGIN_RIGHT:
          if (!this.applyMarginProperty(property)) {
            unappliedProperties.push(property);
          }
          break;
        case PropertyKeys.MARGIN_BOTTOM:
          if (!this.applyMarginProperty(property)) {
            unappliedProperties.push(property);
          }
          break;
      }
    if (unappliedProperties.length > 0) {
      this._pendingProperties = (this._pendingProperties ?? []).concat(unappliedProperties);
    }
    super.properties = properties;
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
  applyMarginProperty(property) {
    let margins = this.resolveMargins();
    if (margins === null) return false;
    switch (property.key) {
      case PropertyKeys.MARGIN_LEFT:
        margins.left = property.value;
        break;
      case PropertyKeys.MARGIN_TOP:
        margins.top = property.value;
        break;
      case PropertyKeys.MARGIN_RIGHT:
        margins.right = this._modelWidth - property.value;
        break;
      case PropertyKeys.MARGIN_BOTTOM:
        margins.bottom = this._modelHeight - property.value;
        break;
    }
    return true;
  }
  applyPendingProperties() {
    let pendingProperties = this._pendingProperties;
    if (!(pendingProperties === null || this.resolveMargins() === null)) {
      this._pendingProperties = null;
      for (let property of pendingProperties) this.applyMarginProperty(property);
    }
  }
};
