var MainView = class MainView {
  constructor(e) {
    this._messenger = e;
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
    let t = this._frame.findChildByName("header_button_close");
    if (t != null) {
      t.style = 102;
    }
    if (this._avatarList != null && this._avatarTemplate != null) {
      this._avatarList.removeChild(this._avatarTemplate);
    }
    this._conversationList?.removeListItems();
    let r = this._frame.findChildByName("input_widget")?.widget;
    if (r != null) {
      r.submitHandler = this;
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
  show(e = false) {
    if (this._messengerWindow != null) {
      if (e || this.visibleAvatarCount > 0) {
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
  startConversation(e, t = true, r = null) {
    if (!this._chatEntries.has(e)) {
      this._chatEntries.set(e, []);
      if (!this._moderationInfoShown) {
        this.recordNotificationMessage(e, "${messenger.moderationinfo}");
        this._moderationInfoShown = true;
      }
      let a = this._messenger?.getFriend(e, r) ?? null;
      if (a == null) {
        ErrorReportStorage.addDebugData(
          "Messenger Mainview",
          `User got start conversation request from nonexistent friend, id: ${e}`,
        );
        this._chatEntries.delete(e);
        return;
      }
      if (!a.online) {
        this.recordNotificationMessage(e, "${messenger.notification.persisted_messages}");
      }
      let s = this._avatarTemplate?.clone();
      if (s == null || this._avatarList == null) return;
      MainView.setAvatarVisibilityTag(s, true);
      s.blend = 0;
      s.id = e;
      if (e < 0) {
        s.name = `${e}`;
      }
      let o = s.findChildByName("avatar_image");
      let d = s.findChildByName("group_badge_image");
      if (a.id > 0) {
        let f = o?.widget;
        if (f != null) {
          f.figure = a.figure;
        }
        if (d != null) {
          d.visible = false;
        }
        if (o != null) {
          o.visible = true;
        }
      } else {
        let f = d?.widget;
        if (f != null) {
          f.badgeId = a.figure;
          f.groupId = a.id;
        }
        if (d != null) {
          d.visible = true;
        }
        if (o != null) {
          o.visible = false;
        }
      }
      let c = s.findChildByName("avatar_click_region");
      if (c != null) {
        c.caption = a.name;
      }
      this._avatarList.addChild(s);
      this.refreshAvatarList();
    }
    if (t || !this.isOpen) {
      this.selectConversation(e);
    }
    this.refreshChatCount(t);
  }
  addConsoleMessage(e, t, r, a, s, o, d, c, f, l) {
    let b = this.createBubbleMessage(t, r, a);
    if (d > 0) {
      this.onConfirmOwnChatMessage(o, b, d);
    } else {
      this.recordChatMessage(e, b, true, s, c, f, l, o);
    }
  }
  addRoomInvite(e, t) {
    this.recordInvitationMessage(
      e,
      `${this._messenger?.getText("messenger.invitation") ?? "messenger.invitation"} ${t}`,
      true,
    );
  }
  setFollowingAllowed(e, t) {
    if (e === this._currentConversationId) {
      this.refreshButtons();
    }
  }
  onInstantMessageError(e, t, r) {
    let a = MainView.ERROR_MESSAGES.get(t);
    if (a != null) {
      if (r.length > 0) {
        let s = a.replace(/[${}]/g, "");
        this.recordNotificationMessage(e, `${this._messenger?.getText(s) ?? s}: ${r}`);
        return;
      }
      this.recordNotificationMessage(e, a);
    }
  }
  setOnlineStatus(e, t) {
    if (this._chatEntries.has(e)) {
      this.recordInfoMessage(e, t ? "${messenger.notification.online}" : "${messenger.notification.offline}");
    }
  }
  loadMessageHistory(e, t) {
    let r = this._messenger?.sessionDataManager?.userId ?? 0;
    let a = [];
    for (let o of t) {
      if (this._confirmedMessageIds.has(o.messageId)) continue;
      let d = o.senderId | 0;
      a.push(
        new ChatEntry(
          d === r ? ChatEntry.TYPE_OWN_CHAT : ChatEntry.TYPE_OTHER_CHAT,
          e,
          this.createBubbleMessage(o.messageType, o.message, o.habbiconId),
          o.secondsSinceSent,
          d,
          o.senderName,
          o.senderFigure,
          o.messageId,
        ),
      );
    }
    if (a.length === 0) return;
    let s = this._chatEntries.get(e) ?? [];
    this._chatEntries.set(e, a.concat(s));
    if (e === this._currentConversationId) {
      if (this._firstRenderedEntryIndex !== -1) {
        this._firstRenderedEntryIndex += a.length;
      }
      this.addMissingChatEntries();
    }
  }
  onInput(e, t) {
    if (t === "" || this._messenger == null) return;
    let r = this._nextConfirmationId++;
    this._messenger.send(new SendMsgMessageComposer(this._currentConversationId, t, r));
    let a = e.widget;
    if (a != null) {
      a.message = "";
    }
    let s = this._chatEntries.get(this._currentConversationId) ?? [];
    if (s.length === 0 || (s.length === 1 && s[0]?.type === ChatEntry.TYPE_NOTIFICATION)) {
      this._messenger.playSendSound();
    }
    this.recordChatMessage(
      this._currentConversationId,
      IlluminaChatBubbleMessage.text(MainView.escapeExternalKeys(t)),
      false,
      0,
      this._messenger.sessionDataManager?.userId ?? 0,
      this._messenger.sessionDataManager?.userName ?? "",
      this._messenger.sessionDataManager?.figure ?? "",
      "",
      r,
    );
  }
  hideConversation(e) {
    MainView.setAvatarVisibilityTag(this.getAvatarWrapper(e), false);
    if (this.visibleAvatarCount === 0) {
      this.selectConversation(MainView.NO_CONVERSATION);
      this.hide();
    } else if (this._avatarList != null)
      for (let t = 0; t < this._avatarList.numChildren; t += 1) {
        let r = this._avatarList.getChildAt(t);
        if (MainView.avatarVisible(r)) {
          this._firstVisibleAvatarIndex = 0;
          this.selectConversation(r?.id ?? MainView.NO_CONVERSATION);
          break;
        }
      }
    this.refreshChatCount();
  }
  selectConversation(e) {
    this._currentConversationId = e;
    MainView.setAvatarVisibilityTag(this.getAvatarWrapper(e), true);
    this.setChatIndicatorVisibility(e, false);
    this.refreshConversationList();
    this.refreshAvatarList();
    let t = this._messenger?.getFriend(this._currentConversationId) ?? null;
    let r = t?.name ?? "";
    let a = this._frame?.findChildByName("separator_label");
    if (a != null) {
      a.visible = this._currentConversationId < 0 || t != null;
    }
    this._messenger?.localization?.registerParameter("messenger.window.separator", "friend_name", r);
    this._messenger?.localization?.registerParameter("messenger.window.input.default", "friend_name", r);
    this._frame?.invalidate();
  }
  refreshChatCount(e = false) {
    this._messenger?.localization?.registerParameter(
      "messenger.window.title",
      "open_chat_count",
      `${this.visibleAvatarCount}`,
    );
    this._messenger?.conversationCountUpdated(this.visibleAvatarCount, this.hasUnreadChat && !e);
  }
  createBubbleMessage(e, t, r) {
    return e === InstantMessageContentData.TYPE_HABBICON
      ? IlluminaChatBubbleMessage.habbicon(r)
      : IlluminaChatBubbleMessage.text(t);
  }
  recordChatMessage(e, t, r, a, s, o, d, c = "", f = 0) {
    if (r) {
      this.recordChatEntry(e, new ChatEntry(ChatEntry.TYPE_OTHER_CHAT, e, t, a, s, o, d, c), true);
      return;
    }
    let l = new ChatEntry(ChatEntry.TYPE_OWN_CHAT, e, t, a, s, o, d, c, f);
    if (f > 0) {
      this._awaitConfirmationEntries.set(f, l);
    }
    this.recordChatEntry(e, l);
  }
  onConfirmOwnChatMessage(e, t, r) {
    let a = this._awaitConfirmationEntries.get(r);
    if (a == null) return;
    a.isConfirmed(t, e);
    this._confirmedMessageIds.set(e, true);
    let s = this._conversationList?.numListItems ?? 0;
    let o = false;
    for (let d = 0; d < s && !o; d += 1) {
      let f = this._conversationList?.getListItemAt(d)?.widget;
      if (f != null) {
        for (let l = 0; l < f.numMessages; l += 1)
          if (f.getMessageAwaitingConfirmationId(l) === r) {
            f.clearAwaitingConfirmationId(l);
            f.setMessage(l, t);
            o = true;
            break;
          }
      }
    }
    this._awaitConfirmationEntries.delete(r);
  }
  recordNotificationMessage(e, t) {
    this.recordChatEntry(e, new ChatEntry(ChatEntry.TYPE_NOTIFICATION, 0, IlluminaChatBubbleMessage.text(t), 0));
  }
  recordInfoMessage(e, t, r = false) {
    this.recordChatEntry(e, new ChatEntry(ChatEntry.TYPE_INFO, 0, IlluminaChatBubbleMessage.text(t), 0), r);
  }
  recordInvitationMessage(e, t, r = false) {
    this.recordChatEntry(e, new ChatEntry(ChatEntry.TYPE_INVITATION, 0, IlluminaChatBubbleMessage.text(t), 0), r);
  }
  recordChatEntry(e, t, r = false) {
    if (this._messenger == null) return;
    if (t.messageId !== "") {
      if (this._confirmedMessageIds.has(t.messageId)) return;
      this._confirmedMessageIds.set(t.messageId, true);
    }
    if (!this._chatEntries.has(e))
      if (e > 0) this.startConversation(e, false, t.type === ChatEntry.TYPE_OTHER_CHAT ? t : null);
      else return;
    let a = this._chatEntries.get(e);
    if (a == null) return;
    let s = a.length > 0 ? (a[a.length - 1] ?? null) : null;
    a.push(t);
    let o = this.getAvatarWrapper(e);
    if (o != null) {
      MainView.setAvatarVisibilityTag(o, true);
      this.refreshAvatarList();
    }
    if (e === this._currentConversationId) {
      this.addToConversationAndCombine(t, s, false);
      this._conversationList?.arrangeListItems();
      if (this._conversationList != null) {
        this._conversationList.scrollV = 1;
      }
      if (!this.isOpen && r) {
        this.setChatIndicatorVisibility(e, true);
      }
    } else {
      if (r) {
        this.setChatIndicatorVisibility(e, true);
      }
      if (this.visibleAvatarCount === 1) {
        this.selectConversation(e);
      }
    }
    this.refreshChatCount();
  }
  shouldCombineWithPreviousEntry(e, t, r) {
    if (e > 0)
      return (
        t.type === r.type &&
        (t.type === ChatEntry.TYPE_OWN_CHAT || t.type === ChatEntry.TYPE_OTHER_CHAT) &&
        t.sentTimeStamp() < r.sentTimeStamp() + MainView.COMBINE_MESSAGES_TIME_WINDOW_MS
      );
    let a = t.type === ChatEntry.TYPE_OTHER_CHAT && r.senderId === t.senderId;
    return (
      t.type === r.type &&
      (t.type === ChatEntry.TYPE_OWN_CHAT || a) &&
      t.sentTimeStamp() < r.sentTimeStamp() + MainView.COMBINE_MESSAGES_TIME_WINDOW_MS
    );
  }
  createChatEntryWindow(e, t = false) {
    switch (e.type) {
      case ChatEntry.TYPE_INFO: {
        let r = this._msgInfoTemplate?.clone();
        let a = r?.findChildByName("content");
        if (a != null) {
          a.limits.minWidth = this.conversationItemWidth;
          a.limits.maxWidth = this.conversationItemWidth;
          a.caption = e.messageText;
        }
        return r;
      }
      case ChatEntry.TYPE_NOTIFICATION:
      case ChatEntry.TYPE_INVITATION: {
        let a = (
          e.type === ChatEntry.TYPE_NOTIFICATION ? this._msgNotificationTemplate : this._msgInvitationTemplate
        )?.clone();
        let s = a?.findChildByName("content");
        if (s != null) {
          s.width = this.conversationItemWidth - MainView.NOTIFICATION_ICON_WIDTH;
          s.caption = e.messageText;
        }
        return a;
      }
      case ChatEntry.TYPE_OTHER_CHAT:
      case ChatEntry.TYPE_OWN_CHAT: {
        let r = this._msgNormalTemplate?.clone();
        if (r == null) return null;
        r.width = this.conversationItemWidth;
        let a = r.widget;
        if (a == null) return r;
        if (e.type === ChatEntry.TYPE_OTHER_CHAT) {
          a.flipped = true;
          a.appendMessage(e.message);
          a.timeStamp = e.sentTimeStamp();
          a.figure = e.senderFigure ?? "";
          a.userId = e.senderId;
          a.userName = e.senderName ?? "";
        } else {
          a.flipped = false;
          a.appendMessage(e.message, false, e.awaitConfirmationId);
          a.timeStamp = e.sentTimeStamp();
          a.figure = this._messenger?.sessionDataManager?.figure ?? "";
          a.userName = this._messenger?.sessionDataManager?.userName ?? "";
          let s = this._messenger?.getFriend(this._currentConversationId) ?? null;
          if (!t && s != null && !s.online && (s.persistedMessageUser || s.pocketHabboUser)) {
            a.friendOnlineStatus = false;
          }
        }
        return r;
      }
      default:
        return null;
    }
  }
  adjustListItemWidths() {
    if (this._conversationList != null) {
      for (let e = 0; e < this._conversationList.numListItems; e += 1) {
        let t = this._conversationList.getListItemAt(e);
        switch (t?.name) {
          case "msg_notification":
          case "msg_invitation": {
            let r = t.findChildByName("content");
            if (r != null) {
              r.width = this.conversationItemWidth - MainView.NOTIFICATION_ICON_WIDTH;
            }
            break;
          }
          case "msg_info": {
            let r = t.findChildByName("content");
            if (r != null) {
              r.limits.minWidth = this.conversationItemWidth;
              r.limits.maxWidth = this.conversationItemWidth;
            }
            break;
          }
        }
        if (t != null) {
          t.width = this.conversationItemWidth;
        }
      }
      this._conversationList.arrangeListItems();
      this._frame?.invalidate();
    }
  }
  requestHistory(e) {
    let t = this._chatEntries.get(e);
    if (t == null) return;
    let r = t.length > 0 ? (t[0]?.messageId ?? "") : "";
    let a = getTimer();
    let s = this._historyFetchesTimestamps.get(e);
    if (!(s != null && s.messageId === r && s.time + MainView.HISTORY_REQUEST_COOLDOWN_MS > a)) {
      this._historyFetchesTimestamps.set(e, { messageId: r, time: a });
      this._messenger?.send(new GetMessengerHistoryComposer(e, r));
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
  addToConversationAndCombine(e, t, r = false) {
    let a = false;
    if (t != null && this.shouldCombineWithPreviousEntry(this._currentConversationId, e, t)) {
      let s = r ? 0 : (this._conversationList?.numListItems ?? 1) - 1;
      let d = (s >= 0 ? this._conversationList?.getListItemAt(s) : null)?.widget;
      if (d != null) {
        d.appendMessage(e.message, r, e.awaitConfirmationId);
        if (!r) {
          d.timeStamp = e.sentTimeStamp();
        }
        a = true;
      }
    }
    if (!a) {
      let s = this.createChatEntryWindow(e, r);
      if (s != null) {
        if (r) {
          this._conversationList?.addListItemAt(s, 0);
        } else {
          this._conversationList?.addListItem(s);
        }
      }
    }
    return a;
  }
  addMissingChatEntries() {
    if (
      -(this._conversationList?.scrollableRegion.y ?? 0) > MainView.SCROLL_TRIGGER_HEIGHT ||
      this._conversationList == null
    )
      return;
    this._updatingConversationList = true;
    let e = this._conversationList.scrollV;
    let t = this._conversationList.scrollableRegion.height;
    this.scrollBack();
    this._conversationList.arrangeListItems();
    let r = this._conversationList.scrollableRegion.height;
    if (r > 0) {
      this._conversationList.scrollV = t <= this._conversationList.height ? 1 : 1 - (t * (1 - e)) / r;
    }
    this._updatingConversationList = false;
  }
  scrollBack(e = false) {
    let t = this._chatEntries.get(this._currentConversationId);
    if (t == null) {
      this.requestHistory(this._currentConversationId);
      return;
    }
    let r = this._firstRenderedEntryIndex === -1 ? t.length : this._firstRenderedEntryIndex;
    let a = e ? MainView.INITIAL_SCROLL_BACK_MULTIPLIER : 1;
    let s = 0;
    let o = false;
    let d = 0;
    let c = this._firstRenderedEntryIndex === -1 ? null : (t[this._firstRenderedEntryIndex] ?? null);
    for (let f = r - 1; f >= 0; f -= 1) {
      let l = t[f];
      if (
        l != null &&
        ((o && (c == null || !this.shouldCombineWithPreviousEntry(this._currentConversationId, l, c))) ||
          (this.addToConversationAndCombine(l, c, true) || (s += 1),
          (c = l),
          (d += 1),
          (this._firstRenderedEntryIndex = f),
          s >= MainView.SCROLL_BACK_ITEM_COUNT * a && (o = true),
          d >= MainView.CHAT_ITEM_RENDER_MAX_MESSAGES_SIZE * a))
      )
        break;
    }
    if (this._firstRenderedEntryIndex < MainView.HISTORY_REQUEST_THRESHOLD) {
      this.requestHistory(this._currentConversationId);
    }
  }
  refreshAvatarList() {
    if (this._avatarList == null || this._frame == null) return;
    let e = 0;
    let t = 0;
    this._avatarsOverflow = false;
    for (let s = 0; s < this._avatarList.numChildren; s += 1) {
      let o = this._avatarList.getChildAt(s);
      if (o == null) continue;
      let d = o.id === this._currentConversationId;
      if (!d && o.name.length > 0) {
        d = Number(o.name) === this._currentConversationId;
      }
      if (d) {
        MainView.setAvatarVisibilityTag(o, true);
      }
      let c = MainView.avatarVisible(o);
      if (t < this._firstVisibleAvatarIndex || !c || this._avatarsOverflow) {
        o.visible = false;
      } else {
        if (e + o.width > this._avatarList.width) {
          o.visible = false;
          this._avatarsOverflow = true;
        } else {
          o.visible = true;
          o.blend = d ? 1 : 0;
          o.x = e;
          e += o.width;
        }
      }
      if (c) {
        t += 1;
      }
    }
    let r = this._frame.findChildByName("avatars_scroll_left");
    if (r != null) {
      r.visible = this._firstVisibleAvatarIndex > 0;
    }
    let a = this._frame.findChildByName("avatars_scroll_right");
    if (a != null) {
      a.visible = this._avatarsOverflow;
    }
  }
  refreshButtons() {
    this._frame?.findChildByName("button_strip")?.arrangeListItems();
  }
  get visibleAvatarCount() {
    let e = 0;
    if (this._avatarList == null) return e;
    for (let t = 0; t < this._avatarList.numChildren; t += 1) {
      let r = this._avatarList.getChildAt(t);
      if (MainView.avatarVisible(r)) {
        e += 1;
      }
    }
    return e;
  }
  get hasUnreadChat() {
    if (this._avatarList == null) return false;
    for (let e = 0; e < this._avatarList.numChildren; e += 1) {
      let t = this._avatarList.getChildAt(e);
      if (MainView.avatarVisible(t) && t?.findChildByName("chat_indicator")?.visible) return true;
    }
    return false;
  }
  get conversationItemWidth() {
    return (this._frame?.width ?? 27) - 27;
  }
  getAvatarWrapper(e) {
    return this._avatarList?.getChildByID(e);
  }
  setChatIndicatorVisibility(e, t) {
    let r = this.getAvatarWrapper(e)?.findChildByName("chat_indicator");
    if (r != null) {
      r.visible = t;
    }
  }
  messengerWindowProcedure = __name((e, t) => {
    switch (e.type) {
      case WindowEvent.WINDOW_EVENT_RESIZE:
        if (t === this._frame) {
          this.adjustListItemWidths();
          this.refreshAvatarList();
          if (this._habbiconPicker?.visible) {
            this.positionHabbiconPicker();
          }
        }
        break;
      case WindowEvent.WINDOW_EVENT_RELOCATED:
        if (t.name === "_CONTAINER" && !this._updatingConversationList) {
          this.addMissingChatEntries();
        }
        break;
      case WindowMouseEvent.CLICK: {
        let r = true;
        switch (t.name) {
          case "avatar_click_region":
            if (t.parent != null) {
              this.selectConversation(t.parent.id);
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
            r = false;
            break;
        }
        if (r) {
          this.hideHabbiconPickerIfOutside(t);
        }
        break;
      }
      case WindowMouseEvent.CLICK_AWAY:
        this.hideHabbiconPickerIfOutside(e.related);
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
    let e = this._messenger.getXmlWindow("messenger_habbicon_picker");
    this._messengerWindow.addChild(e);
    this._habbiconPicker = new MessengerHabbiconPicker(
      e,
      this._messenger.habbiconController,
      this._messenger.localization,
      this._messenger.windowManager,
      this.onHabbiconSelected,
    );
  }
  positionHabbiconPicker() {
    if (this._habbiconPicker == null || this._messengerWindow == null) return;
    let e = new FlashRectangle();
    let t = new FlashRectangle();
    let r = new FlashPoint();
    this.habbiconButton.getGlobalRectangle(e);
    this.inputWidget.getGlobalRectangle(t);
    this._messengerWindow.getGlobalPosition(r);
    this._habbiconPicker.setPosition(
      e.x - r.x,
      t.y - r.y - this._habbiconPicker.window.height - MainView.HABBICON_PICKER_MARGIN,
    );
  }
  hideHabbiconPicker() {
    this._habbiconPicker?.hide();
  }
  hideHabbiconPickerIfOutside(e) {
    if (
      this._habbiconPicker?.visible &&
      !MainView.isWindowInTree(e, this.habbiconButton) &&
      !this._habbiconPicker.containsWindow(e)
    ) {
      this._habbiconPicker.hide();
    }
  }
  onHabbiconSelected = __name((e, t) => {
    if (this._currentConversationId === MainView.NO_CONVERSATION || e <= 0 || this._messenger == null) return;
    let r = this._nextConfirmationId++;
    this._messenger.send(new SendHabbiconMessageComposer(this._currentConversationId, e, r));
    let a = this._chatEntries.get(this._currentConversationId) ?? [];
    if (a.length === 0 || (a.length === 1 && a[0]?.type === ChatEntry.TYPE_NOTIFICATION)) {
      this._messenger.playSendSound();
    }
    this.recordChatMessage(
      this._currentConversationId,
      IlluminaChatBubbleMessage.habbicon(e),
      false,
      0,
      this._messenger.sessionDataManager?.userId ?? 0,
      this._messenger.sessionDataManager?.userName ?? "",
      this._messenger.sessionDataManager?.figure ?? "",
      "",
      r,
    );
    this._messenger.habbiconController?.noteHabbiconUsed(e);
  }, "onHabbiconSelected");
  static isWindowInTree(e, t) {
    for (; e != null;) {
      if (e === t) return true;
      e = e.parent;
    }
    return false;
  }
  get habbiconButton() {
    return this._frame.findChildByName("habbicon_button");
  }
  get inputWidget() {
    return this._frame.findChildByName("input_widget");
  }
  static avatarVisible(e) {
    return e != null && !e.tags.includes(MainView.HIDDEN);
  }
  static setAvatarVisibilityTag(e, t) {
    if (e == null) return;
    let r = MainView.avatarVisible(e);
    if (r && !t) e.tags.push(MainView.HIDDEN);
    else if (!r && t) {
      let a = e.tags.indexOf(MainView.HIDDEN);
      if (a >= 0) {
        e.tags.splice(a, 1);
      }
    }
  }
  static escapeExternalKeys(e) {
    return e.search("\\${") === 0 ? ` ${e}` : e;
  }
};
