var TopicsFlowHelpController = class TopicsFlowHelpController {
  constructor(habboHelp) {
    this._habboHelp = habboHelp;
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
    let messagePhaseTitle = this._view?.findChildByName("message_phase_title");
    if (messagePhaseTitle != null && this._habboHelp?.localization != null && this._selectedTopic != null) {
      messagePhaseTitle.caption = `${this._habboHelp.localization.getLocalization("generic.reason")} ${this._habboHelp.localization.getLocalization(`help.cfh.topic.${this._selectedTopic.id}`)}`;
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
  openReportingContentReasonCategory(reportType) {
    this.showReportingDialog(reportType, false);
    let reasonsShown = this.showReasons(reportType);
    if (!reasonsShown) {
      this.closeWindow();
    }
    return reasonsShown;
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
  submitCallForHelp(allowChatReview) {
    if (this._message === "" || this._selectedTopic == null || this._habboHelp == null) return;
    let reporterName = "";
    let reporterEmail = "";
    switch (
      (this._unlawfulCategories.includes(this._reportCategory) &&
        ((reporterName =
          this._view?.findChildByName(TopicsFlowHelpController.MESSAGE_NAME_INPUT)?.widget?.message ?? ""),
        (reporterEmail =
          this._view?.findChildByName(TopicsFlowHelpController.MESSAGE_EMAIL_INPUT)?.widget?.message ?? "")),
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
            reporterName,
            reporterEmail,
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
            reporterName,
            reporterEmail,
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
            reporterName,
            reporterEmail,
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
            reporterName,
            reporterEmail,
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
            reporterName,
            reporterEmail,
          ),
        );
        break;
      default:
        if (
          allowChatReview &&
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
              reporterName,
              reporterEmail,
            ),
          );
        }
        break;
    }
  }
  showReportingDialog(activeReportType, showChangeUser) {
    this._activeReportType = activeReportType;
    if (this._helpModalDialog == null) {
      this.openWindow();
    }
    if (this._view?.findChildByName("change_user")) {
      this._view.findChildByName("change_user").visible = showChangeUser;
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
    let widget = this._view.findChildByName(TopicsFlowHelpController.HELP_MESSAGE)?.widget;
    if (widget) {
      widget.maxChars = TopicsFlowHelpController.FIELD_MAX_CHARS;
    }
    let thirdPartyLicensesLink = this._view.findChildByName("third_party_licenses_link");
    if (thirdPartyLicensesLink != null) {
      thirdPartyLicensesLink.caption =
        this._habboHelp.localization?.getLocalization("memenu.settings.other.licenses", "Third-party licenses") ??
        "Third-party licenses";
    }
    if (!this._habboHelp.getBoolean("my.reports.status.enabled") && this._helpModalDialog?.rootWindow != null) {
      let reportsStatusBitmap = this._helpModalDialog.rootWindow.findChildByName("reports_status_bitmap");
      let reportsStatus = this._helpModalDialog.rootWindow.findChildByName("reports_status");
      if (reportsStatusBitmap) {
        reportsStatusBitmap.visible = false;
      }
      if (reportsStatus) {
        reportsStatus.visible = false;
      }
      let thirdPartyLicensesIcon = this._view.findChildByName("third_party_licenses_icon");
      if (reportsStatus != null && thirdPartyLicensesLink != null) {
        thirdPartyLicensesLink.y = reportsStatus.y;
      }
      if (reportsStatusBitmap != null && thirdPartyLicensesIcon != null) {
        thirdPartyLicensesIcon.y = reportsStatusBitmap.y;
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
  showContainer(currentContainer) {
    if (this._view != null) {
      for (let containerName of this._containers) {
        let container = this._view.findChildByName(containerName);
        if (container != null) {
          container.visible = false;
        }
      }
      this._view.findChildByName(TopicsFlowHelpController.CONTINUE_BUTTON).visible =
        TopicsFlowHelpController.REQUIRES_CONTINUE_BUTTON.includes(currentContainer);
      this._view.findChildByName(TopicsFlowHelpController.USER_CONTAINER).visible =
        TopicsFlowHelpController.REQUIRES_USER_DATA.includes(currentContainer);
      this._currentContainer = currentContainer;
      this.updateBackButtonVisibility();
      this._view.findChildByName(currentContainer).visible = true;
      if (currentContainer === TopicsFlowHelpController.MESSAGE_CONTAINER) {
        let isUnlawfulCategory = this._unlawfulCategories.includes(this._reportCategory);
        let unlawfulMessageContent = this._view.findChildByName(TopicsFlowHelpController.UNLAWFUL_MESSAGE_CONTENT);
        let helpMessage = this._view.findChildByName(TopicsFlowHelpController.HELP_MESSAGE);
        let descriptionLabel = this._view.findChildByName(TopicsFlowHelpController.MESSAGE_CONTAINER_DESCRIPTION);
        if (unlawfulMessageContent) {
          unlawfulMessageContent.visible = isUnlawfulCategory;
        }
        if (helpMessage != null) {
          helpMessage.height = isUnlawfulCategory ? 120 : 220;
        }
        if (descriptionLabel != null) {
          descriptionLabel.caption = `\${${isUnlawfulCategory ? TopicsFlowHelpController.UNLAWFUL_REPORT_MESSAGE_TITLE : TopicsFlowHelpController.DEFAULT_REPORT_MESSAGE_DESCRIPTION}}`;
        }
      }
      if (TopicsFlowHelpController.REQUIRES_USER_DATA.includes(currentContainer)) {
        this.updateUserData();
      }
    }
  }
  updateBackButtonVisibility() {
    if (this._view == null) return;
    let backButtonVisible = true;
    if (this._currentContainer === TopicsFlowHelpController.START_CONTAINER) {
      backButtonVisible = false;
    } else {
      if (this._activeReportType === HabboHelp.REPORT_TYPE_IM) {
        backButtonVisible = this._currentContainer !== TopicsFlowHelpController.CHAT_CONTAINER;
      } else {
        if (this._activeReportType > -1) {
          backButtonVisible = this._currentContainer !== TopicsFlowHelpController.REASON_CONTAINER;
        } else {
          if (this._reportingUserName) {
            backButtonVisible = this._currentContainer !== TopicsFlowHelpController.MESSAGE_CONTAINER;
          }
        }
      }
    }
    this._view.findChildByName(TopicsFlowHelpController.BACK_BUTTON).visible = backButtonVisible;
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
      let confirmCheckbox = this._view?.findChildByName(TopicsFlowHelpController.UNLAWFUL_MESSAGE_CONFIRM);
      let message = this._view?.findChildByName(TopicsFlowHelpController.MESSAGE_NAME_INPUT)?.widget?.message ?? "";
      let email = this._view?.findChildByName(TopicsFlowHelpController.MESSAGE_EMAIL_INPUT)?.widget?.message ?? "";
      if (!(confirmCheckbox?.isSelected ?? false) || message === "" || email === "") {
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
  windowEventProcedure = __name((event, target) => {
    if (!(this._disposed || event.type !== WindowMouseEvent.CLICK))
      switch (target.name) {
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
    let insertIndex = 0;
    let reportedUserFound = false;
    for (let userKey of this._habboHelp.userRegistry.getRegistry().getKeys()) {
      let value = this._habboHelp.userRegistry.getRegistry().getValue(userKey);
      if (value == null || this._habboHelp.chatRegistry.getItemsByUser(value.userId).length === 0) continue;
      let item = this._reportUserItemTemplate.clone();
      let isReported = value.userId === this._habboHelp.reportedUserId;
      let userBackground = item.findChildByName("user_bg");
      item.name = `${value.userId}`;
      item.procedure = this.onUserSelectEvent;
      item.findChildByName("user_name").caption = value.userName;
      if (userBackground) {
        userBackground.blend = isReported ? 1 : 0;
      }
      item.findChildByName("room_name").id = value.roomId;
      item.findChildByName("room_name").caption =
        value.roomName !== ""
          ? (this._habboHelp.localization?.getLocalizationWithParams(
              "help.emergency.main.step.two.room.name",
              "",
              "room_name",
              value.roomName,
            ) ?? "")
          : "";
      if (isReported) {
        this._habboHelp.reportedRoomId = value.roomId;
      }
      (item.findChildByName("user_avatar")?.widget).figure = value.figure;
      this._userList.addListItemAt(item, insertIndex);
      if (isReported) {
        insertIndex = 1;
        reportedUserFound = true;
      }
    }
    if (!reportedUserFound) {
      this._habboHelp.reportedUserId = -1;
      this._habboHelp.reportedRoomId = -1;
    }
    return this._userList.numListItems > 0;
  }
  onUserSelectEvent = __name((event, target) => {
    if (event.type === WindowMouseEvent.CLICK) {
      this.selectUserToReport(target);
    }
  }, "onUserSelectEvent");
  selectUserToReport(item) {
    if (!(item == null || this._habboHelp == null)) {
      this._habboHelp.reportedUserId = Number(item.name);
      this._habboHelp.reportedRoomId = item.findChildByName("room_name")?.id ?? -1;
      this.refreshUserList();
    }
  }
  refreshUserList() {
    if (!(this._userList == null || this._habboHelp == null))
      for (let i = 0; i < this._userList.numListItems; i++) {
        let item = this._userList.getListItemAt(i);
        let userBackground = item?.findChildByName("user_bg");
        if (userBackground != null && item != null) {
          userBackground.blend = Number(item.name) === this._habboHelp.reportedUserId ? 1 : 0;
        }
      }
  }
  populateReasons() {
    if (!(this._reasonList == null || this._reportReasonItemTemplate == null || this._habboHelp == null)) {
      this._reasonList.destroyListItems();
      for (let category of this._habboHelp.callForHelpCategories) {
        let item = this._reportReasonItemTemplate.clone();
        item.findChildByName("name").caption = `\${help.cfh.reason.${category.name}}`;
        item.name = category.name;
        item.addEventListener(WindowMouseEvent.CLICK, this.populateTopicsEvent);
        this._reasonList.addListItem(item);
      }
    }
  }
  populateRoomReportButton() {
    if (this._reasonList == null || this._reportReasonItemTemplate == null || this._habboHelp == null) return;
    this._reasonList.destroyListItems();
    let height = this._reasonList.height;
    this._reasonList.height = 0;
    this._reasonList.height = height;
    let topicId = 34;
    let itemName = "inappropiate_room_group_event";
    let item = this._reportReasonItemTemplate.clone();
    let name = item.findChildByName("name");
    this._habboHelp.localization?.registerParameter(`help.cfh.topic.${topicId}`, "name", this._reportedUserName);
    if (name != null) {
      name.caption = `\${help.cfh.topic.${topicId}}`;
      if (name.height < name.textHeight) {
        name.height = name.textHeight + 5;
      }
      if (item.height < name.height + name.y * 2 + 5) {
        item.height = name.height + name.y * 2 + 5;
      }
    }
    item.name = itemName;
    item.addEventListener(WindowMouseEvent.CLICK, this.onReportTopic);
    this._reasonList.addListItem(item);
    this._reportCategory = "room_report";
  }
  populateTopicsEvent = __name((event) => {
    let target = event.target;
    if (target != null) {
      this.populateTopics(target.name);
      this._reportCategory = target.name;
    }
  }, "populateTopicsEvent");
  populateTopics(categoryName) {
    if (this._reasonList == null || this._reportReasonItemTemplate == null || this._habboHelp == null) return false;
    let topics = null;
    for (let category of this._habboHelp.callForHelpCategories)
      if (category.name === categoryName) {
        topics = category.topics;
        break;
      }
    if (topics == null || topics.length === 0) return false;
    this._reasonList.destroyListItems();
    let height = this._reasonList.height;
    this._reasonList.height = 0;
    this._reasonList.height = height;
    for (let topic of topics) {
      let item = this._reportReasonItemTemplate.clone();
      let name = item.findChildByName("name");
      this._habboHelp.localization?.registerParameter(`help.cfh.topic.${topic.id}`, "name", this._reportedUserName);
      if (name != null) {
        name.caption = `\${help.cfh.topic.${topic.id}}`;
        if (name.height < name.textHeight) {
          name.height = name.textHeight + 5;
        }
        if (item.height < name.height + name.y * 2 + 5) {
          item.height = name.height + name.y * 2 + 5;
        }
      }
      item.name = topic.name;
      item.addEventListener(WindowMouseEvent.CLICK, this.onReportTopic);
      this._reasonList.addListItem(item);
    }
    this._currentContainer = TopicsFlowHelpController.TOPIC_CONTAINER;
    this.updateBackButtonVisibility();
    return true;
  }
  populateChatMessage() {
    if (this._chatList == null || this._reportChatItemTemplate == null || this._habboHelp == null) return;
    this._chatList.removeListItems();
    this._habboHelp.chatRegistry.holdPurges = true;
    let entries =
      this._habboHelp.reportedUserId > 0
        ? this._habboHelp.chatRegistry.getItemsByUser(this._habboHelp.reportedUserId)
        : this._habboHelp.chatRegistry.getItems();
    for (let entry of entries) {
      if (entry.userId === this._habboHelp.ownUserId) continue;
      let item = this._reportChatItemTemplate.clone();
      let chatText = item.findChildByName("chat_text");
      let chatCheck = item.findChildByName("chat_check");
      if (chatText != null) {
        chatText.caption = entry.text;
        if (chatText.height < chatText.textHeight) {
          chatText.height = chatText.textHeight + 5;
        }
        if (item.height < chatText.height + chatText.y * 2) {
          item.height = chatText.height + chatText.y * 2;
        }
      }
      item.id = entry.index;
      item.procedure = this.onChatEntryEvent;
      if (chatCheck) {
        chatCheck.isSelected = entry.selected;
      }
      this._chatList.addListItem(item);
    }
  }
  populateInstantMessages() {
    if (!(this._chatList == null || this._reportChatItemTemplate == null || this._habboHelp == null)) {
      this._chatList.removeListItems();
      this._habboHelp.instantMessageRegistry.holdPurges = true;
      for (let message of this._habboHelp.instantMessageRegistry.getItemsByUser(this._habboHelp.reportedUserId) ?? []) {
        let item = this._reportChatItemTemplate.clone();
        let chatCheck = item.findChildByName("chat_check");
        item.findChildByName("chat_text").caption = message.text;
        item.id = message.index;
        item.procedure = this.onInstantMessageEntryEvent;
        if (chatCheck) {
          chatCheck.isSelected = message.selected;
        }
        this._chatList.addListItem(item);
      }
    }
  }
  deselectChatEntries() {
    if (this._habboHelp != null) {
      for (let entries of this._habboHelp.instantMessageRegistry.getItems().getValues())
        for (let entry of entries) entry.selected = false;
      for (let chatEntry of this._habboHelp.chatRegistry.getItems()) chatEntry.selected = false;
    }
  }
  onChatEntryEvent = __name((event, target) => {
    if (event.type !== WindowMouseEvent.CLICK || this._habboHelp == null) return;
    let entryId = target.id;
    let checkBox = null;
    let parent = target.parent;
    if (parent != null) {
      if (target === parent.findChildByName("chat_text")) {
        entryId = parent.id;
        checkBox = parent.findChildByName("chat_check");
      } else {
        if (target === parent.findChildByName("chat_check")) {
          entryId = parent.id;
          checkBox = target;
        }
      }
    }
    let item = this._habboHelp.chatRegistry.getItem(entryId);
    if (item != null) {
      if (!item.selected && item.roomId !== this._habboHelp.reportedRoomId) {
        this._habboHelp.reportedRoomId = item.roomId;
      }
      item.selected = !item.selected;
      if (checkBox) {
        checkBox.isSelected = item.selected;
      }
    }
  }, "onChatEntryEvent");
  onInstantMessageEntryEvent = __name((event, target) => {
    if (event.type !== WindowMouseEvent.CLICK || this._habboHelp == null) return;
    let entryId = target.id;
    let checkBox = null;
    if (target.parent != null) {
      if (target === target.parent.findChildByName("chat_text")) {
        entryId = target.parent.id;
        checkBox = target.parent.findChildByName("chat_check");
      } else {
        if (target === target.parent.findChildByName("chat_check")) {
          entryId = target.parent.id;
          checkBox = target;
        }
      }
    }
    let item = this._habboHelp.instantMessageRegistry.getItem(this._habboHelp.reportedUserId, entryId);
    if (item != null) {
      item.selected = !item.selected;
      if (checkBox) {
        checkBox.isSelected = item.selected;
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
  onReportTopic = __name((event) => {
    if (this._helpModalDialog == null) {
      this.openWindow();
    }
    let target = event?.target;
    this._selectedTopic = target != null ? this.getTopic(target.name) : null;
    this.showContainer(TopicsFlowHelpController.MESSAGE_CONTAINER);
  }, "onReportTopic");
  isNotNeededToSelectUser() {
    return (
      this._activeReportType === HabboHelp.REPORT_TYPE_ROOM ||
      this._activeReportType === HabboHelp.REPORT_TYPE_THREAD ||
      this._activeReportType === HabboHelp.REPORT_TYPE_MESSAGE
    );
  }
  showReasons(reportType) {
    return this.isNotNeededToSelectUser() || this.verifyUserSelected()
      ? (this.showContainer(TopicsFlowHelpController.REASON_CONTAINER),
        reportType === HabboHelp.REPORT_TYPE_ROOM ? this.populateRoomReportButton() : this.populateReasons(),
        true)
      : false;
  }
  getTopic(topicName) {
    for (let category of this._habboHelp?.callForHelpCategories ?? [])
      for (let topic of category.topics) if (topic.name === topicName) return topic;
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
            let entry = this._habboHelp.userRegistry.getEntry(this._habboHelp.reportedUserId);
            if (entry != null) {
              this._reportedUserName = entry.userName;
              (this._view.findChildByName("reported_user_avatar")?.widget).figure = entry.figure;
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
