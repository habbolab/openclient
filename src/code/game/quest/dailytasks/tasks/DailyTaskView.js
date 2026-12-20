var DailyTaskView = class DailyTaskView {
  constructor(dailyTask, controller) {
    this._dailyTask = dailyTask;
    this._controller = controller;
    this._window = this._controller.view?.taskTemplate?.clone();
    this._progressBar = new ProgressBar(
      this._controller.questEngine,
      this.progressBarContainer,
      Math.max(0, (this.progressBarContainer?.width ?? 0) - 8),
      "quests.tracker.progress",
      true,
      new FlashPoint(0, 0),
      true,
    );
    for (let reward of this._dailyTask.rewards) {
      let dailyTaskRewardView = new DailyTaskRewardView(reward, this._controller);
      this._rewardViews.push(dailyTaskRewardView);
      this.rewardsList?.addListItem(dailyTaskRewardView.window);
    }
    this.claimButton?.addEventListener(WindowMouseEvent.CLICK, this.onClaimClicked);
    this.initializeUI();
  }
  static {
    __name(this, "DailyTaskView");
  }
  static TASK_IMAGE_BASE_URL = "${image.library.dailytasks.url}";
  static BACKGROUND_GREEN = 13033652;
  static TASK_NAME_GREEN = 4960837;
  static REWARD_GREEN = 10931858;
  static BACKGROUND_ORANGE = 15916471;
  static TITLE_ORANGE = 15511865;
  static REWARD_ORANGE = 15714445;
  static BACKGROUND_YELLOW = 15725493;
  static TASK_NAME_YELLOW = 14208611;
  static REWARD_YELLOW = 14804370;
  _window = null;
  _rewardViews = [];
  _disposed = false;
  _waitingForProgressAnimation = false;
  _progressBar;
  get dailyTask() {
    return this._dailyTask;
  }
  get window() {
    return this._window;
  }
  updateStatusAndRepeatsUI(animate = true) {
    if (this._dailyTask.status === DailyTaskInfo.STATUS_COMPLETED && this.progressBarContainer?.visible && animate) {
      this._progressBar?.refresh(
        this._dailyTask.requiredRepeats,
        this._dailyTask.requiredRepeats,
        this._dailyTask.taskId,
        0,
      );
      this._waitingForProgressAnimation = true;
      return;
    }
    if (this._dailyTask.status === DailyTaskInfo.STATUS_ACTIVE) {
      if (!this._dailyTask.isBonus && this._window != null) {
        this._window.color = DailyTaskView.BACKGROUND_ORANGE;
        if (this.rewardTitleBorder) {
          this.rewardTitleBorder.color = DailyTaskView.REWARD_ORANGE;
        }
        if (this.taskNameBorder) {
          this.taskNameBorder.color = DailyTaskView.TITLE_ORANGE;
        }
      }
      if (this.completionContainer) {
        this.completionContainer.visible = false;
      }
      if (this.claimButtonContainer) {
        this.claimButtonContainer.visible = false;
      }
      if (this.progressBarContainer != null) {
        this.progressBarContainer.visible = true;
      }
      this._progressBar?.refresh(this._dailyTask.repeats, this._dailyTask.requiredRepeats, this._dailyTask.taskId, 0);
      return;
    }
    if (!this._dailyTask.isBonus && this._window != null) {
      this._window.color = DailyTaskView.BACKGROUND_GREEN;
      if (this.rewardTitleBorder) {
        this.rewardTitleBorder.color = DailyTaskView.REWARD_GREEN;
      }
      if (this.taskNameBorder) {
        this.taskNameBorder.color = DailyTaskView.TASK_NAME_GREEN;
      }
    }
    if (this.completionContainer) {
      this.completionContainer.visible = true;
    }
    if (this.claimButtonContainer) {
      this.claimButtonContainer.visible = true;
    }
    if (this._dailyTask.status === DailyTaskInfo.STATUS_CLAIMED) {
      this.claimButton?.disable();
      if (this.claimButtonText) {
        this.claimButtonText.text = this.localize("dailytasks.claimed");
      }
    } else {
      this.claimButton?.enable();
      if (this.claimButtonText) {
        this.claimButtonText.text = this.localize("dailytasks.claim");
      }
    }
    if (this.progressBarContainer != null) {
      this.progressBarContainer.visible = false;
    }
  }
  update(delta) {
    if (this.progressBarContainer?.visible) {
      this._progressBar?.updateView(delta);
    }
    if (this._waitingForProgressAnimation && this._progressBar?.isUpdating === false) {
      this._waitingForProgressAnimation = false;
      this.updateStatusAndRepeatsUI(false);
    }
  }
  dispose() {
    if (!this._disposed) {
      this.claimButton?.removeEventListener(WindowMouseEvent.CLICK, this.onClaimClicked);
      for (let rewardView of this._rewardViews) rewardView.dispose();
      this._rewardViews = [];
      this._progressBar?.dispose();
      this._progressBar = null;
      this._window?.dispose();
      this._window = null;
      this._controller = null;
      this._dailyTask = null;
      this._disposed = true;
    }
  }
  get disposed() {
    return this._disposed;
  }
  initializeUI() {
    if (this.taskTitleTxt != null) {
      this.taskTitleTxt.text = this.localize(this._dailyTask.nameLocalizationKey);
    }
    if (this.taskDescTxt != null) {
      this.taskDescTxt.text = this.localize(this._dailyTask.descriptionLocalizationKey);
    }
    if (this.infoHoverRegion != null) {
      this.infoHoverRegion.toolTipCaption = this.localize(this._dailyTask.hintLocalizationKey);
    }
    if (this._dailyTask.isBonus && this._window != null) {
      this._window.color = DailyTaskView.BACKGROUND_YELLOW;
      if (this.rewardTitleBorder) {
        this.rewardTitleBorder.color = DailyTaskView.REWARD_YELLOW;
      }
      if (this.taskNameBorder) {
        this.taskNameBorder.color = DailyTaskView.TASK_NAME_YELLOW;
      }
    }
    if (this.taskImageStaticBitmap != null) {
      this.taskImageStaticBitmap.assetUri = this.imageUrl;
    }
    this.updateStatusAndRepeatsUI();
  }
  onClaimClicked = __name(() => {
    this.claimButton?.disable();
    this._controller.claimTask(this._dailyTask.taskId);
  }, "onClaimClicked");
  get imageUrl() {
    return `${DailyTaskView.TASK_IMAGE_BASE_URL}${this._dailyTask.taskCode}${this._dailyTask.imageVersion}.png`;
  }
  localize(key) {
    return this._controller.localizationManager?.getLocalization(key, key) ?? key;
  }
  get taskNameBorder() {
    return this._window?.findChildByName("task_name_cont");
  }
  get rewardTitleBorder() {
    return this._window?.findChildByName("reward_title_border");
  }
  get taskTitleTxt() {
    return this._window?.findChildByName("task_title_txt");
  }
  get taskDescTxt() {
    return this._window?.findChildByName("task_desc_txt");
  }
  get infoHoverRegion() {
    return this._window?.findChildByName("info_hover_region");
  }
  get taskImageStaticBitmap() {
    return this._window?.findChildByName("task_static_bitmap");
  }
  get completionContainer() {
    return this._window?.findChildByName("completion_cont");
  }
  get rewardsList() {
    return this._window?.findChildByName("rewards_list");
  }
  get claimButtonContainer() {
    return this._window?.findChildByName("claim_button_container");
  }
  get claimButtonText() {
    return this._window?.findChildByName("claim_txt");
  }
  get claimButton() {
    return this._window?.findChildByName("claim_button");
  }
  get progressBarContainer() {
    return this._window?.findChildByName("progress_bar_wrapper");
  }
};
