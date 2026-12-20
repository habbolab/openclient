var WiredMenuChestsTab = class WiredMenuChestsTab extends WiredMenuDefaultTab {
  static {
    __name(this, "WiredMenuChestsTab");
  }
  static POLL_PREVIEW_MS = 2e4;
  static LOCK_TIMEOUT_MS = 500;
  static LOG_COLUMN_TYPE = "type";
  static LOG_COLUMN_USERNAME = "username";
  static LOG_COLUMN_WITHDRAWS = "withdraws";
  static LOG_COLUMN_DEPOSITS = "deposits";
  static TRANSACTIONS_PREVIEW_AMOUNT = 10;
  static TRANSACTIONS_FIRST_PAGE = 1;
  _transactionsTableView;
  _lockTimeoutStart = 0;
  _lockTimeoutActive = false;
  _lastDataRequestTime = 0;
  _roomTransactionLogs = null;
  constructor(wiredMenuController, container) {
    super(wiredMenuController, container);
    this.createTransactionTable();
    this.addMessageEvent(new WiredTransactionLogListMessageEvent((event) => this.onLogListResults(event)));
    this.lockYourChestsButton.addEventListener(WindowMouseEvent.CLICK, this.onLockChestsClick);
    this.unlockYourChestsButton.addEventListener(WindowMouseEvent.CLICK, this.onUnlockChestsClick);
    this.lockAllChestsButton.addEventListener(WindowMouseEvent.CLICK, this.onLockAllChestsClick);
    this.viewInDetailButton.addEventListener(WindowMouseEvent.CLICK, this.onViewInDetailClick);
  }
  startViewing() {
    super.startViewing();
    this.clearData();
    this.updateLoadingState();
    this.requestData();
  }
  permissionsUpdated() {
    this.updateButtonsUI();
  }
  update(deltaTime) {
    if (!this.isViewing) return;
    let timer = getTimer();
    if (this._lastDataRequestTime < timer - WiredMenuChestsTab.POLL_PREVIEW_MS) {
      this.requestData();
    }
    if (
      !this.isLoading &&
      this._lockTimeoutActive &&
      this._lockTimeoutStart < timer - WiredMenuChestsTab.LOCK_TIMEOUT_MS
    ) {
      this._lockTimeoutActive = false;
      this.updateButtonsUI();
    }
  }
  dispose() {
    if (!this.disposed) {
      this._transactionsTableView.dispose();
      this._roomTransactionLogs = null;
      super.dispose();
    }
  }
  isDataReady() {
    return this._roomTransactionLogs != null;
  }
  initializeInterface() {
    this.updateTransactionLogsUI();
    this.updateButtonsUI();
  }
  onLogListResults(wiredTransactionLogListMessageEvent) {
    let logs = wiredTransactionLogListMessageEvent.getParser().logs;
    if (
      logs?.amount === WiredMenuChestsTab.TRANSACTIONS_PREVIEW_AMOUNT &&
      logs.currentPage === WiredMenuChestsTab.TRANSACTIONS_FIRST_PAGE &&
      logs.logListType === WiredTransactionLogList.LOG_LIST_TYPE_ROOM
    ) {
      this._roomTransactionLogs = logs.logs ?? [];
      if (this.isLoading) {
        this.updateLoadingState();
      } else {
        this.updateTransactionLogsUI();
      }
    }
  }
  createTransactionTable() {
    this._transactionsTableView = new TableView(this.controller.windowManager, this.transactionsTableViewContainer);
    let columns = [
      new TableColumn(WiredMenuChestsTab.LOG_COLUMN_TYPE, this.loc("wiredmenu.chests.room_logs.column.type"), 0.28),
      new TableColumn(
        WiredMenuChestsTab.LOG_COLUMN_USERNAME,
        this.loc("wiredmenu.chests.room_logs.column.username"),
        0.24,
      ),
      new TableColumn(
        WiredMenuChestsTab.LOG_COLUMN_WITHDRAWS,
        this.loc("wiredmenu.chests.room_logs.column.withdraws"),
        0.24,
      ),
      new TableColumn(
        WiredMenuChestsTab.LOG_COLUMN_DEPOSITS,
        this.loc("wiredmenu.chests.room_logs.column.deposits"),
        0.24,
      ),
    ];
    this._transactionsTableView.initialize(columns);
  }
  clearData() {
    this._roomTransactionLogs = null;
  }
  updateButtonsUI() {
    RoomEventsUtil.disableSection(
      this.lockYourChestsButton,
      !this.controller.hasWritePermission || this._lockTimeoutActive,
    );
    RoomEventsUtil.disableSection(
      this.unlockYourChestsButton,
      !this.controller.hasWritePermission || this._lockTimeoutActive,
    );
    RoomEventsUtil.disableSection(
      this.lockAllChestsButton,
      !this.controller.isRoomOwnerOrStaff() || this._lockTimeoutActive,
    );
  }
  updateTransactionLogsUI() {
    RoomEventsUtil.disableSection(this.transactionsTableViewContainer, (this._roomTransactionLogs?.length ?? 0) === 0);
    let tableObjects = [];
    for (let transactionInfo of this._roomTransactionLogs ?? [])
      tableObjects.push(new TransactionPreviewTableObject(this, transactionInfo));
    this._transactionsTableView.setObjects(tableObjects);
  }
  requestData() {
    this._lastDataRequestTime = getTimer();
    this.controller.send(
      new WiredTransactionGetRoomLogsMessageComposer(
        WiredMenuChestsTab.TRANSACTIONS_PREVIEW_AMOUNT,
        WiredMenuChestsTab.TRANSACTIONS_FIRST_PAGE,
      ),
    );
  }
  onLockChestsClick = __name((event) => {
    this.controller.send(new LockAllChestsMessageComposer(true, false));
    this.startLockTimeout();
  }, "onLockChestsClick");
  onUnlockChestsClick = __name((event) => {
    this.controller.send(new LockAllChestsMessageComposer(false, false));
    this.startLockTimeout();
  }, "onUnlockChestsClick");
  onLockAllChestsClick = __name((event) => {
    this.controller.roomEvents.windowManager.confirm(
      "${wiredmenu.chests.chest_control.lock_all.warning.title}",
      "${wiredmenu.chests.chest_control.lock_all.warning.desc}",
      0,
      this.onConfirmLockAllChest,
    );
  }, "onLockAllChestsClick");
  onConfirmLockAllChest = __name((alert, event) => {
    alert.dispose();
    if (event.type === WindowEvent.WINDOW_EVENT_OK) {
      this.controller.send(new LockAllChestsMessageComposer(true, true));
      this.startLockTimeout();
    }
  }, "onConfirmLockAllChest");
  startLockTimeout() {
    this._lockTimeoutActive = true;
    this._lockTimeoutStart = getTimer();
    if (!this.isLoading) {
      this.updateButtonsUI();
    }
  }
  onViewInDetailClick = __name((event) => {
    this.controller.send(new WiredTransactionGetRoomLogsMessageComposer(TransactionConfig.PAGE_SIZE, 1));
  }, "onViewInDetailClick");
  get lockYourChestsButton() {
    return this.container.findChildByName("lock_own_button");
  }
  get unlockYourChestsButton() {
    return this.container.findChildByName("unlock_own_button");
  }
  get lockAllChestsButton() {
    return this.container.findChildByName("lock_all_button");
  }
  get transactionsTableViewContainer() {
    return this.container.findChildByName("logs_table_container");
  }
  get viewInDetailButton() {
    return this.container.findChildByName("view_in_detail_button");
  }
};
