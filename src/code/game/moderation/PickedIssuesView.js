var PickedIssuesView = class {
  constructor(e, t, r) {
    this._issueManager = e;
    this._window = r;
    this._window.visible = false;
    let a = this._window.findChildByName("issue_list");
    this._issueListView = new IssueListView(this._issueManager, t.assets, a);
  }
  static {
    __name(this, "PickedIssuesView");
  }
  _issueListView;
  get view() {
    return this._window;
  }
  set visible(e) {
    this._window.visible = e;
  }
  update() {
    this._issueListView.update(this._issueManager.getBundles("issue_bundle_picked"));
  }
};
