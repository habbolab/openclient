var WidgetContainerLayout = class WidgetContainerLayout {
  constructor(e) {
    this._landingView = e;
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
  update(e) {
    if (this._window?.visible) {
      this._movingBackgroundObjects?.update(e);
    }
  }
  activate() {
    if (this._window == null) {
      this.createWindow();
      this.registerDynamicWidgets();
      this._landingView?.communicationManager?.addHabboConnectionMessageEvent(
        new CurrentTimingCodeMessageEvent((t) => {
          this.onTimingCode(t);
        }),
      );
      this._schedulingStr = this._landingView?.getProperty("landing.view.bgtiming") ?? "";
    }
    if (this._window == null) return;
    for (let t of this._widgets) t.refresh(this._window);
    this.resizeWindow();
    if (this._landingView != null && !this._desktopResizeListenerAdded) {
      this._landingView.windowManager
        ?.getWindowContext(WidgetContainerLayout.WINDOW_CONTEXT_LAYER)
        ?.getDesktopWindow()
        ?.addEventListener(WindowEvent.WINDOW_EVENT_RESIZED, this.onDesktopResized);
      this._desktopResizeListenerAdded = true;
    }
    this._window.invalidate();
    let e = this.navigatorPosition;
    if (e != null) {
      this._landingView?.navigator?.openNavigator(e);
    }
    this._landingView?.requestCurrentTimingCode(this._schedulingStr);
    this._window.visible = true;
  }
  disable() {
    if (this._window != null) {
      this._window.visible = false;
    }
    for (let e of this._widgets) e.disable();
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
      for (let e of this._widgets) e.dispose();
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
  static applyCommonWidgetSettings(e, t) {
    if (e == null || t == null) return;
    let r = WidgetContainerLayout.getColorizableElements(e);
    for (let a of r) {
      let s = a;
      if (t.isTextColorSet) {
        s.textColor = t.textColor;
      }
      if (t.isEtchingColorSet) {
        s.etchingColor = t.etchingColor;
      }
      if (t.isEtchingPositionSet) {
        s.etchingPosition = t.etchingPosition;
      }
    }
  }
  createWindow() {
    if (this._landingView == null || this._window != null) return;
    let e = this._landingView.propertyExists("landing.view.layoutxml")
      ? this._landingView.getProperty("landing.view.layoutxml")
      : WidgetContainerLayout.DEFAULT_LAYOUT;
    this._window = this._landingView.getXmlWindow(e, 0);
    if (this._window == null) return;
    let t = this._window.findChildByName("warning");
    if (t != null) {
      t.visible = false;
    }
    let r = this._window.findChildByName("right_pane_dimmer");
    if (this._landingView.getBoolean("landing.view.right_pane_dimmer.hidden") && r != null) {
      r.visible = false;
    }
    this._originalWindowWidth = this._window.width;
    this._originalWindowHeight = this._window.height;
    let a = this._window.findChildByName("widget_placeholder_bottom_slot");
    if (a != null) {
      let s = this._landingView.getProperty("landing.view.dynamic.slot.6.widget");
      if (s === "") {
        a.visible = false;
      } else {
        a.name = WidgetContainerLayout.WIDGET_PLACEHOLDER_PREFIX + s;
      }
    }
  }
  resizeWindow() {
    if (this._window != null) {
      if (this._dynamicWidgetLayout != null) {
        let e = this._window.desktop.rectangle;
        let t = this._originalWindowHeight - e.height;
        let r = this._originalWindowWidth - e.width;
        this._window.width = e.width;
        this._window.height = e.height;
        this._dynamicWidgetLayout.resizeTo(
          this._dynamicWidgetLayout.topItemListInitialWidth - r,
          this._dynamicWidgetLayout.topItemListInitialHeight - t,
        );
      } else {
        let e = this._window.desktop.rectangle;
        this._window.x = Math.max(0, (e.width - this._window.width) / 2);
        if (e.height > this._window.height || this.isGenericReceptionLayout()) {
          this._window.y = Math.max(0, (e.height - this._window.height) / 2);
        } else {
          this._window.y = e.height - this._window.height;
        }
      }
      for (let e of this._widgets) e.windowResized();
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
  registerPlaceholderAnchoredWidget(e) {
    if (this._landingView == null) return;
    let t = LandingViewWidgetType.getWidgetForType(e, this._landingView);
    if (t != null) {
      this._widgets.push(
        new WidgetContainer(t, WidgetContainerLayout.WIDGET_PLACEHOLDER_PREFIX + e, this._commonWidgetSettings),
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
      for (let e = 0; e < 6; e++) {
        let t = this._landingView.getProperty(`landing.view.dynamic.slot.${e + 1}.widget`);
        let r = LandingViewWidgetType.getWidgetForType(t, this._landingView);
        if (r != null) {
          if ("slot" in r) {
            r.slot = e + 1;
          }
          if ("configurationCode" in r) {
            r.configurationCode = this._landingView.getProperty(`landing.view.dynamic.slot.${e + 1}.conf`);
          }
          this._widgets.push(
            new WidgetContainer(
              r,
              null,
              this._commonWidgetSettings,
              this._dynamicWidgetLayout.getDynamicSlotContainer(e),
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
    let e = this._window?.findChildByName("navigator_placer");
    if (e == null) return null;
    let t = new FlashPoint();
    e.getGlobalPosition(t);
    return t;
  }
  onDesktopResized = __name((e) => {
    this.resizeWindow();
  }, "onDesktopResized");
  setBackgroundGraphics(e) {
    let t = e == null || e.length === 0 ? "" : `${e}.`;
    for (let r of WidgetContainerLayout.BACKGROUND_ELEMENT_NAMES) {
      let a = this._window?.findChildByName(r);
      if (!(a == null || this._landingView == null))
        if (this._landingView.getProperty(`landing.view.${t}${r}.visible`) === "false") a.visible = false;
        else {
          a.visible = true;
          let s = this._landingView.getProperty(`landing.view.${t}${r}.uri`);
          if (s != null && s.length > 0 && a.assetUri !== s) {
            a.assetUri = s;
          }
        }
    }
  }
  onTimingCode(e) {
    let t = ClassUtils.getParserAs(e, CurrentTimingCodeMessageParser);
    if (t != null) {
      if (!(
        t == null ||
        t.schedulingStr !== this._schedulingStr ||
        this._landingView == null ||
        this._window == null
      )) {
        this.setBackgroundGraphics(t.code);
        this._movingBackgroundObjects?.initialize(this._window);
        if (this._movingBackgroundObjects != null) {
          this._movingBackgroundObjects.timingCode = t.code;
        }
      }
    }
  }
  static getColorizableElements(e) {
    let t = [];
    e.groupChildrenWithTag(WidgetContainerLayout.WIDGET_COLORABLE_TEXTELEMENT_TAG, t, -1);
    return t;
  }
};
