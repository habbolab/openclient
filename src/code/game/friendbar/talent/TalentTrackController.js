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
      new TalentTrackMessageEvent((e) => {
        this.onTalentTrack(e);
      }),
    );
    this._habboTalent?.communicationManager?.addHabboConnectionMessageEvent(
      new HabboGroupDetailsMessageEvent((e) => {
        this.onGroupDetails(e);
      }),
    );
    this._habboTalent?.communicationManager?.addHabboConnectionMessageEvent(
      new EmailStatusResultEvent((e) => {
        this.onEmailStatus(e);
      }),
    );
    this._habboTalent?.communicationManager?.addHabboConnectionMessageEvent(
      new ChangeEmailResultEvent((e) => {
        this.onChangeEmailResult(e);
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
    this._window.procedure = (a, s) => {
      this.onWindowEvent(a, s);
    };
    if (this._modalDialog?.background != null) {
      this._modalDialog.background.procedure = (a) => {
        this.onTrackBackgroundEvent(a);
      };
    }
    let e = __name((a) => {
      this.onDesktopResized(a);
    }, "onDesktopResizedCallback");
    this._desktopResizedListener = e;
    this._habboTalent?.windowManager
      ?.getWindowContext(TalentTrackController.MODAL_DIALOG_LAYER)
      ?.getDesktopWindow()
      .addEventListener(WindowEvent.WINDOW_EVENT_RESIZED, e);
    this._panorama = this._window.findChildByName("panorama");
    let citizenshipEnabled = this._habboTalent?.citizenshipEnabled ?? false;
    for (let a of TalentEnum.asArray) {
      let s = this._panorama?.getListItemByName(TalentTrackController.BEGIN_PANE_PREFIX + a);
      if (s != null) {
        s.visible = a === this._talentTrack.name && citizenshipEnabled;
        this.showAvatarInContainer(s, s.visible);
      }
      if (a !== TalentEnum.CITIZENSHIP) {
        s = this._panorama?.getListItemByName(
          TalentTrackController.BEGIN_PANE_PREFIX + a + TalentTrackController.NO_CITIZENSHIP_SUFFIX,
        );
        if (s != null) {
          s.visible = a === this._talentTrack.name && !citizenshipEnabled;
          this.showAvatarInContainer(s, s.visible);
        }
      }
    }
    this.setCaption("frame_title", "${talent.track." + this._talentTrack.name + ".frame.title}");
    this.setCaption("frame_subtitle", "${talent.track." + this._talentTrack.name + ".frame.subtitle}");
    this.setCaption("progress_text", "${talent.track." + this._talentTrack.name + ".progress.title}");
    if (citizenshipEnabled && this._talentTrack.name !== TalentEnum.CITIZENSHIP) {
      this._talentTrack.removeFirstLevel();
    }
    let r = 0;
    for (let i = 0; i < this._talentTrack.levels.length; i++) {
      let levelPane = this.createLevelPane(this._talentTrack.levels[i], i);
      if (levelPane != null) {
        this._panorama?.addListItem(levelPane);
      }
      if (this._talentTrack.levels[i].state === TalentTrack.STATE_ONGOING) {
        r = i;
      }
    }
    this._talentProgressMeter = new TalentProgressMeter(this._habboTalent, this);
    this.resizeWindow();
    this.scrollToLevel(r);
  }
  createLevelPane(talentTrackLevel, t) {
    let r = this._window?.findChildByName("level_pane")?.clone();
    if (r == null) return null;
    r.name = TalentTrackController.LEVEL_PANE_PREFIX + t;
    this.setChildCaption(
      r,
      "level_title",
      "${talent.track." + this._talentTrack?.name + ".level." + talentTrackLevel.level + ".title}",
    );
    this.setChildCaption(
      r,
      "level_description",
      "${talent.track." + this._talentTrack?.name + ".level." + talentTrackLevel.level + ".description}",
    );
    let childByName = r.findChildByName("level_illustration");
    if (childByName != null) {
      childByName.caption =
        "${image.library.url}talent/" + this._talentTrack?.name + "_" + talentTrackLevel.level + ".png";
    }
    let childByName2 = r.findChildByName("task_list_top");
    let childByName3 = r.findChildByName("task_list_bottom");
    for (let d of talentTrackLevel.tasks) {
      let taskPane = this.createTaskPane(d);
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
    return r;
  }
  createTaskPane(e) {
    let t =
      e.state === TalentTrack.STATE_ACHIEVED
        ? "task_achieved"
        : e.state === TalentTrack.STATE_ONGOING
          ? "task_ongoing"
          : "task_locked";
    let r = this._window?.findChildByName(t)?.clone();
    if (r == null || e.badgeCode === "") return null;
    let childByName = r.findChildByName("badge");
    if (childByName?.widget != null && e.state !== TalentTrack.STATE_LOCKED) {
      childByName.widget.badgeId = e.badgeCode;
    }
    let childByName2 = r.findChildByName("title");
    let childByName3 = r.findChildByName("description");
    if (childByName2 != null) {
      childByName2.caption = (
        this._habboTalent?.localizationManager?.getAchievementName(e.badgeCode) ?? ""
      ).toUpperCase();
    }
    if (childByName3 != null) {
      childByName3.caption = this._habboTalent?.localizationManager?.getAchievementInstruction(e.badgeCode) ?? "";
    }
    let d = r.findChildByName("task_ongoing_region");
    if (d != null) {
      d.id = e.achievementId;
    }
    return r;
  }
  setCaption(e, t) {
    let childByName = this._window?.findChildByName(e);
    if (childByName != null) {
      childByName.caption = t;
    }
  }
  setChildCaption(e, t, r) {
    let childByName = e.findChildByName(t);
    if (childByName != null) {
      childByName.caption = r;
    }
  }
  showAvatarInContainer(e, t) {
    if (!t) return;
    let childByName = e.findChildByName("avatar_image");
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
  scrollToLevel(e) {
    if (this._panorama == null) return;
    if (e === 0) {
      this._panorama.scrollH = 0;
      return;
    }
    let listItemByName = this._panorama.getListItemByName(TalentTrackController.LEVEL_PANE_PREFIX + e);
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
  createTaskProgressDialog(e) {
    this.destroyTaskProgressDialog();
    let taskByAchievementId = this._talentTrack?.findTaskByAchievementId(e) ?? null;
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
    taskProgressPopup.background.procedure = (d) => {
      this.onTaskProgressBackgroundEvent(d);
    };
    rootWindow.procedure = (d, c) => {
      this.onTaskProgressWindowEvent(d, c);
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
          childByName.procedure = (l) => {
            this.onChangeEmail(l);
          };
        }
        let emailText = this.getEmailText();
        if (emailText != null) {
          emailText.procedure = (l) => {
            this.onEmailTxt(l);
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
      rootWindow.findChildByName("take_tour_button").procedure = (t) => {
        this.onTakeTour(t);
      };
    }
    if (rootWindow?.findChildByName("decline_tour_region") != null) {
      rootWindow.findChildByName("decline_tour_region").procedure = (t) => {
        this.onDeclineTour(t);
      };
    }
    if (rootWindow?.findChildByName("header_button_close") != null) {
      rootWindow.findChildByName("header_button_close").procedure = (t) => {
        this.onCloseTourAd(t);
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
  closeAndLog(e) {
    this.destroyWindow();
    this._habboTalent?.tracking?.trackEventLog(
      "Talent",
      this._talentTrack?.name ?? "",
      "talent.progress.click_activity",
      e,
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
  setEmailErrorStatus(e, t = 0) {
    let emailContainer = this.getEmailContainer();
    if (emailContainer == null) return;
    let a = e && t !== ChangeEmailResultParser.EMAIL_STATUS_OK;
    this.setChildCaption(emailContainer, "error_txt", "${welcome.gift.email.error." + t + "}");
    let childByName = emailContainer.findChildByName("error_txt");
    let childByName2 = emailContainer.findChildByName("error_border");
    let childByName3 = emailContainer.findChildByName("change_email_region");
    let c = emailContainer.findChildByName("changed_container");
    if (childByName != null) {
      childByName.visible = a;
    }
    if (childByName2 != null) {
      childByName2.visible = a;
    }
    if (childByName3 != null) {
      childByName3.visible = !e;
    }
    if (c != null) {
      c.visible = e && t === ChangeEmailResultParser.EMAIL_STATUS_OK;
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
