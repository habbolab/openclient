var socketConnectionDefineProperty = Object.defineProperty;
var socketConnectionSetName = __name(
  (target, value) => socketConnectionDefineProperty(target, "name", { value, configurable: true }),
  "__name",
);
var SocketConnection = class SocketConnection extends EventDispatcherWrapper {
  static {
    __name(this, "SocketConnection");
  }
  static {
    socketConnectionSetName(this, "SocketConnection");
  }
  static DEFAULT_SOCKET_TIMEOUT = 1e4;
  #socket = null;
  _timeoutTimer = null;
  _connectStartTime = 0;
  #receiveBuffer = new ByteArray();
  #wireFormat = null;
  #clientToServerEncryption = null;
  #serverToClientEncryption = null;
  #messageClassManager = null;
  #authenticated = false;
  #pendingServerMessages = false;
  #pendingClientMessages = null;
  #queuedServerMessages = null;
  #lastProcessedMessage = null;
  #communicationManager;
  #connectionStateListener;
  constructor(communicationManager, connectionStateListener) {
    super();
    this.#communicationManager = communicationManager;
    this.#connectionStateListener = connectionStateListener;
    this.#messageClassManager = new MessageClassManager();
    this.#wireFormat = new EvaWireFormat();
    this.createSocket();
    this._timeoutTimer = new Timer(SocketConnection.DEFAULT_SOCKET_TIMEOUT, 1);
    this._timeoutTimer.addEventListener(TimerEvent.TIMER, this.onTimeOutTimer);
  }
  addListener(eventType, callback) {
    this.addEventListener(eventType, callback);
  }
  dispose() {
    if (!this.disposed) {
      this.disposeSocket();
      this._timeoutTimer?.stop();
      this._timeoutTimer?.removeEventListener(TimerEvent.TIMER, this.onTimeOutTimer);
      this._timeoutTimer = null;
      this.#receiveBuffer = new ByteArray();
      this.#connectionStateListener = null;
      this.#clientToServerEncryption = null;
      this.#serverToClientEncryption = null;
      this.#wireFormat = null;
      this.#messageClassManager?.dispose();
      this.#messageClassManager = null;
      this.#communicationManager = null;
      this.#lastProcessedMessage = null;
      super.dispose();
    }
  }
  createSocket() {
    this.disposeSocket();
    this.#receiveBuffer = new ByteArray();
    this.#serverToClientEncryption = null;
    this.#clientToServerEncryption = null;
    this.#socket = new Socket();
    this.#socket.addEventListener(FlashEvent.CONNECT, this.onConnect);
    this.#socket.addEventListener(FlashEvent.COMPLETE, this._onComplete);
    this.#socket.addEventListener(FlashEvent.CLOSE, this.onClosed);
    this.#socket.addEventListener(FlashProgressEvent.SOCKET_DATA, this.#onRead);
    this.#socket.addEventListener(SecurityErrorEvent.SECURITY_ERROR, this.onSecurityError);
    this.#socket.addEventListener(IOErrorEvent.IO_ERROR, this.onIOError);
  }
  init(host, port = 0, tcpNoDelay = true) {
    this.#connectionStateListener?.connectionInit(host, port);
    this._timeoutTimer?.start();
    this._connectStartTime = getTimer();
    this.#socket?.connect(`${host}${tcpNoDelay ? "?TCP_NODELAY" : ""}`, port);
    return true;
  }
  set timeout(delay) {
    if (!this.disposed && this._timeoutTimer != null) {
      this._timeoutTimer.delay = delay;
    }
  }
  addMessageEvent(messageEvent) {
    this.#messageClassManager?.registerMessageEvent(messageEvent);
  }
  removeMessageEvent(messageEvent) {
    this.#messageClassManager?.unregisterMessageEvent(messageEvent);
  }
  isAuthenticated() {
    this.#authenticated = true;
  }
  isConfigured() {
    this.#pendingServerMessages = true;
    for (let queuedMessage of this.#queuedServerMessages ?? []) {
      let messageId = queuedMessage.getID();
      let parsedMessage = this.#parseReceivedMessage(queuedMessage);
      if (parsedMessage != null) {
        this.#handleReceivedMessage(messageId, parsedMessage);
      }
    }
    for (let pendingMessage of this.#pendingClientMessages ?? []) this.send(pendingMessage);
    this.#pendingClientMessages = [];
    this.#queuedServerMessages = [];
  }
  send(messageComposer) {
    if (this.disposed) return false;
    if (this.#authenticated && !this.#pendingServerMessages) {
      (this.#pendingClientMessages ??= []).push(messageComposer);
      return false;
    }
    let messageIDForComposer = this.#messageClassManager?.getMessageIDForComposer(messageComposer) ?? -1;
    if (messageIDForComposer < 0 || this.#wireFormat == null || this.#socket == null) return false;
    let encodedBytes = this.#wireFormat.encode(messageIDForComposer, messageComposer.getMessageArray());
    this.#connectionStateListener?.messageSent(String(messageIDForComposer));
    // patch 001-optional-key-exchange
    return (this.#clientToServerEncryption == null && globalThis.__ocKey !== "") || !this.#socket.connected
      ? false
      : (this.#clientToServerEncryption?.encipher(encodedBytes),
        this.#socket.writeBytes(encodedBytes),
        this.#socket.flush(),
        true);
    // end patch 001-optional-key-exchange
  }
  sendUnencrypted(messageComposer) {
    if (this.disposed) return false;
    let preEncryptionMessageID = this.#messageClassManager?.getPreEncryptionMessageID(messageComposer) ?? -1;
    if (preEncryptionMessageID < 0 || this.#wireFormat == null || this.#socket == null) return false;
    let encodedBytes = this.#wireFormat.encode(preEncryptionMessageID, messageComposer.getMessageArray());
    this.#connectionStateListener?.messageSent(String(preEncryptionMessageID));
    return this.#socket.connected ? (this.#socket.writeBytes(encodedBytes), this.#socket.flush(), true) : false;
  }
  setEncryption(clientToServerEncryption, serverToClientEncryption) {
    this.#clientToServerEncryption = clientToServerEncryption;
    this.#serverToClientEncryption = serverToClientEncryption;
  }
  registerMessageClasses(messageConfiguration) {
    this.#messageClassManager?.registerMessages(messageConfiguration);
  }
  processReceivedData() {
    if (!this.disposed)
      try {
        this.#processReceivedMessages();
      } catch (error) {
        if (this.#connectionStateListener != null && this.#lastProcessedMessage != null) {
          this.#connectionStateListener?.messageParseError(this.#lastProcessedMessage);
        }
        if (!this.disposed) throw error;
      }
  }
  get connected() {
    return this.#socket?.connected ?? false;
  }
  close() {
    try {
      this.#socket?.close();
    } catch {}
  }
  disposeSocket() {
    if (this.#socket != null) {
      this.#socket.removeEventListener(FlashEvent.CONNECT, this.onConnect);
      this.#socket.removeEventListener(FlashEvent.COMPLETE, this._onComplete);
      this.#socket.removeEventListener(FlashEvent.CLOSE, this.onClosed);
      this.#socket.removeEventListener(FlashProgressEvent.SOCKET_DATA, this.#onRead);
      this.#socket.removeEventListener(SecurityErrorEvent.SECURITY_ERROR, this.onSecurityError);
      this.#socket.removeEventListener(IOErrorEvent.IO_ERROR, this.onIOError);
      if (this.#socket.connected) {
        this.#socket.close();
      }
      this.#socket = null;
    }
  }
  #processReceivedMessages() {
    let messages = this.#splitReceivedMessages();
    for (let message of messages) {
      this.#lastProcessedMessage = message;
      let messageId = message.getID();
      this.#connectionStateListener?.messageReceived(String(messageId));
      if (this.#authenticated && !this.#pendingServerMessages) (this.#queuedServerMessages ??= []).push(message);
      else {
        let messageEvents = this.#parseReceivedMessage(message);
        if (messageEvents != null) {
          this.#handleReceivedMessage(messageId, messageEvents);
        }
      }
    }
  }
  #splitReceivedMessages() {
    this.#receiveBuffer.position = 0;
    if (this.#receiveBuffer.bytesAvailable === 0 || this.#wireFormat == null) return [];
    let messages = this.#wireFormat.splitMessages(this.#receiveBuffer, this.#serverToClientEncryption);
    if (this.#receiveBuffer.bytesAvailable === 0) this.#receiveBuffer = new ByteArray();
    else if (this.#receiveBuffer.position > 0) {
      let byteArray = new ByteArray();
      this.#receiveBuffer.readBytes(byteArray, 0, this.#receiveBuffer.bytesAvailable);
      this.#receiveBuffer = byteArray;
    }
    return messages;
  }
  #parseReceivedMessage(message) {
    let messageEventsForID = this.#messageClassManager?.getMessageEventsForID(message.getID());
    if (messageEventsForID != null && messageEventsForID.length > 0) {
      let parser = messageEventsForID[0].parser;
      if (parser == null) return messageEventsForID;
      try {
        parser.flush();
        parser.parse(message);
      } catch (error) {
        Core.crash(
          `${this.getKeyValue(
            [
              [65220, 65192, 65183, 65179],
              [65185, 65185, 65252, 65167],
              [65171, 65249, 65168, 65182],
              [65164, 65162, 65175, 65243],
              [65169, 65163, 65173, 65160],
              [65161, 65164, 65158, 65164],
              [65234, 65156, 65163, 65148],
              [65147, 65164, 65157, 65158],
              [65226, 65140, 65141, 65150, 65144, 65150],
            ],
            0,
          )}${ClassUtils.getSimpleQualifiedClassName(parser)}`,
          error.name.length,
          error,
        );
      }
    }
    return messageEventsForID;
  }
  #handleReceivedMessage(messageId, messageEvents) {
    for (let messageEvent of messageEvents) {
      messageEvent.connection = this;
      messageEvent.callback.call(null, messageEvent);
    }
  }
  #onRead = socketConnectionSetName((event) => {
    if (this.#socket != null) {
      this.#receiveBuffer.position = this.#receiveBuffer.length;
      this.#socket.readBytes(this.#receiveBuffer, this.#receiveBuffer.position);
    }
  }, "#_onRead");
  onConnect = socketConnectionSetName((event) => {
    this._timeoutTimer?.stop();
    ErrorReportStorage.addDebugData(
      this.getKeyValue(
        [
          [65223, 65178, 65178, 65177],
          [65185, 65186, 65168, 65178],
          [65171, 65171, 65196, 65174],
          [65169, 65176, 65162],
        ],
        0,
      ),
      `${this.getKeyValue(
        [
          [65223, 65178, 65178, 65177],
          [65185, 65186, 65168, 65182],
          [65182, 65249, 65175, 65169, 65246],
        ],
        0,
      )}${getTimer() - this._connectStartTime}`,
    );
    this.dispatchEvent(event.clone());
  }, "onConnect");
  onClosed = socketConnectionSetName((event) => {
    this._timeoutTimer?.stop();
    this.dispatchEvent(event.clone());
  }, "onClosed");
  _onComplete = socketConnectionSetName((event) => {
    this._timeoutTimer?.stop();
    this.dispatchEvent(event.clone());
  }, "_onComplete");
  onSecurityError = socketConnectionSetName((event) => {
    this._timeoutTimer?.stop();
    this.dispatchEvent(new SecurityErrorEvent(event.type, event.bubbles, event.cancelable, event.text));
  }, "onSecurityError");
  onIOError = socketConnectionSetName((event) => {
    this._timeoutTimer?.stop();
    ErrorReportStorage.addDebugData("ConnectionError", event.text);
    this.dispatchEvent(new IOErrorEvent(event.type, event.bubbles, event.cancelable, event.text));
  }, "onIOError");
  onTimeOutTimer = socketConnectionSetName(() => {
    this._timeoutTimer?.stop();
    let ioErrorEvent = new IOErrorEvent(
      IOErrorEvent.IO_ERROR,
      false,
      false,
      `${this.getKeyValue(
        [
          [65207, 65178, 65189, 65180],
          [65185, 65169, 65252, 65199],
          [65177, 65172, 65179, 65168],
          [65161, 65161, 65244, 65235],
        ],
        0,
      )}${this._timeoutTimer?.delay ?? 0}${this.getKeyValue(
        [
          [65258, 65180, 65173, 65246],
          [65240, 65253, 65204, 65172],
          [65167, 65166, 65175, 65181],
          [65170, 65176, 65244, 65205],
          [65169, 65159, 65171, 65152],
          [65173, 65161, 65160, 65221],
        ],
        0,
      )}`,
    );
    this.dispatchEvent(ioErrorEvent);
  }, "onTimeOutTimer");
  getKeyValue(codeGroups, offset) {
    let result = "";
    let shift = offset;
    for (let group of codeGroups)
      for (let code of group) {
        result += String.fromCharCode(65290 - code + shift);
        shift -= 1;
      }
    return result;
  }
};
