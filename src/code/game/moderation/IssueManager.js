var IssueManager = class IssueManager {
  constructor(e) {
    this._moderationManager = e;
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
    let s = this._bundles.getValue(e) ?? null;
    if (s != null) {
      this.sendPick(s.getIssueIds(), r, a, t);
      this._pickedIssueIds = this._pickedIssueIds.concat(s.getIssueIds());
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
    let e = this._moderationManager.sessionDataManager.userId;
    let t = [];
    for (let r of this._bundles.getValues())
      if (r.state === IssueMessageData.STATE_PICKED && r.pickerUserId === e) {
        t = t.concat(r.getIssueIds());
      }
    this.sendRelease(t);
  }
  releaseBundle(e) {
    let t = this._bundles.getValue(e) ?? null;
    if (t != null) {
      this.sendRelease(t.getIssueIds());
    }
  }
  playSound(e) {
    if (this._issues.getValue(e.issueId) == null) {
      if (!this._issueBrowser.isOpen()) {
        this._moderationManager.soundManager.playSound(HabboSoundTypesEnum.SOUND_CALL_FOR_HELP);
      }
    }
  }
  updateIssue(e) {
    this._issues.remove(e.issueId);
    this._issues.add(e.issueId, e);
    let t = this.getBundleForIssue(e);
    if (e.state === IssueMessageData.STATE_CLOSED) {
      this._issues.remove(e.issueId);
      return;
    }
    if (t == null) {
      for (let r of this._bundles.getValues())
        if (r.matches(e)) {
          t = r;
          t.updateIssue(e);
          this._bundleIdsByIssueId.add(e.issueId, t.id);
          break;
        }
    }
    if (t == null) {
      let r = this._nextBundleId++;
      t = new IssueBundle(r, e);
      this._bundleIdsByIssueId.add(e.issueId, r);
      this._bundles.add(r, t);
    }
    if (this._pickedIssueIds.includes(e.issueId)) {
      this.handleBundle(t.id);
      if (
        this._moderationManager.sessionDataManager.userId !== e.pickerUserId &&
        e.state === IssueMessageData.STATE_PICKED
      ) {
        this.unhandleBundle(t.id);
      }
    }
    if (e.state === IssueMessageData.STATE_OPEN) {
      let r = this.getBundles(IssueManager.BUNDLE_MY);
      let a = false;
      let s = null;
      for (let d of r)
        if (d.matches(e, true)) {
          a = true;
          s = d;
          break;
        }
      let o = this._releasedIssueIds.indexOf(e.issueId);
      if (o === -1 && a && s != null) {
        this.sendPick([e.issueId], false, 0, `matches bundle with issue: ${s.getHighestPriorityIssue()?.issueId ?? 0}`);
      } else {
        if (o >= 0) {
          this._releasedIssueIds.splice(o, 1);
        }
      }
    }
    this.updateHandler(t.id);
    this._issueBrowser.update();
  }
  updateIssueBrowser(e = null) {
    this._issueBrowser.update();
  }
  removeHandler(e) {
    (this._issueHandlers.remove(e) ?? null)?.dispose();
  }
  addModActionView(e, t) {
    this._modActionViews.add(e, t);
  }
  removeModActionView(e) {
    this._modActionViews.remove(e);
  }
  removeIssue(e) {
    let t = this._bundleIdsByIssueId.getValue(e) ?? 0;
    if (t !== 0) {
      let r = this._bundles.getValue(t) ?? null;
      if (r != null) {
        r.removeIssue(e);
        if (r.getIssueCount() === 0) {
          this._bundles.remove(r.id);
        }
      }
    }
    this._issues.remove(e);
    this._issueBrowser.update();
  }
  getBundles(e) {
    let t = [];
    let r = this._moderationManager.sessionDataManager.userId;
    for (let a of this._bundles.getValues())
      switch (e) {
        case IssueManager.ISSUE_BUNDLE_OPEN:
          if (a.state === IssueMessageData.STATE_OPEN) {
            t.push(a);
          }
          break;
        case IssueManager.BUNDLE_MY:
          if (a.state === IssueMessageData.STATE_PICKED && a.pickerUserId === r) {
            t.push(a);
          }
          break;
        case IssueManager.ISSUE_BUNDLE_PICKED:
          if (a.state === IssueMessageData.STATE_PICKED && a.pickerUserId !== r) {
            t.push(a);
          }
          break;
      }
    return t;
  }
  handleBundle(e) {
    let t = this._bundles.getValue(e) ?? null;
    if (t == null) return;
    let r = new IssueHandler(
      this._moderationManager,
      t,
      this._cfhTopics,
      this._windowX,
      this._windowY,
      this._windowWidth,
      this._windowHeight,
    );
    this._moderationManager.windowTracker.show(
      r,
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
    this.removeHandler(e);
    this._issueHandlers.add(e, r);
    this._pickedIssueIds = this._pickedIssueIds.filter((a) => !t.contains(a));
  }
  unhandleBundle(e) {
    this._issueHandlers.remove(e)?.dispose();
  }
  closeBundle(e, t) {
    let r = this._bundles.getValue(e) ?? null;
    if (r != null) {
      this.sendClose(r.getIssueIds(), t);
    }
  }
  closeDefaultAction(e, t) {
    let r = this._bundles.getValue(e) ?? null;
    if (r == null) return;
    let a = r.getHighestPriorityIssue()?.issueId ?? 0;
    let s = r.getIssueIds().filter((o) => o !== a);
    this.sendCloseDefaultAction(a, s, t);
  }
  requestSanctionData(e, t) {
    let a = (this._bundles.getValue(e) ?? null)?.getHighestPriorityIssue() ?? null;
    if (a != null) {
      this._moderationManager.connection?.send(new ModToolSanctionComposer(a.issueId, -1, t));
    }
  }
  requestSanctionDataForAccount(e, t) {
    this._moderationManager.connection?.send(new ModToolSanctionComposer(-1, e, t));
  }
  updateSanctionData(e, t, r) {
    let a = `${r.name}${r.avatarOnly ? " (avatar) " : " "}`;
    if (r.sanctionLengthInHours > 24) {
      a += `${r.sanctionLengthInHours / 24} days`;
    } else {
      a += `${r.sanctionLengthInHours}h`;
    }
    if (!StringUtil.isEmpty(r.tradeLockInfo)) {
      a += ` & ${r.tradeLockInfo}`;
    }
    if (!StringUtil.isEmpty(r.machineBanInfo)) {
      a += ` & ${r.machineBanInfo}`;
    }
    if (e > 0) {
      for (let s of this._bundles.getValues())
        if (s.contains(e)) {
          this._issueHandlers.getValue(s.id)?.showDefaultSanction(t, a);
        }
    } else this._modActionViews.getValue(t)?.showDefaultSanction(t, a);
  }
  autoHandle(e) {
    let t = this._moderationManager.sessionDataManager.userId;
    let r = null;
    for (let a of this._bundles.getValues())
      if (
        a.state === IssueMessageData.STATE_PICKED &&
        a.pickerUserId === t &&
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
    let r = this._moderationManager.sessionDataManager.userId;
    for (let a of e) {
      if (a.pickerUserId !== -1 && a.pickerUserId !== r) {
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
  setToolPreferences(e, t, r, a) {
    this._windowX = e;
    this._windowY = t;
    this._windowWidth = r;
    this._windowHeight = a;
  }
  setCfhTopics(e) {
    this._cfhTopics = e;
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
    let t = this._bundleIdsByIssueId.getValue(e.issueId) ?? 0;
    if (t === 0) return null;
    let r = this._bundles.getValue(t) ?? null;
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
