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
  pickBundle(bundleId, message, retryEnabled = false, retryCount = 0) {
    let value = this._bundles.getValue(bundleId) ?? null;
    if (value != null) {
      this.sendPick(value.getIssueIds(), retryEnabled, retryCount, message);
      this._pickedIssueIds = this._pickedIssueIds.concat(value.getIssueIds());
    }
  }
  autoPick(message, retryEnabled = false, retryCount = 0) {
    let bestBundle = null;
    for (let bundle of this._bundles.getValues())
      if (
        bundle.state === IssueMessageData.STATE_OPEN &&
        (bestBundle == null || this.isBundleHigherPriorityOrOlder(bundle, bestBundle))
      ) {
        bestBundle = bundle;
      }
    if (bestBundle != null) {
      this.pickBundle(bestBundle.id, message, retryEnabled, retryCount);
    }
  }
  releaseAll() {
    let userId = this._moderationManager.sessionDataManager.userId;
    let issueIds = [];
    for (let bundle of this._bundles.getValues())
      if (bundle.state === IssueMessageData.STATE_PICKED && bundle.pickerUserId === userId) {
        issueIds = issueIds.concat(bundle.getIssueIds());
      }
    this.sendRelease(issueIds);
  }
  releaseBundle(bundleId) {
    let value = this._bundles.getValue(bundleId) ?? null;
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
    let bundle = this.getBundleForIssue(issueMessageData);
    if (issueMessageData.state === IssueMessageData.STATE_CLOSED) {
      this._issues.remove(issueMessageData.issueId);
      return;
    }
    if (bundle == null) {
      for (let matchingBundle of this._bundles.getValues())
        if (matchingBundle.matches(issueMessageData)) {
          bundle = matchingBundle;
          bundle.updateIssue(issueMessageData);
          this._bundleIdsByIssueId.add(issueMessageData.issueId, bundle.id);
          break;
        }
    }
    if (bundle == null) {
      let bundleId = this._nextBundleId++;
      bundle = new IssueBundle(bundleId, issueMessageData);
      this._bundleIdsByIssueId.add(issueMessageData.issueId, bundleId);
      this._bundles.add(bundleId, bundle);
    }
    if (this._pickedIssueIds.includes(issueMessageData.issueId)) {
      this.handleBundle(bundle.id);
      if (
        this._moderationManager.sessionDataManager.userId !== issueMessageData.pickerUserId &&
        issueMessageData.state === IssueMessageData.STATE_PICKED
      ) {
        this.unhandleBundle(bundle.id);
      }
    }
    if (issueMessageData.state === IssueMessageData.STATE_OPEN) {
      let bundles = this.getBundles(IssueManager.BUNDLE_MY);
      let hasMatch = false;
      let matchingBundle = null;
      for (let myBundle of bundles)
        if (myBundle.matches(issueMessageData, true)) {
          hasMatch = true;
          matchingBundle = myBundle;
          break;
        }
      let index = this._releasedIssueIds.indexOf(issueMessageData.issueId);
      if (index === -1 && hasMatch && matchingBundle != null) {
        this.sendPick(
          [issueMessageData.issueId],
          false,
          0,
          `matches bundle with issue: ${matchingBundle.getHighestPriorityIssue()?.issueId ?? 0}`,
        );
      } else {
        if (index >= 0) {
          this._releasedIssueIds.splice(index, 1);
        }
      }
    }
    this.updateHandler(bundle.id);
    this._issueBrowser.update();
  }
  updateIssueBrowser(event = null) {
    this._issueBrowser.update();
  }
  removeHandler(bundleId) {
    (this._issueHandlers.remove(bundleId) ?? null)?.dispose();
  }
  addModActionView(userId, modActionCtrl) {
    this._modActionViews.add(userId, modActionCtrl);
  }
  removeModActionView(userId) {
    this._modActionViews.remove(userId);
  }
  removeIssue(issueId) {
    let value = this._bundleIdsByIssueId.getValue(issueId) ?? 0;
    if (value !== 0) {
      let bundle = this._bundles.getValue(value) ?? null;
      if (bundle != null) {
        bundle.removeIssue(issueId);
        if (bundle.getIssueCount() === 0) {
          this._bundles.remove(bundle.id);
        }
      }
    }
    this._issues.remove(issueId);
    this._issueBrowser.update();
  }
  getBundles(type) {
    let result = [];
    let userId = this._moderationManager.sessionDataManager.userId;
    for (let bundle of this._bundles.getValues())
      switch (type) {
        case IssueManager.ISSUE_BUNDLE_OPEN:
          if (bundle.state === IssueMessageData.STATE_OPEN) {
            result.push(bundle);
          }
          break;
        case IssueManager.BUNDLE_MY:
          if (bundle.state === IssueMessageData.STATE_PICKED && bundle.pickerUserId === userId) {
            result.push(bundle);
          }
          break;
        case IssueManager.ISSUE_BUNDLE_PICKED:
          if (bundle.state === IssueMessageData.STATE_PICKED && bundle.pickerUserId !== userId) {
            result.push(bundle);
          }
          break;
      }
    return result;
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
    this._pickedIssueIds = this._pickedIssueIds.filter((issueId) => !value.contains(issueId));
  }
  unhandleBundle(bundleId) {
    this._issueHandlers.remove(bundleId)?.dispose();
  }
  closeBundle(bundleId, resolution) {
    let value = this._bundles.getValue(bundleId) ?? null;
    if (value != null) {
      this.sendClose(value.getIssueIds(), resolution);
    }
  }
  closeDefaultAction(bundleId, topicId) {
    let value = this._bundles.getValue(bundleId) ?? null;
    if (value == null) return;
    let issueId = value.getHighestPriorityIssue()?.issueId ?? 0;
    let otherIssueIds = value.getIssueIds().filter((otherIssueId) => otherIssueId !== issueId);
    this.sendCloseDefaultAction(issueId, otherIssueIds, topicId);
  }
  requestSanctionData(bundleId, topicId) {
    let highestPriorityIssue = (this._bundles.getValue(bundleId) ?? null)?.getHighestPriorityIssue() ?? null;
    if (highestPriorityIssue != null) {
      this._moderationManager.connection?.send(new ModToolSanctionComposer(highestPriorityIssue.issueId, -1, topicId));
    }
  }
  requestSanctionDataForAccount(userId, topicId) {
    this._moderationManager.connection?.send(new ModToolSanctionComposer(-1, userId, topicId));
  }
  updateSanctionData(issueId, userId, cfhSanctionTypeData) {
    let sanctionLabel = `${cfhSanctionTypeData.name}${cfhSanctionTypeData.avatarOnly ? " (avatar) " : " "}`;
    if (cfhSanctionTypeData.sanctionLengthInHours > 24) {
      sanctionLabel += `${cfhSanctionTypeData.sanctionLengthInHours / 24} days`;
    } else {
      sanctionLabel += `${cfhSanctionTypeData.sanctionLengthInHours}h`;
    }
    if (!StringUtil.isEmpty(cfhSanctionTypeData.tradeLockInfo)) {
      sanctionLabel += ` & ${cfhSanctionTypeData.tradeLockInfo}`;
    }
    if (!StringUtil.isEmpty(cfhSanctionTypeData.machineBanInfo)) {
      sanctionLabel += ` & ${cfhSanctionTypeData.machineBanInfo}`;
    }
    if (issueId > 0) {
      for (let bundle of this._bundles.getValues())
        if (bundle.contains(issueId)) {
          this._issueHandlers.getValue(bundle.id)?.showDefaultSanction(userId, sanctionLabel);
        }
    } else this._modActionViews.getValue(userId)?.showDefaultSanction(userId, sanctionLabel);
  }
  autoHandle(excludedBundleId) {
    let userId = this._moderationManager.sessionDataManager.userId;
    let nextBundle = null;
    for (let bundle of this._bundles.getValues())
      if (
        bundle.state === IssueMessageData.STATE_PICKED &&
        bundle.pickerUserId === userId &&
        bundle.id !== excludedBundleId &&
        (nextBundle == null || bundle.highestPriority < nextBundle.highestPriority)
      ) {
        nextBundle = bundle;
      }
    if (nextBundle == null) {
      this.autoPick("issue manager pick next");
      return;
    }
    this.handleBundle(nextBundle.id);
  }
  issuePickFailed(issues) {
    if (issues == null) return false;
    let pickedByOtherUser = false;
    let userId = this._moderationManager.sessionDataManager.userId;
    for (let issue of issues) {
      if (issue.pickerUserId !== -1 && issue.pickerUserId !== userId) {
        pickedByOtherUser = true;
      }
      let bundle = null;
      for (let candidateBundle of this._bundles.getValues())
        if (candidateBundle.getIssueIds().includes(issue.issueId)) {
          bundle = candidateBundle;
          break;
        }
      if (bundle != null) {
        this._issueHandlers.getValue(bundle.id)?.dispose();
        this.releaseBundle(bundle.id);
      }
    }
    return pickedByOtherUser;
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
  isBundleHigherPriorityOrOlder(bundle, otherBundle) {
    return bundle.highestPriority < otherBundle.highestPriority
      ? true
      : bundle.highestPriority === otherBundle.highestPriority &&
          bundle.issueAgeInMilliseconds < otherBundle.issueAgeInMilliseconds;
  }
  sendRelease(issueIds) {
    if (!(issueIds.length === 0 || this._moderationManager.connection == null)) {
      this._moderationManager.connection.send(new ReleaseIssuesMessageComposer(issueIds));
      this._releasedIssueIds = this._releasedIssueIds.concat(issueIds);
    }
  }
  getBundleForIssue(issueMessageData) {
    let value = this._bundleIdsByIssueId.getValue(issueMessageData.issueId) ?? 0;
    if (value === 0) return null;
    let bundle = this._bundles.getValue(value) ?? null;
    return bundle == null
      ? null
      : bundle.matches(issueMessageData)
        ? (bundle.updateIssue(issueMessageData), bundle)
        : (bundle.removeIssue(issueMessageData.issueId),
          bundle.getIssueCount() === 0 && (this._bundles.remove(bundle.id), this.removeHandler(bundle.id)),
          this._bundleIdsByIssueId.remove(issueMessageData.issueId),
          (bundle = null),
          bundle);
  }
  updateHandler(bundleId) {
    this._issueHandlers.getValue(bundleId)?.updateIssuesAndMessages();
  }
  sendClose(issueIds, resolution) {
    if (issueIds.length > 0 && this._moderationManager.connection != null) {
      this._moderationManager.connection.send(new CloseIssuesMessageComposer(issueIds, resolution));
    }
  }
  sendPick(issueIds, retryEnabled, retryCount, message) {
    if (issueIds.length > 0 && this._moderationManager.connection != null) {
      this._moderationManager.connection.send(
        new PickIssuesMessageComposer(issueIds, retryEnabled, retryCount, message),
      );
    }
  }
  sendCloseDefaultAction(issueId, otherIssueIds, topicId) {
    this._moderationManager.connection?.send(
      new CloseIssueDefaultActionMessageComposer(issueId, otherIssueIds, topicId),
    );
  }
};
