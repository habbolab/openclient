var TopicsFlowHelpController = class TopicsFlowHelpController {
  constructor(e) {
    this._habboHelp = e;
  }
  static {
    __name(this, "TopicsFlowHelpController");
  }
  static START_CONTAINER = "start_container";
  static HELP_CONTAINER = "help_container";
  static USERS_CONTAINER = "users_container";
  static USER_CONTAINER = "user";
  static REASON_CONTAINER = "reason_container";
  static TOPIC_CONTAINER = "topic_container";
  static MESSAGE_CONTAINER = "message_container";
  static CHAT_CONTAINER = "chat_container";
  static BACK_BUTTON = "back_button";
  static SUMMARY_CONTAINER = "summary_container";
  static UNLAWFUL_MESSAGE_CONTENT = "unlawful_message_content";
  static HELP_MESSAGE = "help_message";
  static MESSAGE_CONTAINER_DESCRIPTION = "message_container_description";
  static UNLAWFUL_MESSAGE_CONFIRM = "unlawful_message_confirm";
  static MESSAGE_NAME_INPUT = "help_message_name";
  static MESSAGE_EMAIL_INPUT = "help_message_email";
  static CONTINUE_BUTTON = "continue_button";
  static REQUIRES_CONTINUE_BUTTON = [
    TopicsFlowHelpController.USERS_CONTAINER,
    TopicsFlowHelpController.MESSAGE_CONTAINER,
    TopicsFlowHelpController.CHAT_CONTAINER,
  ];
  static REQUIRES_USER_DATA = [
    TopicsFlowHelpController.REASON_CONTAINER,
    TopicsFlowHelpController.MESSAGE_CONTAINER,
    TopicsFlowHelpController.CHAT_CONTAINER,
    TopicsFlowHelpController.SUMMARY_CONTAINER,
  ];
  static FIELD_MAX_CHARS = 253;
  static TOPIC_NAME_BULLYING = "bullying";
  static TOPIC_NAME_BAD_USER_NAME = "habbo_name";
  static DEFAULT_REPORT_MESSAGE_DESCRIPTION = "help.emergency.main.step.one.description";
  static UNLAWFUL_REPORT_MESSAGE_TITLE = "help.cfh.unlawful_activity.reason_description";
  _disposed = false;
  _helpModalDialog = null;
  _view = null;
  _containers = [
    TopicsFlowHelpController.START_CONTAINER,
    TopicsFlowHelpController.HELP_CONTAINER,
    TopicsFlowHelpController.USERS_CONTAINER,
    TopicsFlowHelpController.USER_CONTAINER,
    TopicsFlowHelpController.REASON_CONTAINER,
    TopicsFlowHelpController.MESSAGE_CONTAINER,
    TopicsFlowHelpController.CHAT_CONTAINER,
    TopicsFlowHelpController.BACK_BUTTON,
    TopicsFlowHelpController.SUMMARY_CONTAINER,
  ];
  _userList = null;
  _reasonList = null;
  _chatList = null;
  _reportUserItemTemplate = null;
  _reportReasonItemTemplate = null;
  _reportChatItemTemplate = null;
  _currentContainer = TopicsFlowHelpController.START_CONTAINER;
  _selectedTopic = null;
  _reportCategory = "";
  _message = "";
  _reportedUserName = "";
  _activeReportType = -1;
  _reportingUserName = false;
  _unlawfulCategories = ["unlawful_activity"];
  dispose() {
    if (!this._disposed) {
      this.closeWindow();
      this._habboHelp = null;
      this._disposed = true;
    }
  }
  get disposed() {
    return this._disposed;
  }
  openReportingUserName() {
    this._reportingUserName = true;
    this.showReportingDialog(-1, false);
    this._selectedTopic = this.getTopic(TopicsFlowHelpController.TOPIC_NAME_BAD_USER_NAME);
    let e = this._view?.findChildByName("message_phase_title");
    if (e != null && this._habboHelp?.localization != null && this._selectedTopic != null) {
      e.caption = `${this._habboHelp.localization.getLocalization("generic.reason")} ${this._habboHelp.localization.getLocalization(`help.cfh.topic.${this._selectedTopic.id}`)}`;
    }
    this.showContainer(TopicsFlowHelpController.MESSAGE_CONTAINER);
  }
  openReportingChatLineSelection() {
    this.showReportingDialog(-1, true);
    if (this.userChatLinesAvailable()) {
      this.showContainer(TopicsFlowHelpController.CHAT_CONTAINER);
      this.populateChatMessage();
    }
  }
  openReportingContentReasonCategory(e) {
    this.showReportingDialog(e, false);
    let t = this.showReasons(e);
    if (!t) {
      this.closeWindow();
    }
    return t;
  }
  openReportingIMSelection() {
    this.showReportingDialog(HabboHelp.REPORT_TYPE_IM, false);
    this.showContainer(TopicsFlowHelpController.CHAT_CONTAINER);
    this.populateInstantMessages();
    if ((this._chatList?.numListItems ?? 0) === 0) {
      this._habboHelp?.windowManager?.alertWithModal(
        "${generic.alert.title}",
        "${help.cfh.error.no_user_data}",
        0,
        null,
      );
      this.closeWindow();
    }
  }
  toggleWindow() {
    if (this._helpModalDialog == null) {
      this._activeReportType = -1;
      this.openWindow();
      this.showContainer(TopicsFlowHelpController.START_CONTAINER);
      return;
    }
    this.closeWindow();
  }
  submitCallForHelp(e) {
    if (this._message === "" || this._selectedTopic == null || this._habboHelp == null) return;
    let t = "";
    let r = "";
    switch (
      (this._unlawfulCategories.includes(this._reportCategory) &&
        ((t = this._view?.findChildByName(TopicsFlowHelpController.MESSAGE_NAME_INPUT)?.widget?.message ?? ""),
        (r = this._view?.findChildByName(TopicsFlowHelpController.MESSAGE_EMAIL_INPUT)?.widget?.message ?? "")),
      this._habboHelp.ignoreAndUnfriendReportedUser(this._selectedTopic.id),
      this._activeReportType)
    ) {
      case HabboHelp.REPORT_TYPE_PHOTO:
        this._habboHelp.sendMessage(
          new CallForHelpFromPhotoMessageComposer(
            this._habboHelp.reportedExtraDataId,
            this._habboHelp.reportedRoomId,
            this._habboHelp.reportedUserId,
            this._selectedTopic.id,
            this._habboHelp.reportedRoomObjectId,
            t,
            r,
          ),
        );
        break;
      case HabboHelp.REPORT_TYPE_IM:
        this._habboHelp.sendMessage(
          new CallForHelpFromIMMessageComposer(
            this._message,
            this._selectedTopic.id,
            this._habboHelp.reportedUserId,
            this._habboHelp.callForHelpManager.chatReportController?.collectSelectedEntries(
              HabboHelp.REPORT_TYPE_IM,
              this._habboHelp.reportedUserId,
            ) ?? [],
            t,
            r,
          ),
        );
        break;
      case HabboHelp.REPORT_TYPE_ROOM:
        this._habboHelp.sendMessage(
          new CallForHelpMessageComposer(
            this._message,
            this._selectedTopic.id,
            -1,
            this._habboHelp.reportedRoomId,
            [],
            t,
            r,
          ),
        );
        break;
      case HabboHelp.REPORT_TYPE_THREAD:
        this._habboHelp.sendMessage(
          new CallForHelpFromForumThreadMessageComposer(
            this._habboHelp.callForHelpManager.reportedGroupId,
            this._habboHelp.callForHelpManager.reportedThreadId,
            this._selectedTopic.id,
            this._message,
            t,
            r,
          ),
        );
        break;
      case HabboHelp.REPORT_TYPE_MESSAGE:
        this._habboHelp.sendMessage(
          new CallForHelpFromForumMessageMessageComposer(
            this._habboHelp.callForHelpManager.reportedGroupId,
            this._habboHelp.callForHelpManager.reportedThreadId,
            this._habboHelp.callForHelpManager.reportedMessageId,
            this._selectedTopic.id,
            this._message,
            t,
            r,
          ),
        );
        break;
      default:
        if (
          e &&
          this._selectedTopic.name === TopicsFlowHelpController.TOPIC_NAME_BULLYING &&
          this._habboHelp.getBoolean("guides.enabled") &&
          this._habboHelp.guardiansEnabled
        ) {
          this._habboHelp.sendMessage(
            new ChatReviewSessionCreateMessageComposer(this._habboHelp.reportedUserId, this._habboHelp.reportedRoomId),
          );
        } else {
          this._habboHelp.sendMessage(
            new CallForHelpMessageComposer(
              this._message,
              this._selectedTopic.id,
              this._habboHelp.reportedUserId,
              this._habboHelp.reportedRoomId,
              this._habboHelp.callForHelpManager.chatReportController?.collectSelectedEntries(
                HabboHelp.REPORT_TYPE_EMERGENCY,
                -1,
              ) ?? [],
              t,
              r,
            ),
          );
        }
        break;
    }
  }
  showReportingDialog(e, t) {
    this._activeReportType = e;
    if (this._helpModalDialog == null) {
      this.openWindow();
    }
    if (this._view?.findChildByName("change_user")) {
      this._view.findChildByName("change_user").visible = t;
    }
  }
  openWindow() {
    if (
      this._helpModalDialog != null ||
      this._disposed ||
      this._habboHelp == null ||
      ((this._helpModalDialog = this._habboHelp.getModalXmlWindow("topics_flow_help")),
      (this._view = this._helpModalDialog?.rootWindow),
      this._view == null)
    )
      return;
    this._view.procedure = this.windowEventProcedure;
    this._userList = this._view.findChildByName("user_list");
    this._reasonList = this._view.findChildByName("reason_list");
    this._chatList = this._view.findChildByName("chat_list");
    this._reportUserItemTemplate = this._userList?.getListItemAt(0);
    this._reportReasonItemTemplate = this._reasonList?.getListItemAt(0);
    this._reportChatItemTemplate = this._chatList?.getListItemAt(0);
    this._userList?.removeListItems();
    this._reasonList?.removeListItems();
    this._chatList?.removeListItems();
    let e = this._view.findChildByName(TopicsFlowHelpController.HELP_MESSAGE)?.widget;
    if (e) {
      e.maxChars = TopicsFlowHelpController.FIELD_MAX_CHARS;
    }
    let t = this._view.findChildByName("third_party_licenses_link");
    if (t != null) {
      t.caption =
        this._habboHelp.localization?.getLocalization("memenu.settings.other.licenses", "Third-party licenses") ??
        "Third-party licenses";
    }
    if (!this._habboHelp.getBoolean("my.reports.status.enabled") && this._helpModalDialog?.rootWindow != null) {
      let r = this._helpModalDialog.rootWindow.findChildByName("reports_status_bitmap");
      let a = this._helpModalDialog.rootWindow.findChildByName("reports_status");
      if (r) {
        r.visible = false;
      }
      if (a) {
        a.visible = false;
      }
      let s = this._view.findChildByName("third_party_licenses_icon");
      if (a != null && t != null) {
        t.y = a.y;
      }
      if (r != null && s != null) {
        s.y = r.y;
      }
    }
    this.deselectChatEntries();
  }
  closeWindow() {
    this._helpModalDialog?.dispose();
    this._helpModalDialog = null;
    this._view = null;
    this._currentContainer = TopicsFlowHelpController.START_CONTAINER;
  }
  showContainer(e) {
    if (this._view != null) {
      for (let t of this._containers) {
        let r = this._view.findChildByName(t);
        if (r != null) {
          r.visible = false;
        }
      }
      this._view.findChildByName(TopicsFlowHelpController.CONTINUE_BUTTON).visible =
        TopicsFlowHelpController.REQUIRES_CONTINUE_BUTTON.includes(e);
      this._view.findChildByName(TopicsFlowHelpController.USER_CONTAINER).visible =
        TopicsFlowHelpController.REQUIRES_USER_DATA.includes(e);
      this._currentContainer = e;
      this.updateBackButtonVisibility();
      this._view.findChildByName(e).visible = true;
      if (e === TopicsFlowHelpController.MESSAGE_CONTAINER) {
        let t = this._unlawfulCategories.includes(this._reportCategory);
        let r = this._view.findChildByName(TopicsFlowHelpController.UNLAWFUL_MESSAGE_CONTENT);
        let a = this._view.findChildByName(TopicsFlowHelpController.HELP_MESSAGE);
        let s = this._view.findChildByName(TopicsFlowHelpController.MESSAGE_CONTAINER_DESCRIPTION);
        if (r) {
          r.visible = t;
        }
        if (a != null) {
          a.height = t ? 120 : 220;
        }
        if (s != null) {
          s.caption = `\${${t ? TopicsFlowHelpController.UNLAWFUL_REPORT_MESSAGE_TITLE : TopicsFlowHelpController.DEFAULT_REPORT_MESSAGE_DESCRIPTION}}`;
        }
      }
      if (TopicsFlowHelpController.REQUIRES_USER_DATA.includes(e)) {
        this.updateUserData();
      }
    }
  }
  updateBackButtonVisibility() {
    if (this._view == null) return;
    let e = true;
    if (this._currentContainer === TopicsFlowHelpController.START_CONTAINER) {
      e = false;
    } else {
      if (this._activeReportType === HabboHelp.REPORT_TYPE_IM) {
        e = this._currentContainer !== TopicsFlowHelpController.CHAT_CONTAINER;
      } else {
        if (this._activeReportType > -1) {
          e = this._currentContainer !== TopicsFlowHelpController.REASON_CONTAINER;
        } else {
          if (this._reportingUserName) {
            e = this._currentContainer !== TopicsFlowHelpController.MESSAGE_CONTAINER;
          }
        }
      }
    }
    this._view.findChildByName(TopicsFlowHelpController.BACK_BUTTON).visible = e;
  }
  verifyUserSelected() {
    return (this._habboHelp?.reportedUserId ?? -1) === -1
      ? (this._habboHelp?.windowManager?.alertWithModal(
          "${generic.alert.title}",
          "${guide.bully.request.usermissing}",
          0,
          null,
        ),
        false)
      : true;
  }
  verifyMessage() {
    if (this._unlawfulCategories.includes(this._reportCategory)) {
      let e = this._view?.findChildByName(TopicsFlowHelpController.UNLAWFUL_MESSAGE_CONFIRM);
      let t = this._view?.findChildByName(TopicsFlowHelpController.MESSAGE_NAME_INPUT)?.widget?.message ?? "";
      let r = this._view?.findChildByName(TopicsFlowHelpController.MESSAGE_EMAIL_INPUT)?.widget?.message ?? "";
      if (!(e?.isSelected ?? false) || t === "" || r === "") {
        this._habboHelp?.windowManager?.alertWithModal(
          "${generic.alert.title}",
          `\${${TopicsFlowHelpController.DEFAULT_REPORT_MESSAGE_DESCRIPTION}}`,
          0,
          null,
        );
        return false;
      }
    }
    this._message = this._view?.findChildByName(TopicsFlowHelpController.HELP_MESSAGE)?.widget?.message ?? "";
    return this._message === ""
      ? (this._habboHelp?.windowManager?.alertWithModal("${generic.alert.title}", "${help.cfh.error.nomsg}", 0, null),
        false)
      : this._message.length < (this._habboHelp?.getInteger("help.cfh.length.minimum", 15) ?? 15)
        ? (this._habboHelp?.windowManager?.alertWithModal(
            "${generic.alert.title}",
            "${help.cfh.error.msgtooshort}",
            0,
            null,
          ),
          false)
        : true;
  }
  verifySelectedChatLines() {
    return (
      this._habboHelp?.callForHelpManager.chatReportController?.collectSelectedEntries(
        this._activeReportType,
        this._habboHelp.reportedUserId,
      ) ?? []
    ).length === 0
      ? (this._habboHelp?.windowManager?.alertWithModal(
          "${generic.alert.title}",
          "${help.cfh.error.chatmissing}",
          0,
          null,
        ),
        false)
      : true;
  }
  windowEventProcedure = __name((e, t) => {
    if (!(this._disposed || e.type !== WindowMouseEvent.CLICK))
      switch (t.name) {
        case "header_button_close":
          this.closeWindow();
          break;
        case TopicsFlowHelpController.BACK_BUTTON:
          switch (this._currentContainer) {
            case TopicsFlowHelpController.REASON_CONTAINER:
              this.showContainer(TopicsFlowHelpController.CHAT_CONTAINER);
              break;
            case TopicsFlowHelpController.TOPIC_CONTAINER:
            case TopicsFlowHelpController.MESSAGE_CONTAINER:
              this.showContainer(TopicsFlowHelpController.REASON_CONTAINER);
              this.populateReasons();
              break;
            case TopicsFlowHelpController.CHAT_CONTAINER:
              if (this.populateUsers()) {
                this.showContainer(TopicsFlowHelpController.USERS_CONTAINER);
              } else {
                this.showContainer(TopicsFlowHelpController.START_CONTAINER);
              }
              break;
            case TopicsFlowHelpController.SUMMARY_CONTAINER:
              this.showContainer(TopicsFlowHelpController.MESSAGE_CONTAINER);
              break;
            default:
              this.showContainer(TopicsFlowHelpController.START_CONTAINER);
              break;
          }
          break;
        case TopicsFlowHelpController.CONTINUE_BUTTON:
          if (this._currentContainer === TopicsFlowHelpController.USERS_CONTAINER) {
            if (this.verifyUserSelected()) {
              this.showContainer(TopicsFlowHelpController.CHAT_CONTAINER);
              this.populateChatMessage();
            }
          } else {
            if (this._currentContainer === TopicsFlowHelpController.MESSAGE_CONTAINER) {
              if (this.verifyMessage()) {
                this.showContainer(TopicsFlowHelpController.SUMMARY_CONTAINER);
              }
            } else {
              if (
                this._currentContainer === TopicsFlowHelpController.CHAT_CONTAINER &&
                this.verifySelectedChatLines()
              ) {
                this.showContainer(TopicsFlowHelpController.REASON_CONTAINER);
                this.populateReasons();
              }
            }
          }
          break;
        case "button_habbo_help":
          this.showContainer(TopicsFlowHelpController.HELP_CONTAINER);
          break;
        case "button_user_report":
        case "change_user":
          if (this.populateUsers()) {
            this.showContainer(TopicsFlowHelpController.USERS_CONTAINER);
          } else {
            this._habboHelp?.windowManager?.alertWithModal(
              "${generic.alert.title}",
              "${help.cfh.error.nochathistory}",
              0,
              null,
            );
          }
          break;
        case "button_account":
          HabboWebTools.openWebPage(this._habboHelp?.getProperty("zendesk.url") ?? "", "habboMain");
          this.closeWindow();
          break;
        case "tour_button":
          this._habboHelp?.guideHelpManager.createHelpRequest(
            this._habboHelp.newIdentity ? GuideTicketType.NEW_USER_TOUR : GuideTicketType.USER_TOUR,
          );
          this.closeWindow();
          break;
        case "bully_button":
          this.closeWindow();
          this._habboHelp?.toggleNewHelpWindow();
          break;
        case "instructions_button":
          this._habboHelp?.guideHelpManager.createHelpRequest(GuideTicketType.INSTRUCTIONS);
          this.closeWindow();
          break;
        case "safetybooklet_link":
          this._habboHelp?.showSafetyBooklet();
          this.closeWindow();
          break;
        case "habboway_link":
          if (this._habboHelp?.getBoolean("habboway.enabled")) {
            this._habboHelp.showHabboWay();
          } else {
            HabboWebTools.openWebPage(this._habboHelp?.getProperty("habboway.url") ?? "", "habboMain");
          }
          this.closeWindow();
          break;
        case "faq_link":
          this._habboHelp?.openCfhFaq();
          break;
        case "sanction_info_link":
          this._habboHelp?.requestSanctionInfo(false);
          this.closeWindow();
          break;
        case "reports_status":
          this._habboHelp?.requestReportsStatus();
          this.closeWindow();
          break;
        case "third_party_licenses_link":
          this.closeWindow();
          this._habboHelp?.context.createLinkEvent("toolbar/third-party-licenses");
          break;
        case "submit_button":
          if (this._selectedTopic != null) {
            this.submitCallForHelp(true);
            this.closeWindow();
          } else {
            this._habboHelp?.windowManager?.alertWithModal(
              "${generic.alert.title}",
              "${help.cfh.error.notopic}",
              0,
              null,
            );
          }
          break;
      }
  }, "windowEventProcedure");
  populateUsers() {
    if (this._userList == null || this._reportUserItemTemplate == null || this._habboHelp == null) return false;
    this._userList.removeListItems();
    let e = 0;
    let t = false;
    for (let r of this._habboHelp.userRegistry.getRegistry().getKeys()) {
      let a = this._habboHelp.userRegistry.getRegistry().getValue(r);
      if (a == null || this._habboHelp.chatRegistry.getItemsByUser(a.userId).length === 0) continue;
      let s = this._reportUserItemTemplate.clone();
      let o = a.userId === this._habboHelp.reportedUserId;
      let d = s.findChildByName("user_bg");
      s.name = `${a.userId}`;
      s.procedure = this.onUserSelectEvent;
      s.findChildByName("user_name").caption = a.userName;
      if (d) {
        d.blend = o ? 1 : 0;
      }
      s.findChildByName("room_name").id = a.roomId;
      s.findChildByName("room_name").caption =
        a.roomName !== ""
          ? (this._habboHelp.localization?.getLocalizationWithParams(
              "help.emergency.main.step.two.room.name",
              "",
              "room_name",
              a.roomName,
            ) ?? "")
          : "";
      if (o) {
        this._habboHelp.reportedRoomId = a.roomId;
      }
      (s.findChildByName("user_avatar")?.widget).figure = a.figure;
      this._userList.addListItemAt(s, e);
      if (o) {
        e = 1;
        t = true;
      }
    }
    if (!t) {
      this._habboHelp.reportedUserId = -1;
      this._habboHelp.reportedRoomId = -1;
    }
    return this._userList.numListItems > 0;
  }
  onUserSelectEvent = __name((e, t) => {
    if (e.type === WindowMouseEvent.CLICK) {
      this.selectUserToReport(t);
    }
  }, "onUserSelectEvent");
  selectUserToReport(e) {
    if (!(e == null || this._habboHelp == null)) {
      this._habboHelp.reportedUserId = Number(e.name);
      this._habboHelp.reportedRoomId = e.findChildByName("room_name")?.id ?? -1;
      this.refreshUserList();
    }
  }
  refreshUserList() {
    if (!(this._userList == null || this._habboHelp == null))
      for (let e = 0; e < this._userList.numListItems; e++) {
        let t = this._userList.getListItemAt(e);
        let r = t?.findChildByName("user_bg");
        if (r != null && t != null) {
          r.blend = Number(t.name) === this._habboHelp.reportedUserId ? 1 : 0;
        }
      }
  }
  populateReasons() {
    if (!(this._reasonList == null || this._reportReasonItemTemplate == null || this._habboHelp == null)) {
      this._reasonList.destroyListItems();
      for (let e of this._habboHelp.callForHelpCategories) {
        let t = this._reportReasonItemTemplate.clone();
        t.findChildByName("name").caption = `\${help.cfh.reason.${e.name}}`;
        t.name = e.name;
        t.addEventListener(WindowMouseEvent.CLICK, this.populateTopicsEvent);
        this._reasonList.addListItem(t);
      }
    }
  }
  populateRoomReportButton() {
    if (this._reasonList == null || this._reportReasonItemTemplate == null || this._habboHelp == null) return;
    this._reasonList.destroyListItems();
    let e = this._reasonList.height;
    this._reasonList.height = 0;
    this._reasonList.height = e;
    let t = 34;
    let r = "inappropiate_room_group_event";
    let a = this._reportReasonItemTemplate.clone();
    let s = a.findChildByName("name");
    this._habboHelp.localization?.registerParameter(`help.cfh.topic.${t}`, "name", this._reportedUserName);
    if (s != null) {
      s.caption = `\${help.cfh.topic.${t}}`;
      if (s.height < s.textHeight) {
        s.height = s.textHeight + 5;
      }
      if (a.height < s.height + s.y * 2 + 5) {
        a.height = s.height + s.y * 2 + 5;
      }
    }
    a.name = r;
    a.addEventListener(WindowMouseEvent.CLICK, this.onReportTopic);
    this._reasonList.addListItem(a);
    this._reportCategory = "room_report";
  }
  populateTopicsEvent = __name((e) => {
    let t = e.target;
    if (t != null) {
      this.populateTopics(t.name);
      this._reportCategory = t.name;
    }
  }, "populateTopicsEvent");
  populateTopics(e) {
    if (this._reasonList == null || this._reportReasonItemTemplate == null || this._habboHelp == null) return false;
    let t = null;
    for (let a of this._habboHelp.callForHelpCategories)
      if (a.name === e) {
        t = a.topics;
        break;
      }
    if (t == null || t.length === 0) return false;
    this._reasonList.destroyListItems();
    let r = this._reasonList.height;
    this._reasonList.height = 0;
    this._reasonList.height = r;
    for (let a of t) {
      let s = this._reportReasonItemTemplate.clone();
      let o = s.findChildByName("name");
      this._habboHelp.localization?.registerParameter(`help.cfh.topic.${a.id}`, "name", this._reportedUserName);
      if (o != null) {
        o.caption = `\${help.cfh.topic.${a.id}}`;
        if (o.height < o.textHeight) {
          o.height = o.textHeight + 5;
        }
        if (s.height < o.height + o.y * 2 + 5) {
          s.height = o.height + o.y * 2 + 5;
        }
      }
      s.name = a.name;
      s.addEventListener(WindowMouseEvent.CLICK, this.onReportTopic);
      this._reasonList.addListItem(s);
    }
    this._currentContainer = TopicsFlowHelpController.TOPIC_CONTAINER;
    this.updateBackButtonVisibility();
    return true;
  }
  populateChatMessage() {
    if (this._chatList == null || this._reportChatItemTemplate == null || this._habboHelp == null) return;
    this._chatList.removeListItems();
    this._habboHelp.chatRegistry.holdPurges = true;
    let e =
      this._habboHelp.reportedUserId > 0
        ? this._habboHelp.chatRegistry.getItemsByUser(this._habboHelp.reportedUserId)
        : this._habboHelp.chatRegistry.getItems();
    for (let t of e) {
      if (t.userId === this._habboHelp.ownUserId) continue;
      let r = this._reportChatItemTemplate.clone();
      let a = r.findChildByName("chat_text");
      let s = r.findChildByName("chat_check");
      if (a != null) {
        a.caption = t.text;
        if (a.height < a.textHeight) {
          a.height = a.textHeight + 5;
        }
        if (r.height < a.height + a.y * 2) {
          r.height = a.height + a.y * 2;
        }
      }
      r.id = t.index;
      r.procedure = this.onChatEntryEvent;
      if (s) {
        s.isSelected = t.selected;
      }
      this._chatList.addListItem(r);
    }
  }
  populateInstantMessages() {
    if (!(this._chatList == null || this._reportChatItemTemplate == null || this._habboHelp == null)) {
      this._chatList.removeListItems();
      this._habboHelp.instantMessageRegistry.holdPurges = true;
      for (let e of this._habboHelp.instantMessageRegistry.getItemsByUser(this._habboHelp.reportedUserId) ?? []) {
        let t = this._reportChatItemTemplate.clone();
        let r = t.findChildByName("chat_check");
        t.findChildByName("chat_text").caption = e.text;
        t.id = e.index;
        t.procedure = this.onInstantMessageEntryEvent;
        if (r) {
          r.isSelected = e.selected;
        }
        this._chatList.addListItem(t);
      }
    }
  }
  deselectChatEntries() {
    if (this._habboHelp != null) {
      for (let e of this._habboHelp.instantMessageRegistry.getItems().getValues()) for (let t of e) t.selected = false;
      for (let e of this._habboHelp.chatRegistry.getItems()) e.selected = false;
    }
  }
  onChatEntryEvent = __name((e, t) => {
    if (e.type !== WindowMouseEvent.CLICK || this._habboHelp == null) return;
    let r = t.id;
    let a = null;
    let s = t.parent;
    if (s != null) {
      if (t === s.findChildByName("chat_text")) {
        r = s.id;
        a = s.findChildByName("chat_check");
      } else {
        if (t === s.findChildByName("chat_check")) {
          r = s.id;
          a = t;
        }
      }
    }
    let o = this._habboHelp.chatRegistry.getItem(r);
    if (o != null) {
      if (!o.selected && o.roomId !== this._habboHelp.reportedRoomId) {
        this._habboHelp.reportedRoomId = o.roomId;
      }
      o.selected = !o.selected;
      if (a) {
        a.isSelected = o.selected;
      }
    }
  }, "onChatEntryEvent");
  onInstantMessageEntryEvent = __name((e, t) => {
    if (e.type !== WindowMouseEvent.CLICK || this._habboHelp == null) return;
    let r = t.id;
    let a = null;
    if (t.parent != null) {
      if (t === t.parent.findChildByName("chat_text")) {
        r = t.parent.id;
        a = t.parent.findChildByName("chat_check");
      } else {
        if (t === t.parent.findChildByName("chat_check")) {
          r = t.parent.id;
          a = t;
        }
      }
    }
    let s = this._habboHelp.instantMessageRegistry.getItem(this._habboHelp.reportedUserId, r);
    if (s != null) {
      s.selected = !s.selected;
      if (a) {
        a.isSelected = s.selected;
      }
    }
  }, "onInstantMessageEntryEvent");
  userChatLinesAvailable() {
    this.populateUsers();
    return (this._habboHelp?.reportedUserId ?? 0) <= 0
      ? (this._habboHelp?.windowManager?.alertWithModal(
          "${generic.alert.title}",
          "${help.cfh.error.no_user_data}",
          0,
          null,
        ),
        this.closeWindow(),
        false)
      : true;
  }
  onReportTopic = __name((e) => {
    if (this._helpModalDialog == null) {
      this.openWindow();
    }
    let t = e?.target;
    this._selectedTopic = t != null ? this.getTopic(t.name) : null;
    this.showContainer(TopicsFlowHelpController.MESSAGE_CONTAINER);
  }, "onReportTopic");
  isNotNeededToSelectUser() {
    return (
      this._activeReportType === HabboHelp.REPORT_TYPE_ROOM ||
      this._activeReportType === HabboHelp.REPORT_TYPE_THREAD ||
      this._activeReportType === HabboHelp.REPORT_TYPE_MESSAGE
    );
  }
  showReasons(e) {
    return this.isNotNeededToSelectUser() || this.verifyUserSelected()
      ? (this.showContainer(TopicsFlowHelpController.REASON_CONTAINER),
        e === HabboHelp.REPORT_TYPE_ROOM ? this.populateRoomReportButton() : this.populateReasons(),
        true)
      : false;
  }
  getTopic(e) {
    for (let t of this._habboHelp?.callForHelpCategories ?? []) for (let r of t.topics) if (r.name === e) return r;
    return null;
  }
  updateUserData() {
    if (!(this._view == null || this._habboHelp == null))
      switch (this._activeReportType) {
        case HabboHelp.REPORT_TYPE_ROOM:
          if (this._view.findChildByName("reported_user_avatar")) {
            this._view.findChildByName("reported_user_avatar").visible = false;
          }
          if (this._view.findChildByName("user_info_title")) {
            this._view.findChildByName("user_info_title").visible = false;
          }
          if (this._view.findChildByName("reported_user_name")) {
            this._view.findChildByName("reported_user_name").caption =
              this._habboHelp.callForHelpManager.reportedRoomName;
          }
          break;
        case HabboHelp.REPORT_TYPE_THREAD:
        case HabboHelp.REPORT_TYPE_MESSAGE:
          if (this._view.findChildByName("reported_user_avatar")) {
            this._view.findChildByName("reported_user_avatar").visible = false;
          }
          if (this._view.findChildByName("user_info_title")) {
            this._view.findChildByName("user_info_title").visible = false;
          }
          if (this._view.findChildByName("reported_user_name")) {
            this._view.findChildByName("reported_user_name").visible = false;
          }
          break;
        default:
          if (this._habboHelp.reportedUserId > 0) {
            let e = this._habboHelp.userRegistry.getEntry(this._habboHelp.reportedUserId);
            if (e != null) {
              this._reportedUserName = e.userName;
              (this._view.findChildByName("reported_user_avatar")?.widget).figure = e.figure;
            } else {
              if (this._view.findChildByName("reported_user_avatar")) {
                this._view.findChildByName("reported_user_avatar").visible = false;
              }
              this._reportedUserName = this._habboHelp.reportedUserName;
            }
            if (this._view.findChildByName("reported_user_name")) {
              this._view.findChildByName("reported_user_name").caption = this._reportedUserName;
            }
          }
          break;
      }
  }
};
