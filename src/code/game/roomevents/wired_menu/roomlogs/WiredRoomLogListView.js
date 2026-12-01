var WiredRoomLogListView = class WiredRoomLogListView extends PagedTableView {
  constructor(t, r) {
    super(t.assets.getAssetByName("logs_overview_xml"), r, t.localizationManager, false);
    this._controller = t;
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
  displayNewPage(t) {
    if (this._controller.page == null) return;
    let r = this._controller.page;
    if (!t) {
      this.sourceOption = r.logSourceFilter;
      this.levelOption = r.logLevelFilter;
      this.filterInput.text = r.query ?? "";
    }
    this.onPageLoaded();
    let a = [];
    for (let s of r.elements) a.push(new WiredRoomLogListTableObject(this._controller, s));
    this._tableView.setObjects(a);
    if (!t) {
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
    let t = [
      new TableColumn(
        WiredRoomLogListView.LOG_COLUMN_TIMESTAMP,
        this.loc("wiredmenu.logs_overview.col.timestamp"),
        0.2,
      ),
      new TableColumn(WiredRoomLogListView.LOG_COLUMN_SOURCE, this.loc("wiredmenu.logs_overview.col.source"), 0.08),
      new TableColumn(WiredRoomLogListView.LOG_COLUMN_LEVEL, this.loc("wiredmenu.logs_overview.col.level"), 0.08),
      new TableColumn(WiredRoomLogListView.LOG_COLUMN_MESSAGE, this.loc("wiredmenu.logs_overview.col.message"), 0.64),
    ];
    this._tableView.initialize(t, true, true);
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
  requestPage(t) {
    return this.requestPageWithFilters(t, WiredRoomLogListView.INT_MAX_VALUE, WiredRoomLogListView.INT_MAX_VALUE, null);
  }
  onFilterInputDown = __name((t) => {
    if (t.keyCode === 13) {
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
  onAutoRefresh = __name((t) => {
    if (!this.autoRefreshCheckbox.isSelected || !this.isShowing()) return;
    let r = this._controller.page;
    if (r != null) {
      this.requestPageWithFilters(r.currentPage, r.logSourceFilter, r.logLevelFilter, r.query ?? "", true);
    }
  }, "onAutoRefresh");
  requestPageWithFilters(t, r, a, s, o = false) {
    if (!super.requestPage(t)) return false;
    let d = this._controller.page;
    return d == null
      ? false
      : (r === WiredRoomLogListView.INT_MAX_VALUE && (r = d.logSourceFilter),
        a === WiredRoomLogListView.INT_MAX_VALUE && (a = d.logLevelFilter),
        s == null && (s = ""),
        this._controller.send(new WiredGetRoomLogsComposer(t, WiredRoomLogsConfig.PAGE_SIZE, a, r, s), o),
        this.onPageLoaded(),
        true);
  }
  onSelectFilter = __name((t) => {
    if (!(this._ignoreDropmenuEvents || this.canRequestNewPage(false))) {
      t.preventWindowOperation();
    }
  }, "onSelectFilter");
  onSelectedFilter = __name((t) => {
    if (!this._ignoreDropmenuEvents) {
      this.updateFilters();
    }
  }, "onSelectedFilter");
  updateFilters(t = true) {
    if (!this.canRequestNewPage(false)) {
      if (!t) {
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
  set levelOption(t) {
    this._ignoreDropmenuEvents = true;
    this.logLevelMenu.selection = t + 1;
    this._ignoreDropmenuEvents = false;
  }
  get levelOption() {
    return this.logLevelMenu.selection - 1;
  }
  set sourceOption(t) {
    this._ignoreDropmenuEvents = true;
    this.logSourceMenu.selection = t + 1;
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
