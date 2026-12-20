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
  constructor(e, t = 0, assetLibraryCollection = null) {
    super(e, t, assetLibraryCollection);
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
        (sessionDataManager) => {
          this._sessionDataManager = sessionDataManager;
        },
        false,
      ),
      new ComponentDependency(
        new IIDHabboFreeFlowChat(),
        (freeFlowChat) => {
          this._freeFlowChat = freeFlowChat;
        },
        false,
      ),
      new ComponentDependency(new IIDHabboLocalizationManager(), (localization) => {
        this._localization = localization;
      }),
      new ComponentDependency(
        new IIDHabboCatalog(),
        (catalog) => {
          this._catalog = catalog;
        },
        false,
      ),
      new ComponentDependency(new IIDHabboConfigurationManager(), (e) => {}, false, [
        { type: FlashEvent.COMPLETE, callback: __name((event) => this.onConfigurationComplete(event), "callback") },
      ]),
      new ComponentDependency(
        new IIDAvatarRenderManager(),
        (avatarRenderer) => {
          this._avatarRenderer = avatarRenderer;
        },
        false,
      ),
      new ComponentDependency(new IIDHabboCommunicationManager(), (e) => this.setCommunicationManager(e), false),
      new ComponentDependency(
        new IIDRoomEngine(),
        (roomEngine) => {
          this._roomEngine = roomEngine;
        },
        false,
      ),
    ];
  }
  initComponent() {
    let content = this.assets.getAssetByName("habbo_element_description_xml")?.content;
    if (content == null)
      throw new Error("Failed to initialize HabboWindowManagerComponent; missing habbo_element_description_xml.");
    let displayObjectContainer_ = this.context.displayObjectContainer_;
    if (displayObjectContainer_ == null)
      throw new Error("Failed to initialize HabboWindowManagerComponent; missing displayObjectContainer.");
    this._skinContainer = new SkinContainer();
    SkinParserUtil.parse(content, this.assets, this._skinContainer);
    this._themeManager = new ThemeManager(this._skinContainer);
    this._resourceManager = new ResourceManager(this);
    this._hintManager = new HintManager(this);
    this._windowRenderer = new WindowRenderer(this._skinContainer);
    let stage = displayObjectContainer_.stage;
    let flashRectangle = new FlashRectangle(
      0,
      0,
      stage?.stageWidth ?? displayObjectContainer_.width,
      stage?.stageHeight ?? displayObjectContainer_.height,
    );
    this._windowContextArray = [];
    for (let i = 0; i < windowContextCount; i++)
      this._windowContextArray.push(
        new WindowContext(
          `layer_${i}`,
          this._windowRenderer,
          this,
          this,
          this._resourceManager,
          this._localization,
          this,
          displayObjectContainer_,
          flashRectangle,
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
  create(e, t, r, a, s, callback = null, d = "", c = 0, f = null, windowModel = null, b = null, _ = "") {
    return this._windowContext?.create(e, d, t, r, a, s, callback, windowModel, c, b, _, f) ?? null;
  }
  destroy(windowModel) {
    windowModel.destroy();
  }
  buildFromXML(e, t = 1, map = null) {
    let a = this.getWindowContext(t)?.getWindowParser().parseAndConstruct(e, null, map) ?? null;
    let s = a;
    if (s != null) {
      s.helpButtonAction = (o) => {
        this.openHelpPage(o);
      };
    }
    return a;
  }
  windowToXMLString(windowModel) {
    return this._windowContext?.getWindowParser().windowToXMLString(windowModel) ?? "";
  }
  getDesktop(e) {
    return this.getWindowContext(e)?.getDesktopWindow() ?? null;
  }
  notify(e, t, callback, a = 0) {
    return this.alert(e, t, a, callback);
  }
  confirm(e, t, r, callback) {
    let assetContent = this.getAssetContent("habbo_window_confirm_xml");
    return assetContent != null ? new ConfirmDialog(this, assetContent, e, t, r, callback, false) : null;
  }
  confirmWithModal(e, t, r, callback) {
    let assetContent = this.getAssetContent("habbo_window_confirm_xml");
    return assetContent != null ? new ConfirmDialog(this, assetContent, e, t, r, callback, true) : null;
  }
  findWindowByName(e) {
    for (let t of this._windowContextArray) {
      let windowByName = t.findWindowByName(e);
      if (windowByName != null) return windowByName;
    }
    return null;
  }
  findWindowByTag(e) {
    for (let t of this._windowContextArray) {
      let windowByTag = t.findWindowByTag(e);
      if (windowByTag != null) return windowByTag;
    }
    return null;
  }
  groupWindowsWithTag(e, t, r = 0) {
    let a = 0;
    for (let s of this._windowContextArray) a += s.groupChildrenWithTag(e, t, r);
    return a;
  }
  createWindow(e, t = "", r = 0, a = 0, s = 0, o = null, callback = null, c = 0, f = 1, l = "") {
    return this._windowContextArray[f]?.create(e, t, r, a, s, o, callback, null, c, null, l, null) ?? null;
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
    let desktopWindow = this._windowContextArray[e]?.getDesktopWindow();
    return desktopWindow == null || desktopWindow.numChildren <= 0
      ? null
      : desktopWindow.getChildAt(desktopWindow.numChildren - 1);
  }
  toggleFullScreen() {
    let stage = this.context.displayObjectContainer_?.stage;
    if (stage != null) {
      stage.displayState =
        stage.displayState === displayStateFullScreenInteractive
          ? displayStateNormal
          : displayStateFullScreenInteractive;
    }
  }
  getWindowContext(e) {
    return this._windowContextArray[e] ?? null;
  }
  alert(e, t, r, callback) {
    let assetContent = this.getAssetContent("habbo_window_alert_xml");
    return assetContent != null ? new AlertDialog(this, assetContent, e, t, r, callback, false) : null;
  }
  alertWithModal(e, t, r, callback) {
    let assetContent = this.getAssetContent("habbo_window_alert_xml");
    return assetContent != null ? new AlertDialog(this, assetContent, e, t, r, callback, true) : null;
  }
  alertWithLink(e, t, r, a, s, callback) {
    let assetContent = this.getAssetContent("habbo_window_alert_link_xml");
    return assetContent != null ? new AlertDialogWithLink(this, assetContent, e, t, r, a, s, callback) : null;
  }
  registerLocalizationParameter(e, t, r, a = "%") {
    this._localization?.registerParameter(e, t, r, a);
  }
  addMouseEventTracker(inputEventTracker) {
    for (let t of this._windowContextArray) t.addMouseEventTracker(inputEventTracker);
  }
  removeMouseEventTracker(inputEventTracker) {
    for (let t of this._windowContextArray) t.removeMouseEventTracker(inputEventTracker);
  }
  createUnseenItemCounter() {
    let assetContent = this.getAssetContent("unseen_item_counter_xml");
    return assetContent != null ? this.buildFromXML(assetContent) : null;
  }
  createWidget(e, widgetWindowController) {
    let r = WidgetClasses.WIDGET_CLASSES.get(e) ?? null;
    if (r == null)
      throw new Error(`Unknown widget type ${e}! You might need to update Glaze to be able to work on this layout.`);
    return new r(widgetWindowController, this);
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
  simpleAlert(e, t, r, a = null, s = null, map = null, d = null, c = null, f = null) {
    new SimpleAlertDialog(this, e, t, r, a, s, map, d, c, f);
  }
  get assets() {
    return super.assets;
  }
  registerHintWindow(e, windowModel, r = 1) {
    this._hintManager?.registerWindow(e, windowModel, r);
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
    let property = this.getProperty("habbopages.url");
    if (property.length > 0) {
      HabboWebTools.openWebPage(`${property}${e}`, HabboWebTools.WINDOW_HABBO_MAIN);
    }
  }
  get pagesStyleSheet() {
    if (this._pagesViewer != null) return this._pagesViewer.styleSheet;
    if (this._fallbackPagesStyleSheet == null) {
      let flashStyleSheet = new FlashStyleSheet();
      let textAssetContent = this.getTextAssetContent("habbopedia_css");
      if (textAssetContent != null && textAssetContent.length > 0) {
        flashStyleSheet.parseCSS(textAssetContent);
      }
      this._fallbackPagesStyleSheet = flashStyleSheet;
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
      for (let i = windowContextCount - 1; i >= 0; i--) this._windowContextArray[i]?.update(e);
    }
    this.events.dispatchEvent?.(windowTrackingRenderEvent);
    for (let i = 0; i < windowContextCount; i++) this._windowContextArray[i]?.render(e);
    if (WindowContext.inputEventQueue != null && WindowContext.inputEventQueue.length > 0) {
      WindowContext.inputEventQueue.flush();
    }
    MouseCursorControl.change();
    this.events.dispatchEvent?.(windowTrackingSleepEvent);
  }
  eventReceived(windowEvent, windowModel) {
    if (windowModel != null) {
      if (windowEvent.type === WindowMouseEvent.CLICK) {
        ErrorReportStorage.setParameter(HabboErrorVariableEnum.ERROR_VARIABLE_MOUSE_CLICK_TIME, Date.now().toString());
        ErrorReportStorage.setParameter(
          HabboErrorVariableEnum.ERROR_VARIABLE_MOUSE_CLICK_TARGET,
          `${windowModel.name}: ${windowModel.toString()}`,
        );
      } else {
        if (windowEvent.type === WindowMouseEvent.UP) {
          ErrorReportStorage.setParameter(HabboErrorVariableEnum.ERROR_VARIABLE_MOUSE_UP_TIME, Date.now().toString());
          ErrorReportStorage.setParameter(
            HabboErrorVariableEnum.ERROR_VARIABLE_MOUSE_UP_TARGET,
            `${windowModel.name}: ${windowModel.toString()}`,
          );
        }
      }
    }
  }
  setCommunicationManager(communication) {
    this._communication = communication;
  }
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
    let content = this.assets.getAssetByName(e)?.content;
    return typeof content == "string" ? content : null;
  }
};
