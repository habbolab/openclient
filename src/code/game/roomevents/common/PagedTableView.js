var PagedTableView = class PagedTableView {
  static {
    __name(this, "PagedTableView");
  }
  static DESKTOP_WINDOW_LAYER = 1;
  static REQUEST_SAME_PAGE_TIMEOUT = 2e3;
  _disposed = false;
  _windowManager;
  _localizations;
  _window;
  _tableView = null;
  _pendingPageIndex = -1;
  _lastPageRequestTime = 0;
  _loadingIcon;
  _samePageTimeout = false;
  constructor(soundAsset, windowManager, localizations, samePageTimeout = true) {
    this._samePageTimeout = samePageTimeout;
    this._windowManager = windowManager;
    this._localizations = localizations;
    this._window = this._windowManager.buildFromXML(soundAsset.content, PagedTableView.DESKTOP_WINDOW_LAYER);
    this._loadingIcon = new LoadingIcon();
    this.pageNumberInput.restrict = "0-9";
    this.createTable();
    this.firstPageButton.addEventListener(WindowMouseEvent.CLICK, this.onFirstPageClick);
    this.previousPageButton.addEventListener(WindowMouseEvent.CLICK, this.onPreviousPageClick);
    this.nextPageButton.addEventListener(WindowMouseEvent.CLICK, this.onNextPageClick);
    this.lastPageButton.addEventListener(WindowMouseEvent.CLICK, this.onLastPageClick);
    if (this.refreshButton != null) {
      this.refreshButton.addEventListener(WindowMouseEvent.CLICK, this.onRefreshClick);
    }
    this.pageNumberInput.addEventListener(WindowKeyboardEvent.WINDOW_EVENT_KEY_DOWN, this.onPageInputDown);
    this.pageNumberInput.addEventListener(WindowMouseEvent.CLICK_AWAY, this.onPageInputClickAway);
    this.closeButton.addEventListener(WindowMouseEvent.CLICK, this.onClose);
    this.hide();
  }
  onClose = __name((event) => {
    this.hide();
  }, "onClose");
  hide() {
    if (!this.isShowing()) return;
    let desktop = this._windowManager.getDesktop(PagedTableView.DESKTOP_WINDOW_LAYER);
    desktop?.removeChild(this._window);
  }
  show() {
    if (this.isShowing()) return;
    let desktop = this._windowManager.getDesktop(PagedTableView.DESKTOP_WINDOW_LAYER);
    if (desktop != null) {
      desktop.addChild(this._window);
      this._window.center();
    }
  }
  isShowing() {
    return this._window.parent != null;
  }
  onLastPageClick = __name((event) => {
    let lastPage = this.calculateLastPage();
    if (lastPage !== -1) {
      this.requestPage(lastPage);
    }
  }, "onLastPageClick");
  onNextPageClick = __name((event) => {
    let currentPage = this.currentPage();
    if (currentPage !== -1) {
      this.requestPage(currentPage + 1);
    }
  }, "onNextPageClick");
  onPreviousPageClick = __name((event) => {
    let currentPage = this.currentPage();
    if (currentPage !== -1) {
      this.requestPage(currentPage - 1);
    }
  }, "onPreviousPageClick");
  onFirstPageClick = __name((event) => {
    this.requestPage(1);
  }, "onFirstPageClick");
  onRefreshClick = __name((event) => {
    let currentPage = this.currentPage();
    if (currentPage !== -1) {
      this.requestPage(currentPage);
    }
  }, "onRefreshClick");
  onPageInputClickAway = __name((event) => {
    this.navigateToInputPage();
  }, "onPageInputClickAway");
  onPageInputDown = __name((event) => {
    if (event.keyCode === 13) {
      this.navigateToInputPage();
    }
  }, "onPageInputDown");
  navigateToInputPage() {
    let pageNumber = Number(this.pageNumberInput.text) | 0;
    let lastPage = this.calculateLastPage();
    if (pageNumber < 1) {
      pageNumber = 1;
      this.pageNumberInput.text = String(pageNumber);
    } else {
      if (pageNumber > lastPage) {
        pageNumber = lastPage;
        this.pageNumberInput.text = String(pageNumber);
      }
    }
    let currentPage = this.currentPage();
    if (currentPage !== -1 && pageNumber !== currentPage) {
      this.requestPage(pageNumber);
    }
  }
  canRequestNewPage(isSamePage) {
    let timer = getTimer();
    return !(
      this._lastPageRequestTime > timer - this.requestPageRatelimit() ||
      (this._samePageTimeout &&
        isSamePage &&
        this._lastPageRequestTime > timer - PagedTableView.REQUEST_SAME_PAGE_TIMEOUT)
    );
  }
  loc(key) {
    return this._localizations.getLocalization(key, key);
  }
  onPageRequested() {
    this._loadingIcon?.setVisible(this.loadingIconWindow, true);
  }
  onPageLoaded() {
    this._loadingIcon?.setVisible(this.loadingIconWindow, false);
    let currentPage = this.currentPage();
    if (currentPage === this._pendingPageIndex) {
      this._pendingPageIndex = -1;
    }
    let lastPage = this.calculateLastPage();
    RoomEventsUtil.disableSection(this.firstPageButton, currentPage <= 1);
    RoomEventsUtil.disableSection(this.previousPageButton, currentPage <= 1);
    RoomEventsUtil.disableSection(this.nextPageButton, currentPage >= lastPage);
    RoomEventsUtil.disableSection(this.lastPageButton, currentPage >= lastPage);
    let parts = this.loc(this.pagingTextKey()).split("%page%");
    if (parts.length === 2) {
      let textStart = parts[0];
      let textEnd = parts[1];
      this.pageTextStart.text = textStart.replace("%entries_count%", String(this.totalEntries()));
      this.pageTextEnd.text = textEnd.replace("%page_count%", String(lastPage));
      this.pageNumberInput.text = String(currentPage);
    }
  }
  createTable() {}
  calculateLastPage() {
    return 0;
  }
  currentPage() {
    return 0;
  }
  requestPageRatelimit() {
    return 200;
  }
  pagingTextKey() {
    return "";
  }
  totalEntries() {
    return 0;
  }
  requestPage(pendingPageIndex) {
    let timer = getTimer();
    return this.canRequestNewPage(pendingPageIndex === this._pendingPageIndex)
      ? ((this._pendingPageIndex = pendingPageIndex), (this._lastPageRequestTime = timer), true)
      : false;
  }
  dispose() {
    if (!this._disposed) {
      this._loadingIcon?.dispose();
      this._loadingIcon = null;
      this._tableView?.dispose();
      this._tableView = null;
      this._window.dispose();
      this._window = null;
      this._windowManager = null;
      this._localizations = null;
      this._disposed = true;
    }
  }
  get disposed() {
    return this._disposed;
  }
  get closeButton() {
    return this._window.findChildByName("header_button_close");
  }
  get loadingIconWindow() {
    return this._window.findChildByName("searching_icon");
  }
  get refreshButton() {
    return this._window.findChildByName("refresh_btn");
  }
  get tableViewContainer() {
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
