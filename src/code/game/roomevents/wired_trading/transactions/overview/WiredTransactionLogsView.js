var WiredTransactionLogsView = class WiredTransactionLogsView {
  constructor(controller, windowManager) {
    this._controller = controller;
    this._windowManager = windowManager;
    this._window = this._windowManager.buildFromXML(
      this._controller.assets.getAssetByName("transaction_overview_xml").content,
      WiredTransactionLogsView.DESKTOP_WINDOW_LAYER,
    );
    this._loadingIcon = new LoadingIcon();
    this.pageNumberInput.restrict = "0-9";
    this.createTransactionTable();
    this.firstPageButton.addEventListener(WindowMouseEvent.CLICK, this.onFirstPageClick);
    this.previousPageButton.addEventListener(WindowMouseEvent.CLICK, this.onPreviousPageClick);
    this.nextPageButton.addEventListener(WindowMouseEvent.CLICK, this.onNextPageClick);
    this.lastPageButton.addEventListener(WindowMouseEvent.CLICK, this.onLastPageClick);
    this.refreshButton.addEventListener(WindowMouseEvent.CLICK, this.onRefreshClick);
    this.pageNumberInput.addEventListener(WindowKeyboardEvent.WINDOW_EVENT_KEY_DOWN, this.onPageInputDown);
    this.pageNumberInput.addEventListener(WindowMouseEvent.CLICK_AWAY, this.onPageInputClickAway);
    this.closeButton.addEventListener(WindowMouseEvent.CLICK, this.onClose);
  }
  static {
    __name(this, "WiredTransactionLogsView");
  }
  static LOG_COLUMN_TYPE = "type";
  static LOG_COLUMN_TIMESTAMP = "timestamp";
  static LOG_COLUMN_USERNAME = "username";
  static LOG_COLUMN_WITHDRAWS = "withdraws";
  static LOG_COLUMN_DEPOSITS = "deposits";
  static LOG_COLUMN_CHESTS = "chests";
  static LOG_COLUMN_DETAILS = "details";
  static DESKTOP_WINDOW_LAYER = 1;
  static REQUEST_SAME_PAGE_TIMEOUT = 2e3;
  static REQUEST_PAGE_RATELIMIT = 280;
  _disposed = false;
  _window;
  _transactionsTableView = null;
  _pendingPageIndex = -1;
  _lastPageRequestTime = 0;
  _loadingIcon;
  get disposed() {
    return this._disposed;
  }
  hide() {
    if (this.isShowing()) {
      let desktop = this._windowManager.getDesktop(WiredTransactionLogsView.DESKTOP_WINDOW_LAYER);
      desktop?.removeChild(this._window);
    }
  }
  show() {
    if (!this.isShowing()) {
      let desktop = this._windowManager.getDesktop(WiredTransactionLogsView.DESKTOP_WINDOW_LAYER);
      if (desktop != null) {
        desktop.addChild(this._window);
        this._window.center();
      }
    }
  }
  isShowing() {
    return this._window.parent != null;
  }
  displayNewPage() {
    if (this._controller.logs == null) return;
    this._loadingIcon.setVisible(this.loadingIconWindow, false);
    let logs = this._controller.logs;
    if (logs.currentPage === this._pendingPageIndex) {
      this._pendingPageIndex = -1;
    }
    this.listTypeValueText.text = this.loc(`wiredchests.logs.type.${logs.logListType}`);
    this.idKeyText.text = this.loc(
      logs.logListType === WiredTransactionLogList.LOG_LIST_TYPE_CHEST
        ? "wiredchests.logs.chest_id"
        : "wiredchests.logs.room_id",
    );
    this.idValueText.text = `${logs.logListId}`;
    let lastPage = this.calculateLastPage();
    RoomEventsUtil.disableSection(this.firstPageButton, logs.currentPage <= 1);
    RoomEventsUtil.disableSection(this.previousPageButton, logs.currentPage <= 1);
    RoomEventsUtil.disableSection(this.nextPageButton, logs.currentPage >= lastPage);
    RoomEventsUtil.disableSection(this.lastPageButton, logs.currentPage >= lastPage);
    let bottomTextParts = this.loc("wiredchests.logs.bottom_text").split("%page%");
    if (bottomTextParts.length === 2) {
      let textStart = bottomTextParts[0];
      let textEnd = bottomTextParts[1];
      this.pageTextStart.text = textStart.replace("%transaction_count%", `${logs.totalLogs}`);
      this.pageTextEnd.text = textEnd.replace("%page_count%", `${lastPage}`);
      this.pageNumberInput.text = `${logs.currentPage}`;
    }
    let tableObjects = [];
    for (let logEntry of logs.logs ?? []) tableObjects.push(new TransactionTableObject(this._controller, logEntry));
    this._transactionsTableView.setObjects(tableObjects);
    this._transactionsTableView.scrollToTop();
    this._window.activate();
  }
  loc(key) {
    return this._controller.localizationManager.getLocalization(key, key);
  }
  dispose() {
    if (!this._disposed) {
      this._loadingIcon?.dispose();
      this._loadingIcon = null;
      this._transactionsTableView?.dispose();
      this._transactionsTableView = null;
      this._window?.dispose();
      this._window = null;
      this._controller = null;
      this._windowManager = null;
      this._disposed = true;
    }
  }
  createTransactionTable() {
    this._transactionsTableView = new TableView(this._windowManager, this.tableView, true, true);
    let columns = [
      new TableColumn(WiredTransactionLogsView.LOG_COLUMN_TYPE, this.loc("wiredchests.logs.col.type"), 0.17),
      new TableColumn(WiredTransactionLogsView.LOG_COLUMN_TIMESTAMP, this.loc("wiredchests.logs.col.timestamp"), 0.15),
      new TableColumn(WiredTransactionLogsView.LOG_COLUMN_USERNAME, this.loc("wiredchests.logs.col.username"), 0.14),
      new TableColumn(WiredTransactionLogsView.LOG_COLUMN_WITHDRAWS, this.loc("wiredchests.logs.col.withdraws"), 0.14),
      new TableColumn(WiredTransactionLogsView.LOG_COLUMN_DEPOSITS, this.loc("wiredchests.logs.col.deposits"), 0.14),
      new TableColumn(WiredTransactionLogsView.LOG_COLUMN_CHESTS, this.loc("wiredchests.logs.col.chests"), 0.12),
      new TableColumn(WiredTransactionLogsView.LOG_COLUMN_DETAILS, this.loc("wiredchests.logs.col.details"), 0.14),
    ];
    this._transactionsTableView.initialize(columns, true, true);
  }
  calculateLastPage() {
    return this._controller.logs == null
      ? 1
      : Math.trunc(Math.max(this._controller.logs.totalLogs - 1, 0) / TransactionConfig.PAGE_SIZE + 1);
  }
  navigateToInputPage() {
    let pageNumber = Number.parseInt(this.pageNumberInput.text || "0", 10);
    let lastPage = this.calculateLastPage();
    if (pageNumber < 1) {
      pageNumber = 1;
      this.pageNumberInput.text = `${pageNumber}`;
    } else {
      if (pageNumber > lastPage) {
        pageNumber = lastPage;
        this.pageNumberInput.text = `${pageNumber}`;
      }
    }
    if (this._controller.logs != null && pageNumber !== this._controller.logs.currentPage) {
      this.requestPage(pageNumber);
    }
  }
  requestPage(pendingPageIndex) {
    let timer = getTimer();
    if (!(
      this._lastPageRequestTime > timer - WiredTransactionLogsView.REQUEST_PAGE_RATELIMIT ||
      (pendingPageIndex === this._pendingPageIndex &&
        this._lastPageRequestTime > timer - WiredTransactionLogsView.REQUEST_SAME_PAGE_TIMEOUT)
    )) {
      this._pendingPageIndex = pendingPageIndex;
      this._lastPageRequestTime = timer;
      if (this._controller.logs.logListType === WiredTransactionLogList.LOG_LIST_TYPE_CHEST) {
        this._controller.send(
          new WiredTransactionGetChestLogsMessageComposer(
            this._controller.logs.logListId,
            TransactionConfig.PAGE_SIZE,
            pendingPageIndex,
          ),
        );
      } else {
        this._controller.send(
          new WiredTransactionGetRoomLogsMessageComposer(TransactionConfig.PAGE_SIZE, pendingPageIndex),
        );
      }
      this._loadingIcon.setVisible(this.loadingIconWindow, true);
    }
  }
  onClose = __name((windowEvent) => {
    this.hide();
  }, "onClose");
  onLastPageClick = __name((windowEvent) => {
    if (this._controller.logs != null) {
      this.requestPage(this.calculateLastPage());
    }
  }, "onLastPageClick");
  onNextPageClick = __name((windowEvent) => {
    if (this._controller.logs != null) {
      this.requestPage(this._controller.logs.currentPage + 1);
    }
  }, "onNextPageClick");
  onPreviousPageClick = __name((windowEvent) => {
    if (this._controller.logs != null) {
      this.requestPage(this._controller.logs.currentPage - 1);
    }
  }, "onPreviousPageClick");
  onFirstPageClick = __name((windowEvent) => {
    if (this._controller.logs != null) {
      this.requestPage(1);
    }
  }, "onFirstPageClick");
  onRefreshClick = __name((windowEvent) => {
    if (this._controller.logs != null) {
      this.requestPage(this._controller.logs.currentPage);
    }
  }, "onRefreshClick");
  onPageInputClickAway = __name((windowEvent) => {
    this.navigateToInputPage();
  }, "onPageInputClickAway");
  onPageInputDown = __name((keyboardEvent) => {
    if (keyboardEvent.keyCode === 13) {
      this.navigateToInputPage();
    }
  }, "onPageInputDown");
  get closeButton() {
    return this._window.findChildByName("header_button_close");
  }
  get listTypeValueText() {
    return this._window.findChildByName("list_type_value");
  }
  get idKeyText() {
    return this._window.findChildByName("id_key");
  }
  get idValueText() {
    return this._window.findChildByName("id_value");
  }
  get refreshButton() {
    return this._window.findChildByName("refresh_btn");
  }
  get loadingIconWindow() {
    return this._window.findChildByName("searching_icon");
  }
  get tableView() {
    return this._window.findChildByName("table_view");
  }
  get firstPageButton() {
    return this._window.findChildByName("first_page_btn");
  }
  get previousPageButton() {
    return this._window.findChildByName("prev_page_btn");
  }
  get nextPageButton() {
    return this._window.findChildByName("next_page_btn");
  }
  get lastPageButton() {
    return this._window.findChildByName("last_page_btn");
  }
  get pageTextStart() {
    return this._window.findChildByName("pagina_text_start");
  }
  get pageNumberInput() {
    return this._window.findChildByName("pagina_number_input");
  }
  get pageTextEnd() {
    return this._window.findChildByName("pagina_text_end");
  }
};
