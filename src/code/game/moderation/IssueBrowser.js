var IssueBrowser = class IssueBrowser {
  constructor(issueManager, windowManager, assets) {
    this._issueManager = issueManager;
    this._windowManager = windowManager;
    this._assets = assets;
  }
  static {
    __name(this, "IssueBrowser");
  }
  static MY_ISSUES = "my_issues";
  static OPEN_ISSUES = "open_issues";
  static PICKED_ISSUES = "picked_issues";
  _window = null;
  _tabContext = null;
  _activeIssueView = null;
  _myIssuesView = null;
  _openIssuesView = null;
  _pickedIssuesView = null;
  get assets() {
    return this._assets;
  }
  show() {
    if (this._window == null) {
      this.createMainFrame();
    }
    if (this._window) {
      this._window.visible = true;
    }
    this._window?.activate();
    this.update();
  }
  isOpen() {
    return this._window != null && this._window.visible;
  }
  update() {
    if (!(this._window == null || !this._window.visible || this._activeIssueView == null)) {
      this._activeIssueView.update();
    }
  }
  createWindow(assetName) {
    let assetByName = this._assets.getAssetByName(assetName);
    return assetByName == null || assetByName.content == null
      ? null
      : this._windowManager.buildFromXML(assetByName.content);
  }
  createMainFrame() {
    if (this._window == null) {
      this._window = this.createWindow("issue_browser_xml");
      if (this._window == null) return;
      let desktop = this._window.desktop;
      this._window.x = desktop.width / 2 - this._window.width / 2;
      this._window.y = desktop.height / 2 - this._window.height / 2;
      this._window.findChildByTag("close")?.addEventListener(WindowMouseEvent.CLICK, this.onClose);
      this._window.findChildByName("auto_pick")?.addEventListener(WindowMouseEvent.CLICK, this.onAutoPick);
      this._tabContext = this._window.findChildByName("tab_context");
      for (let i = 0; i < (this._tabContext?.numTabItems ?? 0); i++)
        this._tabContext?.getTabItemAt(i)?.addEventListener(WindowEvent.WINDOW_EVENT_SELECTED, this.onTabSelected);
      this._myIssuesView = new MyIssuesView(
        this._issueManager,
        this,
        this._window.findChildByName("my_issues_prototype"),
      );
      this._openIssuesView = new OpenIssuesView(
        this._issueManager,
        this,
        this._window.findChildByName("open_issues_prototype"),
      );
      this._pickedIssuesView = new PickedIssuesView(
        this._issueManager,
        this,
        this._window.findChildByName("picked_issues_prototype"),
      );
    }
    this._tabContext = this._window.findChildByName("tab_context");
    if (this._tabContext == null || this._tabContext.container == null || this._tabContext.selector == null) return;
    let selectableByName = this._tabContext.selector.getSelectableByName(IssueBrowser.OPEN_ISSUES);
    if (selectableByName) {
      this._tabContext.selector.setSelected(selectableByName);
    }
    this.selectView(IssueBrowser.OPEN_ISSUES);
  }
  selectView(viewName) {
    let view = this.getView(viewName);
    if (this._activeIssueView !== view) {
      if (this._activeIssueView != null) {
        this._activeIssueView.visible = false;
      }
      this._activeIssueView = view;
      !(this._activeIssueView == null || this._tabContext?.container == null) &&
        ((this._activeIssueView.view.width = this._tabContext.container.width),
        (this._activeIssueView.view.height = this._tabContext.container.height),
        (this._activeIssueView.visible = true),
        this._activeIssueView.update());
    }
  }
  getView(viewName) {
    switch (viewName) {
      case IssueBrowser.MY_ISSUES:
        return this._myIssuesView;
      case IssueBrowser.OPEN_ISSUES:
        return this._openIssuesView;
      case IssueBrowser.PICKED_ISSUES:
        return this._pickedIssuesView;
      default:
        return null;
    }
  }
  onTabSelected = __name((event) => {
    if (event.window != null) {
      this.selectView(event.window.name);
    }
  }, "onTabSelected");
  onClose = __name(() => {
    if (this._window) {
      this._window.visible = false;
    }
  }, "onClose");
  onAutoPick = __name(() => {
    this._issueManager.autoPick("issue browser pick next");
  }, "onAutoPick");
};
