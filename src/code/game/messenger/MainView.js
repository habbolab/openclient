var MainView = class MainView {
  constructor(messenger) {
    this._messenger = messenger;
    this._messengerWindow = this._messenger?.getXmlWindow("messenger");
    this._frame = this._messengerWindow?.getChildByName("frame");
    this._conversationList = this._frame?.findChildByName("conversation");
    this._avatarList = this._frame?.findChildByName("avatar_list");
    this._avatarTemplate = this._avatarList?.getChildAt(0);
    this._msgNormalTemplate = this._conversationList?.getListItemByName("msg_normal");
    this._msgNotificationTemplate = this._conversationList?.getListItemByName("msg_notification");
    this._msgInvitationTemplate = this._conversationList?.getListItemByName("msg_invitation");
    this._msgInfoTemplate = this._conversationList?.getListItemByName("msg_info");
    if (this._frame == null || this._messengerWindow == null) return;
    this._messengerWindow.visible = false;
    this._messengerWindow.procedure = this.messengerWindowProcedure;
    let headerButtonClose = this._frame.findChildByName("header_button_close");
    if (headerButtonClose != null) {
      headerButtonClose.style = 102;
    }
    if (this._avatarList != null && this._avatarTemplate != null) {
      this._avatarList.removeChild(this._avatarTemplate);
    }
    this._conversationList?.removeListItems();
    let widget = this._frame.findChildByName("input_widget")?.widget;
    if (widget != null) {
      widget.submitHandler = this;
    }
  }
  static {
    __name(this, "MainView");
  }
  static HIDDEN = "HIDDEN";
  static NO_CONVERSATION = -1;
  static NOTIFICATION_ICON_WIDTH = 55;
  static SCROLL_TRIGGER_HEIGHT = 150;
  static COMBINE_MESSAGES_TIME_WINDOW_MS = 600 * 1e3;
  static HABBICON_PICKER_MARGIN = 4;
  static SCROLL_BACK_ITEM_COUNT = 3;
  static CHAT_ITEM_RENDER_MAX_MESSAGES_SIZE = 7;
  static INITIAL_SCROLL_BACK_MULTIPLIER = 3;
  static HISTORY_REQUEST_THRESHOLD = 40;
  static HISTORY_REQUEST_COOLDOWN_MS = 4e3;
  static ERROR_MESSAGES = new Map([
    [3, "${messenger.error.receivermuted}"],
    [4, "${messenger.error.sendermuted}"],
    [5, "${messenger.error.offline}"],
    [6, "${messenger.error.notfriend}"],
    [7, "${messenger.error.busy}"],
    [8, "${messenger.error.receiverhasnochat}"],
    [9, "${messenger.error.senderhasnochat}"],
    [10, "${messenger.error.offline_failed}"],
    [11, "${messenger.error.not_group_member}"],
    [12, "${messenger.error.not_group_admin}"],
    [13, "${messenger.error.sender_im_unavailable}"],
    [14, "${messenger.error.recipient_im_unavailable}"],
  ]);
  _frame;
  _messengerWindow;
  _habbiconPicker = null;
  _conversationList;
  _avatarList;
  _avatarTemplate;
  _msgNormalTemplate;
  _msgNotificationTemplate;
  _msgInvitationTemplate;
  _msgInfoTemplate;
  _firstVisibleAvatarIndex = 0;
  _avatarsOverflow = false;
  _chatEntries = new Map();
  _currentConversationId = MainView.NO_CONVERSATION;
  _updatingConversationList = false;
  _moderationInfoShown = false;
  _nextConfirmationId = 1;
  _awaitConfirmationEntries = new Map();
  _firstRenderedEntryIndex = -1;
  _historyFetchesTimestamps = new Map();
  _confirmedMessageIds = new Map();
  get disposed() {
    return this._messenger == null;
  }
  get isOpen() {
    return this._messengerWindow?.visible ?? false;
  }
  dispose() {
    if (!this.disposed) {
      this._conversationList = null;
      this._avatarList = null;
      this._habbiconPicker?.dispose();
      this._habbiconPicker = null;
      this._messengerWindow?.dispose();
      this._messengerWindow = null;
      this._frame = null;
      this._msgNormalTemplate?.dispose();
      this._msgNormalTemplate = null;
      this._msgNotificationTemplate?.dispose();
      this._msgNotificationTemplate = null;
      this._msgInvitationTemplate?.dispose();
      this._msgInvitationTemplate = null;
      this._msgInfoTemplate?.dispose();
      this._msgInfoTemplate = null;
      this._avatarTemplate?.dispose();
      this._avatarTemplate = null;
      this._chatEntries.clear();
      this._awaitConfirmationEntries.clear();
      this._historyFetchesTimestamps.clear();
      this._confirmedMessageIds.clear();
      this._messenger = null;
    }
  }
  toggle() {
    if (this.isOpen) {
      this.hide();
      return;
    }
    this.show();
  }
  show(force = false) {
    if (this._messengerWindow != null) {
      if (force || this.visibleAvatarCount > 0) {
        this._messengerWindow.visible = true;
        this._messengerWindow.activate();
      }
      if (this._currentConversationId !== MainView.NO_CONVERSATION) {
        this.setChatIndicatorVisibility(this._currentConversationId, false);
      }
    }
  }
  hide() {
    this.hideHabbiconPicker();
    if (this._messengerWindow != null) {
      this._messengerWindow.visible = false;
    }
  }
  hideTransientSelectors() {
    this.hideHabbiconPicker();
  }
  startConversation(conversationId, activate = true, chatEntry = null) {
    if (!this._chatEntries.has(conversationId)) {
      this._chatEntries.set(conversationId, []);
      if (!this._moderationInfoShown) {
        this.recordNotificationMessage(conversationId, "${messenger.moderationinfo}");
        this._moderationInfoShown = true;
      }
      let friend = this._messenger?.getFriend(conversationId, chatEntry) ?? null;
      if (friend == null) {
        ErrorReportStorage.addDebugData(
          "Messenger Mainview",
          `User got start conversation request from nonexistent friend, id: ${conversationId}`,
        );
        this._chatEntries.delete(conversationId);
        return;
      }
      if (!friend.online) {
        this.recordNotificationMessage(conversationId, "${messenger.notification.persisted_messages}");
      }
      let avatarWrapper = this._avatarTemplate?.clone();
      if (avatarWrapper == null || this._avatarList == null) return;
      MainView.setAvatarVisibilityTag(avatarWrapper, true);
      avatarWrapper.blend = 0;
      avatarWrapper.id = conversationId;
      if (conversationId < 0) {
        avatarWrapper.name = `${conversationId}`;
      }
      let avatarImage = avatarWrapper.findChildByName("avatar_image");
      let groupBadgeImage = avatarWrapper.findChildByName("group_badge_image");
      if (friend.id > 0) {
        let widget = avatarImage?.widget;
        if (widget != null) {
          widget.figure = friend.figure;
        }
        if (groupBadgeImage != null) {
          groupBadgeImage.visible = false;
        }
        if (avatarImage != null) {
          avatarImage.visible = true;
        }
      } else {
        let widget = groupBadgeImage?.widget;
        if (widget != null) {
          widget.badgeId = friend.figure;
          widget.groupId = friend.id;
        }
        if (groupBadgeImage != null) {
          groupBadgeImage.visible = true;
        }
        if (avatarImage != null) {
          avatarImage.visible = false;
        }
      }
      let avatarClickRegion = avatarWrapper.findChildByName("avatar_click_region");
      if (avatarClickRegion != null) {
        avatarClickRegion.caption = friend.name;
      }
      this._avatarList.addChild(avatarWrapper);
      this.refreshAvatarList();
    }
    if (activate || !this.isOpen) {
      this.selectConversation(conversationId);
    }
    this.refreshChatCount(activate);
  }
  addConsoleMessage(
    chatId,
    messageType,
    messageText,
    habbiconId,
    secondsSinceSent,
    messageId,
    confirmationId,
    senderId,
    senderName,
    senderFigure,
  ) {
    let bubbleMessage = this.createBubbleMessage(messageType, messageText, habbiconId);
    if (confirmationId > 0) {
      this.onConfirmOwnChatMessage(messageId, bubbleMessage, confirmationId);
    } else {
      this.recordChatMessage(
        chatId,
        bubbleMessage,
        true,
        secondsSinceSent,
        senderId,
        senderName,
        senderFigure,
        messageId,
      );
    }
  }
  addRoomInvite(senderId, messageText) {
    this.recordInvitationMessage(
      senderId,
      `${this._messenger?.getText("messenger.invitation") ?? "messenger.invitation"} ${messageText}`,
      true,
    );
  }
  setFollowingAllowed(conversationId, followingAllowed) {
    if (conversationId === this._currentConversationId) {
      this.refreshButtons();
    }
  }
  onInstantMessageError(userId, errorCode, message) {
    let errorText = MainView.ERROR_MESSAGES.get(errorCode);
    if (errorText != null) {
      if (message.length > 0) {
        let localizationKey = errorText.replace(/[${}]/g, "");
        this.recordNotificationMessage(
          userId,
          `${this._messenger?.getText(localizationKey) ?? localizationKey}: ${message}`,
        );
        return;
      }
      this.recordNotificationMessage(userId, errorText);
    }
  }
  setOnlineStatus(conversationId, online) {
    if (this._chatEntries.has(conversationId)) {
      this.recordInfoMessage(
        conversationId,
        online ? "${messenger.notification.online}" : "${messenger.notification.offline}",
      );
    }
  }
  loadMessageHistory(chatId, historyFragment) {
    let userId = this._messenger?.sessionDataManager?.userId ?? 0;
    let entries = [];
    for (let historyMessage of historyFragment) {
      if (this._confirmedMessageIds.has(historyMessage.messageId)) continue;
      let senderId = historyMessage.senderId | 0;
      entries.push(
        new ChatEntry(
          senderId === userId ? ChatEntry.TYPE_OWN_CHAT : ChatEntry.TYPE_OTHER_CHAT,
          chatId,
          this.createBubbleMessage(historyMessage.messageType, historyMessage.message, historyMessage.habbiconId),
          historyMessage.secondsSinceSent,
          senderId,
          historyMessage.senderName,
          historyMessage.senderFigure,
          historyMessage.messageId,
        ),
      );
    }
    if (entries.length === 0) return;
    let existingEntries = this._chatEntries.get(chatId) ?? [];
    this._chatEntries.set(chatId, entries.concat(existingEntries));
    if (chatId === this._currentConversationId) {
      if (this._firstRenderedEntryIndex !== -1) {
        this._firstRenderedEntryIndex += entries.length;
      }
      this.addMissingChatEntries();
    }
  }
  onInput(widgetWindowController, text) {
    if (text === "" || this._messenger == null) return;
    let confirmationId = this._nextConfirmationId++;
    this._messenger.send(new SendMsgMessageComposer(this._currentConversationId, text, confirmationId));
    let widget = widgetWindowController.widget;
    if (widget != null) {
      widget.message = "";
    }
    let entries = this._chatEntries.get(this._currentConversationId) ?? [];
    if (entries.length === 0 || (entries.length === 1 && entries[0]?.type === ChatEntry.TYPE_NOTIFICATION)) {
      this._messenger.playSendSound();
    }
    this.recordChatMessage(
      this._currentConversationId,
      IlluminaChatBubbleMessage.text(MainView.escapeExternalKeys(text)),
      false,
      0,
      this._messenger.sessionDataManager?.userId ?? 0,
      this._messenger.sessionDataManager?.userName ?? "",
      this._messenger.sessionDataManager?.figure ?? "",
      "",
      confirmationId,
    );
  }
  hideConversation(conversationId) {
    MainView.setAvatarVisibilityTag(this.getAvatarWrapper(conversationId), false);
    if (this.visibleAvatarCount === 0) {
      this.selectConversation(MainView.NO_CONVERSATION);
      this.hide();
    } else if (this._avatarList != null)
      for (let i = 0; i < this._avatarList.numChildren; i += 1) {
        let avatar = this._avatarList.getChildAt(i);
        if (MainView.avatarVisible(avatar)) {
          this._firstVisibleAvatarIndex = 0;
          this.selectConversation(avatar?.id ?? MainView.NO_CONVERSATION);
          break;
        }
      }
    this.refreshChatCount();
  }
  selectConversation(currentConversationId) {
    this._currentConversationId = currentConversationId;
    MainView.setAvatarVisibilityTag(this.getAvatarWrapper(currentConversationId), true);
    this.setChatIndicatorVisibility(currentConversationId, false);
    this.refreshConversationList();
    this.refreshAvatarList();
    let friend = this._messenger?.getFriend(this._currentConversationId) ?? null;
    let name = friend?.name ?? "";
    let separatorLabel = this._frame?.findChildByName("separator_label");
    if (separatorLabel != null) {
      separatorLabel.visible = this._currentConversationId < 0 || friend != null;
    }
    this._messenger?.localization?.registerParameter("messenger.window.separator", "friend_name", name);
    this._messenger?.localization?.registerParameter("messenger.window.input.default", "friend_name", name);
    this._frame?.invalidate();
  }
  refreshChatCount(ignoreUnread = false) {
    this._messenger?.localization?.registerParameter(
      "messenger.window.title",
      "open_chat_count",
      `${this.visibleAvatarCount}`,
    );
    this._messenger?.conversationCountUpdated(this.visibleAvatarCount, this.hasUnreadChat && !ignoreUnread);
  }
  createBubbleMessage(messageType, messageText, habbiconId) {
    return messageType === InstantMessageContentData.TYPE_HABBICON
      ? IlluminaChatBubbleMessage.habbicon(habbiconId)
      : IlluminaChatBubbleMessage.text(messageText);
  }
  recordChatMessage(
    conversationId,
    illuminaChatBubbleMessage,
    incoming,
    secondsSinceSent,
    senderId,
    senderName,
    senderFigure,
    messageId = "",
    confirmationId = 0,
  ) {
    if (incoming) {
      this.recordChatEntry(
        conversationId,
        new ChatEntry(
          ChatEntry.TYPE_OTHER_CHAT,
          conversationId,
          illuminaChatBubbleMessage,
          secondsSinceSent,
          senderId,
          senderName,
          senderFigure,
          messageId,
        ),
        true,
      );
      return;
    }
    let chatEntry = new ChatEntry(
      ChatEntry.TYPE_OWN_CHAT,
      conversationId,
      illuminaChatBubbleMessage,
      secondsSinceSent,
      senderId,
      senderName,
      senderFigure,
      messageId,
      confirmationId,
    );
    if (confirmationId > 0) {
      this._awaitConfirmationEntries.set(confirmationId, chatEntry);
    }
    this.recordChatEntry(conversationId, chatEntry);
  }
  onConfirmOwnChatMessage(messageId, illuminaChatBubbleMessage, confirmationId) {
    let chatEntry = this._awaitConfirmationEntries.get(confirmationId);
    if (chatEntry == null) return;
    chatEntry.isConfirmed(illuminaChatBubbleMessage, messageId);
    this._confirmedMessageIds.set(messageId, true);
    let numListItems = this._conversationList?.numListItems ?? 0;
    let confirmed = false;
    for (let itemIndex = 0; itemIndex < numListItems && !confirmed; itemIndex += 1) {
      let widget = this._conversationList?.getListItemAt(itemIndex)?.widget;
      if (widget != null) {
        for (let j = 0; j < widget.numMessages; j += 1)
          if (widget.getMessageAwaitingConfirmationId(j) === confirmationId) {
            widget.clearAwaitingConfirmationId(j);
            widget.setMessage(j, illuminaChatBubbleMessage);
            confirmed = true;
            break;
          }
      }
    }
    this._awaitConfirmationEntries.delete(confirmationId);
  }
  recordNotificationMessage(conversationId, text) {
    this.recordChatEntry(
      conversationId,
      new ChatEntry(ChatEntry.TYPE_NOTIFICATION, 0, IlluminaChatBubbleMessage.text(text), 0),
    );
  }
  recordInfoMessage(conversationId, text, markUnread = false) {
    this.recordChatEntry(
      conversationId,
      new ChatEntry(ChatEntry.TYPE_INFO, 0, IlluminaChatBubbleMessage.text(text), 0),
      markUnread,
    );
  }
  recordInvitationMessage(conversationId, text, markUnread = false) {
    this.recordChatEntry(
      conversationId,
      new ChatEntry(ChatEntry.TYPE_INVITATION, 0, IlluminaChatBubbleMessage.text(text), 0),
      markUnread,
    );
  }
  recordChatEntry(conversationId, chatEntry, markUnread = false) {
    if (this._messenger == null) return;
    if (chatEntry.messageId !== "") {
      if (this._confirmedMessageIds.has(chatEntry.messageId)) return;
      this._confirmedMessageIds.set(chatEntry.messageId, true);
    }
    if (!this._chatEntries.has(conversationId))
      if (conversationId > 0)
        this.startConversation(conversationId, false, chatEntry.type === ChatEntry.TYPE_OTHER_CHAT ? chatEntry : null);
      else return;
    let entries = this._chatEntries.get(conversationId);
    if (entries == null) return;
    let previousEntry = entries.length > 0 ? (entries[entries.length - 1] ?? null) : null;
    entries.push(chatEntry);
    let avatarWrapper = this.getAvatarWrapper(conversationId);
    if (avatarWrapper != null) {
      MainView.setAvatarVisibilityTag(avatarWrapper, true);
      this.refreshAvatarList();
    }
    if (conversationId === this._currentConversationId) {
      this.addToConversationAndCombine(chatEntry, previousEntry, false);
      this._conversationList?.arrangeListItems();
      if (this._conversationList != null) {
        this._conversationList.scrollV = 1;
      }
      if (!this.isOpen && markUnread) {
        this.setChatIndicatorVisibility(conversationId, true);
      }
    } else {
      if (markUnread) {
        this.setChatIndicatorVisibility(conversationId, true);
      }
      if (this.visibleAvatarCount === 1) {
        this.selectConversation(conversationId);
      }
    }
    this.refreshChatCount();
  }
  shouldCombineWithPreviousEntry(conversationId, chatEntry, previousEntry) {
    if (conversationId > 0)
      return (
        chatEntry.type === previousEntry.type &&
        (chatEntry.type === ChatEntry.TYPE_OWN_CHAT || chatEntry.type === ChatEntry.TYPE_OTHER_CHAT) &&
        chatEntry.sentTimeStamp() < previousEntry.sentTimeStamp() + MainView.COMBINE_MESSAGES_TIME_WINDOW_MS
      );
    let sameSender = chatEntry.type === ChatEntry.TYPE_OTHER_CHAT && previousEntry.senderId === chatEntry.senderId;
    return (
      chatEntry.type === previousEntry.type &&
      (chatEntry.type === ChatEntry.TYPE_OWN_CHAT || sameSender) &&
      chatEntry.sentTimeStamp() < previousEntry.sentTimeStamp() + MainView.COMBINE_MESSAGES_TIME_WINDOW_MS
    );
  }
  createChatEntryWindow(chatEntry, prepend = false) {
    switch (chatEntry.type) {
      case ChatEntry.TYPE_INFO: {
        let infoWindow = this._msgInfoTemplate?.clone();
        let content = infoWindow?.findChildByName("content");
        if (content != null) {
          content.limits.minWidth = this.conversationItemWidth;
          content.limits.maxWidth = this.conversationItemWidth;
          content.caption = chatEntry.messageText;
        }
        return infoWindow;
      }
      case ChatEntry.TYPE_NOTIFICATION:
      case ChatEntry.TYPE_INVITATION: {
        let notificationWindow = (
          chatEntry.type === ChatEntry.TYPE_NOTIFICATION ? this._msgNotificationTemplate : this._msgInvitationTemplate
        )?.clone();
        let content = notificationWindow?.findChildByName("content");
        if (content != null) {
          content.width = this.conversationItemWidth - MainView.NOTIFICATION_ICON_WIDTH;
          content.caption = chatEntry.messageText;
        }
        return notificationWindow;
      }
      case ChatEntry.TYPE_OTHER_CHAT:
      case ChatEntry.TYPE_OWN_CHAT: {
        let messageWindow = this._msgNormalTemplate?.clone();
        if (messageWindow == null) return null;
        messageWindow.width = this.conversationItemWidth;
        let widget = messageWindow.widget;
        if (widget == null) return messageWindow;
        if (chatEntry.type === ChatEntry.TYPE_OTHER_CHAT) {
          widget.flipped = true;
          widget.appendMessage(chatEntry.message);
          widget.timeStamp = chatEntry.sentTimeStamp();
          widget.figure = chatEntry.senderFigure ?? "";
          widget.userId = chatEntry.senderId;
          widget.userName = chatEntry.senderName ?? "";
        } else {
          widget.flipped = false;
          widget.appendMessage(chatEntry.message, false, chatEntry.awaitConfirmationId);
          widget.timeStamp = chatEntry.sentTimeStamp();
          widget.figure = this._messenger?.sessionDataManager?.figure ?? "";
          widget.userName = this._messenger?.sessionDataManager?.userName ?? "";
          let friend = this._messenger?.getFriend(this._currentConversationId) ?? null;
          if (!prepend && friend != null && !friend.online && (friend.persistedMessageUser || friend.pocketHabboUser)) {
            widget.friendOnlineStatus = false;
          }
        }
        return messageWindow;
      }
      default:
        return null;
    }
  }
  adjustListItemWidths() {
    if (this._conversationList != null) {
      for (let i = 0; i < this._conversationList.numListItems; i += 1) {
        let listItem = this._conversationList.getListItemAt(i);
        switch (listItem?.name) {
          case "msg_notification":
          case "msg_invitation": {
            let content = listItem.findChildByName("content");
            if (content != null) {
              content.width = this.conversationItemWidth - MainView.NOTIFICATION_ICON_WIDTH;
            }
            break;
          }
          case "msg_info": {
            let content = listItem.findChildByName("content");
            if (content != null) {
              content.limits.minWidth = this.conversationItemWidth;
              content.limits.maxWidth = this.conversationItemWidth;
            }
            break;
          }
        }
        if (listItem != null) {
          listItem.width = this.conversationItemWidth;
        }
      }
      this._conversationList.arrangeListItems();
      this._frame?.invalidate();
    }
  }
  requestHistory(conversationId) {
    let entries = this._chatEntries.get(conversationId);
    if (entries == null) return;
    let oldestMessageId = entries.length > 0 ? (entries[0]?.messageId ?? "") : "";
    let timer = getTimer();
    let lastFetch = this._historyFetchesTimestamps.get(conversationId);
    if (!(
      lastFetch != null &&
      lastFetch.messageId === oldestMessageId &&
      lastFetch.time + MainView.HISTORY_REQUEST_COOLDOWN_MS > timer
    )) {
      this._historyFetchesTimestamps.set(conversationId, { messageId: oldestMessageId, time: timer });
      this._messenger?.send(new GetMessengerHistoryComposer(conversationId, oldestMessageId));
    }
  }
  refreshConversationList() {
    this._updatingConversationList = true;
    this._conversationList?.destroyListItems();
    this._firstRenderedEntryIndex = -1;
    this.scrollBack(true);
    this._conversationList?.arrangeListItems();
    if (this._conversationList != null) {
      this._conversationList.scrollV = 1;
    }
    this._updatingConversationList = false;
  }
  addToConversationAndCombine(chatEntry, previousEntry, prepend = false) {
    let combined = false;
    if (
      previousEntry != null &&
      this.shouldCombineWithPreviousEntry(this._currentConversationId, chatEntry, previousEntry)
    ) {
      let listIndex = prepend ? 0 : (this._conversationList?.numListItems ?? 1) - 1;
      let widget = (listIndex >= 0 ? this._conversationList?.getListItemAt(listIndex) : null)?.widget;
      if (widget != null) {
        widget.appendMessage(chatEntry.message, prepend, chatEntry.awaitConfirmationId);
        if (!prepend) {
          widget.timeStamp = chatEntry.sentTimeStamp();
        }
        combined = true;
      }
    }
    if (!combined) {
      let chatEntryWindow = this.createChatEntryWindow(chatEntry, prepend);
      if (chatEntryWindow != null) {
        if (prepend) {
          this._conversationList?.addListItemAt(chatEntryWindow, 0);
        } else {
          this._conversationList?.addListItem(chatEntryWindow);
        }
      }
    }
    return combined;
  }
  addMissingChatEntries() {
    if (
      -(this._conversationList?.scrollableRegion.y ?? 0) > MainView.SCROLL_TRIGGER_HEIGHT ||
      this._conversationList == null
    )
      return;
    this._updatingConversationList = true;
    let scrollV = this._conversationList.scrollV;
    let height = this._conversationList.scrollableRegion.height;
    this.scrollBack();
    this._conversationList.arrangeListItems();
    let newHeight = this._conversationList.scrollableRegion.height;
    if (newHeight > 0) {
      this._conversationList.scrollV =
        height <= this._conversationList.height ? 1 : 1 - (height * (1 - scrollV)) / newHeight;
    }
    this._updatingConversationList = false;
  }
  scrollBack(initial = false) {
    let entries = this._chatEntries.get(this._currentConversationId);
    if (entries == null) {
      this.requestHistory(this._currentConversationId);
      return;
    }
    let startIndex = this._firstRenderedEntryIndex === -1 ? entries.length : this._firstRenderedEntryIndex;
    let multiplier = initial ? MainView.INITIAL_SCROLL_BACK_MULTIPLIER : 1;
    let newItemCount = 0;
    let scrollBackDone = false;
    let renderedMessageCount = 0;
    let renderedEntry = this._firstRenderedEntryIndex === -1 ? null : (entries[this._firstRenderedEntryIndex] ?? null);
    for (let i = startIndex - 1; i >= 0; i -= 1) {
      let entry = entries[i];
      if (
        entry != null &&
        ((scrollBackDone &&
          (renderedEntry == null ||
            !this.shouldCombineWithPreviousEntry(this._currentConversationId, entry, renderedEntry))) ||
          (this.addToConversationAndCombine(entry, renderedEntry, true) || (newItemCount += 1),
          (renderedEntry = entry),
          (renderedMessageCount += 1),
          (this._firstRenderedEntryIndex = i),
          newItemCount >= MainView.SCROLL_BACK_ITEM_COUNT * multiplier && (scrollBackDone = true),
          renderedMessageCount >= MainView.CHAT_ITEM_RENDER_MAX_MESSAGES_SIZE * multiplier))
      )
        break;
    }
    if (this._firstRenderedEntryIndex < MainView.HISTORY_REQUEST_THRESHOLD) {
      this.requestHistory(this._currentConversationId);
    }
  }
  refreshAvatarList() {
    if (this._avatarList == null || this._frame == null) return;
    let offsetX = 0;
    let visibleIndex = 0;
    this._avatarsOverflow = false;
    for (let i = 0; i < this._avatarList.numChildren; i += 1) {
      let avatar = this._avatarList.getChildAt(i);
      if (avatar == null) continue;
      let isSelected = avatar.id === this._currentConversationId;
      if (!isSelected && avatar.name.length > 0) {
        isSelected = Number(avatar.name) === this._currentConversationId;
      }
      if (isSelected) {
        MainView.setAvatarVisibilityTag(avatar, true);
      }
      let isVisible = MainView.avatarVisible(avatar);
      if (visibleIndex < this._firstVisibleAvatarIndex || !isVisible || this._avatarsOverflow) {
        avatar.visible = false;
      } else {
        if (offsetX + avatar.width > this._avatarList.width) {
          avatar.visible = false;
          this._avatarsOverflow = true;
        } else {
          avatar.visible = true;
          avatar.blend = isSelected ? 1 : 0;
          avatar.x = offsetX;
          offsetX += avatar.width;
        }
      }
      if (isVisible) {
        visibleIndex += 1;
      }
    }
    let avatarsScrollLeft = this._frame.findChildByName("avatars_scroll_left");
    if (avatarsScrollLeft != null) {
      avatarsScrollLeft.visible = this._firstVisibleAvatarIndex > 0;
    }
    let avatarsScrollRight = this._frame.findChildByName("avatars_scroll_right");
    if (avatarsScrollRight != null) {
      avatarsScrollRight.visible = this._avatarsOverflow;
    }
  }
  refreshButtons() {
    this._frame?.findChildByName("button_strip")?.arrangeListItems();
  }
  get visibleAvatarCount() {
    let count = 0;
    if (this._avatarList == null) return count;
    for (let i = 0; i < this._avatarList.numChildren; i += 1) {
      let avatar = this._avatarList.getChildAt(i);
      if (MainView.avatarVisible(avatar)) {
        count += 1;
      }
    }
    return count;
  }
  get hasUnreadChat() {
    if (this._avatarList == null) return false;
    for (let i = 0; i < this._avatarList.numChildren; i += 1) {
      let avatar = this._avatarList.getChildAt(i);
      if (MainView.avatarVisible(avatar) && avatar?.findChildByName("chat_indicator")?.visible) return true;
    }
    return false;
  }
  get conversationItemWidth() {
    return (this._frame?.width ?? 27) - 27;
  }
  getAvatarWrapper(conversationId) {
    return this._avatarList?.getChildByID(conversationId);
  }
  setChatIndicatorVisibility(conversationId, visible) {
    let chatIndicator = this.getAvatarWrapper(conversationId)?.findChildByName("chat_indicator");
    if (chatIndicator != null) {
      chatIndicator.visible = visible;
    }
  }
  messengerWindowProcedure = __name((event, target) => {
    switch (event.type) {
      case WindowEvent.WINDOW_EVENT_RESIZE:
        if (target === this._frame) {
          this.adjustListItemWidths();
          this.refreshAvatarList();
          if (this._habbiconPicker?.visible) {
            this.positionHabbiconPicker();
          }
        }
        break;
      case WindowEvent.WINDOW_EVENT_RELOCATED:
        if (target.name === "_CONTAINER" && !this._updatingConversationList) {
          this.addMissingChatEntries();
        }
        break;
      case WindowMouseEvent.CLICK: {
        let closePicker = true;
        switch (target.name) {
          case "avatar_click_region":
            if (target.parent != null) {
              this.selectConversation(target.parent.id);
            }
            break;
          case "avatars_scroll_left":
            if (this._firstVisibleAvatarIndex > 0) {
              this._firstVisibleAvatarIndex -= 1;
              this.refreshAvatarList();
            }
            break;
          case "avatars_scroll_right":
            if (this._avatarsOverflow) {
              this._firstVisibleAvatarIndex += 1;
              this.refreshAvatarList();
            }
            break;
          case "close_conversation_button":
            this.hideConversation(this._currentConversationId);
            break;
          case "follow_button":
            if (this._currentConversationId > 0) {
              this._messenger?.send(new FollowFriendMessageComposer(this._currentConversationId));
              this._messenger?.send(new EventLogMessageComposer("Navigation", "IM", "go.im"));
            } else {
              if (this._currentConversationId < 0) {
                if (this._messenger != null) {
                  this._messenger.followingToGroupRoom = true;
                }
                this._messenger?.send(
                  new GetHabboGroupDetailsMessageComposer(Math.abs(this._currentConversationId), false),
                );
              }
            }
            break;
          case "profile_button":
            if (this._currentConversationId > 0) {
              this._messenger?.send(new GetExtendedProfileMessageComposer(this._currentConversationId));
              this._messenger?.trackGoogle("extendedProfile", "messenger_conversation");
            } else {
              if (this._currentConversationId < 0) {
                this._messenger?.send(
                  new GetHabboGroupDetailsMessageComposer(Math.abs(this._currentConversationId), true),
                );
                this._messenger?.trackGoogle("extendedProfile", "messenger_conversation");
              }
            }
            break;
          case "report_button":
            if (this._currentConversationId > 0) {
              this._messenger?.reportUser(this._currentConversationId);
            }
            break;
          case "header_button_close":
            this.hide();
            break;
          case "habbicon_button":
            this.toggleHabbiconPicker();
            closePicker = false;
            break;
        }
        if (closePicker) {
          this.hideHabbiconPickerIfOutside(target);
        }
        break;
      }
      case WindowMouseEvent.CLICK_AWAY:
        this.hideHabbiconPickerIfOutside(event.related);
        break;
    }
  }, "messengerWindowProcedure");
  toggleHabbiconPicker() {
    this.ensureHabbiconPicker();
    if (this._habbiconPicker != null) {
      if (this._habbiconPicker.visible) {
        this._habbiconPicker.hide();
        return;
      }
      this._habbiconPicker.show();
      this.positionHabbiconPicker();
    }
  }
  ensureHabbiconPicker() {
    if (this._habbiconPicker != null || this._messenger == null || this._messengerWindow == null) return;
    let xmlWindow = this._messenger.getXmlWindow("messenger_habbicon_picker");
    this._messengerWindow.addChild(xmlWindow);
    this._habbiconPicker = new MessengerHabbiconPicker(
      xmlWindow,
      this._messenger.habbiconController,
      this._messenger.localization,
      this._messenger.windowManager,
      this.onHabbiconSelected,
    );
  }
  positionHabbiconPicker() {
    if (this._habbiconPicker == null || this._messengerWindow == null) return;
    let flashRectangle = new FlashRectangle();
    let inputRectangle = new FlashRectangle();
    let flashPoint = new FlashPoint();
    this.habbiconButton.getGlobalRectangle(flashRectangle);
    this.inputWidget.getGlobalRectangle(inputRectangle);
    this._messengerWindow.getGlobalPosition(flashPoint);
    this._habbiconPicker.setPosition(
      flashRectangle.x - flashPoint.x,
      inputRectangle.y - flashPoint.y - this._habbiconPicker.window.height - MainView.HABBICON_PICKER_MARGIN,
    );
  }
  hideHabbiconPicker() {
    this._habbiconPicker?.hide();
  }
  hideHabbiconPickerIfOutside(windowModel) {
    if (
      this._habbiconPicker?.visible &&
      !MainView.isWindowInTree(windowModel, this.habbiconButton) &&
      !this._habbiconPicker.containsWindow(windowModel)
    ) {
      this._habbiconPicker.hide();
    }
  }
  onHabbiconSelected = __name((habbiconId, shiftKey) => {
    if (this._currentConversationId === MainView.NO_CONVERSATION || habbiconId <= 0 || this._messenger == null) return;
    let confirmationId = this._nextConfirmationId++;
    this._messenger.send(new SendHabbiconMessageComposer(this._currentConversationId, habbiconId, confirmationId));
    let entries = this._chatEntries.get(this._currentConversationId) ?? [];
    if (entries.length === 0 || (entries.length === 1 && entries[0]?.type === ChatEntry.TYPE_NOTIFICATION)) {
      this._messenger.playSendSound();
    }
    this.recordChatMessage(
      this._currentConversationId,
      IlluminaChatBubbleMessage.habbicon(habbiconId),
      false,
      0,
      this._messenger.sessionDataManager?.userId ?? 0,
      this._messenger.sessionDataManager?.userName ?? "",
      this._messenger.sessionDataManager?.figure ?? "",
      "",
      confirmationId,
    );
    this._messenger.habbiconController?.noteHabbiconUsed(habbiconId);
  }, "onHabbiconSelected");
  static isWindowInTree(windowModel, root) {
    for (; windowModel != null;) {
      if (windowModel === root) return true;
      windowModel = windowModel.parent;
    }
    return false;
  }
  get habbiconButton() {
    return this._frame.findChildByName("habbicon_button");
  }
  get inputWidget() {
    return this._frame.findChildByName("input_widget");
  }
  static avatarVisible(windowModel) {
    return windowModel != null && !windowModel.tags.includes(MainView.HIDDEN);
  }
  static setAvatarVisibilityTag(windowModel, visible) {
    if (windowModel == null) return;
    let currentlyVisible = MainView.avatarVisible(windowModel);
    if (currentlyVisible && !visible) windowModel.tags.push(MainView.HIDDEN);
    else if (!currentlyVisible && visible) {
      let index = windowModel.tags.indexOf(MainView.HIDDEN);
      if (index >= 0) {
        windowModel.tags.splice(index, 1);
      }
    }
  }
  static escapeExternalKeys(text) {
    return text.search("\\${") === 0 ? ` ${text}` : text;
  }
};
