var QuestTracker = class QuestTracker {
  constructor(questEngine) {
    this._questEngine = questEngine;
    this._trackerInstanceId = QuestTracker._trackerInstanceCount;
    QuestTracker._trackerInstanceCount += 1;
  }
  static {
    __name(this, "QuestTracker");
  }
  static TRACKER_ANIMATION_STATUS_NONE = 0;
  static TRACKER_ANIMATION_STATUS_SLIDE_IN = 1;
  static TRACKER_ANIMATION_STATUS_SLIDE_OUT = 2;
  static TRACKER_ANIMATION_STATUS_COMPLETED_ANIMATION = 3;
  static TRACKER_ANIMATION_STATUS_PROGRESS_NUDGE = 4;
  static TRACKER_ANIMATION_STATUS_CLOSE_WAIT = 5;
  static TRACKER_ANIMATION_STATUS_PROMPT_ANIMATION = 6;
  static NUDGE_OFFSETS = [-2, -3, -2, 0, 2, 3, 2, 0, 2, 1, 0, 1];
  static SUCCESS_FRAMES = [1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 4];
  static MAX_SUCCESS_FRAME = 6;
  static PROMPT_SEQUENCE_REPEATS = 4;
  static PROMPT_SEQUENCE_REPEATS_QUEST_OPEN = 2;
  static PROMPT_FRAME_LENGTH_IN_MSECS = 200;
  static PROMPT_FRAMES = ["a", "b", "c", "d"];
  static PROMPT_DELAY_IN_MSECS = 1e4;
  static PROMPT_DELAY_ON_QUEST_OPEN_IN_MSECS = 0;
  static NO_PROMPT_DELAY = -1;
  static PROGRESS_BAR_LOC = new FlashPoint(10, 87);
  static PROGRESS_BAR_WIDTH = 162;
  static TRACKER_SLIDE_IN_SPEED = 0.01;
  static TRACKER_SLIDE_OUT_SPEED = 100;
  static COMPLETION_CLOSE_DELAY_IN_MSECS = 1e3;
  static TOOLBAR_EXTENSION_ID_PREFIX = "quest_tracker_";
  static OUT_SCREEN_MARGIN_X = 10;
  static _trackerInstanceCount = 0;
  _closeAfterAnimationsFinished = false;
  _getNextQuestWhenCompletionAnimationFinishes = false;
  _msecsUntilNextPromptFrame = 0;
  _msecsUntilPrompt = QuestTracker.NO_PROMPT_DELAY;
  _newQuestNotReceivedTimeout = null;
  _nudgeOffsetIndex = 0;
  _progressBar = null;
  _promptFrameIndex = -1;
  _promptWithNudge = false;
  _trackedQuest = null;
  _promptSequenceRepeatsLeft = 0;
  _remainingWait = 0;
  _startQuestTimeout = null;
  _successFrame = -1;
  _trackerAnimationStatus = QuestTracker.TRACKER_ANIMATION_STATUS_NONE;
  _window = null;
  _trackerInstanceId;
  dispose() {
    if (this._questEngine?.toolbar?.extensionView != null) {
      this._questEngine.toolbar.extensionView.detachExtension(this.getToolbarExtensionId());
    }
    this.clearStartQuestTimeout();
    this.clearNewQuestNotReceivedTimeout();
    this._questEngine = null;
    this._trackedQuest = null;
    this._window?.dispose();
    this._window = null;
    this._progressBar?.dispose();
    this._progressBar = null;
  }
  get disposed() {
    return this._questEngine == null;
  }
  onQuestCompleted(trackedQuest, showDialog) {
    if (this._window != null) {
      this.clearPrompt();
      this._trackedQuest = trackedQuest;
      this._nudgeOffsetIndex = 0;
      this.refreshTrackerDetails();
      this._successFrame = 0;
      this._trackerAnimationStatus = QuestTracker.TRACKER_ANIMATION_STATUS_COMPLETED_ANIMATION;
      this._getNextQuestWhenCompletionAnimationFinishes = !showDialog;
    }
  }
  onQuestCancelled() {
    this._trackedQuest = null;
    if (this._window != null) {
      this.clearPrompt();
      this._progressBar?.refresh(0, 100, -1, 0);
      this._trackerAnimationStatus = QuestTracker.TRACKER_ANIMATION_STATUS_SLIDE_OUT;
    }
  }
  startDefaultCampaign(defaultCampaign) {
    let integer = this._questEngine?.getInteger("new.identity", 0) ?? 0;
    if (this._questEngine == null || integer <= 0 || defaultCampaign === "" || this._startQuestTimeout != null) return;
    let startDelaySeconds = this._questEngine.getInteger("questing.startQuestDelayInSeconds", 30);
    this._startQuestTimeout = setTimeout(() => this.onStartQuestTimer(), startDelaySeconds * 1e3);
  }
  onRoomExit() {
    if (this._window == null || !this._window.visible) return;
    let moreInfoText = this._window.findChildByName("more_info_txt");
    let moreInfoRegion = this._window.findChildByName("more_info_region");
    if (moreInfoText != null) {
      moreInfoText.visible = false;
    }
    if (moreInfoRegion != null) {
      moreInfoRegion.visible = false;
    }
  }
  onQuest(trackedQuest) {
    this.clearStartQuestTimeout();
    this.clearNewQuestNotReceivedTimeout();
    let wasVisible = this._window?.visible === true;
    if (trackedQuest.waitPeriodSeconds > 0) {
      if (wasVisible) {
        this.setWindowVisible(false);
      }
      return;
    }
    this._trackedQuest = trackedQuest;
    this.prepareTrackerWindow();
    this.refreshTrackerDetails();
    this.refreshPromptFrames();
    this.setWindowVisible(true);
    this.hideSuccessFrames();
    if (wasVisible) {
      if (this._trackerAnimationStatus === QuestTracker.TRACKER_ANIMATION_STATUS_SLIDE_OUT) {
        this._trackerAnimationStatus = QuestTracker.TRACKER_ANIMATION_STATUS_SLIDE_IN;
      }
      this.setupPrompt(this._msecsUntilPrompt, QuestTracker.PROMPT_SEQUENCE_REPEATS, false);
    } else {
      if (this._window != null) {
        this._window.x = this.getOutScreenLocationX();
        this._trackerAnimationStatus = QuestTracker.TRACKER_ANIMATION_STATUS_SLIDE_IN;
        this.setupPrompt(
          QuestTracker.PROMPT_DELAY_ON_QUEST_OPEN_IN_MSECS,
          QuestTracker.PROMPT_SEQUENCE_REPEATS_QUEST_OPEN,
          false,
        );
      }
    }
  }
  forceWindowCloseAfterAnimationsFinished() {
    if (this._trackerAnimationStatus === QuestTracker.TRACKER_ANIMATION_STATUS_NONE) {
      this.setWindowVisible(false);
      this._closeAfterAnimationsFinished = false;
    } else {
      this._closeAfterAnimationsFinished = true;
    }
  }
  update(deltaMs) {
    if (this._window != null)
      switch ((this._progressBar?.updateView(deltaMs), this._trackerAnimationStatus)) {
        case QuestTracker.TRACKER_ANIMATION_STATUS_SLIDE_IN: {
          let defaultLocationX = this.getDefaultLocationX();
          let distance = this._window.x - defaultLocationX;
          if (distance > 0) {
            let step = Math.max(1, Math.round(distance * deltaMs * QuestTracker.TRACKER_SLIDE_IN_SPEED));
            this._window.x -= step;
          } else {
            this._trackerAnimationStatus = QuestTracker.TRACKER_ANIMATION_STATUS_NONE;
            this._window.x = defaultLocationX;
          }
          break;
        }
        case QuestTracker.TRACKER_ANIMATION_STATUS_SLIDE_OUT: {
          let outScreenLocationX = this.getOutScreenLocationX();
          let distance = this._window.width - this._window.x;
          if (distance > 0) {
            let step = Math.max(1, Math.round((deltaMs * QuestTracker.TRACKER_SLIDE_OUT_SPEED) / distance));
            this._window.x += step;
          } else {
            this._trackerAnimationStatus = QuestTracker.TRACKER_ANIMATION_STATUS_NONE;
            this._window.x = outScreenLocationX;
            this.setWindowVisible(false);
          }
          break;
        }
        case QuestTracker.TRACKER_ANIMATION_STATUS_COMPLETED_ANIMATION:
          this.hideSuccessFrames();
          {
            let successFrame = this.getSuccessFrame(QuestTracker.SUCCESS_FRAMES[this._successFrame]);
            if (successFrame != null) {
              successFrame.visible = true;
            }
          }
          this._successFrame += 1;
          if (this._successFrame >= QuestTracker.SUCCESS_FRAMES.length) {
            this._trackerAnimationStatus = QuestTracker.TRACKER_ANIMATION_STATUS_CLOSE_WAIT;
            this._remainingWait = QuestTracker.COMPLETION_CLOSE_DELAY_IN_MSECS;
          }
          break;
        case QuestTracker.TRACKER_ANIMATION_STATUS_PROMPT_ANIMATION:
          this.setQuestImageVisible(false);
          this.hidePromptFrames();
          this._msecsUntilNextPromptFrame -= deltaMs;
          {
            let promptFrame = this.getPromptFrame(QuestTracker.PROMPT_FRAMES[this._promptFrameIndex]);
            if (promptFrame != null) {
              promptFrame.visible = true;
            }
          }
          if (this._msecsUntilNextPromptFrame < 0) {
            this._msecsUntilNextPromptFrame = QuestTracker.PROMPT_FRAME_LENGTH_IN_MSECS;
            this._promptFrameIndex += 1;
            if (this._promptFrameIndex >= QuestTracker.PROMPT_FRAMES.length) {
              this._promptFrameIndex = 0;
              this._promptSequenceRepeatsLeft -= 1;
              if (this._promptSequenceRepeatsLeft < 1) {
                this.setupPrompt(
                  QuestTracker.PROMPT_DELAY_IN_MSECS,
                  QuestTracker.PROMPT_SEQUENCE_REPEATS_QUEST_OPEN,
                  true,
                );
                this._trackerAnimationStatus = QuestTracker.TRACKER_ANIMATION_STATUS_NONE;
              }
            }
          }
          break;
        case QuestTracker.TRACKER_ANIMATION_STATUS_PROGRESS_NUDGE:
          if (this._nudgeOffsetIndex >= QuestTracker.NUDGE_OFFSETS.length - 1) {
            this._window.x = this.getDefaultLocationX();
            this._trackerAnimationStatus = QuestTracker.TRACKER_ANIMATION_STATUS_NONE;
            this.setupPrompt(
              QuestTracker.PROMPT_DELAY_IN_MSECS,
              QuestTracker.PROMPT_SEQUENCE_REPEATS_QUEST_OPEN,
              false,
            );
          } else {
            this._window.x = this.getDefaultLocationX() + QuestTracker.NUDGE_OFFSETS[this._nudgeOffsetIndex];
            this._nudgeOffsetIndex += 1;
          }
          break;
        case QuestTracker.TRACKER_ANIMATION_STATUS_CLOSE_WAIT:
          this._remainingWait -= deltaMs;
          if (this._remainingWait < 0) {
            this._trackerAnimationStatus = QuestTracker.TRACKER_ANIMATION_STATUS_NONE;
            if (
              this._getNextQuestWhenCompletionAnimationFinishes &&
              !this._closeAfterAnimationsFinished &&
              this._questEngine != null
            ) {
              this._newQuestNotReceivedTimeout = setTimeout(() => this.onNewQuestNotReceived(), 600);
              this._questEngine.send(new OpenQuestTrackerMessageComposer());
            } else {
              this.setWindowVisible(false);
              this._closeAfterAnimationsFinished = false;
            }
          }
          break;
        case QuestTracker.TRACKER_ANIMATION_STATUS_NONE:
          if (this._msecsUntilPrompt !== QuestTracker.NO_PROMPT_DELAY) {
            this._msecsUntilPrompt -= deltaMs;
            if (this._msecsUntilPrompt < 0) {
              this._msecsUntilPrompt = QuestTracker.NO_PROMPT_DELAY;
              if (this._trackedQuest != null && this._questEngine?.isQuestWithPrompts(this._trackedQuest)) {
                if (this._promptWithNudge) {
                  this.startNudge();
                } else {
                  this._trackerAnimationStatus = QuestTracker.TRACKER_ANIMATION_STATUS_PROMPT_ANIMATION;
                  this._promptFrameIndex = 0;
                  this._msecsUntilNextPromptFrame = QuestTracker.PROMPT_FRAME_LENGTH_IN_MSECS;
                }
              }
            }
          }
          break;
      }
  }
  get campaignChainCode() {
    return this._trackedQuest?.campaignChainCode ?? null;
  }
  get canBeDisposed() {
    return this._trackedQuest == null
      ? true
      : this._window?.visible !== true && this._trackerAnimationStatus === QuestTracker.TRACKER_ANIMATION_STATUS_NONE;
  }
  refreshPromptFrames() {
    if (!(
      this._questEngine == null ||
      this._window == null ||
      this._trackedQuest == null ||
      !this._questEngine.isQuestWithPrompts(this._trackedQuest)
    ))
      for (let frameName of QuestTracker.PROMPT_FRAMES)
        this._questEngine.setupPromptFrameImage(this._window, this._trackedQuest, frameName);
  }
  prepareTrackerWindow() {
    if (
      this._window != null ||
      this._questEngine == null ||
      ((this._window = this._questEngine.getXmlWindow("QuestTracker")), this._window == null)
    )
      return;
    let moreInfoRegion = this._window.findChildByName("more_info_region");
    if (moreInfoRegion != null) {
      moreInfoRegion.procedure = (...args) => this.onMoreInfo(args[0], args[1]);
    }
    this.hideSuccessFrames();
    let contentContainer = this._window.findChildByName("content_cont");
    if (contentContainer != null) {
      this._progressBar = new ProgressBar(
        this._questEngine,
        contentContainer,
        QuestTracker.PROGRESS_BAR_WIDTH,
        "quests.tracker.progress",
        false,
        QuestTracker.PROGRESS_BAR_LOC,
      );
    }
  }
  hideSuccessFrames() {
    if (this._window != null)
      for (let i = 1; i <= QuestTracker.MAX_SUCCESS_FRAME; i++) {
        let successFrame = this.getSuccessFrame(i);
        if (successFrame != null) {
          successFrame.visible = false;
        }
      }
  }
  hidePromptFrames() {
    if (this._window != null)
      for (let frameName of QuestTracker.PROMPT_FRAMES) {
        let promptFrame = this.getPromptFrame(frameName);
        if (promptFrame != null) {
          promptFrame.visible = false;
        }
      }
  }
  getSuccessFrame(frameNumber) {
    return this._window?.findChildByName(`success_pic_${frameNumber}`) ?? null;
  }
  getPromptFrame(frameName) {
    return this._window?.findChildByName(`prompt_pic_${frameName}`) ?? null;
  }
  refreshTrackerDetails() {
    if (this._questEngine == null || this._window == null || this._trackedQuest == null) return;
    let questHeaderText = this._window.findChildByName("quest_header_txt");
    let descriptionText = this._window.findChildByName("desc_txt");
    let moreInfoText = this._window.findChildByName("more_info_txt");
    let moreInfoRegion = this._window.findChildByName("more_info_region");
    if (questHeaderText != null) {
      questHeaderText.caption = this._questEngine.localization.getLocalizationWithParams(
        "quests.tracker.caption",
        "",
        "quest_name",
        this._questEngine.getQuestName(this._trackedQuest),
      );
    }
    if (descriptionText != null) {
      descriptionText.caption = this._questEngine.getQuestDesc(this._trackedQuest);
    }
    if (moreInfoText != null) {
      moreInfoText.visible = this._questEngine.currentlyInRoom;
    }
    if (moreInfoRegion != null) {
      moreInfoRegion.visible = this._questEngine.currentlyInRoom;
    }
    let progressPercent = Math.ceil((100 * this._trackedQuest.completedSteps) / this._trackedQuest.totalSteps);
    this._progressBar?.refresh(progressPercent, 100, this._trackedQuest.id, 0);
    this._questEngine.setupQuestImage(this._window, this._trackedQuest);
  }
  onMoreInfo(windowEvent, windowModel) {
    if (!(windowEvent.type !== WindowMouseEvent.CLICK || this._questEngine == null || this._trackedQuest == null)) {
      this._questEngine.questController.questDetails.showDetails(this._trackedQuest);
    }
  }
  onNewQuestNotReceived() {
    this.setWindowVisible(false);
    this._closeAfterAnimationsFinished = false;
    this._newQuestNotReceivedTimeout = null;
  }
  getDefaultLocationX() {
    return 0;
  }
  getOutScreenLocationX() {
    return (this._window?.width ?? 0) + QuestTracker.OUT_SCREEN_MARGIN_X;
  }
  onStartQuestTimer() {
    this._startQuestTimeout = null;
    if (this._questEngine != null) {
      if (this.hasBlockingWindow()) {
        let integer = this._questEngine.getInteger("questing.startQuestDelayInSeconds", 30);
        this._startQuestTimeout = setTimeout(() => this.onStartQuestTimer(), integer * 1e3);
        return;
      }
      this._questEngine.questController.questDetails.openForNextQuest = this._questEngine.getBoolean(
        "questing.showDetailsForNextQuest",
      );
      this._questEngine.send(new StartCampaignMessageComposer(this._questEngine.questController.getDefaultCampaign()));
    }
  }
  hasBlockingWindow() {
    if (this._questEngine == null) return false;
    for (let i = 0; i <= 2; i++) {
      let desktop = this._questEngine.windowManager.getDesktop(i);
      if (desktop != null && this.hasBlockingWindowInLayer(desktop)) return true;
    }
    return false;
  }
  hasBlockingWindowInLayer(layer) {
    for (let i = 0; i < layer.numChildren; i++) {
      let child = layer.getChildAt(i);
      if (!(child == null || !child.visible)) {
        if (child.header != null) {
          if (child.name !== "mod_start_panel" && child.name !== "_frame") return true;
        } else if (child.name === "welcome_screen") return true;
      }
    }
    return false;
  }
  setQuestImageVisible(visible) {
    let questPicBitmap = this._window?.findChildByName("quest_pic_bitmap");
    if (questPicBitmap != null) {
      questPicBitmap.visible = visible;
    }
  }
  clearPrompt() {
    this.setupPrompt(QuestTracker.NO_PROMPT_DELAY, 0, false);
  }
  setupPrompt(msecsUntilPrompt, promptSequenceRepeatsLeft, promptWithNudge) {
    this.setQuestImageVisible(true);
    this.hidePromptFrames();
    this._msecsUntilPrompt = msecsUntilPrompt;
    this._promptSequenceRepeatsLeft = promptSequenceRepeatsLeft;
    this._promptWithNudge = promptWithNudge;
  }
  startNudge() {
    this._nudgeOffsetIndex = 0;
    this._trackerAnimationStatus = QuestTracker.TRACKER_ANIMATION_STATUS_PROGRESS_NUDGE;
  }
  setWindowVisible(visible) {
    if (this._window == null) return;
    this._window.visible = visible;
    let extensionView = this._questEngine?.toolbar?.extensionView;
    if (extensionView != null) {
      if (visible) {
        extensionView.attachExtension(this.getToolbarExtensionId(), this._window);
      } else {
        extensionView.detachExtension(this.getToolbarExtensionId());
      }
    }
  }
  getToolbarExtensionId() {
    return `${QuestTracker.TOOLBAR_EXTENSION_ID_PREFIX}${this._trackerInstanceId}`;
  }
  clearStartQuestTimeout() {
    if (this._startQuestTimeout != null) {
      clearTimeout(this._startQuestTimeout);
      this._startQuestTimeout = null;
    }
  }
  clearNewQuestNotReceivedTimeout() {
    if (this._newQuestNotReceivedTimeout != null) {
      clearTimeout(this._newQuestNotReceivedTimeout);
      this._newQuestNotReceivedTimeout = null;
    }
  }
};
