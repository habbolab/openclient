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
    let childByName = this._window.findChildByName("issues_item_list");
    this._issueItemTemplate = childByName?.getListItemAt(0);
    childByName?.removeListItems();
    let childByName2 = this._window.findChildByName("msg_item_list");
    this._msgItemTemplate = childByName2?.getListItemAt(0);
    childByName2?.removeListItems();
    this._window.findChildByTag("close")?.addEventListener(WindowMouseEvent.CLICK, this.onClose);
    let childByName3 = this._window.findChildByName("issue_cont");
    if (childByName3 != null) {
      childByName3.addEventListener(WindowEvent.WINDOW_EVENT_RELOCATED, this.onWindowRelocatedOrResized);
      childByName3.addEventListener(WindowEvent.WINDOW_EVENT_RESIZED, this.onWindowRelocatedOrResized);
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
    let a = this._window.findChildByName("reported_user_info");
    if (this._issueBundle.reportedUserId > 0) this._reportedUserInfo.load(a, this._issueBundle.reportedUserId);
    else {
      let childByName = this._window.findChildByName("issue_cont");
      let childByName2 = this._window.findChildByName("reported_user_info_caption");
      if (childByName2 != null) {
        childByName?.removeListItem(childByName2);
      }
      if (a != null) {
        childByName?.removeListItem(a);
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
  update(e) {
    let timer = getTimer();
    if (this.windowDimensionsChanged() && timer - this._lastWindowPreferencesSentTime > 5e3) {
      this.sendWindowPreferences();
    }
  }
  updateIssuesAndMessages() {
    this.updateIssueList();
    this.updateMessages();
  }
  showDefaultSanction(e, t) {
    if (this._window == null || e !== this._issueBundle.reportedUserId) return;
    let childByName = this._window.findChildByName("sanction_label");
    if (childByName != null) {
      childByName.caption = t;
    }
  }
  trackAction(e) {
    if (!this._moderationManager.disposed) {
      this._actionCount++;
      this._moderationManager.trackGoogle(`issueHandler_${e}`);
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
    let childByName = this._window.findChildByName("issues_item_list");
    if (childByName == null || this._issueItemTemplate == null) return;
    let issues = this._issueBundle.issues;
    let numListItems = childByName.numListItems;
    let length = issues.length;
    if (numListItems < length) {
      let f = this._issueItemTemplate.clone();
      childByName.addListItem(f);
      for (let i = 1; i < length - numListItems; i++) {
        f = f.clone();
        childByName.addListItem(f);
      }
    } else if (numListItems > length)
      for (let i = 0; i < numListItems - length; i++) childByName.removeListItemAt(0)?.dispose();
    let issueId = this._issueBundle.getHighestPriorityIssue()?.issueId ?? 0;
    let timer = getTimer();
    let c = 0;
    for (let f of issues) {
      let l = childByName.getListItemAt(c);
      if (l == null) continue;
      l.background = c % 2 === 0;
      l.id = f.issueId;
      l.removeEventListener(WindowMouseEvent.CLICK, this.onIssueClicked);
      l.addEventListener(WindowMouseEvent.CLICK, this.onIssueClicked);
      this.setCaption(l.findChildByName("reporter"), f.reporterUserName ?? "");
      this.setCaption(l.findChildByName("type"), IssueCategoryNames.getSourceName(f.categoryId));
      this.setCaption(l.findChildByName("category"), IssueCategoryNames.getCategoryName(f.reportedCategoryId) ?? "");
      this.setCaption(l.findChildByName("time_open"), f.getOpenTime(timer));
      let b = f.issueId === issueId && length > 1 ? "Volter Bold" : "Volter";
      let childByName2 = l.findChildByName("category");
      if (childByName2 != null) {
        childByName2.fontFace = b;
      }
      c++;
    }
  }
  updateMessages() {
    if (this._window == null) return;
    let childByName = this._window.findChildByName("msg_item_list");
    if (childByName == null || this._msgItemTemplate == null) return;
    let issues = this._issueBundle.issues;
    let numListItems = childByName.numListItems;
    let length = issues.length;
    if (numListItems < length) {
      let o = this._msgItemTemplate.clone();
      o.selectable = true;
      o.editable = false;
      childByName.addListItem(o);
      for (let i = 1; i < length - numListItems; i++) {
        o = o.clone();
        childByName.addListItem(o);
      }
    } else if (numListItems > length)
      for (let i = 0; i < numListItems - length; i++) childByName.removeListItemAt(0)?.dispose();
    let s = 0;
    for (let o of issues) {
      let d = childByName.getListItemAt(s);
      if (d != null) {
        d.width = childByName.width;
        d.background = s % 2 === 0;
        d.caption = `${o.reporterUserName}: ${o.message}`;
        d.height = d.textHeight + 10;
      }
      s++;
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
    let t = [];
    this._topicIds = [];
    let r = -1;
    let a = 0;
    for (let s of this._cfhCategories)
      for (let o of s.topics ?? []) {
        t[a] = `\${help.cfh.topic.${o.id}}`;
        this._topicIds[a] = o.id;
        if (o.id === IssueHandler.DEFAULT_TOPIC_ID) {
          this._defaultTopicIndex = a;
        }
        if (o.id === reportedCategoryId) {
          r = a;
        }
        a++;
      }
    this._topicDropdown.populate(t);
    if (r >= 0) {
      this._topicDropdown.selection = r;
    }
    this._topicDropdown.addEventListener(WindowEvent.WINDOW_EVENT_SELECTED, this.refreshSanctionDataForSelectedTopic);
  }
  refreshSanctionDataForSelectedTopic = __name(() => {
    let selection = this._topicDropdown?.selection ?? -1;
    let t = this._topicIds[selection] ?? -1;
    this._moderationManager.issueManager.requestSanctionData(this._issueBundle.id, t);
  }, "refreshSanctionDataForSelectedTopic");
  setProc(e, callback) {
    this._window?.findChildByName(e)?.addEventListener(WindowMouseEvent.CLICK, callback);
  }
  setCaption(windowModel, t) {
    if (windowModel != null) {
      windowModel.caption = t;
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
    let t = selection >= 0 ? this._topicIds[selection] : -1;
    if (
      t <= 0 &&
      (this._issueBundle.getHighestPriorityIssue()?.reportedCategoryId ?? 0) === IssueHandler.AUTO_TOPIC_ID
    ) {
      this._moderationManager.windowManager.alert("Topic missing", "You need to select the topic first.", 0, null);
      return;
    }
    this._moderationManager.issueManager.closeDefaultAction(this._issueBundle.id, t);
    this.checkAutoHandling();
    this.dispose();
  }, "onCloseSanction");
  onRelease = __name(() => {
    this.trackAction("release");
    this._moderationManager.issueManager.releaseBundle(this._issueBundle.id);
    this.checkAutoHandling();
    this.dispose();
  }, "onRelease");
  onIssueClicked = __name((e) => {
    if (e.window != null)
      for (let t of this._issueBundle.issues) {
        if (t.issueId !== e.window.id) continue;
        this._handledIssue = t;
        let reporterUserId = t.reporterUserId;
        if (reporterUserId !== 0) {
          this._callerUserInfo?.dispose();
          this._callerUserInfo = new UserInfoCtrl(this._window, this._moderationManager, t, this);
          this._callerUserInfo.load(this._window?.findChildByName("caller_user_info"), reporterUserId);
          this._moderationManager.connection?.send(new GetCfhChatlogMessageComposer(t.issueId));
          this._chatlogCtrl?.setId(t.issueId);
          this._moderationManager.messageHandler.addChatlogListener(this._chatlogCtrl);
        }
        break;
      }
  }, "onIssueClicked");
  onWindowRelocatedOrResized = __name((e) => {
    let window = e.window;
    if (window == null) return;
    let r = window;
    let listItemByName = r?.getListItemByName("issues_item_list");
    let listItemByName2 = r?.getListItemByName("msg_item_list");
    if (r == null || listItemByName == null || listItemByName2 == null) return;
    let o = (r.height - r.scrollableRegion.height + listItemByName.height + listItemByName2.height) * 0.5;
    r.autoArrangeItems = false;
    listItemByName.height = o;
    listItemByName2.height = o;
    r.autoArrangeItems = true;
  }, "onWindowRelocatedOrResized");
  checkAutoHandling() {
    if (this._window?.findChildByName("handle_next_checkbox")?.isSelected) {
      this._moderationManager.issueManager.autoPick("issue handler pick next");
    }
  }
};
