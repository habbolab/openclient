var IssueHandler = class IssueHandler {
  constructor(e, t, r, a, s, o, d) {
    this._moderationManager = e;
    this._issueBundle = t;
    this._cfhCategories = r;
    this._savedWindowX = a;
    this._savedWindowY = s;
    this._lastWindowWidth = o;
    this._savedWindowHeight = d;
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
    let e = this._window.findChildByName("issues_item_list");
    this._issueItemTemplate = e?.getListItemAt(0);
    e?.removeListItems();
    let t = this._window.findChildByName("msg_item_list");
    this._msgItemTemplate = t?.getListItemAt(0);
    t?.removeListItems();
    this._window.findChildByTag("close")?.addEventListener(WindowMouseEvent.CLICK, this.onClose);
    let r = this._window.findChildByName("issue_cont");
    if (r != null) {
      r.addEventListener(WindowEvent.WINDOW_EVENT_RELOCATED, this.onWindowRelocatedOrResized);
      r.addEventListener(WindowEvent.WINDOW_EVENT_RESIZED, this.onWindowRelocatedOrResized);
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
      let o = this._window.findChildByName("issue_cont");
      let d = this._window.findChildByName("reported_user_info_caption");
      if (d != null) {
        o?.removeListItem(d);
      }
      if (a != null) {
        o?.removeListItem(a);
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
    let t = getTimer();
    if (this.windowDimensionsChanged() && t - this._lastWindowPreferencesSentTime > 5e3) {
      this.sendWindowPreferences();
    }
  }
  updateIssuesAndMessages() {
    this.updateIssueList();
    this.updateMessages();
  }
  showDefaultSanction(e, t) {
    if (this._window == null || e !== this._issueBundle.reportedUserId) return;
    let r = this._window.findChildByName("sanction_label");
    if (r != null) {
      r.caption = t;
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
    let e = this._window.findChildByName("issues_item_list");
    if (e == null || this._issueItemTemplate == null) return;
    let t = this._issueBundle.issues;
    let r = e.numListItems;
    let a = t.length;
    if (r < a) {
      let f = this._issueItemTemplate.clone();
      e.addListItem(f);
      for (let l = 1; l < a - r; l++) {
        f = f.clone();
        e.addListItem(f);
      }
    } else if (r > a) for (let f = 0; f < r - a; f++) e.removeListItemAt(0)?.dispose();
    let o = this._issueBundle.getHighestPriorityIssue()?.issueId ?? 0;
    let d = getTimer();
    let c = 0;
    for (let f of t) {
      let l = e.getListItemAt(c);
      if (l == null) continue;
      l.background = c % 2 === 0;
      l.id = f.issueId;
      l.removeEventListener(WindowMouseEvent.CLICK, this.onIssueClicked);
      l.addEventListener(WindowMouseEvent.CLICK, this.onIssueClicked);
      this.setCaption(l.findChildByName("reporter"), f.reporterUserName ?? "");
      this.setCaption(l.findChildByName("type"), IssueCategoryNames.getSourceName(f.categoryId));
      this.setCaption(l.findChildByName("category"), IssueCategoryNames.getCategoryName(f.reportedCategoryId) ?? "");
      this.setCaption(l.findChildByName("time_open"), f.getOpenTime(d));
      let b = f.issueId === o && a > 1 ? "Volter Bold" : "Volter";
      let _ = l.findChildByName("category");
      if (_ != null) {
        _.fontFace = b;
      }
      c++;
    }
  }
  updateMessages() {
    if (this._window == null) return;
    let e = this._window.findChildByName("msg_item_list");
    if (e == null || this._msgItemTemplate == null) return;
    let t = this._issueBundle.issues;
    let r = e.numListItems;
    let a = t.length;
    if (r < a) {
      let o = this._msgItemTemplate.clone();
      o.selectable = true;
      o.editable = false;
      e.addListItem(o);
      for (let d = 1; d < a - r; d++) {
        o = o.clone();
        e.addListItem(o);
      }
    } else if (r > a) for (let o = 0; o < r - a; o++) e.removeListItemAt(0)?.dispose();
    let s = 0;
    for (let o of t) {
      let d = e.getListItemAt(s);
      if (d != null) {
        d.width = e.width;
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
    let e = this._issueBundle.getHighestPriorityIssue()?.reportedCategoryId ?? 0;
    if (e === IssueHandler.USELESS_REPORTS_TOPIC_ID) {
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
        if (o.id === e) {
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
    let e = this._topicDropdown?.selection ?? -1;
    let t = this._topicIds[e] ?? -1;
    this._moderationManager.issueManager.requestSanctionData(this._issueBundle.id, t);
  }, "refreshSanctionDataForSelectedTopic");
  setProc(e, t) {
    this._window?.findChildByName(e)?.addEventListener(WindowMouseEvent.CLICK, t);
  }
  setCaption(e, t) {
    if (e != null) {
      e.caption = t;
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
    let e = this._topicDropdown?.selection ?? -1;
    let t = e >= 0 ? this._topicIds[e] : -1;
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
        let r = t.reporterUserId;
        if (r !== 0) {
          this._callerUserInfo?.dispose();
          this._callerUserInfo = new UserInfoCtrl(this._window, this._moderationManager, t, this);
          this._callerUserInfo.load(this._window?.findChildByName("caller_user_info"), r);
          this._moderationManager.connection?.send(new GetCfhChatlogMessageComposer(t.issueId));
          this._chatlogCtrl?.setId(t.issueId);
          this._moderationManager.messageHandler.addChatlogListener(this._chatlogCtrl);
        }
        break;
      }
  }, "onIssueClicked");
  onWindowRelocatedOrResized = __name((e) => {
    let t = e.window;
    if (t == null) return;
    let r = t;
    let a = r?.getListItemByName("issues_item_list");
    let s = r?.getListItemByName("msg_item_list");
    if (r == null || a == null || s == null) return;
    let o = (r.height - r.scrollableRegion.height + a.height + s.height) * 0.5;
    r.autoArrangeItems = false;
    a.height = o;
    s.height = o;
    r.autoArrangeItems = true;
  }, "onWindowRelocatedOrResized");
  checkAutoHandling() {
    if (this._window?.findChildByName("handle_next_checkbox")?.isSelected) {
      this._moderationManager.issueManager.autoPick("issue handler pick next");
    }
  }
};
