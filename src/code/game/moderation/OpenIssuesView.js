var OpenIssuesView = class {
  constructor(issueManager, issueBrowser, window) {
    this._issueManager = issueManager;
    this._window = window;
    this._window.visible = false;
    let childByName = this._window.findChildByName("issue_list");
    this._issueListView = new IssueListView(this._issueManager, issueBrowser.assets, childByName);
  }
  static {
    __name(this, "OpenIssuesView");
  }
  _issueListView;
  get view() {
    return this._window;
  }
  set visible(visible) {
    this._window.visible = visible;
  }
  update() {
    this._issueListView.update(this._issueManager.getBundles("issue_bundle_open"));
  }
};
