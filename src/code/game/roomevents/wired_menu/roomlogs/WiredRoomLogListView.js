var WiredRoomLogListView = class WiredRoomLogListView extends PagedTableView {
  constructor(controller, windowManagerComponent) {
    super(
      controller.assets.getAssetByName("logs_overview_xml"),
      windowManagerComponent,
      controller.localizationManager,
      false,
    );
    this._controller = controller;
    this.logSourceMenu.addEventListener(WindowEvent.WINDOW_EVENT_SELECT, this.onSelectFilter);
    this.logLevelMenu.addEventListener(WindowEvent.WINDOW_EVENT_SELECT, this.onSelectFilter);
    this.logSourceMenu.addEventListener(WindowEvent.WINDOW_EVENT_SELECTED, this.onSelectedFilter);
    this.logLevelMenu.addEventListener(WindowEvent.WINDOW_EVENT_SELECTED, this.onSelectedFilter);
    this.filterInput.addEventListener(WindowKeyboardEvent.WINDOW_EVENT_KEY_DOWN, this.onFilterInputDown);
    this.autoRefreshCheckbox.select();
    this.startAutoRefresh();
  }
  static {
    __name(this, "WiredRoomLogListView");
  }
  static REQUEST_PAGE_RATELIMIT = 190;
  static REFRESH_TIME = 2500;
  static LOG_COLUMN_TIMESTAMP = "timestamp";
  static LOG_COLUMN_SOURCE = "source";
  static LOG_COLUMN_LEVEL = "level";
  static LOG_COLUMN_MESSAGE = "message";
  static INT_MAX_VALUE = 2147483647;
  _ignoreDropmenuEvents = false;
  _autoRefreshTimer = null;
  displayNewPage(isAutoRefresh) {
    if (this._controller.page == null) return;
    let page = this._controller.page;
    if (!isAutoRefresh) {
      this.sourceOption = page.logSourceFilter;
      this.levelOption = page.logLevelFilter;
      this.filterInput.text = page.query ?? "";
    }
    this.onPageLoaded();
    let tableObjects = [];
    for (let element of page.elements) tableObjects.push(new WiredRoomLogListTableObject(this._controller, element));
    this._tableView.setObjects(tableObjects);
    if (!isAutoRefresh) {
      this._tableView.scrollToTop();
      this._window.activate();
    }
  }
  activate() {
    this._window.activate();
  }
  dispose() {
    if (!this.disposed) {
      this._autoRefreshTimer?.stop();
      this._autoRefreshTimer?.removeEventListener?.(TimerEvent.TIMER, this.onAutoRefresh);
      this._autoRefreshTimer = null;
      this.logSourceMenu.removeEventListener(WindowEvent.WINDOW_EVENT_SELECT, this.onSelectFilter);
      this.logLevelMenu.removeEventListener(WindowEvent.WINDOW_EVENT_SELECT, this.onSelectFilter);
      this.logSourceMenu.removeEventListener(WindowEvent.WINDOW_EVENT_SELECTED, this.onSelectedFilter);
      this.logLevelMenu.removeEventListener(WindowEvent.WINDOW_EVENT_SELECTED, this.onSelectedFilter);
      this.filterInput.removeEventListener(WindowKeyboardEvent.WINDOW_EVENT_KEY_DOWN, this.onFilterInputDown);
      super.dispose();
      this._controller = null;
    }
  }
  createTable() {
    this._tableView = new TableView(this._windowManager, this.tableViewContainer, true);
    let columns = [
      new TableColumn(
        WiredRoomLogListView.LOG_COLUMN_TIMESTAMP,
        this.loc("wiredmenu.logs_overview.col.timestamp"),
        0.2,
      ),
      new TableColumn(WiredRoomLogListView.LOG_COLUMN_SOURCE, this.loc("wiredmenu.logs_overview.col.source"), 0.08),
      new TableColumn(WiredRoomLogListView.LOG_COLUMN_LEVEL, this.loc("wiredmenu.logs_overview.col.level"), 0.08),
      new TableColumn(WiredRoomLogListView.LOG_COLUMN_MESSAGE, this.loc("wiredmenu.logs_overview.col.message"), 0.64),
    ];
    this._tableView.initialize(columns, true, true);
  }
  calculateLastPage() {
    return this._controller.page == null
      ? -1
      : Math.trunc(Math.max(this._controller.page.totalEntries - 1, 0) / WiredRoomLogsConfig.PAGE_SIZE + 1);
  }
  currentPage() {
    return this._controller.page?.currentPage ?? -1;
  }
  requestPageRatelimit() {
    return WiredRoomLogListView.REQUEST_PAGE_RATELIMIT;
  }
  pagingTextKey() {
    return "wiredmenu.logs_overview.bottom_text";
  }
  totalEntries() {
    return this._controller.page?.totalEntries ?? -1;
  }
  requestPage(pageIndex) {
    return this.requestPageWithFilters(
      pageIndex,
      WiredRoomLogListView.INT_MAX_VALUE,
      WiredRoomLogListView.INT_MAX_VALUE,
      null,
    );
  }
  onFilterInputDown = __name((event) => {
    if (event.keyCode === 13) {
      this.updateFilters();
    }
  }, "onFilterInputDown");
  startAutoRefresh() {
    if (this._autoRefreshTimer == null) {
      this._autoRefreshTimer = new Timer(WiredRoomLogListView.REFRESH_TIME);
      this._autoRefreshTimer.addEventListener(TimerEvent.TIMER, this.onAutoRefresh);
    }
    this._autoRefreshTimer.start();
  }
  onAutoRefresh = __name((event) => {
    if (!this.autoRefreshCheckbox.isSelected || !this.isShowing()) return;
    let page = this._controller.page;
    if (page != null) {
      this.requestPageWithFilters(page.currentPage, page.logSourceFilter, page.logLevelFilter, page.query ?? "", true);
    }
  }, "onAutoRefresh");
  requestPageWithFilters(pageIndex, logSourceFilter, logLevelFilter, query, isAutoRefresh = false) {
    if (!super.requestPage(pageIndex)) return false;
    let page = this._controller.page;
    return page == null
      ? false
      : (logSourceFilter === WiredRoomLogListView.INT_MAX_VALUE && (logSourceFilter = page.logSourceFilter),
        logLevelFilter === WiredRoomLogListView.INT_MAX_VALUE && (logLevelFilter = page.logLevelFilter),
        query == null && (query = ""),
        this._controller.send(
          new WiredGetRoomLogsComposer(
            pageIndex,
            WiredRoomLogsConfig.PAGE_SIZE,
            logLevelFilter,
            logSourceFilter,
            query,
          ),
          isAutoRefresh,
        ),
        this.onPageLoaded(),
        true);
  }
  onSelectFilter = __name((event) => {
    if (!(this._ignoreDropmenuEvents || this.canRequestNewPage(false))) {
      event.preventWindowOperation();
    }
  }, "onSelectFilter");
  onSelectedFilter = __name((event) => {
    if (!this._ignoreDropmenuEvents) {
      this.updateFilters();
    }
  }, "onSelectedFilter");
  updateFilters(firstAttempt = true) {
    if (!this.canRequestNewPage(false)) {
      if (!firstAttempt) {
        this._autoRefreshTimer?.reset();
        this._autoRefreshTimer?.start();
        globalThis.setTimeout(() => {
          this.updateFilters(false);
        }, WiredRoomLogListView.REQUEST_PAGE_RATELIMIT + 10);
      }
      return;
    }
    this._autoRefreshTimer?.reset();
    this._autoRefreshTimer?.start();
    this.requestPageWithFilters(1, this.sourceOption, this.levelOption, this.filterInput.text);
  }
  set levelOption(level) {
    this._ignoreDropmenuEvents = true;
    this.logLevelMenu.selection = level + 1;
    this._ignoreDropmenuEvents = false;
  }
  get levelOption() {
    return this.logLevelMenu.selection - 1;
  }
  set sourceOption(source) {
    this._ignoreDropmenuEvents = true;
    this.logSourceMenu.selection = source + 1;
    this._ignoreDropmenuEvents = false;
  }
  get sourceOption() {
    return this.logSourceMenu.selection - 1;
  }
  get autoRefreshCheckbox() {
    return this._window.findChildByName("auto_refresh_cbx");
  }
  get logSourceMenu() {
    return this._window.findChildByName("log_source_menu");
  }
  get logLevelMenu() {
    return this._window.findChildByName("log_level_menu");
  }
  get filterInput() {
    return this._window.findChildByName("filter_input");
  }
};
