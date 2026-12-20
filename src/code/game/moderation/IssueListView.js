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
  update(bundles) {
    if (bundles.length === 0) {
      this._list.destroyListItems();
      return;
    }
    bundles.sort((bundleA, bundleB) =>
      bundleA.highestPriority !== bundleB.highestPriority
        ? bundleA.highestPriority - bundleB.highestPriority
        : bundleA.issueAgeInMilliseconds - bundleB.issueAgeInMilliseconds,
    );
    let numListItems = this._list.numListItems;
    let itemCount = bundles.length;
    if (itemCount > this._issueListLimit) {
      itemCount = this._issueListLimit;
    }
    if (numListItems < itemCount)
      for (let i = 0; i < itemCount - numListItems; i++) this._list.addListItem(this._listItemTemplate.clone());
    else if (numListItems > itemCount)
      for (let i = 0; i < numListItems - itemCount; i++) this._list.removeListItemAt(0)?.dispose();
    let position = 1;
    let timer = getTimer();
    for (let bundle of bundles) {
      if (position > this._issueListLimit) break;
      let listItem = this._list.getListItemAt(position - 1);
      let highestPriorityIssue = bundle.getHighestPriorityIssue();
      if (listItem == null || highestPriorityIssue == null) return;
      listItem.width = this._list.width;
      listItem.color = position++ % 2 ? 4289914618 : 4294967295;
      this.setCaption(listItem, "score", `${bundle.highestPriority}`);
      this.setCaption(listItem, "source", IssueCategoryNames.getSourceName(highestPriorityIssue.categoryId));
      this.setCaption(
        listItem,
        "category",
        IssueCategoryNames.getCategoryName(highestPriorityIssue.reportedCategoryId),
      );
      this.setCaption(
        listItem,
        "target_name",
        highestPriorityIssue.reportedUserId !== 0 ? (highestPriorityIssue.reportedUserName ?? "") : "",
      );
      this.setCaption(listItem, "time", bundle.getOpenTime(timer));
      this.setCaption(listItem, "msgs", `${bundle.getMessageCount()}`);
      this.setCaption(listItem, "picker", bundle.pickerName);
      this.setTargetIcon(listItem, highestPriorityIssue);
      this.bindButton(listItem, "pick_button", bundle.id, this.onPick);
      this.bindButton(listItem, "handle_button", bundle.id, this.onHandle);
      this.bindButton(listItem, "release_button", bundle.id, this.onRelease);
    }
  }
  setCaption(listItem, childName, caption) {
    let childByName = listItem.findChildByName(childName);
    if (childByName) {
      childByName.caption = caption;
    }
  }
  setTargetIcon(listItem, issue) {
    let childByName = listItem.findChildByName("target_icon");
    if (childByName == null) return;
    let assetName = issue.reportedUserId ? "user_icon_png" : "room_icon_png";
    let content = this._assets.getAssetByName(assetName)?.content;
    if (content != null && typeof content.clone == "function") {
      childByName.bitmap = content.clone();
    } else {
      childByName.bitmap = null;
    }
  }
  bindButton(listItem, buttonName, bundleId, listener) {
    let childByName = listItem.findChildByName(buttonName);
    if (childByName != null) {
      childByName.id = bundleId;
      childByName.removeEventListener(WindowMouseEvent.CLICK, listener);
      childByName.addEventListener(WindowMouseEvent.CLICK, listener);
    }
  }
  onPick = __name((event) => {
    if (event.window != null) {
      this._issueManager.pickBundle(event.window.id, "pick button");
    }
  }, "onPick");
  onHandle = __name((event) => {
    if (event.window != null) {
      this._issueManager.handleBundle(event.window.id);
    }
  }, "onHandle");
  onRelease = __name((event) => {
    if (event.window != null) {
      this._issueManager.releaseBundle(event.window.id);
    }
  }, "onRelease");
};
