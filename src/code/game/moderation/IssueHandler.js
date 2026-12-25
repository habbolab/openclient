var IssueHandler = class IssueHandler {
  constructor(
    moderationManager,
    issueBundle,
    cfhCategories,
    savedWindowX,
    savedWindowY,
    lastWindowWidth,
    savedWindowHeight,
  ) {
    this._moderationManager = moderationManager;
    this._issueBundle = issueBundle;
    this._cfhCategories = cfhCategories;
    this._savedWindowX = savedWindowX;
    this._savedWindowY = savedWindowY;
    this._lastWindowWidth = lastWindowWidth;
    this._savedWindowHeight = savedWindowHeight;
  }
  static {
    __name(this, "IssueHandler");
  }
  static USELESS_REPORTS_TOPIC_ID = 27;
  static AUTO_TOPIC_ID = 28;
  static DEFAULT_TOPIC_ID = 1;
  static AUTO_TRIGGERED_CATEGORY_ID = 3;
  _handledIssue = null;
  _window = null;
  _topicIds = [];
  _topicDropdown = null;
  _callerUserInfo = null;
  _reportedUserInfo = null;
  _disposed = false;
  _defaultTopicIndex = 0;
  _chatlogCtrl = null;
  _chatFrame = null;
  _chatList = null;
  _actionCount = 0;
  _lastWindowPreferencesSentTime = getTimer();
  _issueItemTemplate = null;
  _msgItemTemplate = null;
  getType() {
    return WindowTracker.TYPE_ISSUEHANDLER;
  }
  getId() {
    return `${this._issueBundle.id}`;
  }
  getFrame() {
    return this._window;
  }
  get disposed() {
    return this._disposed;
  }
  get callerUserInfo() {
    return this._callerUserInfo;
  }
  get reportedUserInfo() {
    return this._reportedUserInfo;
  }
  show() {
    if (
      this._window != null ||
      ((this._window = this._moderationManager.getXmlWindow("issue_handler")), this._window == null)
    )
      return;
    let issuesItemList = this._window.findChildByName("issues_item_list");
    this._issueItemTemplate = issuesItemList?.getListItemAt(0);
    issuesItemList?.removeListItems();
    let messageItemList = this._window.findChildByName("msg_item_list");
    this._msgItemTemplate = messageItemList?.getListItemAt(0);
    messageItemList?.removeListItems();
    this._window.findChildByTag("close")?.addEventListener(WindowMouseEvent.CLICK, this.onClose);
    let issueContainer = this._window.findChildByName("issue_cont");
    if (issueContainer != null) {
      issueContainer.addEventListener(WindowEvent.WINDOW_EVENT_RELOCATED, this.onWindowRelocatedOrResized);
      issueContainer.addEventListener(WindowEvent.WINDOW_EVENT_RESIZED, this.onWindowRelocatedOrResized);
      this._moderationManager.registerUpdateReceiver(this, 1e3);
    }
    this._lastWindowPreferencesSentTime = getTimer();
    this.setProc("close_useless", this.onCloseUseless);
    this.setProc("close_sanction", this.onCloseSanction);
    this.setProc("close_resolved", this.onCloseResolved);
    this.setProc("release", this.onRelease);
    this._window.findChildByName("move_to_player_support")?.disable();
    this._moderationManager.issueManager.requestSanctionData(this._issueBundle.id, -1);
    this.initializeTopicDropdown();
    this._handledIssue = this._issueBundle.getHighestPriorityIssue();
    if (this._handledIssue == null) return;
    this._callerUserInfo = new UserInfoCtrl(this._window, this._moderationManager, this._handledIssue, this);
    this._reportedUserInfo = new UserInfoCtrl(this._window, this._moderationManager, this._handledIssue, this);
    this._callerUserInfo.load(this._window.findChildByName("caller_user_info"), this._handledIssue.reporterUserId);
    if (
      this._handledIssue.categoryId === IssueHandler.AUTO_TRIGGERED_CATEGORY_ID &&
      this._handledIssue.reportedCategoryId === IssueHandler.AUTO_TOPIC_ID &&
      this._topicDropdown != null
    ) {
      this._topicDropdown.selection = this._defaultTopicIndex;
      this._moderationManager.issueManager.requestSanctionData(this._issueBundle.id, IssueHandler.DEFAULT_TOPIC_ID);
    }
    let reportedUserInfoWindow = this._window.findChildByName("reported_user_info");
    if (this._issueBundle.reportedUserId > 0)
      this._reportedUserInfo.load(reportedUserInfoWindow, this._issueBundle.reportedUserId);
    else {
      let issueContainer = this._window.findChildByName("issue_cont");
      let reportedUserInfoCaption = this._window.findChildByName("reported_user_info_caption");
      if (reportedUserInfoCaption != null) {
        issueContainer?.removeListItem(reportedUserInfoCaption);
      }
      if (reportedUserInfoWindow != null) {
        issueContainer?.removeListItem(reportedUserInfoWindow);
      }
    }
    this._window.findChildByName("handle_next_checkbox")?.select();
    this._chatFrame = this._window.findChildByName("chat_cont");
    this._chatList = this._chatFrame?.findChildByName("evidence_list");
    this._chatlogCtrl = new ChatlogCtrl(
      new GetCfhChatlogMessageComposer(this._handledIssue.issueId),
      this._moderationManager,
      WindowTracker.TYPE_CFHCHATLOG,
      this._handledIssue.issueId,
      this._handledIssue,
      this._chatFrame,
      this._chatList,
      true,
    );
    this._chatlogCtrl.show();
    this.updateIssueList();
    this.updateMessages();
  }
  dispose() {
    if (!this._disposed) {
      this._disposed = true;
      this._window?.dispose();
      this._window = null;
      this._callerUserInfo?.dispose();
      this._callerUserInfo = null;
      this._reportedUserInfo?.dispose();
      this._reportedUserInfo = null;
      this._chatlogCtrl?.dispose();
      this._chatlogCtrl = null;
      this._issueItemTemplate?.dispose();
      this._issueItemTemplate = null;
      this._msgItemTemplate?.dispose();
      this._msgItemTemplate = null;
      this._moderationManager.removeUpdateReceiver(this);
    }
  }
  update(unused) {
    let timer = getTimer();
    if (this.windowDimensionsChanged() && timer - this._lastWindowPreferencesSentTime > 5e3) {
      this.sendWindowPreferences();
    }
  }
  updateIssuesAndMessages() {
    this.updateIssueList();
    this.updateMessages();
  }
  showDefaultSanction(userId, caption) {
    if (this._window == null || userId !== this._issueBundle.reportedUserId) return;
    let sanctionLabel = this._window.findChildByName("sanction_label");
    if (sanctionLabel != null) {
      sanctionLabel.caption = caption;
    }
  }
  trackAction(action) {
    if (!this._moderationManager.disposed) {
      this._actionCount++;
      this._moderationManager.trackGoogle(`issueHandler_${action}`);
    }
  }
  sendWindowPreferences() {
    if (this._window != null) {
      this._savedWindowX = this._window.x;
      this._savedWindowY = this._window.y;
      this._lastWindowWidth = this._window.width;
      this._savedWindowHeight = this._window.height;
      this._moderationManager.issueManager.setToolPreferences(
        this._savedWindowX,
        this._savedWindowY,
        this._lastWindowWidth,
        this._savedWindowHeight,
      );
      this._moderationManager.connection?.send(
        new ModToolPreferencesComposer(
          this._savedWindowX,
          this._savedWindowY,
          this._lastWindowWidth,
          this._savedWindowHeight,
        ),
      );
    }
  }
  windowDimensionsChanged() {
    return this._window == null
      ? false
      : this._savedWindowX !== this._window.x ||
          this._savedWindowY !== this._window.y ||
          this._lastWindowWidth !== this._window.width ||
          this._savedWindowHeight !== this._window.height;
  }
  updateIssueList() {
    if (this._window == null) return;
    let issuesItemList = this._window.findChildByName("issues_item_list");
    if (issuesItemList == null || this._issueItemTemplate == null) return;
    let issues = this._issueBundle.issues;
    let numListItems = issuesItemList.numListItems;
    let length = issues.length;
    if (numListItems < length) {
      let newListItem = this._issueItemTemplate.clone();
      issuesItemList.addListItem(newListItem);
      for (let i = 1; i < length - numListItems; i++) {
        newListItem = newListItem.clone();
        issuesItemList.addListItem(newListItem);
      }
    } else if (numListItems > length)
      for (let i = 0; i < numListItems - length; i++) issuesItemList.removeListItemAt(0)?.dispose();
    let issueId = this._issueBundle.getHighestPriorityIssue()?.issueId ?? 0;
    let timer = getTimer();
    let index = 0;
    for (let issue of issues) {
      let listItem = issuesItemList.getListItemAt(index);
      if (listItem == null) continue;
      listItem.background = index % 2 === 0;
      listItem.id = issue.issueId;
      listItem.removeEventListener(WindowMouseEvent.CLICK, this.onIssueClicked);
      listItem.addEventListener(WindowMouseEvent.CLICK, this.onIssueClicked);
      this.setCaption(listItem.findChildByName("reporter"), issue.reporterUserName ?? "");
      this.setCaption(listItem.findChildByName("type"), IssueCategoryNames.getSourceName(issue.categoryId));
      this.setCaption(
        listItem.findChildByName("category"),
        IssueCategoryNames.getCategoryName(issue.reportedCategoryId) ?? "",
      );
      this.setCaption(listItem.findChildByName("time_open"), issue.getOpenTime(timer));
      let fontFace = issue.issueId === issueId && length > 1 ? "Volter Bold" : "Volter";
      let category = listItem.findChildByName("category");
      if (category != null) {
        category.fontFace = fontFace;
      }
      index++;
    }
  }
  updateMessages() {
    if (this._window == null) return;
    let messageItemList = this._window.findChildByName("msg_item_list");
    if (messageItemList == null || this._msgItemTemplate == null) return;
    let issues = this._issueBundle.issues;
    let numListItems = messageItemList.numListItems;
    let length = issues.length;
    if (numListItems < length) {
      let newListItem = this._msgItemTemplate.clone();
      newListItem.selectable = true;
      newListItem.editable = false;
      messageItemList.addListItem(newListItem);
      for (let i = 1; i < length - numListItems; i++) {
        newListItem = newListItem.clone();
        messageItemList.addListItem(newListItem);
      }
    } else if (numListItems > length)
      for (let i = 0; i < numListItems - length; i++) messageItemList.removeListItemAt(0)?.dispose();
    let index = 0;
    for (let issue of issues) {
      let listItem = messageItemList.getListItemAt(index);
      if (listItem != null) {
        listItem.width = messageItemList.width;
        listItem.background = index % 2 === 0;
        listItem.caption = `${issue.reporterUserName}: ${issue.message}`;
        listItem.height = listItem.textHeight + 10;
      }
      index++;
    }
  }
  initializeTopicDropdown() {
    this._topicDropdown = this._window?.findChildByName("cfh_topics");
    if (this._topicDropdown == null) return;
    let reportedCategoryId = this._issueBundle.getHighestPriorityIssue()?.reportedCategoryId ?? 0;
    if (reportedCategoryId === IssueHandler.USELESS_REPORTS_TOPIC_ID) {
      this._topicDropdown.disable();
      return;
    }
    let topicLabels = [];
    this._topicIds = [];
    let reportedTopicIndex = -1;
    let topicIndex = 0;
    for (let category of this._cfhCategories)
      for (let topic of category.topics ?? []) {
        topicLabels[topicIndex] = `\${help.cfh.topic.${topic.id}}`;
        this._topicIds[topicIndex] = topic.id;
        if (topic.id === IssueHandler.DEFAULT_TOPIC_ID) {
          this._defaultTopicIndex = topicIndex;
        }
        if (topic.id === reportedCategoryId) {
          reportedTopicIndex = topicIndex;
        }
        topicIndex++;
      }
    this._topicDropdown.populate(topicLabels);
    if (reportedTopicIndex >= 0) {
      this._topicDropdown.selection = reportedTopicIndex;
    }
    this._topicDropdown.addEventListener(WindowEvent.WINDOW_EVENT_SELECTED, this.refreshSanctionDataForSelectedTopic);
  }
  refreshSanctionDataForSelectedTopic = __name(() => {
    let selection = this._topicDropdown?.selection ?? -1;
    let topicId = this._topicIds[selection] ?? -1;
    this._moderationManager.issueManager.requestSanctionData(this._issueBundle.id, topicId);
  }, "refreshSanctionDataForSelectedTopic");
  setProc(name, callback) {
    this._window?.findChildByName(name)?.addEventListener(WindowMouseEvent.CLICK, callback);
  }
  setCaption(windowModel, caption) {
    if (windowModel != null) {
      windowModel.caption = caption;
    }
  }
  onClose = __name(() => {
    this._moderationManager.issueManager.removeHandler(this._issueBundle.id);
    this.trackAction("closeWindow");
    this.dispose();
  }, "onClose");
  onCloseUseless = __name(() => {
    this.trackAction("closeUseless");
    this._moderationManager.trackGoogle("actionCountUseless", this._actionCount);
    this._moderationManager.issueManager.closeBundle(this._issueBundle.id, IssueManager.RESOLUTION_USELESS);
    this.checkAutoHandling();
    this.dispose();
  }, "onCloseUseless");
  onCloseResolved = __name(() => {
    this.trackAction("closeResolved");
    this._moderationManager.trackGoogle("actionCountResolved", this._actionCount);
    this._moderationManager.issueManager.closeBundle(this._issueBundle.id, IssueManager.RESOLUTION_RESOLVED);
    this.checkAutoHandling();
    this.dispose();
  }, "onCloseResolved");
  onCloseSanction = __name(() => {
    this.trackAction("closeSanction");
    this._moderationManager.trackGoogle("actionCountSanction", this._actionCount);
    let selection = this._topicDropdown?.selection ?? -1;
    let topicId = selection >= 0 ? this._topicIds[selection] : -1;
    if (
      topicId <= 0 &&
      (this._issueBundle.getHighestPriorityIssue()?.reportedCategoryId ?? 0) === IssueHandler.AUTO_TOPIC_ID
    ) {
      this._moderationManager.windowManager.alert("Topic missing", "You need to select the topic first.", 0, null);
      return;
    }
    this._moderationManager.issueManager.closeDefaultAction(this._issueBundle.id, topicId);
    this.checkAutoHandling();
    this.dispose();
  }, "onCloseSanction");
  onRelease = __name(() => {
    this.trackAction("release");
    this._moderationManager.issueManager.releaseBundle(this._issueBundle.id);
    this.checkAutoHandling();
    this.dispose();
  }, "onRelease");
  onIssueClicked = __name((event) => {
    if (event.window != null)
      for (let issue of this._issueBundle.issues) {
        if (issue.issueId !== event.window.id) continue;
        this._handledIssue = issue;
        let reporterUserId = issue.reporterUserId;
        if (reporterUserId !== 0) {
          this._callerUserInfo?.dispose();
          this._callerUserInfo = new UserInfoCtrl(this._window, this._moderationManager, issue, this);
          this._callerUserInfo.load(this._window?.findChildByName("caller_user_info"), reporterUserId);
          this._moderationManager.connection?.send(new GetCfhChatlogMessageComposer(issue.issueId));
          this._chatlogCtrl?.setId(issue.issueId);
          this._moderationManager.messageHandler.addChatlogListener(this._chatlogCtrl);
        }
        break;
      }
  }, "onIssueClicked");
  onWindowRelocatedOrResized = __name((event) => {
    let window = event.window;
    if (window == null) return;
    let list = window;
    let issuesItemList = list?.getListItemByName("issues_item_list");
    let messageItemList = list?.getListItemByName("msg_item_list");
    if (list == null || issuesItemList == null || messageItemList == null) return;
    let itemHeight =
      (list.height - list.scrollableRegion.height + issuesItemList.height + messageItemList.height) * 0.5;
    list.autoArrangeItems = false;
    issuesItemList.height = itemHeight;
    messageItemList.height = itemHeight;
    list.autoArrangeItems = true;
  }, "onWindowRelocatedOrResized");
  checkAutoHandling() {
    if (this._window?.findChildByName("handle_next_checkbox")?.isSelected) {
      this._moderationManager.issueManager.autoPick("issue handler pick next");
    }
  }
};
