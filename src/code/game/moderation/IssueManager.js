var IssueManager = class IssueManager {
  constructor(moderationManager) {
    this._moderationManager = moderationManager;
    this._issueBrowser = new IssueBrowser(this, this._moderationManager.windowManager, this._moderationManager.assets);
    this._scoreUpdateFactor = this._moderationManager.getInteger("chf.score.updatefactor", 60);
    this._issueListLimit = this._moderationManager.getInteger("max.call_for_help.results", 200);
    this._priorityUpdateTimer = new Timer(IssueManager.PRIORITY_UPDATE_INTERVAL_MS, 0);
    this._priorityUpdateTimer.addEventListener(TimerEvent.TIMER, this.updateIssueBrowser.bind(this));
    this._priorityUpdateTimer.start();
  }
  static {
    __name(this, "IssueManager");
  }
  static ISSUE_BUNDLE_OPEN = "issue_bundle_open";
  static BUNDLE_MY = "issue_bundle_my";
  static ISSUE_BUNDLE_PICKED = "issue_bundle_picked";
  static PRIORITY_UPDATE_INTERVAL_MS = 15e3;
  static RESOLUTION_USELESS = 1;
  static RESOLUTION_RESOLVED = 3;
  _issueBrowser;
  _issues = new HabboMap();
  _bundles = new HabboMap();
  _bundleIdsByIssueId = new HabboMap();
  _pickedIssueIds = [];
  _releasedIssueIds = [];
  _issueHandlers = new HabboMap();
  _modActionViews = new HabboMap();
  _nextBundleId = 1;
  _scoreUpdateFactor;
  _priorityUpdateTimer;
  _issueListLimit;
  _windowX = 0;
  _windowY = 0;
  _windowWidth = 0;
  _windowHeight = 0;
  _cfhTopics = [];
  get issueListLimit() {
    return this._issueListLimit;
  }
  init() {
    this._issueBrowser.show();
  }
  pickBundle(e, t, r = false, a = 0) {
    let value = this._bundles.getValue(e) ?? null;
    if (value != null) {
      this.sendPick(value.getIssueIds(), r, a, t);
      this._pickedIssueIds = this._pickedIssueIds.concat(value.getIssueIds());
    }
  }
  autoPick(e, t = false, r = 0) {
    let a = null;
    for (let s of this._bundles.getValues())
      if (s.state === IssueMessageData.STATE_OPEN && (a == null || this.isBundleHigherPriorityOrOlder(s, a))) {
        a = s;
      }
    if (a != null) {
      this.pickBundle(a.id, e, t, r);
    }
  }
  releaseAll() {
    let userId = this._moderationManager.sessionDataManager.userId;
    let t = [];
    for (let r of this._bundles.getValues())
      if (r.state === IssueMessageData.STATE_PICKED && r.pickerUserId === userId) {
        t = t.concat(r.getIssueIds());
      }
    this.sendRelease(t);
  }
  releaseBundle(e) {
    let value = this._bundles.getValue(e) ?? null;
    if (value != null) {
      this.sendRelease(value.getIssueIds());
    }
  }
  playSound(issueMessageData) {
    if (this._issues.getValue(issueMessageData.issueId) == null) {
      if (!this._issueBrowser.isOpen()) {
        this._moderationManager.soundManager.playSound(HabboSoundTypesEnum.SOUND_CALL_FOR_HELP);
      }
    }
  }
  updateIssue(issueMessageData) {
    this._issues.remove(issueMessageData.issueId);
    this._issues.add(issueMessageData.issueId, issueMessageData);
    let t = this.getBundleForIssue(issueMessageData);
    if (issueMessageData.state === IssueMessageData.STATE_CLOSED) {
      this._issues.remove(issueMessageData.issueId);
      return;
    }
    if (t == null) {
      for (let r of this._bundles.getValues())
        if (r.matches(issueMessageData)) {
          t = r;
          t.updateIssue(issueMessageData);
          this._bundleIdsByIssueId.add(issueMessageData.issueId, t.id);
          break;
        }
    }
    if (t == null) {
      let r = this._nextBundleId++;
      t = new IssueBundle(r, issueMessageData);
      this._bundleIdsByIssueId.add(issueMessageData.issueId, r);
      this._bundles.add(r, t);
    }
    if (this._pickedIssueIds.includes(issueMessageData.issueId)) {
      this.handleBundle(t.id);
      if (
        this._moderationManager.sessionDataManager.userId !== issueMessageData.pickerUserId &&
        issueMessageData.state === IssueMessageData.STATE_PICKED
      ) {
        this.unhandleBundle(t.id);
      }
    }
    if (issueMessageData.state === IssueMessageData.STATE_OPEN) {
      let bundles = this.getBundles(IssueManager.BUNDLE_MY);
      let a = false;
      let s = null;
      for (let d of bundles)
        if (d.matches(issueMessageData, true)) {
          a = true;
          s = d;
          break;
        }
      let index = this._releasedIssueIds.indexOf(issueMessageData.issueId);
      if (index === -1 && a && s != null) {
        this.sendPick(
          [issueMessageData.issueId],
          false,
          0,
          `matches bundle with issue: ${s.getHighestPriorityIssue()?.issueId ?? 0}`,
        );
      } else {
        if (index >= 0) {
          this._releasedIssueIds.splice(index, 1);
        }
      }
    }
    this.updateHandler(t.id);
    this._issueBrowser.update();
  }
  updateIssueBrowser(event = null) {
    this._issueBrowser.update();
  }
  removeHandler(e) {
    (this._issueHandlers.remove(e) ?? null)?.dispose();
  }
  addModActionView(e, modActionCtrl) {
    this._modActionViews.add(e, modActionCtrl);
  }
  removeModActionView(e) {
    this._modActionViews.remove(e);
  }
  removeIssue(e) {
    let value = this._bundleIdsByIssueId.getValue(e) ?? 0;
    if (value !== 0) {
      let value2 = this._bundles.getValue(value) ?? null;
      if (value2 != null) {
        value2.removeIssue(e);
        if (value2.getIssueCount() === 0) {
          this._bundles.remove(value2.id);
        }
      }
    }
    this._issues.remove(e);
    this._issueBrowser.update();
  }
  getBundles(e) {
    let t = [];
    let userId = this._moderationManager.sessionDataManager.userId;
    for (let a of this._bundles.getValues())
      switch (e) {
        case IssueManager.ISSUE_BUNDLE_OPEN:
          if (a.state === IssueMessageData.STATE_OPEN) {
            t.push(a);
          }
          break;
        case IssueManager.BUNDLE_MY:
          if (a.state === IssueMessageData.STATE_PICKED && a.pickerUserId === userId) {
            t.push(a);
          }
          break;
        case IssueManager.ISSUE_BUNDLE_PICKED:
          if (a.state === IssueMessageData.STATE_PICKED && a.pickerUserId !== userId) {
            t.push(a);
          }
          break;
      }
    return t;
  }
  handleBundle(event) {
    let value = this._bundles.getValue(event) ?? null;
    if (value == null) return;
    let issueHandler = new IssueHandler(
      this._moderationManager,
      value,
      this._cfhTopics,
      this._windowX,
      this._windowY,
      this._windowWidth,
      this._windowHeight,
    );
    this._moderationManager.windowTracker.show(
      issueHandler,
      null,
      false,
      false,
      false,
      true,
      this._windowX,
      this._windowY,
      this._windowWidth,
      this._windowHeight,
    );
    this.removeHandler(event);
    this._issueHandlers.add(event, issueHandler);
    this._pickedIssueIds = this._pickedIssueIds.filter((a) => !value.contains(a));
  }
  unhandleBundle(e) {
    this._issueHandlers.remove(e)?.dispose();
  }
  closeBundle(e, t) {
    let value = this._bundles.getValue(e) ?? null;
    if (value != null) {
      this.sendClose(value.getIssueIds(), t);
    }
  }
  closeDefaultAction(e, t) {
    let value = this._bundles.getValue(e) ?? null;
    if (value == null) return;
    let issueId = value.getHighestPriorityIssue()?.issueId ?? 0;
    let s = value.getIssueIds().filter((o) => o !== issueId);
    this.sendCloseDefaultAction(issueId, s, t);
  }
  requestSanctionData(e, t) {
    let highestPriorityIssue = (this._bundles.getValue(e) ?? null)?.getHighestPriorityIssue() ?? null;
    if (highestPriorityIssue != null) {
      this._moderationManager.connection?.send(new ModToolSanctionComposer(highestPriorityIssue.issueId, -1, t));
    }
  }
  requestSanctionDataForAccount(e, t) {
    this._moderationManager.connection?.send(new ModToolSanctionComposer(-1, e, t));
  }
  updateSanctionData(e, t, cfhSanctionTypeData) {
    let a = `${cfhSanctionTypeData.name}${cfhSanctionTypeData.avatarOnly ? " (avatar) " : " "}`;
    if (cfhSanctionTypeData.sanctionLengthInHours > 24) {
      a += `${cfhSanctionTypeData.sanctionLengthInHours / 24} days`;
    } else {
      a += `${cfhSanctionTypeData.sanctionLengthInHours}h`;
    }
    if (!StringUtil.isEmpty(cfhSanctionTypeData.tradeLockInfo)) {
      a += ` & ${cfhSanctionTypeData.tradeLockInfo}`;
    }
    if (!StringUtil.isEmpty(cfhSanctionTypeData.machineBanInfo)) {
      a += ` & ${cfhSanctionTypeData.machineBanInfo}`;
    }
    if (e > 0) {
      for (let s of this._bundles.getValues())
        if (s.contains(e)) {
          this._issueHandlers.getValue(s.id)?.showDefaultSanction(t, a);
        }
    } else this._modActionViews.getValue(t)?.showDefaultSanction(t, a);
  }
  autoHandle(e) {
    let userId = this._moderationManager.sessionDataManager.userId;
    let r = null;
    for (let a of this._bundles.getValues())
      if (
        a.state === IssueMessageData.STATE_PICKED &&
        a.pickerUserId === userId &&
        a.id !== e &&
        (r == null || a.highestPriority < r.highestPriority)
      ) {
        r = a;
      }
    if (r == null) {
      this.autoPick("issue manager pick next");
      return;
    }
    this.handleBundle(r.id);
  }
  issuePickFailed(e) {
    if (e == null) return false;
    let t = false;
    let userId = this._moderationManager.sessionDataManager.userId;
    for (let a of e) {
      if (a.pickerUserId !== -1 && a.pickerUserId !== userId) {
        t = true;
      }
      let s = null;
      for (let o of this._bundles.getValues())
        if (o.getIssueIds().includes(a.issueId)) {
          s = o;
          break;
        }
      if (s != null) {
        this._issueHandlers.getValue(s.id)?.dispose();
        this.releaseBundle(s.id);
      }
    }
    return t;
  }
  setToolPreferences(windowX, windowY, windowWidth, windowHeight) {
    this._windowX = windowX;
    this._windowY = windowY;
    this._windowWidth = windowWidth;
    this._windowHeight = windowHeight;
  }
  setCfhTopics(cfhTopics) {
    this._cfhTopics = cfhTopics;
  }
  getCfhTopics() {
    return this._cfhTopics;
  }
  isBundleHigherPriorityOrOlder(e, t) {
    return e.highestPriority < t.highestPriority
      ? true
      : e.highestPriority === t.highestPriority && e.issueAgeInMilliseconds < t.issueAgeInMilliseconds;
  }
  sendRelease(e) {
    if (!(e.length === 0 || this._moderationManager.connection == null)) {
      this._moderationManager.connection.send(new ReleaseIssuesMessageComposer(e));
      this._releasedIssueIds = this._releasedIssueIds.concat(e);
    }
  }
  getBundleForIssue(e) {
    let value = this._bundleIdsByIssueId.getValue(e.issueId) ?? 0;
    if (value === 0) return null;
    let r = this._bundles.getValue(value) ?? null;
    return r == null
      ? null
      : r.matches(e)
        ? (r.updateIssue(e), r)
        : (r.removeIssue(e.issueId),
          r.getIssueCount() === 0 && (this._bundles.remove(r.id), this.removeHandler(r.id)),
          this._bundleIdsByIssueId.remove(e.issueId),
          (r = null),
          r);
  }
  updateHandler(e) {
    this._issueHandlers.getValue(e)?.updateIssuesAndMessages();
  }
  sendClose(e, t) {
    if (e.length > 0 && this._moderationManager.connection != null) {
      this._moderationManager.connection.send(new CloseIssuesMessageComposer(e, t));
    }
  }
  sendPick(e, t, r, a) {
    if (e.length > 0 && this._moderationManager.connection != null) {
      this._moderationManager.connection.send(new PickIssuesMessageComposer(e, t, r, a));
    }
  }
  sendCloseDefaultAction(e, t, r) {
    this._moderationManager.connection?.send(new CloseIssueDefaultActionMessageComposer(e, t, r));
  }
};
