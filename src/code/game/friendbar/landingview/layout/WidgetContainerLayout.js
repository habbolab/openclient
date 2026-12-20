var WidgetContainerLayout = class WidgetContainerLayout {
  constructor(landingView) {
    this._landingView = landingView;
    this._landingView?.registerUpdateReceiver(this, 1e3);
    this._movingBackgroundObjects = this._landingView == null ? null : new MovingBackgroundObjects(this._landingView);
    this._commonWidgetSettings = this._landingView == null ? null : new CommonWidgetSettings(this._landingView);
    this.registerFixedWidgets();
  }
  static {
    __name(this, "WidgetContainerLayout");
  }
  static WIDGET_COLORABLE_TEXTELEMENT_TAG = "COLORABLE";
  static WINDOW_CONTEXT_LAYER = 0;
  static DEFAULT_LAYOUT = "landing_view_default_dynamic_layout";
  static GENERIC_RECEPTION_LAYOUT = "landing_view_generic_reception";
  static WIDGET_PLACEHOLDER_PREFIX = "widget_placeholder_";
  static BACKGROUND_ELEMENT_NAMES = [
    "background_back",
    "background_front",
    "background_gradient_top",
    "background_hotel_top",
    "background_gradient",
    "background_right",
    "background_horizon",
    "background_left",
    "background_left_bottom",
  ];
  _window = null;
  _dynamicWidgetLayout = null;
  _movingBackgroundObjects = null;
  _widgets = [];
  _commonWidgetSettings = null;
  _disposed = false;
  _originalWindowWidth = 0;
  _originalWindowHeight = 0;
  _schedulingStr = "";
  _desktopResizeListenerAdded = false;
  get disposed() {
    return this._disposed;
  }
  get window() {
    return this._window;
  }
  get landingView() {
    return this._landingView;
  }
  update(deltaTime) {
    if (this._window?.visible) {
      this._movingBackgroundObjects?.update(deltaTime);
    }
  }
  activate() {
    if (this._window == null) {
      this.createWindow();
      this.registerDynamicWidgets();
      this._landingView?.communicationManager?.addHabboConnectionMessageEvent(
        new CurrentTimingCodeMessageEvent((event) => {
          this.onTimingCode(event);
        }),
      );
      this._schedulingStr = this._landingView?.getProperty("landing.view.bgtiming") ?? "";
    }
    if (this._window == null) return;
    for (let widget of this._widgets) widget.refresh(this._window);
    this.resizeWindow();
    if (this._landingView != null && !this._desktopResizeListenerAdded) {
      this._landingView.windowManager
        ?.getWindowContext(WidgetContainerLayout.WINDOW_CONTEXT_LAYER)
        ?.getDesktopWindow()
        ?.addEventListener(WindowEvent.WINDOW_EVENT_RESIZED, this.onDesktopResized);
      this._desktopResizeListenerAdded = true;
    }
    this._window.invalidate();
    let navigatorPosition = this.navigatorPosition;
    if (navigatorPosition != null) {
      this._landingView?.navigator?.openNavigator(navigatorPosition);
    }
    this._landingView?.requestCurrentTimingCode(this._schedulingStr);
    this._window.visible = true;
  }
  disable() {
    if (this._window != null) {
      this._window.visible = false;
    }
    for (let widget of this._widgets) widget.disable();
  }
  dispose() {
    if (!this._disposed) {
      this._landingView?.removeUpdateReceiver(this);
      if (this._desktopResizeListenerAdded) {
        this._landingView?.windowManager
          ?.getWindowContext(WidgetContainerLayout.WINDOW_CONTEXT_LAYER)
          ?.getDesktopWindow()
          ?.removeEventListener(WindowEvent.WINDOW_EVENT_RESIZED, this.onDesktopResized);
        this._desktopResizeListenerAdded = false;
      }
      for (let widget of this._widgets) widget.dispose();
      this._widgets = [];
      this._window?.dispose();
      this._window = null;
      this._movingBackgroundObjects?.dispose();
      this._movingBackgroundObjects = null;
      this._dynamicWidgetLayout?.dispose();
      this._dynamicWidgetLayout = null;
      this._commonWidgetSettings = null;
      this._landingView = null;
      this._disposed = true;
    }
  }
  static applyCommonWidgetSettings(container, commonWidgetSettings) {
    if (container == null || commonWidgetSettings == null) return;
    let colorizableElements = WidgetContainerLayout.getColorizableElements(container);
    for (let element of colorizableElements) {
      let colorableElement = element;
      if (commonWidgetSettings.isTextColorSet) {
        colorableElement.textColor = commonWidgetSettings.textColor;
      }
      if (commonWidgetSettings.isEtchingColorSet) {
        colorableElement.etchingColor = commonWidgetSettings.etchingColor;
      }
      if (commonWidgetSettings.isEtchingPositionSet) {
        colorableElement.etchingPosition = commonWidgetSettings.etchingPosition;
      }
    }
  }
  createWindow() {
    if (this._landingView == null || this._window != null) return;
    let layoutName = this._landingView.propertyExists("landing.view.layoutxml")
      ? this._landingView.getProperty("landing.view.layoutxml")
      : WidgetContainerLayout.DEFAULT_LAYOUT;
    this._window = this._landingView.getXmlWindow(layoutName, 0);
    if (this._window == null) return;
    let warning = this._window.findChildByName("warning");
    if (warning != null) {
      warning.visible = false;
    }
    let rightPaneDimmer = this._window.findChildByName("right_pane_dimmer");
    if (this._landingView.getBoolean("landing.view.right_pane_dimmer.hidden") && rightPaneDimmer != null) {
      rightPaneDimmer.visible = false;
    }
    this._originalWindowWidth = this._window.width;
    this._originalWindowHeight = this._window.height;
    let widgetPlaceholderBottomSlot = this._window.findChildByName("widget_placeholder_bottom_slot");
    if (widgetPlaceholderBottomSlot != null) {
      let property = this._landingView.getProperty("landing.view.dynamic.slot.6.widget");
      if (property === "") {
        widgetPlaceholderBottomSlot.visible = false;
      } else {
        widgetPlaceholderBottomSlot.name = WidgetContainerLayout.WIDGET_PLACEHOLDER_PREFIX + property;
      }
    }
  }
  resizeWindow() {
    if (this._window != null) {
      if (this._dynamicWidgetLayout != null) {
        let rectangle = this._window.desktop.rectangle;
        let heightDifference = this._originalWindowHeight - rectangle.height;
        let widthDifference = this._originalWindowWidth - rectangle.width;
        this._window.width = rectangle.width;
        this._window.height = rectangle.height;
        this._dynamicWidgetLayout.resizeTo(
          this._dynamicWidgetLayout.topItemListInitialWidth - widthDifference,
          this._dynamicWidgetLayout.topItemListInitialHeight - heightDifference,
        );
      } else {
        let rectangle = this._window.desktop.rectangle;
        this._window.x = Math.max(0, (rectangle.width - this._window.width) / 2);
        if (rectangle.height > this._window.height || this.isGenericReceptionLayout()) {
          this._window.y = Math.max(0, (rectangle.height - this._window.height) / 2);
        } else {
          this._window.y = rectangle.height - this._window.height;
        }
      }
      for (let widget of this._widgets) widget.windowResized();
      this._window.invalidate();
    }
  }
  isGenericReceptionLayout() {
    return (
      (this._landingView?.propertyExists("landing.view.layoutxml")
        ? this._landingView.getProperty("landing.view.layoutxml")
        : WidgetContainerLayout.DEFAULT_LAYOUT) === WidgetContainerLayout.GENERIC_RECEPTION_LAYOUT
    );
  }
  registerFixedWidgets() {
    this.registerPlaceholderAnchoredWidget(LandingViewWidgetType.AVATARIMAGE);
    this.registerPlaceholderAnchoredWidget(LandingViewWidgetType.EXPIRINGCATALOGPAGE);
    this.registerPlaceholderAnchoredWidget(LandingViewWidgetType.EXPIRING_CATALOG_PAGE_SMALL);
    this.registerPlaceholderAnchoredWidget(LandingViewWidgetType.COMMUNITYGOAL);
    this.registerPlaceholderAnchoredWidget(LandingViewWidgetType.CATALOGPROMO);
    this.registerPlaceholderAnchoredWidget(LandingViewWidgetType.ACHIEVEMENTCOMPETITIONHALLOFFAME);
    this.registerPlaceholderAnchoredWidget(LandingViewWidgetType.ACHIEVEMENTCOMPETITIONPRIZES);
    this.registerPlaceholderAnchoredWidget(LandingViewWidgetType.DAILYQUEST);
    this.registerPlaceholderAnchoredWidget(LandingViewWidgetType.NEXT_LIMITED_RARE_COUNTDOWN);
    this.registerPlaceholderAnchoredWidget(LandingViewWidgetType.HABBOMODERATIONPROMO);
    this.registerPlaceholderAnchoredWidget(LandingViewWidgetType.HABBOTALENTSPROMO);
    this.registerPlaceholderAnchoredWidget(LandingViewWidgetType.HABBOWAYPROMO);
    this.registerPlaceholderAnchoredWidget(LandingViewWidgetType.SAFETYQUIZPROMO);
    this.registerPlaceholderAnchoredWidget(LandingViewWidgetType.GENERIC);
    this.registerPlaceholderAnchoredWidget(LandingViewWidgetType.WIDGETCONTAINER);
  }
  registerPlaceholderAnchoredWidget(widgetType) {
    if (this._landingView == null) return;
    let widgetForType = LandingViewWidgetType.getWidgetForType(widgetType, this._landingView);
    if (widgetForType != null) {
      this._widgets.push(
        new WidgetContainer(
          widgetForType,
          WidgetContainerLayout.WIDGET_PLACEHOLDER_PREFIX + widgetType,
          this._commonWidgetSettings,
        ),
      );
    }
  }
  registerDynamicWidgets() {
    if (
      !(this._landingView == null || this._window == null) &&
      this._window.findChildByName(DynamicLayoutManager.PLACEHOLDER_NAME) != null &&
      ((this._dynamicWidgetLayout = new DynamicLayoutManager(this, this._commonWidgetSettings)),
      this._dynamicWidgetLayout != null)
    ) {
      for (let i = 0; i < 6; i++) {
        let property = this._landingView.getProperty(`landing.view.dynamic.slot.${i + 1}.widget`);
        let widgetForType = LandingViewWidgetType.getWidgetForType(property, this._landingView);
        if (widgetForType != null) {
          if ("slot" in widgetForType) {
            widgetForType.slot = i + 1;
          }
          if ("configurationCode" in widgetForType) {
            widgetForType.configurationCode = this._landingView.getProperty(`landing.view.dynamic.slot.${i + 1}.conf`);
          }
          this._widgets.push(
            new WidgetContainer(
              widgetForType,
              null,
              this._commonWidgetSettings,
              this._dynamicWidgetLayout.getDynamicSlotContainer(i),
            ),
          );
        }
      }
      if (this._landingView.getBoolean("landing.view.dynamic.slot.5.ignore")) {
        this._dynamicWidgetLayout.ignoreBottomRightSlot = true;
      }
      if (this._landingView.getBoolean("landing.view.dynamic.slot.4.separator")) {
        this._dynamicWidgetLayout.enableSeparator(
          4,
          this._landingView.getProperty("landing.view.dynamic.slot.4.title"),
        );
      }
      if (this._landingView.getBoolean("landing.view.dynamic.slot.5.separator")) {
        this._dynamicWidgetLayout.enableSeparator(
          5,
          this._landingView.getProperty("landing.view.dynamic.slot.5.title"),
        );
      }
    }
  }
  get navigatorPosition() {
    let navigatorPlacer = this._window?.findChildByName("navigator_placer");
    if (navigatorPlacer == null) return null;
    let flashPoint = new FlashPoint();
    navigatorPlacer.getGlobalPosition(flashPoint);
    return flashPoint;
  }
  onDesktopResized = __name((event) => {
    this.resizeWindow();
  }, "onDesktopResized");
  setBackgroundGraphics(timingCode) {
    let prefix = timingCode == null || timingCode.length === 0 ? "" : `${timingCode}.`;
    for (let elementName of WidgetContainerLayout.BACKGROUND_ELEMENT_NAMES) {
      let backgroundElement = this._window?.findChildByName(elementName);
      if (!(backgroundElement == null || this._landingView == null))
        if (this._landingView.getProperty(`landing.view.${prefix}${elementName}.visible`) === "false")
          backgroundElement.visible = false;
        else {
          backgroundElement.visible = true;
          let property = this._landingView.getProperty(`landing.view.${prefix}${elementName}.uri`);
          if (property != null && property.length > 0 && backgroundElement.assetUri !== property) {
            backgroundElement.assetUri = property;
          }
        }
    }
  }
  onTimingCode(currentTimingCodeMessageEvent) {
    let parser = ClassUtils.getParserAs(currentTimingCodeMessageEvent, CurrentTimingCodeMessageParser);
    if (parser != null) {
      if (!(
        parser == null ||
        parser.schedulingStr !== this._schedulingStr ||
        this._landingView == null ||
        this._window == null
      )) {
        this.setBackgroundGraphics(parser.code);
        this._movingBackgroundObjects?.initialize(this._window);
        if (this._movingBackgroundObjects != null) {
          this._movingBackgroundObjects.timingCode = parser.code;
        }
      }
    }
  }
  static getColorizableElements(container) {
    let elements = [];
    container.groupChildrenWithTag(WidgetContainerLayout.WIDGET_COLORABLE_TEXTELEMENT_TAG, elements, -1);
    return elements;
  }
};
