var TalentTrackController = class TalentTrackController {
  static {
    __name(this, "TalentTrackController");
  }
  static MODAL_DIALOG_LAYER = 3;
  static HORIZONTAL_MARGIN = 100;
  static LEVEL_PANE_PREFIX = "level_pane_";
  static BEGIN_PANE_PREFIX = "begin_";
  static NO_CITIZENSHIP_SUFFIX = "_no_citizenship";
  static PROGRESS_BAR_MARGIN = 40;
  _habboTalent;
  _disposed = false;
  _modalDialog = null;
  _window = null;
  _taskProgressPopup = null;
  _panorama = null;
  _talentTrack = null;
  _talentProgressMeter = null;
  _pendingGuideGroupId = -1;
  _desktopResizedListener = null;
  constructor(habboTalent) {
    this._habboTalent = habboTalent;
  }
  get disposed() {
    return this._disposed;
  }
  get window() {
    return this._window;
  }
  get talentTrack() {
    return this._talentTrack;
  }
  initialize() {
    this._habboTalent?.communicationManager?.addHabboConnectionMessageEvent(
      new TalentTrackMessageEvent((messageEvent) => {
        this.onTalentTrack(messageEvent);
      }),
    );
    this._habboTalent?.communicationManager?.addHabboConnectionMessageEvent(
      new HabboGroupDetailsMessageEvent((messageEvent) => {
        this.onGroupDetails(messageEvent);
      }),
    );
    this._habboTalent?.communicationManager?.addHabboConnectionMessageEvent(
      new EmailStatusResultEvent((messageEvent) => {
        this.onEmailStatus(messageEvent);
      }),
    );
    this._habboTalent?.communicationManager?.addHabboConnectionMessageEvent(
      new ChangeEmailResultEvent((messageEvent) => {
        this.onChangeEmailResult(messageEvent);
      }),
    );
  }
  dispose() {
    if (!this._disposed) {
      this._talentProgressMeter?.dispose();
      this.destroyTaskProgressDialog();
      this.destroyWindow();
      this._habboTalent = null;
      this._disposed = true;
    }
  }
  onTalentTrack(talentTrackMessageEvent) {
    let parser = ClassUtils.asType(talentTrackMessageEvent, TalentTrackMessageEvent)?.getParser() ?? null;
    if (parser != null) {
      this._talentTrack = parser.getTalentTrack();
      this.createWindow();
    }
  }
  onGroupDetails(groupDetailsMessageEvent) {
    if (groupDetailsMessageEvent.data.groupId === this._pendingGuideGroupId) {
      this._pendingGuideGroupId = -1;
      this._habboTalent?.navigator?.goToPrivateRoom(groupDetailsMessageEvent.data.roomId);
    }
  }
  onEmailStatus(emailStatusResultEvent) {
    let emailContainer = this.getEmailContainer();
    if (emailContainer == null) return;
    let parser = emailStatusResultEvent.getParser();
    let emailText = this.getEmailText();
    if (emailText != null) {
      emailText.text = parser.email;
    }
    let childByName = emailContainer.findChildByName("unverified_container");
    let childByName2 = emailContainer.findChildByName("verified_txt");
    if (childByName != null) {
      childByName.visible = !parser.isVerified;
    }
    if (childByName2 != null) {
      childByName2.visible = parser.isVerified;
    }
  }
  onChangeEmailResult(changeEmailResultEvent) {
    this.setEmailErrorStatus(true, changeEmailResultEvent.getParser().result);
  }
  createWindow() {
    this.destroyWindow();
    this._modalDialog = this._habboTalent?.getModalXmlWindow("talent_track");
    this._window = this._modalDialog?.rootWindow;
    if (this._window == null || this._talentTrack == null) return;
    this._window.procedure = (windowEvent, windowModel) => {
      this.onWindowEvent(windowEvent, windowModel);
    };
    if (this._modalDialog?.background != null) {
      this._modalDialog.background.procedure = (event) => {
        this.onTrackBackgroundEvent(event);
      };
    }
    let resizeListener = __name((windowEvent) => {
      this.onDesktopResized(windowEvent);
    }, "onDesktopResizedCallback");
    this._desktopResizedListener = resizeListener;
    this._habboTalent?.windowManager
      ?.getWindowContext(TalentTrackController.MODAL_DIALOG_LAYER)
      ?.getDesktopWindow()
      .addEventListener(WindowEvent.WINDOW_EVENT_RESIZED, resizeListener);
    this._panorama = this._window.findChildByName("panorama");
    let citizenshipEnabled = this._habboTalent?.citizenshipEnabled ?? false;
    for (let talentName of TalentEnum.asArray) {
      let beginPane = this._panorama?.getListItemByName(TalentTrackController.BEGIN_PANE_PREFIX + talentName);
      if (beginPane != null) {
        beginPane.visible = talentName === this._talentTrack.name && citizenshipEnabled;
        this.showAvatarInContainer(beginPane, beginPane.visible);
      }
      if (talentName !== TalentEnum.CITIZENSHIP) {
        beginPane = this._panorama?.getListItemByName(
          TalentTrackController.BEGIN_PANE_PREFIX + talentName + TalentTrackController.NO_CITIZENSHIP_SUFFIX,
        );
        if (beginPane != null) {
          beginPane.visible = talentName === this._talentTrack.name && !citizenshipEnabled;
          this.showAvatarInContainer(beginPane, beginPane.visible);
        }
      }
    }
    this.setCaption("frame_title", "${talent.track." + this._talentTrack.name + ".frame.title}");
    this.setCaption("frame_subtitle", "${talent.track." + this._talentTrack.name + ".frame.subtitle}");
    this.setCaption("progress_text", "${talent.track." + this._talentTrack.name + ".progress.title}");
    if (citizenshipEnabled && this._talentTrack.name !== TalentEnum.CITIZENSHIP) {
      this._talentTrack.removeFirstLevel();
    }
    let ongoingLevelIndex = 0;
    for (let i = 0; i < this._talentTrack.levels.length; i++) {
      let levelPane = this.createLevelPane(this._talentTrack.levels[i], i);
      if (levelPane != null) {
        this._panorama?.addListItem(levelPane);
      }
      if (this._talentTrack.levels[i].state === TalentTrack.STATE_ONGOING) {
        ongoingLevelIndex = i;
      }
    }
    this._talentProgressMeter = new TalentProgressMeter(this._habboTalent, this);
    this.resizeWindow();
    this.scrollToLevel(ongoingLevelIndex);
  }
  createLevelPane(talentTrackLevel, levelIndex) {
    let levelPane = this._window?.findChildByName("level_pane")?.clone();
    if (levelPane == null) return null;
    levelPane.name = TalentTrackController.LEVEL_PANE_PREFIX + levelIndex;
    this.setChildCaption(
      levelPane,
      "level_title",
      "${talent.track." + this._talentTrack?.name + ".level." + talentTrackLevel.level + ".title}",
    );
    this.setChildCaption(
      levelPane,
      "level_description",
      "${talent.track." + this._talentTrack?.name + ".level." + talentTrackLevel.level + ".description}",
    );
    let childByName = levelPane.findChildByName("level_illustration");
    if (childByName != null) {
      childByName.caption =
        "${image.library.url}talent/" + this._talentTrack?.name + "_" + talentTrackLevel.level + ".png";
    }
    let childByName2 = levelPane.findChildByName("task_list_top");
    let childByName3 = levelPane.findChildByName("task_list_bottom");
    for (let task of talentTrackLevel.tasks) {
      let taskPane = this.createTaskPane(task);
      if (taskPane != null) {
        if ((childByName2?.numListItems ?? 0) <= (childByName3?.numListItems ?? 0)) {
          childByName2?.addListItem(taskPane);
        } else {
          childByName3?.addListItem(taskPane);
        }
      }
    }
    childByName2?.arrangeListItems();
    childByName3?.arrangeListItems();
    return levelPane;
  }
  createTaskPane(task) {
    let paneName =
      task.state === TalentTrack.STATE_ACHIEVED
        ? "task_achieved"
        : task.state === TalentTrack.STATE_ONGOING
          ? "task_ongoing"
          : "task_locked";
    let taskPane = this._window?.findChildByName(paneName)?.clone();
    if (taskPane == null || task.badgeCode === "") return null;
    let childByName = taskPane.findChildByName("badge");
    if (childByName?.widget != null && task.state !== TalentTrack.STATE_LOCKED) {
      childByName.widget.badgeId = task.badgeCode;
    }
    let childByName2 = taskPane.findChildByName("title");
    let childByName3 = taskPane.findChildByName("description");
    if (childByName2 != null) {
      childByName2.caption = (
        this._habboTalent?.localizationManager?.getAchievementName(task.badgeCode) ?? ""
      ).toUpperCase();
    }
    if (childByName3 != null) {
      childByName3.caption = this._habboTalent?.localizationManager?.getAchievementInstruction(task.badgeCode) ?? "";
    }
    let ongoingRegion = taskPane.findChildByName("task_ongoing_region");
    if (ongoingRegion != null) {
      ongoingRegion.id = task.achievementId;
    }
    return taskPane;
  }
  setCaption(name, caption) {
    let childByName = this._window?.findChildByName(name);
    if (childByName != null) {
      childByName.caption = caption;
    }
  }
  setChildCaption(parent, name, caption) {
    let childByName = parent.findChildByName(name);
    if (childByName != null) {
      childByName.caption = caption;
    }
  }
  showAvatarInContainer(container, visible) {
    if (!visible) return;
    let childByName = container.findChildByName("avatar_image");
    if (childByName?.widget != null) {
      childByName.widget.figure = this._habboTalent?.sessionManager?.figure ?? "";
    }
  }
  resizeWindow() {
    if (this._window != null) {
      this._window.x = TalentTrackController.HORIZONTAL_MARGIN;
      this._window.width = this._window.desktop.width - 2 * TalentTrackController.HORIZONTAL_MARGIN;
      this._talentProgressMeter?.resize();
      this._panorama?.arrangeListItems();
      this._window.invalidate();
    }
  }
  onDesktopResized(windowEvent) {
    this.resizeWindow();
  }
  onWindowEvent(windowEvent, windowModel) {
    if (!(this._window == null || this._window.disposed || windowEvent.type !== WindowMouseEvent.CLICK))
      switch (windowModel.name) {
        case "header_button_close":
          this.destroyWindow();
          break;
        case "progress_container": {
          let localX = windowEvent.localX;
          if (localX < TalentTrackController.PROGRESS_BAR_MARGIN) {
            if (this._panorama) {
              this._panorama.scrollH = 0;
            }
          } else {
            if (localX > (this._talentProgressMeter?.width ?? 0) - TalentTrackController.PROGRESS_BAR_MARGIN) {
              if (this._panorama) {
                this._panorama.scrollH = 1;
              }
            } else {
              this.scrollToLevel(
                Math.floor(localX / Math.max(this._talentProgressMeter?.progressPerLevelWidth ?? 1, 1)),
              );
            }
          }
          break;
        }
        case "task_ongoing_region":
          this.createTaskProgressDialog(windowModel.id);
          break;
        case "citizenship_button":
          this._habboTalent?.tracking?.trackTalentTrackOpen(TalentEnum.CITIZENSHIP, "talentrack");
          this._habboTalent?.send(new GetTalentTrackMessageComposer(TalentEnum.CITIZENSHIP));
          break;
        case "button_track_citizenship":
          break;
        case "button_track_helper":
          break;
        case TalentTrackTask.SAFETY_QUIZ_GRADUATE_1:
          this.closeAndLog(windowModel.name);
          this._habboTalent?.habboHelp?.showSafetyBooklet();
          break;
      }
  }
  onTrackBackgroundEvent(event) {
    if (event.type === WindowMouseEvent.CLICK) {
      this.destroyWindow();
    }
  }
  scrollToLevel(level) {
    if (this._panorama == null) return;
    if (level === 0) {
      this._panorama.scrollH = 0;
      return;
    }
    let listItemByName = this._panorama.getListItemByName(TalentTrackController.LEVEL_PANE_PREFIX + level);
    if (listItemByName != null) {
      this._panorama.scrollH = MathUtil.map(
        listItemByName.x - 20,
        0,
        this._panorama.scrollableRegion.width - this._panorama.visibleRegion.width,
        0,
        1,
      );
    }
  }
  createTaskProgressDialog(achievementId) {
    this.destroyTaskProgressDialog();
    let taskByAchievementId = this._talentTrack?.findTaskByAchievementId(achievementId) ?? null;
    if (taskByAchievementId == null || taskByAchievementId.badgeCode === "") return;
    if (taskByAchievementId.badgeCode === TalentTrackTask.GUIDE_ADVERTISEMENT_READER_1) {
      this.setupTourAdvertisement();
      return;
    }
    this._taskProgressPopup = this._habboTalent?.getModalXmlWindow("task_progress_dialog");
    let rootWindow = this._taskProgressPopup?.rootWindow;
    if (rootWindow == null) return;
    let taskProgressPopup = this._taskProgressPopup;
    if (taskProgressPopup == null) return;
    taskProgressPopup.background.procedure = (event) => {
      this.onTaskProgressBackgroundEvent(event);
    };
    rootWindow.procedure = (windowEvent, windowModel) => {
      this.onTaskProgressWindowEvent(windowEvent, windowModel);
    };
    this.setChildCaption(
      rootWindow,
      "instruction",
      this._habboTalent?.localizationManager?.getAchievementInstruction(taskByAchievementId.badgeCode) ?? "",
    );
    this.setChildCaption(
      rootWindow,
      "title",
      this._habboTalent?.localizationManager?.getAchievementName(taskByAchievementId.badgeCode) ?? "",
    );
    this.setChildCaption(
      rootWindow,
      "progress_text",
      (this._habboTalent?.localizationManager?.getLocalization("talent.track.task.progress.dialog.progress") ?? "") +
        " " +
        taskByAchievementId.currentScore +
        "/" +
        taskByAchievementId.totalScore,
    );
    let childByName = rootWindow.findChildByName("badge");
    if (childByName?.widget != null) {
      childByName.widget.badgeId = taskByAchievementId.badgeCode;
    }
    let childByName2 = rootWindow.findChildByName("action_link");
    if (childByName2 != null) {
      childByName2.name = taskByAchievementId.badgeCode;
    }
    if (taskByAchievementId.badgeCode === TalentTrackTask.EMAIL_VERIFICATION_1 && this.emailChangeEnabled) {
      let emailContainer = this.getEmailContainer();
      if (emailContainer != null) {
        emailContainer.visible = true;
        let childByName = emailContainer.findChildByName("change_email_region");
        if (childByName != null) {
          childByName.procedure = (event) => {
            this.onChangeEmail(event);
          };
        }
        let emailText = this.getEmailText();
        if (emailText != null) {
          emailText.procedure = (event) => {
            this.onEmailTxt(event);
          };
        }
        this._habboTalent?.send(new GetEmailStatusComposer());
        this.setEmailErrorStatus(false);
      }
    }
  }
  onTaskProgressWindowEvent(windowEvent, windowModel) {
    if (!(
      this._taskProgressPopup == null ||
      this._taskProgressPopup.disposed ||
      windowEvent.type !== WindowMouseEvent.CLICK
    ))
      switch (windowModel.name) {
        case "header_button_close":
        case "thanks_button":
          this.destroyTaskProgressDialog();
          break;
        case TalentTrackTask.WAY_GRADUATE_1:
          this.closeAndLog(windowModel.name);
          this._habboTalent?.habboHelp?.showHabboWay();
          break;
        case TalentTrackTask.GUIDE_GROUP_MEMBER_1: {
          this.closeAndLog(windowModel.name);
          let integer = this._habboTalent?.getInteger("guide.help.alpha.groupid", 0) ?? 0;
          if (integer > 0) {
            this._pendingGuideGroupId = integer;
            this._habboTalent?.send(new GetHabboGroupDetailsMessageComposer(integer, false));
          }
          break;
        }
        case TalentTrackTask.SAFETY_QUIZ_GRADUATE_1:
          this.closeAndLog(windowModel.name);
          this._habboTalent?.habboHelp?.showSafetyBooklet();
          break;
        case TalentTrackTask.ROOM_ENTRY_1:
        case TalentTrackTask.ROOM_ENTRY_2:
          this.closeAndLog(windowModel.name);
          this._habboTalent?.navigator?.openNavigator(null);
          break;
        case TalentTrackTask.AVATAR_LOOKS_1:
          this.closeAndLog(windowModel.name);
          this._habboTalent?.avatarEditor?.openEditor(AvatarEditorInstanceId.OWN_AVATAR_EDITOR, null, null, true);
          this._habboTalent?.avatarEditor?.loadOwnAvatarInEditor(AvatarEditorInstanceId.OWN_AVATAR_EDITOR);
          break;
      }
  }
  setupTourAdvertisement() {
    this._taskProgressPopup = this._habboTalent?.getModalXmlWindow("tour_task_progress_dialog");
    let rootWindow = this._taskProgressPopup?.rootWindow;
    if (rootWindow?.findChildByName("take_tour_button") != null) {
      rootWindow.findChildByName("take_tour_button").procedure = (event) => {
        this.onTakeTour(event);
      };
    }
    if (rootWindow?.findChildByName("decline_tour_region") != null) {
      rootWindow.findChildByName("decline_tour_region").procedure = (event) => {
        this.onDeclineTour(event);
      };
    }
    if (rootWindow?.findChildByName("header_button_close") != null) {
      rootWindow.findChildByName("header_button_close").procedure = (event) => {
        this.onCloseTourAd(event);
      };
    }
  }
  onTakeTour(event) {
    if (event.type === WindowMouseEvent.CLICK) {
      this.destroyWindow();
      this.destroyTaskProgressDialog();
      this._habboTalent?.send(new GuideAdvertisementReadMessageComposer());
      this._habboTalent?.habboHelp?.requestGuide();
      this._habboTalent?.tracking?.trackEventLog("Help", "", "tour.new_user.accept");
      this._habboTalent?.tracking?.trackGoogle("newbieTourWindow", "click_acceptTour");
    }
  }
  onCloseTourAd(event) {
    if (event.type === WindowMouseEvent.CLICK) {
      this.destroyTaskProgressDialog();
    }
  }
  onDeclineTour(event) {
    if (event.type === WindowMouseEvent.CLICK) {
      this.destroyWindow();
      this.destroyTaskProgressDialog();
      this._habboTalent?.send(new GuideAdvertisementReadMessageComposer());
      this._habboTalent?.tracking?.trackEventLog("Help", "", "tour.new_user.cancel");
      this._habboTalent?.tracking?.trackGoogle("newbieTourWindow", "click_refuseTour");
    }
  }
  onChangeEmail(event) {
    if (event.type === WindowMouseEvent.CLICK) {
      this._habboTalent?.send(new ChangeEmailComposer(this.getEmailText()?.text ?? ""));
    }
  }
  onEmailTxt(event) {
    if (event.type === WindowEvent.WINDOW_EVENT_FOCUSED) {
      this.setEmailErrorStatus(false);
    }
  }
  onTaskProgressBackgroundEvent(event) {
    if (event.type === WindowMouseEvent.CLICK) {
      this.destroyTaskProgressDialog();
    }
  }
  closeAndLog(taskName) {
    this.destroyWindow();
    this._habboTalent?.tracking?.trackEventLog(
      "Talent",
      this._talentTrack?.name ?? "",
      "talent.progress.click_activity",
      taskName,
    );
  }
  getEmailContainer() {
    return this._taskProgressPopup?.rootWindow != null
      ? this._taskProgressPopup.rootWindow.findChildByName("email_container")
      : null;
  }
  getEmailText() {
    return this.getEmailContainer()?.findChildByName("email_txt");
  }
  setEmailErrorStatus(submitted, resultCode = 0) {
    let emailContainer = this.getEmailContainer();
    if (emailContainer == null) return;
    let showError = submitted && resultCode !== ChangeEmailResultParser.EMAIL_STATUS_OK;
    this.setChildCaption(emailContainer, "error_txt", "${welcome.gift.email.error." + resultCode + "}");
    let childByName = emailContainer.findChildByName("error_txt");
    let childByName2 = emailContainer.findChildByName("error_border");
    let childByName3 = emailContainer.findChildByName("change_email_region");
    let changedContainer = emailContainer.findChildByName("changed_container");
    if (childByName != null) {
      childByName.visible = showError;
    }
    if (childByName2 != null) {
      childByName2.visible = showError;
    }
    if (childByName3 != null) {
      childByName3.visible = !submitted;
    }
    if (changedContainer != null) {
      changedContainer.visible = submitted && resultCode === ChangeEmailResultParser.EMAIL_STATUS_OK;
    }
  }
  destroyTaskProgressDialog() {
    this._taskProgressPopup?.dispose();
    this._taskProgressPopup = null;
  }
  destroyWindow() {
    this._modalDialog?.dispose();
    this._modalDialog = null;
    this._window = null;
    if (this._desktopResizedListener != null) {
      this._habboTalent?.windowManager
        ?.getWindowContext(TalentTrackController.MODAL_DIALOG_LAYER)
        ?.getDesktopWindow()
        .removeEventListener(WindowEvent.WINDOW_EVENT_RESIZED, this._desktopResizedListener);
      this._desktopResizedListener = null;
    }
  }
  get emailChangeEnabled() {
    return this._habboTalent?.getBoolean("talent.progress.emailchange.enabled") ?? false;
  }
};
