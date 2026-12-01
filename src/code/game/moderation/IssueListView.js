var IssueListView = class {
  constructor(e, t, r) {
    this._issueManager = e;
    this._assets = t;
    this._list = r;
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
    let t = this._list.numListItems;
    let r = e.length;
    if (r > this._issueListLimit) {
      r = this._issueListLimit;
    }
    if (t < r) for (let o = 0; o < r - t; o++) this._list.addListItem(this._listItemTemplate.clone());
    else if (t > r) for (let o = 0; o < t - r; o++) this._list.removeListItemAt(0)?.dispose();
    let a = 1;
    let s = getTimer();
    for (let o of e) {
      if (a > this._issueListLimit) break;
      let d = this._list.getListItemAt(a - 1);
      let c = o.getHighestPriorityIssue();
      if (d == null || c == null) return;
      d.width = this._list.width;
      d.color = a++ % 2 ? 4289914618 : 4294967295;
      this.setCaption(d, "score", `${o.highestPriority}`);
      this.setCaption(d, "source", IssueCategoryNames.getSourceName(c.categoryId));
      this.setCaption(d, "category", IssueCategoryNames.getCategoryName(c.reportedCategoryId));
      this.setCaption(d, "target_name", c.reportedUserId !== 0 ? (c.reportedUserName ?? "") : "");
      this.setCaption(d, "time", o.getOpenTime(s));
      this.setCaption(d, "msgs", `${o.getMessageCount()}`);
      this.setCaption(d, "picker", o.pickerName);
      this.setTargetIcon(d, c);
      this.bindButton(d, "pick_button", o.id, this.onPick);
      this.bindButton(d, "handle_button", o.id, this.onHandle);
      this.bindButton(d, "release_button", o.id, this.onRelease);
    }
  }
  setCaption(e, t, r) {
    let a = e.findChildByName(t);
    if (a) {
      a.caption = r;
    }
  }
  setTargetIcon(e, t) {
    let r = e.findChildByName("target_icon");
    if (r == null) return;
    let a = t.reportedUserId ? "user_icon_png" : "room_icon_png";
    let o = this._assets.getAssetByName(a)?.content;
    if (o != null && typeof o.clone == "function") {
      r.bitmap = o.clone();
    } else {
      r.bitmap = null;
    }
  }
  bindButton(e, t, r, a) {
    let s = e.findChildByName(t);
    if (s != null) {
      s.id = r;
      s.removeEventListener(WindowMouseEvent.CLICK, a);
      s.addEventListener(WindowMouseEvent.CLICK, a);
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
