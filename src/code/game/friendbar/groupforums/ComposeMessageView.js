var ComposeMessageView = class ComposeMessageView {
  static {
    __name(this, "ComposeMessageView");
  }
  static SUBJECT_MIN_LENGTH = 10;
  static SUBJECT_MAX_LENGTH = 120;
  static MESSAGE_MIN_LENGTH = 10;
  static MESSAGE_MAX_LENGTH = 4e3;
  static POST_COOLDOWN_MS = 30 * 1e3;
  _controller;
  _mainView;
  _timer;
  _window;
  _subjectText;
  _messageText;
  _postButton;
  _status;
  _forumData;
  _threadData;
  _hasErrors = false;
  _postPending = false;
  constructor(mainView, windowX, windowY, forumData, threadData, messageData) {
    this._mainView = mainView;
    this._controller = this._mainView.controller;
    this._forumData = forumData;
    this._threadData = threadData;
    this._window = this._controller.windowManager.buildFromXML(
      this._controller.assets.getAssetByName("groupforum_compose_message_xml")?.content,
    );
    this._window.x = windowX;
    let width = this._controller.windowManager.getDesktop(1)?.width ?? this._window.width;
    if (this._window.x + this._window.width > width) {
      this._window.x = width - this._window.width;
    }
    this._window.y = windowY;
    this.initControls(messageData);
    if ((this._status.caption?.length ?? 0) === 0) {
      this._status.caption = this._controller.localizationManager.getLocalization("groupforum.compose.reply_hint");
    }
    this._timer = new Timer(1e3, 0);
    this._timer.addEventListener(TimerEvent.TIMER, this.onTimerEvent);
    this._timer.start();
  }
  focus(forumData, threadData, messageData) {
    if (!this._postPending) {
      this._forumData = forumData;
      if (this._threadData != null && threadData == null) {
        this._subjectText.text = "";
      }
      this._threadData = threadData;
      this.initControls(messageData);
    }
    this._window.activate();
  }
  dispose() {
    this._timer.stop();
    this._timer.removeEventListener(TimerEvent.TIMER, this.onTimerEvent);
    this._controller.composeMessageView = null;
    this._window.dispose();
  }
  initControls(messageData) {
    let topArea = GroupForumView.initTopAreaForForum(this._window, this._forumData);
    topArea.removeEventListener(WindowMouseEvent.CLICK, this.onTopAreaClick);
    topArea.addEventListener(WindowMouseEvent.CLICK, this.onTopAreaClick);
    let threadSubjectHeader = this._window.findChildByName("thread_subject_header");
    this._subjectText = this._window.findChildByName("thread_subject");
    if (this._threadData != null) {
      threadSubjectHeader.caption = this._controller.localizationManager.getLocalization(
        "groupforum.compose.subject_replying_to",
      );
      this._subjectText.text = this._threadData.header;
      this._subjectText.disable();
    } else {
      threadSubjectHeader.caption = this._controller.localizationManager.getLocalization("groupforum.compose.subject");
      this._subjectText.removeEventListener(WindowKeyboardEvent.WINDOW_EVENT_KEY_UP, this.onHeaderKeyUpEvent);
      this._subjectText.addEventListener(WindowKeyboardEvent.WINDOW_EVENT_KEY_UP, this.onHeaderKeyUpEvent);
      this._subjectText.maxChars = ComposeMessageView.SUBJECT_MAX_LENGTH;
      this._subjectText.enable();
    }
    this._messageText = this._window.findChildByName("message_text");
    this._messageText.removeEventListener(WindowKeyboardEvent.WINDOW_EVENT_KEY_UP, this.onMessageKeyUpEvent);
    this._messageText.addEventListener(WindowKeyboardEvent.WINDOW_EVENT_KEY_UP, this.onMessageKeyUpEvent);
    this._messageText.maxChars = ComposeMessageView.MESSAGE_MAX_LENGTH;
    if (messageData != null) {
      this.addQuote(messageData);
    }
    let cancelButton = this._window.findChildByName("cancel_btn");
    cancelButton?.removeEventListener(WindowMouseEvent.CLICK, this.onCancelButtonClick);
    cancelButton?.addEventListener(WindowMouseEvent.CLICK, this.onCancelButtonClick);
    let headerButtonClose = this._window.findChildByName("header_button_close");
    headerButtonClose?.removeEventListener(WindowMouseEvent.CLICK, this.onCancelButtonClick);
    headerButtonClose?.addEventListener(WindowMouseEvent.CLICK, this.onCancelButtonClick);
    this._postButton = this._window.findChildByName("post_btn");
    this._postButton.removeEventListener(WindowMouseEvent.CLICK, this.onPostButtonClick);
    this._postButton.addEventListener(WindowMouseEvent.CLICK, this.onPostButtonClick);
    this._status = this._window.findChildByName("status_text");
    this.validateInputs();
  }
  addQuote(messageData) {
    let stringBuffer = new StringBuffer();
    stringBuffer.add(this._messageText.text);
    if (stringBuffer.length > 0) {
      stringBuffer.add("\r\r");
    }
    stringBuffer.add(
      this._controller.localizationManager.getLocalizationWithParams(
        "groupforum.compose.reply_template",
        "",
        "author_name",
        messageData.authorName,
        "creation_time",
        this._mainView.getAsDaysHoursMinutes(messageData.creationTimeAsSecondsAgo),
      ),
    );
    stringBuffer.add("\r");
    let lines = messageData.messageText.split("\r");
    let quoteSkipped = false;
    for (let line of lines)
      if (MessageListView.QUOTE_PATTERN.exec(line) != null) {
        if (!quoteSkipped) {
          quoteSkipped = true;
          stringBuffer
            .add("> ")
            .add(this._controller.localizationManager.getLocalization("groupforum.compose.skipped_quote"))
            .add("\r");
        }
      } else {
        stringBuffer.add("> ").add(line).add("\r");
        quoteSkipped = false;
      }
    stringBuffer.add("\r");
    this._messageText.text = stringBuffer.toString();
  }
  validateInputs() {
    this._hasErrors = false;
    if (this._threadData == null && this._subjectText.text.length <= ComposeMessageView.SUBJECT_MIN_LENGTH) {
      this._hasErrors = true;
      this._status.caption = this._controller.localizationManager.getLocalization(
        "groupforum.compose.subject_too_short",
      );
    }
    if (!this._hasErrors && this._messageText.text.length <= ComposeMessageView.MESSAGE_MIN_LENGTH) {
      this._hasErrors = true;
      this._status.caption = this._controller.localizationManager.getLocalization(
        "groupforum.compose.message_too_short",
      );
    }
    if (!this._hasErrors && !this._postPending) {
      let elapsedMs = getTimer() - this._controller.lastPostTime;
      if (elapsedMs < ComposeMessageView.POST_COOLDOWN_MS) {
        this._hasErrors = true;
        this._status.caption = this._controller.localizationManager.getLocalizationWithParams(
          "groupforum.compose.post_cooldown",
          "",
          "time_remaining",
          FriendlyTime.getFriendlyTime(
            this._controller.localizationManager,
            Math.floor((ComposeMessageView.POST_COOLDOWN_MS - elapsedMs) / 1e3) + 1,
            "",
            1,
          ),
        );
      }
    }
    if (!this._postPending && !this._hasErrors) {
      this._postButton.enable();
      this._status.caption = "";
    } else {
      this._postButton.disable();
    }
  }
  onTimerEvent = __name(() => {
    this.validateInputs();
  }, "onTimerEvent");
  onHeaderKeyUpEvent = __name(() => {
    this.validateInputs();
  }, "onHeaderKeyUpEvent");
  onMessageKeyUpEvent = __name(() => {
    this.validateInputs();
  }, "onMessageKeyUpEvent");
  onTopAreaClick = __name(() => {
    this._controller.context.createLinkEvent(`group/${this._forumData.groupId}`);
  }, "onTopAreaClick");
  onPostButtonClick = __name(() => {
    if (!this._postPending) {
      this.validateInputs();
      !this._hasErrors &&
        ((this._postPending = true),
        this._subjectText.disable(),
        this._messageText.disable(),
        this._postButton.disable(),
        (this._status.caption = this._controller.localizationManager.getLocalization("groupforum.compose.posting")),
        this._threadData != null
          ? this._controller.postNewMessage(this._forumData.groupId, this._threadData.threadId, this._messageText.text)
          : this._controller.postNewThread(this._forumData.groupId, this._subjectText.text, this._messageText.text));
    }
  }, "onPostButtonClick");
  onCancelButtonClick = __name(() => {
    this.dispose();
  }, "onCancelButtonClick");
};
