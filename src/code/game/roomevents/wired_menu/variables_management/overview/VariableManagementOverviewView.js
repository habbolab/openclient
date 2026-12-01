var VariableManagementOverviewView = class VariableManagementOverviewView extends PagedTableView {
  constructor(t, r) {
    super(t.assets.getAssetByName("variables_management_overview_xml"), r, t.localizationManager);
    this._controller = t;
    this.userTypeMenu.addEventListener(WindowEvent.WINDOW_EVENT_SELECT, this.onSelectFilter);
    this.sortTypeMenu.addEventListener(WindowEvent.WINDOW_EVENT_SELECT, this.onSelectFilter);
    this.userTypeMenu.addEventListener(WindowEvent.WINDOW_EVENT_SELECTED, this.onSelectedFilter);
    this.sortTypeMenu.addEventListener(WindowEvent.WINDOW_EVENT_SELECTED, this.onSelectedFilter);
  }
  static {
    __name(this, "VariableManagementOverviewView");
  }
  static REQUEST_PAGE_RATELIMIT = 280;
  static LOG_COLUMN_USERTYPE = "usertype";
  static LOG_COLUMN_NAME = "name";
  static LOG_COLUMN_CREATION_TIME = "creation_time";
  static LOG_COLUMN_LAST_UPDATE_TIME = "last_update_time";
  static LOG_COLUMN_VALUE = "value";
  static LOG_COLUMN_MANAGE = "manage";
  static INT_MAX_VALUE = 2147483647;
  _ignoreDropmenuEvents = false;
  displayNewPage() {
    if (this._controller.page == null) return;
    let t = this._controller.page;
    let r = t.variableId;
    let a = this._controller.roomEvents.variablesSynchronizer.getCachedVariableById(r);
    if (a == null) return;
    this.variableNameValue.text = a == null ? r : a.variableName;
    this.userTypeOption = t.userTypeFilter;
    this.sortTypeOption = t.sortTypFilter;
    this.onPageLoaded();
    let s = [];
    for (let o of t.elements) s.push(new VariableManagementOverviewTableObject(this._controller, o, a));
    this._tableView.setObjects(s);
    this._tableView.scrollToTop();
    this._window.activate();
  }
  dispose() {
    if (!this.disposed) {
      this.userTypeMenu.removeEventListener(WindowEvent.WINDOW_EVENT_SELECT, this.onSelectFilter);
      this.sortTypeMenu.removeEventListener(WindowEvent.WINDOW_EVENT_SELECT, this.onSelectFilter);
      this.userTypeMenu.removeEventListener(WindowEvent.WINDOW_EVENT_SELECTED, this.onSelectedFilter);
      this.sortTypeMenu.removeEventListener(WindowEvent.WINDOW_EVENT_SELECTED, this.onSelectedFilter);
      super.dispose();
      this._controller = null;
    }
  }
  createTable() {
    this._tableView = new TableView(this._windowManager, this.tableViewContainer, true);
    let t = [
      new TableColumn(
        VariableManagementOverviewView.LOG_COLUMN_USERTYPE,
        this.loc("wiredmenu.variable_management.col.usertype"),
        0.1,
      ),
      new TableColumn(
        VariableManagementOverviewView.LOG_COLUMN_NAME,
        this.loc("wiredmenu.variable_management.col.name"),
        0.18,
      ),
      new TableColumn(
        VariableManagementOverviewView.LOG_COLUMN_CREATION_TIME,
        this.loc("wiredmenu.variable_management.col.creation_time"),
        0.21,
      ),
      new TableColumn(
        VariableManagementOverviewView.LOG_COLUMN_LAST_UPDATE_TIME,
        this.loc("wiredmenu.variable_management.col.last_update_time"),
        0.21,
      ),
      new TableColumn(
        VariableManagementOverviewView.LOG_COLUMN_VALUE,
        this.loc("wiredmenu.variable_management.col.value"),
        0.18,
      ),
      new TableColumn(
        VariableManagementOverviewView.LOG_COLUMN_MANAGE,
        this.loc("wiredmenu.variable_management.col.manage"),
        0.12,
      ),
    ];
    this._tableView.initialize(t, true, true);
  }
  calculateLastPage() {
    return this._controller.page == null
      ? -1
      : Math.trunc(Math.max(this._controller.page.totalEntries - 1, 0) / VariableManagementConfig.PAGE_SIZE + 1);
  }
  currentPage() {
    return this._controller.page?.currentPage ?? -1;
  }
  requestPageRatelimit() {
    return VariableManagementOverviewView.REQUEST_PAGE_RATELIMIT;
  }
  pagingTextKey() {
    return "wiredmenu.variable_management.bottom_text";
  }
  totalEntries() {
    return this._controller.page?.totalEntries ?? -1;
  }
  requestPage(t) {
    return this.requestPageWithFilters(
      t,
      VariableManagementOverviewView.INT_MAX_VALUE,
      VariableManagementOverviewView.INT_MAX_VALUE,
    );
  }
  requestPageWithFilters(t, r, a) {
    if (!super.requestPage(t)) return false;
    let s = this._controller.page;
    return s == null
      ? false
      : (r === VariableManagementOverviewView.INT_MAX_VALUE && (r = s.sortTypFilter),
        a === VariableManagementOverviewView.INT_MAX_VALUE && (a = s.userTypeFilter),
        this._controller.send(
          new WiredGetVariableOwnersPageComposer(s.variableId, t, VariableManagementConfig.PAGE_SIZE, r, a),
        ),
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
      if (this.canRequestNewPage(false)) {
        this.requestPageWithFilters(1, this.sortTypeOption, this.userTypeOption);
      }
    }
  }, "onSelectedFilter");
  set sortTypeOption(t) {
    this._ignoreDropmenuEvents = true;
    this.sortTypeMenu.selection = t;
    this._ignoreDropmenuEvents = false;
  }
  get sortTypeOption() {
    return this.sortTypeMenu.selection;
  }
  set userTypeOption(t) {
    let r = t;
    if (r === 4) {
      r = 3;
    } else {
      if (r !== 1 && r !== 2) {
        r = 0;
      }
    }
    this._ignoreDropmenuEvents = true;
    this.userTypeMenu.selection = r;
    this._ignoreDropmenuEvents = false;
  }
  get userTypeOption() {
    let t = this.userTypeMenu.selection;
    return t === 3 ? 4 : t === 1 || t === 2 ? t : -1;
  }
  get variableNameValue() {
    return this._window.findChildByName("variable_name_value");
  }
  get userTypeMenu() {
    return this._window.findChildByName("user_type_menu");
  }
  get sortTypeMenu() {
    return this._window.findChildByName("sort_type_menu");
  }
};
