var RoomCompetitionController = class RoomCompetitionController {
  constructor(e) {
    this._questEngine = e;
    this._hideTimer.addEventListener(TimerEvent.TIMER, this.onHideTimer);
  }
  static {
    __name(this, "RoomCompetitionController");
  }
  static INDENT_LEFT = 270;
  static INDENT_RIGHT = 200;
  static INDENT_TOP = 4;
  _window = null;
  _goalCode = "";
  _competitionGoalId = 0;
  _remainingVotes = 0;
  _submit = false;
  _dontShowAgain = false;
  _hideTimer = new Timer(3e3, 1);
  _result = 0;
  _pendingFurniImageWindows = new HabboMap();
  dispose() {
    this._questEngine = null;
    this._window?.dispose();
    this._window = null;
    this._hideTimer.removeEventListener(TimerEvent.TIMER, this.onHideTimer);
    this._hideTimer.reset();
    this._pendingFurniImageWindows.dispose();
    this._pendingFurniImageWindows = null;
  }
  get disposed() {
    return this._window == null;
  }
  onCompetitionVotingInfo(e) {
    let t = e.getParser();
    this._remainingVotes = t.votesRemaining;
    let r = t.isVotingAllowedForUser;
    let a = t.resultCode;
    this.refreshContent(t.goalId, false, t.goalCode, `${a}`);
    this.setInfoRegionProc(
      a === CompetitionVotingResultCode.REQUIRED_PERK_MISSING ? this.onTalents : this.onAlertIgnored,
    );
    if (this.getActionButton != null) {
      this.getActionButton.procedure = this.onVote;
      this.getActionButton.visible = this._remainingVotes > 0 && r;
    }
    if (this.getButtonInfoText != null) {
      this.getButtonInfoText.visible = r;
    }
  }
  onCompetitionEntrySubmitResult(e) {
    let t = ClassUtils.getParserAs(e, CompetitionEntrySubmitResultMessageParser);
    if (t != null && t.result !== CompetitionEntrySubmitResultMessageParser.ROOM_TOO_OLD) {
      this.refreshContent(t.goalId, true, t.goalCode, `${t.result}`);
      this._result = t.result;
      if (this._result === CompetitionEntrySubmitResultMessageParser.ASK_FOR_CONFIRM) {
        this.setInfoRegionProc(null);
        if (this.getActionButton) {
          this.getActionButton.procedure = this.onConfirm;
        }
      } else {
        if (this._result === CompetitionEntrySubmitResultMessageParser.ASK_FOR_ACCEPT_RULES) {
          this.setInfoRegionProc(this.onGoToHotelView);
          if (this.getActionButton) {
            this.getActionButton.procedure = this.onAccept;
          }
        } else {
          if (this._result === CompetitionEntrySubmitResultMessageParser.ASK_FOR_SUBMIT) {
            this.setInfoRegionProc(this.onGoToHotelView);
            if (this.getActionButton) {
              this.getActionButton.procedure = this.onSubmit;
            }
          } else {
            if (this._result === CompetitionEntrySubmitResultMessageParser.PREREQUISITES_NOT_MET) {
              this.setInfoRegionProc(this.onCatalogLink);
              if (this.getActionButton) {
                this.getActionButton.visible = false;
              }
              this.refreshRequiredFurnis(e);
              if (this.getRequiredFurnisWindow) {
                this.getRequiredFurnisWindow.visible = true;
              }
            } else {
              if (this._result === CompetitionEntrySubmitResultMessageParser.SUBMITTED) {
                this.setInfoRegionProc(this.onGoToHotelView);
                if (this.getActionButton) {
                  this.getActionButton.procedure = this.onClose;
                }
              } else {
                if (this._result === CompetitionEntrySubmitResultMessageParser.ROOM_DOOR_NOT_OPEN) {
                  this.setInfoRegionProc(null);
                  if (this.getActionButton != null) {
                    this.getActionButton.procedure = null;
                    this.getActionButton.visible = false;
                  }
                } else {
                  if (this._result === CompetitionEntrySubmitResultMessageParser.ROOM_TOO_OLD) {
                    this.setInfoRegionProc(null);
                    if (this.getActionButton != null) {
                      this.getActionButton.procedure = this.onOpenNavigator;
                      this.getActionButton.visible = true;
                    }
                  }
                }
              }
            }
          }
        }
      }
    }
  }
  refreshContent(e, t, r, a) {
    this._competitionGoalId = e;
    this._goalCode = r;
    this._submit = t;
    this.prepare();
    this.setTexts(t ? "submit" : "vote", a);
    if (this.getActionButton != null) {
      this.getActionButton.visible = true;
    }
    this.setPromoImage();
    this.showAndPositionWindow();
    if (this.getRequiredFurnisWindow != null) {
      this.getRequiredFurnisWindow.visible = false;
    }
    if (this._window?.findChildByName("dont_show_again_container")) {
      this._window.findChildByName("dont_show_again_container").visible = false;
    }
    if (this._window?.findChildByName("normal_container")) {
      this._window.findChildByName("normal_container").visible = true;
    }
  }
  imageReady(e, t) {
    let r = this._pendingFurniImageWindows.getValue(e);
    if (r != null) {
      this.setRequiredFurniImage(r, t);
      this._pendingFurniImageWindows.remove(e);
    }
  }
  imageFailed(e) {}
  onRoomExit() {
    this.close();
  }
  onRoomEnter(e) {
    this.close();
    let t = ClassUtils.getParserAs(e, RoomEntryInfoMessageParser);
    if (t == null) return;
    let r =
      this._questEngine?.getInteger("new.identity", 0) === 0 || !this._questEngine?.getBoolean("new.identity.hide.ui");
    if (!this._dontShowAgain && r) {
      this._submit = t.owner;
      this._questEngine?.send(new RoomCompetitionInitMessageComposer());
    }
  }
  sendRoomCompetitionInit() {
    this._questEngine?.send(new RoomCompetitionInitMessageComposer());
  }
  onContextChanged() {
    if (this._window?.visible && this._submit) {
      this._questEngine?.send(
        new SubmitRoomToCompetitionMessageComposer(
          this._goalCode,
          SubmitRoomToCompetitionMessageComposer.CONFIRM_LEVEL_NOT_ACCEPTED,
        ),
      );
    }
  }
  set dontShowAgain(e) {
    this._dontShowAgain = e;
  }
  setText(e, t, r) {
    if (e == null || this._questEngine == null) return;
    let a = `${t}.${r}`;
    let s = this._questEngine.localization.getLocalization(a, "");
    if (s === "") {
      a = t;
      s = this._questEngine.localization.getLocalization(a, "");
    }
    if (s === "") {
      e.visible = false;
      return;
    }
    e.visible = true;
    this._questEngine.localization.registerParameter(a, "competition_name", this.getCompetitionName());
    this._questEngine.localization.registerParameter(a, "votes", `${this._remainingVotes}`);
    e.caption = `\${${a}}`;
  }
  setInfoRegionProc(e) {
    if (this.getInfoRegion != null) {
      this.getInfoRegion.procedure = e;
      this.getInfoRegion.setParamFlag(WindowParam.WINDOW_PARAM_INPUT_EVENT_PROCESSOR, e != null);
    }
  }
  setPromoImage() {
    if (this.voteImage) {
      this.voteImage.visible = !this._submit;
    }
    if (this.submitImage) {
      this.submitImage.visible = this._submit;
    }
  }
  showAndPositionWindow() {
    if (this._window == null) return;
    this._window.visible = true;
    let e = this._window.desktop.rectangle;
    this._window.x = RoomCompetitionController.INDENT_LEFT;
    this._window.y = RoomCompetitionController.INDENT_TOP;
    this._window.width = e.width - RoomCompetitionController.INDENT_LEFT - RoomCompetitionController.INDENT_RIGHT;
    this._window.activate();
  }
  refreshRequiredFurnis(e) {
    let t = ClassUtils.getParserAs(e, CompetitionEntrySubmitResultMessageParser);
    if (t == null) return;
    let r = t.requiredFurnis ?? [];
    for (let a = 0; a < r.length; a++) {
      let s = r[a];
      let o = s.split("*");
      let d = o[0];
      let c = o.length > 1 ? o[1] : "";
      let f = this.getRequiredFurniWindow(a + 1);
      if (f == null) continue;
      f.visible = true;
      if (f.findChildByName("tick_icon")) {
        f.findChildByName("tick_icon").visible = !t.isMissing(s);
      }
      let l = this._questEngine?.roomEngine?.getGenericRoomObjectImage(d, c, new Vector3d(180, 0, 0), 1, this) ?? null;
      if ((l?.id ?? 0) !== 0) {
        this._pendingFurniImageWindows.add(l.id, a);
      }
      this.setRequiredFurniImage(a, l?.data ?? null);
    }
  }
  setRequiredFurniImage(e, t) {
    let r = this.getRequiredFurniWindow(e + 1);
    let a = r?.findChildByName("furni_icon");
    if (r == null || a == null) return;
    let s = new BitmapData(a.width, a.height, true, 0);
    if (t != null) {
      s.copyPixels(t, t.rect, new FlashPoint((s.width - t.width) / 2, (s.height - t.height) / 2));
    }
    a.bitmap = s;
  }
  getCompetitionName() {
    let e = `roomcompetition.${this._goalCode}.name`;
    return this._questEngine?.localization.getLocalization(e, e) ?? e;
  }
  setTexts(e, t) {
    this.setText(this.captionText, `roomcompetition.caption.${e}`, t);
    this.setText(this.infoText, `roomcompetition.info.${e}`, t);
    this.setText(this.getActionButton, `roomcompetition.button.${e}`, t);
    this.setText(this.getButtonInfoText, `roomcompetition.buttoninfo.${e}`, t);
    this.onResize();
  }
  onResize() {
    if (this.getInfoRegion != null && this.captionText != null) {
      this.getInfoRegion.y = this.captionText.y + this.captionText.textHeight + 5;
    }
  }
  close() {
    if (this._window != null) {
      this._window.visible = false;
    }
    this._goalCode = "";
  }
  prepare() {
    let e = this._questEngine;
    if (this._window != null || e == null) return;
    let t = 1;
    this._window = e.getXmlWindow("RoomCompetition", t);
    if (this._window?.findChildByName("close_region")) {
      this._window.findChildByName("close_region").procedure = this.onClose;
    }
    e.windowManager
      .getWindowContext(t)
      ?.getDesktopWindow()
      ?.addEventListener?.(WindowEvent.WINDOW_EVENT_RESIZED, this.onDesktopResized);
    if (this._window?.findChildByName("dont_show_again_region")) {
      this._window.findChildByName("dont_show_again_region").procedure = this.onDontShowAgain;
    }
  }
  onCatalogLink = __name((e) => {
    if (e.type === WindowMouseEvent.CLICK) {
      this._questEngine?.catalog?.openCatalogPage(
        this._questEngine.getProperty(`competition.${this._goalCode}.catalogPage`),
      );
    }
  }, "onCatalogLink");
  onOpenNavigator = __name((e) => {
    if (e.type === WindowMouseEvent.CLICK) {
      this._questEngine?.navigator?.legacyNavigator?.openNavigator();
    }
  }, "onOpenNavigator");
  onGoToHotelView = __name((e) => {
    if (e.type === WindowMouseEvent.CLICK && this._questEngine?.toolbar?.events != null) {
      let t = new HabboToolbarEvent(HabboToolbarEvent.TOOLBAR_CLICK);
      t.iconId = HabboToolbarIconEnum.RECEPTION;
      this._questEngine.toolbar.events.dispatchEvent?.(t);
    }
  }, "onGoToHotelView");
  onAlertIgnored = __name((e) => {}, "onAlertIgnored");
  onTalents = __name((e) => {
    if (e.type === WindowMouseEvent.CLICK && this._questEngine != null) {
      this._questEngine.tracking?.trackTalentTrackOpen(
        this._questEngine.sessionDataManager.currentTalentTrack,
        "roomcompetition",
      );
      this._questEngine.send(
        new GetTalentTrackMessageComposer(this._questEngine.sessionDataManager.currentTalentTrack),
      );
    }
  }, "onTalents");
  onAccept = __name((e) => {
    if (e.type === WindowMouseEvent.CLICK) {
      this._questEngine?.send(
        new SubmitRoomToCompetitionMessageComposer(
          this._goalCode,
          SubmitRoomToCompetitionMessageComposer.CONFIRM_LEVEL_NOT_SUBMITTED,
        ),
      );
    }
  }, "onAccept");
  onSubmit = __name((e) => {
    if (e.type === WindowMouseEvent.CLICK) {
      this._questEngine?.send(
        new SubmitRoomToCompetitionMessageComposer(
          this._goalCode,
          SubmitRoomToCompetitionMessageComposer.CONFIRM_LEVEL_NOT_CONFIRMED,
        ),
      );
    }
  }, "onSubmit");
  onConfirm = __name((e) => {
    if (e.type === WindowMouseEvent.CLICK) {
      this._questEngine?.send(
        new SubmitRoomToCompetitionMessageComposer(
          this._goalCode,
          SubmitRoomToCompetitionMessageComposer.CONFIRM_LEVEL_COMMIT,
        ),
      );
    }
  }, "onConfirm");
  onVote = __name((e) => {
    if (e.type === WindowMouseEvent.CLICK) {
      this._questEngine?.send(new VoteForRoomMessageComposer(this._goalCode));
    }
  }, "onVote");
  onClose = __name((e) => {
    if (e.type !== WindowMouseEvent.CLICK || this._window == null || this._questEngine == null) return;
    if (this._submit && this._result === CompetitionEntrySubmitResultMessageParser.SUBMITTED) {
      this.close();
      return;
    }
    let t = `roomcompetition.dontshowagain.info.${this._submit ? "submit" : "vote"}`;
    if (this._window.findChildByName("dont_show_info_txt")) {
      this._window.findChildByName("dont_show_info_txt").caption = this._questEngine.localization.getLocalization(t, t);
    }
    if (this._window.findChildByName("dont_show_again_container")) {
      this._window.findChildByName("dont_show_again_container").visible = true;
    }
    if (this._window.findChildByName("normal_container")) {
      this._window.findChildByName("normal_container").visible = false;
    }
    this._hideTimer.reset();
    this._hideTimer.start();
  }, "onClose");
  onDontShowAgain = __name((e) => {
    if (e.type === WindowMouseEvent.CLICK) {
      this._dontShowAgain = true;
      this.close();
    }
  }, "onDontShowAgain");
  onDesktopResized = __name(() => {
    if (this._window?.visible) {
      this.onResize();
    }
  }, "onDesktopResized");
  onHideTimer = __name(() => {
    this.close();
  }, "onHideTimer");
  get getInfoRegion() {
    return this._window?.findChildByName("info_region") ?? null;
  }
  get infoText() {
    return this._window?.findChildByName("info_txt") ?? null;
  }
  get getButtonInfoText() {
    return this._window?.findChildByName("button_info_txt") ?? null;
  }
  get getActionButton() {
    return this._window?.findChildByName("action_button") ?? null;
  }
  get captionText() {
    return this._window?.findChildByName("caption_txt");
  }
  get getRequiredFurnisWindow() {
    return this._window?.findChildByName("required_furnis_itemgrid") ?? null;
  }
  get voteImage() {
    return this._window?.findChildByName("vote_image") ?? null;
  }
  get submitImage() {
    return this._window?.findChildByName("submit_image") ?? null;
  }
  getRequiredFurniWindow(e) {
    let t = this._window?.findChildByName("required_furnis_itemgrid");
    let r = t?.getGridItemAt(0);
    if (t == null || r == null) return null;
    if (t.numGridItems < e) for (let a = 0; a < e - t.numGridItems; a++) t.addGridItem(r.clone());
    return t.getGridItemAt(e - 1);
  }
};
