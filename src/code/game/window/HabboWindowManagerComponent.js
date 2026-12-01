var windowTrackingInputEvent = new FlashEvent(HabboWindowTrackingEvent.HABBO_WINDOW_TRACKING_EVENT_INPUT);
var windowTrackingRenderEvent = new FlashEvent(HabboWindowTrackingEvent.HABBO_WINDOW_TRACKING_EVENT_RENDER);
var windowTrackingSleepEvent = new FlashEvent(HabboWindowTrackingEvent.HABBO_WINDOW_TRACKING_EVENT_SLEEP);
var windowContextCount = 4;
var ___Rt = 1;
var displayStateFullScreenInteractive = "fullScreenInteractive";
var displayStateNormal = "normal";
var HabboWindowManagerComponent = class extends Component {
  static {
    __name(this, "HabboWindowManagerComponent");
  }
  constructor(e, t = 0, r = null) {
    super(e, t, r);
    this._localization ??= null;
    this._windowContextArray ??= [];
    this._windowContext ??= null;
    this._windowRenderer ??= null;
    this._skinContainer ??= null;
    this._themeManager ??= null;
    this._resourceManager ??= null;
    this._hintManager ??= null;
    this._avatarRenderer ??= null;
    this._communication ??= null;
    this._sessionDataManager ??= null;
    this._freeFlowChat ??= null;
    this._catalog ??= null;
    this._roomEngine ??= null;
    this._habbletLinkHandler ??= null;
    this._elementPointerHandler ??= null;
    this._pagesViewer ??= null;
    this._fallbackPagesStyleSheet ??= null;
    this._floorPlanEditor ??= null;
    FontEnum.refresh();
    HTMLTextController.defaultLinkTarget = "habboMain";
  }
  get dependencies() {
    return [
      new ComponentDependency(
        new IIDSessionDataManager(),
        (e) => {
          this._sessionDataManager = e;
        },
        false,
      ),
      new ComponentDependency(
        new IIDHabboFreeFlowChat(),
        (e) => {
          this._freeFlowChat = e;
        },
        false,
      ),
      new ComponentDependency(new IIDHabboLocalizationManager(), (e) => {
        this._localization = e;
      }),
      new ComponentDependency(
        new IIDHabboCatalog(),
        (e) => {
          this._catalog = e;
        },
        false,
      ),
      new ComponentDependency(new IIDHabboConfigurationManager(), (e) => {}, false, [
        { type: FlashEvent.COMPLETE, callback: __name((e) => this.onConfigurationComplete(e), "callback") },
      ]),
      new ComponentDependency(
        new IIDAvatarRenderManager(),
        (e) => {
          this._avatarRenderer = e;
        },
        false,
      ),
      new ComponentDependency(new IIDHabboCommunicationManager(), (e) => this.setCommunicationManager(e), false),
      new ComponentDependency(
        new IIDRoomEngine(),
        (e) => {
          this._roomEngine = e;
        },
        false,
      ),
    ];
  }
  initComponent() {
    let t = this.assets.getAssetByName("habbo_element_description_xml")?.content;
    if (t == null)
      throw new Error("Failed to initialize HabboWindowManagerComponent; missing habbo_element_description_xml.");
    let r = this.context.displayObjectContainer_;
    if (r == null) throw new Error("Failed to initialize HabboWindowManagerComponent; missing displayObjectContainer.");
    this._skinContainer = new SkinContainer();
    SkinParserUtil.parse(t, this.assets, this._skinContainer);
    this._themeManager = new ThemeManager(this._skinContainer);
    this._resourceManager = new ResourceManager(this);
    this._hintManager = new HintManager(this);
    this._windowRenderer = new WindowRenderer(this._skinContainer);
    let a = r.stage;
    let s = new FlashRectangle(0, 0, a?.stageWidth ?? r.width, a?.stageHeight ?? r.height);
    this._windowContextArray = [];
    for (let o = 0; o < windowContextCount; o++)
      this._windowContextArray.push(
        new WindowContext(
          `layer_${o}`,
          this._windowRenderer,
          this,
          this,
          this._resourceManager,
          this._localization,
          this,
          r,
          s,
          this.context.linkEventTrackers,
        ),
      );
    this._windowContext = this._windowContextArray[___Rt] ?? null;
    this.addMouseEventTracker(this);
    this.registerUpdateReceiver(this, 0);
    this.queueInterface(new IIDProfiler(), (o = null, d = null) => {
      this.onProfilerInterface(o, d);
    });
    this._habbletLinkHandler = new HabbletLinkHandler(this);
    this.context.addLinkEventTracker(this._habbletLinkHandler);
    this._pagesViewer = new HabboPagesViewer(this);
    if (ExternalInterface.available) {
      ExternalInterface.addCallback(HabboWebTools.OPEN_INTERNAL_LINK_FROM_WEB_CALLBACK, (o) => {
        this.context.createLinkEvent(String(o));
      });
    }
  }
  dispose() {
    if (!this.disposed) {
      for (
        this._habbletLinkHandler != null &&
          (this.context.removeLinkEventTracker(this._habbletLinkHandler),
          this._habbletLinkHandler.dispose(),
          (this._habbletLinkHandler = null)),
          this._elementPointerHandler?.dispose(),
          this._elementPointerHandler = null,
          this.removeUpdateReceiver(this);
        this._windowContextArray.length > 0;
      )
        this._windowContextArray.pop()?.dispose();
      this._windowContext = null;
      this._windowRenderer?.dispose();
      this._windowRenderer = null;
      this._skinContainer?.dispose();
      this._skinContainer = null;
      this._resourceManager?.dispose();
      this._resourceManager = null;
      this._hintManager?.dispose();
      this._hintManager = null;
      this._themeManager = null;
      this._pagesViewer?.dispose();
      this._pagesViewer = null;
      this._fallbackPagesStyleSheet = null;
      this._floorPlanEditor?.dispose();
      this._floorPlanEditor = null;
      super.dispose();
    }
  }
  create(e, t, r, a, s, o = null, d = "", c = 0, f = null, l = null, b = null, _ = "") {
    return this._windowContext?.create(e, d, t, r, a, s, o, l, c, b, _, f) ?? null;
  }
  destroy(e) {
    e.destroy();
  }
  buildFromXML(e, t = 1, r = null) {
    let a = this.getWindowContext(t)?.getWindowParser().parseAndConstruct(e, null, r) ?? null;
    let s = a;
    if (s != null) {
      s.helpButtonAction = (o) => {
        this.openHelpPage(o);
      };
    }
    return a;
  }
  windowToXMLString(e) {
    return this._windowContext?.getWindowParser().windowToXMLString(e) ?? "";
  }
  getDesktop(e) {
    return this.getWindowContext(e)?.getDesktopWindow() ?? null;
  }
  notify(e, t, r, a = 0) {
    return this.alert(e, t, a, r);
  }
  confirm(e, t, r, a) {
    let s = this.getAssetContent("habbo_window_confirm_xml");
    return s != null ? new ConfirmDialog(this, s, e, t, r, a, false) : null;
  }
  confirmWithModal(e, t, r, a) {
    let s = this.getAssetContent("habbo_window_confirm_xml");
    return s != null ? new ConfirmDialog(this, s, e, t, r, a, true) : null;
  }
  findWindowByName(e) {
    for (let t of this._windowContextArray) {
      let r = t.findWindowByName(e);
      if (r != null) return r;
    }
    return null;
  }
  findWindowByTag(e) {
    for (let t of this._windowContextArray) {
      let r = t.findWindowByTag(e);
      if (r != null) return r;
    }
    return null;
  }
  groupWindowsWithTag(e, t, r = 0) {
    let a = 0;
    for (let s of this._windowContextArray) a += s.groupChildrenWithTag(e, t, r);
    return a;
  }
  createWindow(e, t = "", r = 0, a = 0, s = 0, o = null, d = null, c = 0, f = 1, l = "") {
    return this._windowContextArray[f]?.create(e, t, r, a, s, o, d, null, c, null, l, null) ?? null;
  }
  getLayoutByTypeAndStyle(e, t) {
    return this._skinContainer?.getWindowLayoutByTypeAndStyle(e, t) ?? null;
  }
  getDefaultsByTypeAndStyle(e, t) {
    return this._skinContainer?.getDefaultAttributesByTypeAndStyle(e, t) ?? null;
  }
  getRendererByTypeAndStyle(e, t) {
    return this._skinContainer?.getSkinRendererByTypeAndStyle(e, t) ?? null;
  }
  getThemeManager() {
    if (this._themeManager == null) throw new Error("Theme manager is not available.");
    return this._themeManager;
  }
  removeWindow(e, t = 1) {
    this._windowContextArray[t]?.getDesktopWindow()?.getChildByName(e)?.destroy();
  }
  getWindowByName(e, t = 1) {
    return this._windowContextArray[t]?.getDesktopWindow().getChildByName(e) ?? null;
  }
  getActiveWindow(e = 1) {
    let t = this._windowContextArray[e]?.getDesktopWindow();
    return t == null || t.numChildren <= 0 ? null : t.getChildAt(t.numChildren - 1);
  }
  toggleFullScreen() {
    let e = this.context.displayObjectContainer_?.stage;
    if (e != null) {
      e.displayState =
        e.displayState === displayStateFullScreenInteractive ? displayStateNormal : displayStateFullScreenInteractive;
    }
  }
  getWindowContext(e) {
    return this._windowContextArray[e] ?? null;
  }
  alert(e, t, r, a) {
    let s = this.getAssetContent("habbo_window_alert_xml");
    return s != null ? new AlertDialog(this, s, e, t, r, a, false) : null;
  }
  alertWithModal(e, t, r, a) {
    let s = this.getAssetContent("habbo_window_alert_xml");
    return s != null ? new AlertDialog(this, s, e, t, r, a, true) : null;
  }
  alertWithLink(e, t, r, a, s, o) {
    let d = this.getAssetContent("habbo_window_alert_link_xml");
    return d != null ? new AlertDialogWithLink(this, d, e, t, r, a, s, o) : null;
  }
  registerLocalizationParameter(e, t, r, a = "%") {
    this._localization?.registerParameter(e, t, r, a);
  }
  addMouseEventTracker(e) {
    for (let t of this._windowContextArray) t.addMouseEventTracker(e);
  }
  removeMouseEventTracker(e) {
    for (let t of this._windowContextArray) t.removeMouseEventTracker(e);
  }
  createUnseenItemCounter() {
    let e = this.getAssetContent("unseen_item_counter_xml");
    return e != null ? this.buildFromXML(e) : null;
  }
  createWidget(e, t) {
    let r = WidgetClasses.WIDGET_CLASSES.get(e) ?? null;
    if (r == null)
      throw new Error(`Unknown widget type ${e}! You might need to update Glaze to be able to work on this layout.`);
    return new r(t, this);
  }
  get resourceManager() {
    return this._resourceManager;
  }
  get localization() {
    return this._localization;
  }
  buildModalDialogFromXML(e) {
    return new ModalDialog(this, e);
  }
  get communication() {
    return this._communication;
  }
  get avatarRenderer() {
    return this._avatarRenderer;
  }
  get sessionDataManager() {
    return this._sessionDataManager;
  }
  simpleAlert(e, t, r, a = null, s = null, o = null, d = null, c = null, f = null) {
    new SimpleAlertDialog(this, e, t, r, a, s, o, d, c, f);
  }
  get assets() {
    return super.assets;
  }
  registerHintWindow(e, t, r = 1) {
    this._hintManager?.registerWindow(e, t, r);
  }
  unregisterHintWindow(e) {
    this._hintManager?.unregisterWindow(e);
  }
  showHint(e, t = null) {
    this._hintManager?.showHint(e, t);
  }
  hideHint() {
    this._hintManager?.hideHint();
  }
  hideMatchingHint(e) {
    this._hintManager?.hideMatchingHint(e);
  }
  displayFloorPlanEditor() {
    if (this._floorPlanEditor == null || this._floorPlanEditor.disposed) {
      this._floorPlanEditor = new BCFloorPlanEditor(this);
    }
    this._floorPlanEditor.visible = true;
  }
  openHelpPage(e) {
    if (this._pagesViewer != null) {
      this._pagesViewer.openPage(e);
      return;
    }
    let t = this.getProperty("habbopages.url");
    if (t.length > 0) {
      HabboWebTools.openWebPage(`${t}${e}`, HabboWebTools.WINDOW_HABBO_MAIN);
    }
  }
  get pagesStyleSheet() {
    if (this._pagesViewer != null) return this._pagesViewer.styleSheet;
    if (this._fallbackPagesStyleSheet == null) {
      let e = new FlashStyleSheet();
      let t = this.getTextAssetContent("habbopedia_css");
      if (t != null && t.length > 0) {
        e.parseCSS(t);
      }
      this._fallbackPagesStyleSheet = e;
    }
    return this._fallbackPagesStyleSheet;
  }
  get freeFlowChat() {
    return this._freeFlowChat;
  }
  get catalog() {
    return this._catalog;
  }
  get roomEngine() {
    return this._roomEngine;
  }
  update(e) {
    if (WindowContext.inputEventQueue != null && WindowContext.inputEventQueue.length > 0) {
      this.events.dispatchEvent?.(windowTrackingInputEvent);
      for (let t = windowContextCount - 1; t >= 0; t--) this._windowContextArray[t]?.update(e);
    }
    this.events.dispatchEvent?.(windowTrackingRenderEvent);
    for (let t = 0; t < windowContextCount; t++) this._windowContextArray[t]?.render(e);
    if (WindowContext.inputEventQueue != null && WindowContext.inputEventQueue.length > 0) {
      WindowContext.inputEventQueue.flush();
    }
    MouseCursorControl.change();
    this.events.dispatchEvent?.(windowTrackingSleepEvent);
  }
  eventReceived(e, t) {
    if (t != null) {
      if (e.type === WindowMouseEvent.CLICK) {
        ErrorReportStorage.setParameter(HabboErrorVariableEnum.ERROR_VARIABLE_MOUSE_CLICK_TIME, Date.now().toString());
        ErrorReportStorage.setParameter(
          HabboErrorVariableEnum.ERROR_VARIABLE_MOUSE_CLICK_TARGET,
          `${t.name}: ${t.toString()}`,
        );
      } else {
        if (e.type === WindowMouseEvent.UP) {
          ErrorReportStorage.setParameter(HabboErrorVariableEnum.ERROR_VARIABLE_MOUSE_UP_TIME, Date.now().toString());
          ErrorReportStorage.setParameter(
            HabboErrorVariableEnum.ERROR_VARIABLE_MOUSE_UP_TARGET,
            `${t.name}: ${t.toString()}`,
          );
        }
      }
    }
  }
  setCommunicationManager = __name((e) => {
    this._communication = e;
  }, "setCommunicationManager");
  onConfigurationComplete = __name((e) => {
    if (this._communication != null) {
      this._floorPlanEditor ??= new BCFloorPlanEditor(this);
      this._elementPointerHandler = new ElementPointerHandler(this);
    }
  }, "onConfigurationComplete");
  onProfilerInterface = __name((e = null, t = null) => {
    t?.release(new IIDProfiler());
  }, "onProfilerInterface");
  getAssetContent(e) {
    return this.assets.getAssetByName(e)?.content;
  }
  getTextAssetContent(e) {
    let t = this.assets.getAssetByName(e)?.content;
    return typeof t == "string" ? t : null;
  }
};
