var MyIssuesView = class {
  constructor(e, t, r) {
    this._issueManager = e;
    this._window = r;
    this._window.visible = false;
    let a = this._window.findChildByName("issue_list");
    this._issueListView = new IssueListView(this._issueManager, t.assets, a);
    this._window.findChildByName("release_all")?.addEventListener(WindowMouseEvent.CLICK, this.onReturnAll);
  }
  static {
    __name(this, "MyIssuesView");
  }
  _issueListView;
  get view() {
    return this._window;
  }
  set visible(e) {
    this._window.visible = e;
  }
  update() {
    this._issueListView.update(this._issueManager.getBundles("issue_bundle_my"));
  }
  onReturnAll = __name(() => {
    this._issueManager.releaseAll();
  }, "onReturnAll");
};
