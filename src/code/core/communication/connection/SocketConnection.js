var socketConnectionDefineProperty = Object.defineProperty;
var socketConnectionSetName = __name(
  (i, e) => socketConnectionDefineProperty(i, "name", { value: e, configurable: true }),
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
  constructor(e, r) {
    super();
    this.#communicationManager = e;
    this.#connectionStateListener = r;
    this.#messageClassManager = new MessageClassManager();
    this.#wireFormat = new EvaWireFormat();
    this.createSocket();
    this._timeoutTimer = new Timer(SocketConnection.DEFAULT_SOCKET_TIMEOUT, 1);
    this._timeoutTimer.addEventListener(TimerEvent.TIMER, this.onTimeOutTimer);
  }
  addListener(e, r) {
    this.addEventListener(e, r);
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
  init(e, r = 0, t = true) {
    this.#connectionStateListener?.connectionInit(e, r);
    this._timeoutTimer?.start();
    this._connectStartTime = getTimer();
    this.#socket?.connect(`${e}${t ? "?TCP_NODELAY" : ""}`, r);
    return true;
  }
  set timeout(e) {
    if (!this.disposed && this._timeoutTimer != null) {
      this._timeoutTimer.delay = e;
    }
  }
  addMessageEvent(e) {
    this.#messageClassManager?.registerMessageEvent(e);
  }
  removeMessageEvent(e) {
    this.#messageClassManager?.unregisterMessageEvent(e);
  }
  isAuthenticated() {
    this.#authenticated = true;
  }
  isConfigured() {
    this.#pendingServerMessages = true;
    for (let e of this.#queuedServerMessages ?? []) {
      let r = e.getID();
      let t = this.#parseReceivedMessage(e);
      if (t != null) {
        this.#handleReceivedMessage(r, t);
      }
    }
    for (let e of this.#pendingClientMessages ?? []) this.send(e);
    this.#pendingClientMessages = [];
    this.#queuedServerMessages = [];
  }
  send(e) {
    if (this.disposed) return false;
    if (this.#authenticated && !this.#pendingServerMessages) {
      (this.#pendingClientMessages ??= []).push(e);
      return false;
    }
    let r = this.#messageClassManager?.getMessageIDForComposer(e) ?? -1;
    if (r < 0 || this.#wireFormat == null || this.#socket == null) return false;
    let t = this.#wireFormat.encode(r, e.getMessageArray());
    this.#connectionStateListener?.messageSent(String(r));
    // patch 001-optional-key-exchange
    return (this.#clientToServerEncryption == null && globalThis.__ocKey !== "") || !this.#socket.connected
      ? false
      : (this.#clientToServerEncryption?.encipher(t), this.#socket.writeBytes(t), this.#socket.flush(), true);
    // end patch 001-optional-key-exchange
  }
  sendUnencrypted(e) {
    if (this.disposed) return false;
    let r = this.#messageClassManager?.getPreEncryptionMessageID(e) ?? -1;
    if (r < 0 || this.#wireFormat == null || this.#socket == null) return false;
    let t = this.#wireFormat.encode(r, e.getMessageArray());
    this.#connectionStateListener?.messageSent(String(r));
    return this.#socket.connected ? (this.#socket.writeBytes(t), this.#socket.flush(), true) : false;
  }
  setEncryption(e, r) {
    this.#clientToServerEncryption = e;
    this.#serverToClientEncryption = r;
  }
  registerMessageClasses(e) {
    this.#messageClassManager?.registerMessages(e);
  }
  processReceivedData() {
    if (!this.disposed)
      try {
        this.#processReceivedMessages();
      } catch (e) {
        if (this.#connectionStateListener != null && this.#lastProcessedMessage != null) {
          this.#connectionStateListener?.messageParseError(this.#lastProcessedMessage);
        }
        if (!this.disposed) throw e;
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
    let e = this.#splitReceivedMessages();
    for (let r of e) {
      this.#lastProcessedMessage = r;
      let t = r.getID();
      this.#connectionStateListener?.messageReceived(String(t));
      if (this.#authenticated && !this.#pendingServerMessages) (this.#queuedServerMessages ??= []).push(r);
      else {
        let i = this.#parseReceivedMessage(r);
        if (i != null) {
          this.#handleReceivedMessage(t, i);
        }
      }
    }
  }
  #splitReceivedMessages() {
    this.#receiveBuffer.position = 0;
    if (this.#receiveBuffer.bytesAvailable === 0 || this.#wireFormat == null) return [];
    let e = this.#wireFormat.splitMessages(this.#receiveBuffer, this.#serverToClientEncryption);
    if (this.#receiveBuffer.bytesAvailable === 0) this.#receiveBuffer = new ByteArray();
    else if (this.#receiveBuffer.position > 0) {
      let r = new ByteArray();
      this.#receiveBuffer.readBytes(r, 0, this.#receiveBuffer.bytesAvailable);
      this.#receiveBuffer = r;
    }
    return e;
  }
  #parseReceivedMessage(e) {
    let r = this.#messageClassManager?.getMessageEventsForID(e.getID());
    if (r != null && r.length > 0) {
      let t = r[0].parser;
      if (t == null) return r;
      try {
        t.flush();
        t.parse(e);
      } catch (i) {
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
          )}${ClassUtils.getSimpleQualifiedClassName(t)}`,
          i.name.length,
          i,
        );
      }
    }
    return r;
  }
  #handleReceivedMessage(e, r) {
    for (let t of r) {
      t.connection = this;
      t.callback.call(null, t);
    }
  }
  #onRead = socketConnectionSetName((e) => {
    if (this.#socket != null) {
      this.#receiveBuffer.position = this.#receiveBuffer.length;
      this.#socket.readBytes(this.#receiveBuffer, this.#receiveBuffer.position);
    }
  }, "#_onRead");
  onConnect = socketConnectionSetName((e) => {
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
    this.dispatchEvent(e.clone());
  }, "onConnect");
  onClosed = socketConnectionSetName((e) => {
    this._timeoutTimer?.stop();
    this.dispatchEvent(e.clone());
  }, "onClosed");
  _onComplete = socketConnectionSetName((e) => {
    this._timeoutTimer?.stop();
    this.dispatchEvent(e.clone());
  }, "_onComplete");
  onSecurityError = socketConnectionSetName((e) => {
    this._timeoutTimer?.stop();
    this.dispatchEvent(new SecurityErrorEvent(e.type, e.bubbles, e.cancelable, e.text));
  }, "onSecurityError");
  onIOError = socketConnectionSetName((e) => {
    this._timeoutTimer?.stop();
    ErrorReportStorage.addDebugData("ConnectionError", e.text);
    this.dispatchEvent(new IOErrorEvent(e.type, e.bubbles, e.cancelable, e.text));
  }, "onIOError");
  onTimeOutTimer = socketConnectionSetName(() => {
    this._timeoutTimer?.stop();
    let e = new IOErrorEvent(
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
    this.dispatchEvent(e);
  }, "onTimeOutTimer");
  getKeyValue(e, r) {
    let t = "";
    let i = r;
    for (let s of e)
      for (let o of s) {
        t += String.fromCharCode(65290 - o + i);
        i -= 1;
      }
    return t;
  }
};
