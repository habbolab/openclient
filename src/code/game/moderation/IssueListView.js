var IssueListView = class {
  constructor(issueManager, assets, list) {
    this._issueManager = issueManager;
    this._assets = assets;
    this._list = list;
    this._listItemTemplate = this._list.getListItemAt(0);
    this._list.removeListItems();
    this._issueListLimit = this._issueManager.issueListLimit;
  }
  static {
    __name(this, "IssueListView");
  }
  _listItemTemplate;
  _issueListLimit;
  update(e) {
    if (e.length === 0) {
      this._list.destroyListItems();
      return;
    }
    e.sort((o, d) =>
      o.highestPriority !== d.highestPriority
        ? o.highestPriority - d.highestPriority
        : o.issueAgeInMilliseconds - d.issueAgeInMilliseconds,
    );
    let numListItems = this._list.numListItems;
    let r = e.length;
    if (r > this._issueListLimit) {
      r = this._issueListLimit;
    }
    if (numListItems < r)
      for (let i = 0; i < r - numListItems; i++) this._list.addListItem(this._listItemTemplate.clone());
    else if (numListItems > r) for (let i = 0; i < numListItems - r; i++) this._list.removeListItemAt(0)?.dispose();
    let a = 1;
    let timer = getTimer();
    for (let o of e) {
      if (a > this._issueListLimit) break;
      let d = this._list.getListItemAt(a - 1);
      let highestPriorityIssue = o.getHighestPriorityIssue();
      if (d == null || highestPriorityIssue == null) return;
      d.width = this._list.width;
      d.color = a++ % 2 ? 4289914618 : 4294967295;
      this.setCaption(d, "score", `${o.highestPriority}`);
      this.setCaption(d, "source", IssueCategoryNames.getSourceName(highestPriorityIssue.categoryId));
      this.setCaption(d, "category", IssueCategoryNames.getCategoryName(highestPriorityIssue.reportedCategoryId));
      this.setCaption(
        d,
        "target_name",
        highestPriorityIssue.reportedUserId !== 0 ? (highestPriorityIssue.reportedUserName ?? "") : "",
      );
      this.setCaption(d, "time", o.getOpenTime(timer));
      this.setCaption(d, "msgs", `${o.getMessageCount()}`);
      this.setCaption(d, "picker", o.pickerName);
      this.setTargetIcon(d, highestPriorityIssue);
      this.bindButton(d, "pick_button", o.id, this.onPick);
      this.bindButton(d, "handle_button", o.id, this.onHandle);
      this.bindButton(d, "release_button", o.id, this.onRelease);
    }
  }
  setCaption(e, t, r) {
    let childByName = e.findChildByName(t);
    if (childByName) {
      childByName.caption = r;
    }
  }
  setTargetIcon(e, t) {
    let childByName = e.findChildByName("target_icon");
    if (childByName == null) return;
    let a = t.reportedUserId ? "user_icon_png" : "room_icon_png";
    let content = this._assets.getAssetByName(a)?.content;
    if (content != null && typeof content.clone == "function") {
      childByName.bitmap = content.clone();
    } else {
      childByName.bitmap = null;
    }
  }
  bindButton(e, t, r, a) {
    let childByName = e.findChildByName(t);
    if (childByName != null) {
      childByName.id = r;
      childByName.removeEventListener(WindowMouseEvent.CLICK, a);
      childByName.addEventListener(WindowMouseEvent.CLICK, a);
    }
  }
  onPick = __name((e) => {
    if (e.window != null) {
      this._issueManager.pickBundle(e.window.id, "pick button");
    }
  }, "onPick");
  onHandle = __name((e) => {
    if (e.window != null) {
      this._issueManager.handleBundle(e.window.id);
    }
  }, "onHandle");
  onRelease = __name((e) => {
    if (e.window != null) {
      this._issueManager.releaseBundle(e.window.id);
    }
  }, "onRelease");
};
