var windowTrackingInputEvent = new FlashEvent(HabboWindowTrackingEvent.HABBO_WINDOW_TRACKING_EVENT_INPUT);
var windowTrackingRenderEvent = new FlashEvent(HabboWindowTrackingEvent.HABBO_WINDOW_TRACKING_EVENT_RENDER);
var windowTrackingSleepEvent = new FlashEvent(HabboWindowTrackingEvent.HABBO_WINDOW_TRACKING_EVENT_SLEEP);
var windowContextCount = 4;
var mainWindowContextLayer = 1;
var displayStateFullScreenInteractive = "fullScreenInteractive";
var displayStateNormal = "normal";
var HabboWindowManagerComponent = class extends Component {
  static {
    __name(this, "HabboWindowManagerComponent");
  }
  _inputSuspendCount = 0;
  constructor(context, flags = 0, assetLibraryCollection = null) {
    super(context, flags, assetLibraryCollection);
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
      new ComponentDependency(new IIDHabboConfigurationManager(), (configurationManager) => {}, false, [
        { type: FlashEvent.COMPLETE, callback: __name((event) => this.onConfigurationComplete(event), "callback") },
      ]),
      new ComponentDependency(
        new IIDAvatarRenderManager(),
        (avatarRenderer) => {
          this._avatarRenderer = avatarRenderer;
        },
        false,
      ),
      new ComponentDependency(
        new IIDHabboCommunicationManager(),
        (communication) => this.setCommunicationManager(communication),
        false,
      ),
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
    this._windowContext = this._windowContextArray[mainWindowContextLayer] ?? null;
    this.addMouseEventTracker(this);
    this.registerUpdateReceiver(this, 0);
    this.queueInterface(new IIDProfiler(), (profilerInterface = null, interfaceReference = null) => {
      this.onProfilerInterface(profilerInterface, interfaceReference);
    });
    this._habbletLinkHandler = new HabbletLinkHandler(this);
    this.context.addLinkEventTracker(this._habbletLinkHandler);
    this._pagesViewer = new HabboPagesViewer(this);
    if (ExternalInterface.available) {
      ExternalInterface.addCallback(HabboWebTools.OPEN_INTERNAL_LINK_FROM_WEB_CALLBACK, (link) => {
        this.context.createLinkEvent(String(link));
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
          this.removeUpdateReceiver(this),
          ModalDialog.releaseWindowManager(this);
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
  create(
    name,
    type,
    style,
    param,
    rectangle,
    callback = null,
    caption = "",
    id = 0,
    tags = null,
    windowModel = null,
    properties = null,
    dynamicStyle = "",
  ) {
    return (
      this._windowContext?.create(
        name,
        caption,
        type,
        style,
        param,
        rectangle,
        callback,
        windowModel,
        id,
        properties,
        dynamicStyle,
        tags,
      ) ?? null
    );
  }
  destroy(windowModel) {
    windowModel.destroy();
  }
  buildFromXML(xml, layer = 1, map = null) {
    let builtWindow = this.getWindowContext(layer)?.getWindowParser().parseAndConstruct(xml, null, map) ?? null;
    let windowModel = builtWindow;
    if (windowModel != null) {
      windowModel.helpButtonAction = (helpPage) => {
        this.openHelpPage(helpPage);
      };
    }
    return builtWindow;
  }
  windowToXMLString(windowModel) {
    return this._windowContext?.getWindowParser().windowToXMLString(windowModel) ?? "";
  }
  getDesktop(layer) {
    return this.getWindowContext(layer)?.getDesktopWindow() ?? null;
  }
  notify(title, summary, callback, flags = 0) {
    return this.alert(title, summary, flags, callback);
  }
  confirm(title, summary, flags, callback) {
    let assetContent = this.getAssetContent("habbo_window_confirm_xml");
    return assetContent != null ? new ConfirmDialog(this, assetContent, title, summary, flags, callback, false) : null;
  }
  confirmWithModal(title, summary, flags, callback) {
    let assetContent = this.getAssetContent("habbo_window_confirm_xml");
    return assetContent != null ? new ConfirmDialog(this, assetContent, title, summary, flags, callback, true) : null;
  }
  findWindowByName(name) {
    for (let windowContext of this._windowContextArray) {
      let windowByName = windowContext.findWindowByName(name);
      if (windowByName != null) return windowByName;
    }
    return null;
  }
  findWindowByTag(tag) {
    for (let windowContext of this._windowContextArray) {
      let windowByTag = windowContext.findWindowByTag(tag);
      if (windowByTag != null) return windowByTag;
    }
    return null;
  }
  groupWindowsWithTag(tag, windows, depth = 0) {
    let count = 0;
    for (let windowContext of this._windowContextArray)
      count += windowContext.groupChildrenWithTag(tag, windows, depth);
    return count;
  }
  createWindow(
    name,
    caption = "",
    type = 0,
    style = 0,
    param = 0,
    rectangle = null,
    callback = null,
    id = 0,
    layer = 1,
    dynamicStyle = "",
  ) {
    return (
      this._windowContextArray[layer]?.create(
        name,
        caption,
        type,
        style,
        param,
        rectangle,
        callback,
        null,
        id,
        null,
        dynamicStyle,
        null,
      ) ?? null
    );
  }
  getLayoutByTypeAndStyle(type, style) {
    return this._skinContainer?.getWindowLayoutByTypeAndStyle(type, style) ?? null;
  }
  getDefaultsByTypeAndStyle(type, style) {
    return this._skinContainer?.getDefaultAttributesByTypeAndStyle(type, style) ?? null;
  }
  getRendererByTypeAndStyle(type, style) {
    return this._skinContainer?.getSkinRendererByTypeAndStyle(type, style) ?? null;
  }
  getThemeManager() {
    if (this._themeManager == null) throw new Error("Theme manager is not available.");
    return this._themeManager;
  }
  removeWindow(name, layer = 1) {
    this._windowContextArray[layer]?.getDesktopWindow()?.getChildByName(name)?.destroy();
  }
  getWindowByName(name, layer = 1) {
    return this._windowContextArray[layer]?.getDesktopWindow().getChildByName(name) ?? null;
  }
  getActiveWindow(layer = 1) {
    let desktopWindow = this._windowContextArray[layer]?.getDesktopWindow();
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
  getWindowContext(layer) {
    return this._windowContextArray[layer] ?? null;
  }
  alert(title, summary, flags, callback) {
    let assetContent = this.getAssetContent("habbo_window_alert_xml");
    return assetContent != null ? new AlertDialog(this, assetContent, title, summary, flags, callback, false) : null;
  }
  alertWithModal(title, summary, flags, callback) {
    let assetContent = this.getAssetContent("habbo_window_alert_xml");
    return assetContent != null ? new AlertDialog(this, assetContent, title, summary, flags, callback, true) : null;
  }
  alertWithLink(title, summary, linkTitle, linkUrl, flags, callback) {
    let assetContent = this.getAssetContent("habbo_window_alert_link_xml");
    return assetContent != null
      ? new AlertDialogWithLink(this, assetContent, title, summary, linkTitle, linkUrl, flags, callback)
      : null;
  }
  registerLocalizationParameter(key, parameter, value, separator = "%") {
    this._localization?.registerParameter(key, parameter, value, separator);
  }
  addMouseEventTracker(inputEventTracker) {
    for (let windowContext of this._windowContextArray) windowContext.addMouseEventTracker(inputEventTracker);
  }
  removeMouseEventTracker(inputEventTracker) {
    for (let windowContext of this._windowContextArray) windowContext.removeMouseEventTracker(inputEventTracker);
  }
  createUnseenItemCounter() {
    let assetContent = this.getAssetContent("unseen_item_counter_xml");
    return assetContent != null ? this.buildFromXML(assetContent) : null;
  }
  createWidget(widgetType, widgetWindowController) {
    let widgetClass = WidgetClasses.WIDGET_CLASSES.get(widgetType) ?? null;
    if (widgetClass == null)
      throw new Error(
        `Unknown widget type ${widgetType}! You might need to update Glaze to be able to work on this layout.`,
      );
    return new widgetClass(widgetWindowController, this);
  }
  get resourceManager() {
    return this._resourceManager;
  }
  get localization() {
    return this._localization;
  }
  buildModalDialogFromXML(xml) {
    return new ModalDialog(this, xml);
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
  simpleAlert(
    title,
    subtitle,
    message,
    linkCaption = null,
    linkUrl = null,
    map = null,
    illustrationUri = null,
    alertLinkCallback = null,
    closeCallback = null,
  ) {
    new SimpleAlertDialog(
      this,
      title,
      subtitle,
      message,
      linkCaption,
      linkUrl,
      map,
      illustrationUri,
      alertLinkCallback,
      closeCallback,
    );
  }
  get assets() {
    return super.assets;
  }
  registerHintWindow(key, windowModel, style = 1) {
    this._hintManager?.registerWindow(key, windowModel, style);
  }
  unregisterHintWindow(key) {
    this._hintManager?.unregisterWindow(key);
  }
  showHint(key, startPoint = null) {
    this._hintManager?.showHint(key, startPoint);
  }
  hideHint() {
    this._hintManager?.hideHint();
  }
  hideMatchingHint(key) {
    this._hintManager?.hideMatchingHint(key);
  }
  displayFloorPlanEditor() {
    if (this._floorPlanEditor == null || this._floorPlanEditor.disposed) {
      this._floorPlanEditor = new BCFloorPlanEditor(this);
    }
    this._floorPlanEditor.visible = true;
  }
  openHelpPage(page) {
    if (this._pagesViewer != null) {
      this._pagesViewer.openPage(page);
      return;
    }
    let property = this.getProperty("habbopages.url");
    if (property.length > 0) {
      HabboWebTools.openWebPage(`${property}${page}`, HabboWebTools.WINDOW_HABBO_MAIN);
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
  suspendInputProcessing() {
    this._inputSuspendCount++;
    WindowContext.inputEventQueue?.flush();
    let isResumed = false;
    return () => {
      if (!isResumed) {
        isResumed = true;
        if (--this._inputSuspendCount === 0 && !this.disposed) {
          WindowContext.inputEventQueue?.flush();
        }
      }
    };
  }
  update(elapsedMs) {
    if (
      this._inputSuspendCount === 0 &&
      WindowContext.inputEventQueue != null &&
      WindowContext.inputEventQueue.length > 0
    ) {
      this.events.dispatchEvent?.(windowTrackingInputEvent);
      for (let i = windowContextCount - 1; i >= 0; i--) this._windowContextArray[i]?.update(elapsedMs);
    }
    this.events.dispatchEvent?.(windowTrackingRenderEvent);
    for (let i = 0; i < windowContextCount; i++) this._windowContextArray[i]?.render(elapsedMs);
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
  onConfigurationComplete = __name((event) => {
    if (this._communication != null) {
      this._floorPlanEditor ??= new BCFloorPlanEditor(this);
      this._elementPointerHandler = new ElementPointerHandler(this);
    }
  }, "onConfigurationComplete");
  onProfilerInterface = __name((profilerInterface = null, interfaceReference = null) => {
    interfaceReference?.release(new IIDProfiler());
  }, "onProfilerInterface");
  getAssetContent(assetName) {
    return this.assets.getAssetByName(assetName)?.content;
  }
  getTextAssetContent(assetName) {
    let content = this.assets.getAssetByName(assetName)?.content;
    return typeof content == "string" ? content : null;
  }
};
