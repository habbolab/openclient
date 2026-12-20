var VariableManagementOverviewView = class VariableManagementOverviewView extends PagedTableView {
  constructor(controller, windowManagerComponent) {
    super(
      controller.assets.getAssetByName("variables_management_overview_xml"),
      windowManagerComponent,
      controller.localizationManager,
    );
    this._controller = controller;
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
    let page = this._controller.page;
    let variableId = page.variableId;
    let cachedVariableById = this._controller.roomEvents.variablesSynchronizer.getCachedVariableById(variableId);
    if (cachedVariableById == null) return;
    this.variableNameValue.text = cachedVariableById == null ? variableId : cachedVariableById.variableName;
    this.userTypeOption = page.userTypeFilter;
    this.sortTypeOption = page.sortTypFilter;
    this.onPageLoaded();
    let tableObjects = [];
    for (let element of page.elements)
      tableObjects.push(new VariableManagementOverviewTableObject(this._controller, element, cachedVariableById));
    this._tableView.setObjects(tableObjects);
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
    let columns = [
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
    this._tableView.initialize(columns, true, true);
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
  requestPage(pageNumber) {
    return this.requestPageWithFilters(
      pageNumber,
      VariableManagementOverviewView.INT_MAX_VALUE,
      VariableManagementOverviewView.INT_MAX_VALUE,
    );
  }
  requestPageWithFilters(pageNumber, sortType, userType) {
    if (!super.requestPage(pageNumber)) return false;
    let page = this._controller.page;
    return page == null
      ? false
      : (sortType === VariableManagementOverviewView.INT_MAX_VALUE && (sortType = page.sortTypFilter),
        userType === VariableManagementOverviewView.INT_MAX_VALUE && (userType = page.userTypeFilter),
        this._controller.send(
          new WiredGetVariableOwnersPageComposer(
            page.variableId,
            pageNumber,
            VariableManagementConfig.PAGE_SIZE,
            sortType,
            userType,
          ),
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
      if (this.canRequestNewPage(false)) {
        this.requestPageWithFilters(1, this.sortTypeOption, this.userTypeOption);
      }
    }
  }, "onSelectedFilter");
  set sortTypeOption(option) {
    this._ignoreDropmenuEvents = true;
    this.sortTypeMenu.selection = option;
    this._ignoreDropmenuEvents = false;
  }
  get sortTypeOption() {
    return this.sortTypeMenu.selection;
  }
  set userTypeOption(option) {
    let menuSelection = option;
    if (menuSelection === 4) {
      menuSelection = 3;
    } else {
      if (menuSelection !== 1 && menuSelection !== 2) {
        menuSelection = 0;
      }
    }
    this._ignoreDropmenuEvents = true;
    this.userTypeMenu.selection = menuSelection;
    this._ignoreDropmenuEvents = false;
  }
  get userTypeOption() {
    let selection = this.userTypeMenu.selection;
    return selection === 3 ? 4 : selection === 1 || selection === 2 ? selection : -1;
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
