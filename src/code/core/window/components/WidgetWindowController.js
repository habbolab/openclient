var WidgetWindowController = class extends WindowController {
  static {
    __name(this, "WidgetWindowController");
  }
  _widgetFactory = null;
  _widgetType = "";
  _widget = null;
  constructWindow(
    name,
    type,
    style,
    paramFlags,
    context,
    rectangle,
    parent,
    procedure = null,
    properties = null,
    tags = null,
    id = 0,
    dynamicStyle = "",
  ) {
    this._widgetFactory = context.getWidgetFactory();
    super.constructWindow(
      name,
      type,
      style,
      paramFlags,
      context,
      rectangle,
      parent,
      procedure,
      properties,
      tags,
      id,
      dynamicStyle,
    );
  }
  dispose() {
    if (!this.disposed) {
      if (this._widget != null) {
        this._widget.dispose();
        this._widget = null;
      }
      this._widgetFactory = null;
      super.dispose();
    }
  }
  get properties() {
    let widgetProperties = this._widget != null ? [...this._widget.properties] : [];
    widgetProperties.unshift(this.createProperty(PropertyKeys.WIDGET_TYPE, this._widgetType));
    return [...super.properties, ...widgetProperties];
  }
  set properties(properties) {
    for (let property of properties)
      if (property.key === PropertyKeys.WIDGET_TYPE) {
        let widgetType = String(property.value);
        if (this._widgetType !== widgetType || this._widget == null) {
          if (this._widget != null) {
            this.removeChildAt(0);
            this._widget.dispose();
          }
          this._widget = this._widgetFactory?.createWidget(widgetType, this) ?? null;
          this._widgetType = widgetType;
        }
        break;
      }
    if (this._widget != null) {
      this._widget.properties = properties;
    }
    super.properties = properties;
  }
  set color(color) {
    super.color = color;
    let colorizedChildren = [];
    this.groupChildrenWithTag(WindowController.TAG_COLORIZE, colorizedChildren, -1);
    for (let child of colorizedChildren) child.color = color;
  }
  get color() {
    return super.color;
  }
  get iterator() {
    return this._widget != null ? this._widget.iterator : EmptyIterator.INSTANCE;
  }
  get widget() {
    return this._widget;
  }
  get rootWindow() {
    return this.getChildAt(0);
  }
  set rootWindow(windowModel) {
    this.removeChildAt(0);
    if (windowModel != null) {
      this.addChild(windowModel);
      if (windowModel.tags.indexOf(WindowController.TAG_EXCLUDE) < 0) {
        windowModel.tags.push(WindowController.TAG_EXCLUDE);
      }
    }
  }
};
