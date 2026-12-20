var WidgetContainerWidget = class WidgetContainerWidget {
  constructor(landingView) {
    this._landingView = landingView;
  }
  static {
    __name(this, "WidgetContainerWidget");
  }
  _container = null;
  _widgets = new Map();
  _commonWidgetSettings = null;
  _slot = 0;
  _schedulingStr = "";
  _widgetContainer = null;
  set slot(slot) {
    this._slot = slot;
  }
  get container() {
    return this._container;
  }
  get disposed() {
    return this._landingView == null;
  }
  dispose() {
    this._landingView = null;
    this._container = null;
  }
  initialize() {
    this._container = this._landingView?.getXmlWindow("widget_container_widget");
    this._commonWidgetSettings = this._landingView == null ? null : new CommonWidgetSettings(this._landingView);
    this._landingView?.communicationManager?.addHabboConnectionMessageEvent(
      new CurrentTimingCodeMessageEvent((e) => {
        this.onTimingCode(e);
      }),
    );
    this._schedulingStr = this._landingView?.getProperty(`landing.view.dynamic.slot.${this._slot}.conf`) ?? "";
  }
  refresh() {
    this._landingView?.send(new GetCurrentTimingCodeMessageComposer(this._schedulingStr));
  }
  static hideChildren(e) {
    for (let i = 0; i < e.numChildren; i++) {
      let r = e.getChildAt(i);
      if (r != null) {
        r.visible = false;
      }
    }
  }
  refreshContent() {
    if (this._container != null) {
      WidgetContainerWidget.hideChildren(this._container);
      if (this._widgetContainer != null) {
        this._widgetContainer.refresh(this._container);
        if (this._widgetContainer.container != null) {
          this._widgetContainer.container.visible = true;
          this._container.height = this._widgetContainer.container.height;
          this._container.width = this._widgetContainer.container.width;
        }
      }
    }
  }
  createWidgetContainer(e) {
    if (this._landingView == null || this._container == null) return null;
    let property = this._landingView.getProperty(`landing.view.${e}.widget`);
    let widgetForType = LandingViewWidgetType.getWidgetForType(property, this._landingView);
    if (widgetForType == null) return null;
    if ("slot" in widgetForType) {
      widgetForType.slot = this._slot;
    }
    if ("configurationCode" in widgetForType) {
      widgetForType.configurationCode = e;
    }
    let widgetContainer = new WidgetContainer(widgetForType, null, this._commonWidgetSettings, this._container);
    this._widgets.set(e, widgetContainer);
    return widgetContainer;
  }
  onTimingCode(currentTimingCodeMessageEvent) {
    let t = ClassUtils.getParserAs(currentTimingCodeMessageEvent, CurrentTimingCodeMessageParser);
    if (t != null && t?.schedulingStr === this._schedulingStr && !this.disposed) {
      this.switchCurrentWidget(t.code);
      this.refreshContent();
    }
  }
  switchCurrentWidget(e) {
    if (e === "") {
      this._widgetContainer = null;
      return;
    }
    let t = this._widgets.get(e) ?? null;
    if (t == null) {
      t = this.createWidgetContainer(e);
    }
    this._widgetContainer = t;
  }
};
