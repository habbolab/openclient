var HabboCommunicationManager = class HabboCommunicationManager extends Component {
  static {
    __name(this, "HabboCommunicationManager");
  }
  static {
    setFunctionName(this, "HabboCommunicationManager");
  }
  static MAX_CONNECTION_ATTEMPTS = 2;
  constructor(e, t = 0, r = null) {
    let a = decodeObfuscatedStringA;
    super(e, t, r);
    this._communication ??= null;
    this._messages ??= new HabboMessages();
    this._host ??= "";
    this._ports ??= [];
    this._tcpNoDelay ??= true;
    this._portIndex ??= -1;
    this._tryNextPortTimer ??= new Timer(100, 1);
    this._connectionAttempt ??= 1;
    this._messageQueueLog ??= "";
    this._connectionFailureReported ??= false;
    this._connectRequested ??= false;
    this._hostKeyPart ??= [65191, 65178, 65178, 65177, 65185];
    this._suggestedLoginActions ??= [];
    this._habboWebApiSession ??= null;
    this._connection ??= null;
    this._mode ??= HabboConnectionType.NORMAL_MODE;
    this._firstConnectAttempt ??= true;
    this._communicationConfiguration ??= null;
    e.events?.addEventListener?.("unload", this.onContextUnload);
    this._tryNextPortTimer.addEventListener(TimerEvent.TIMER, this.onTryNextPort);
  }
  get dependencies() {
    let e = decodeObfuscatedStringA;
    let t = {
      eqNLJ: __name(function (r, a, s) {
        return r(a, s);
      }, "eqNLJ"),
    };
    return super.dependencies.concat([
      new ComponentDependency(new IIDCoreCommunicationManager(), (r) => {
        let a = decodeObfuscatedStringA;
        this._communication = r;
      }),
      new ComponentDependency(
        new IIDHabboConfigurationManager(),
        (r) => {
          let a = decodeObfuscatedStringA;
          this._communicationConfiguration = r;
        },
        false,
        [
          {
            type: FlashEvent.COMPLETE,
            callback: t.eqNLJ(setFunctionName, (r) => this.handleConfigurationComplete(r), "callback"),
          },
        ],
      ),
    ]);
  }
  get connection() {
    return this._connection;
  }
  get mode() {
    return 0;
  }
  set mode(e) {
    let t = decodeObfuscatedStringA;
    this._mode = e;
  }
  get port() {
    let e = decodeObfuscatedStringA;
    let t = {
      uQBMn: __name(function (r, a) {
        return r === a;
      }, "uQBMn"),
      gQfaU: __name(function (r, a) {
        return r < a;
      }, "gQfaU"),
      FtKTm: __name(function (r, a) {
        return r >= a;
      }, "FtKTm"),
    };
    return t.uQBMn(this._ports.length, 0) || t.gQfaU(this._portIndex, 0) || t.FtKTm(this._portIndex, this._ports.length)
      ? 0
      : this._ports[this._portIndex];
  }
  get suggestedLoginActions() {
    return this._suggestedLoginActions;
  }
  set suggestedLoginActions(e) {
    let t = decodeObfuscatedStringA;
    this._suggestedLoginActions = e;
  }
  set tcpNoDelay(e) {
    let t = decodeObfuscatedStringA;
    this._tcpNoDelay = e;
  }
  initComponent() {
    let e = decodeObfuscatedStringA;
    this.ensureDefaults();
    this.onAuthenticated ??= (t) => this.handleAuthenticated(t);
    this.context.events?.addEventListener?.(HabboCommunicationEvent.AUTHENTICATED, this.onAuthenticated);
    this._connection = this._communication?.createConnection(this) ?? null;
    this._connection?.registerMessageClasses(this._messages);
    this._connection?.addListener(IOErrorEvent.IO_ERROR, (t) => this.onIOError(t));
    this._connection?.addListener(SecurityErrorEvent.SECURITY_ERROR, (t) => this.onSecurityError(t));
    this._connection?.addListener(FlashEvent.CONNECT, (t) => this.onConnect(t));
    this.updateHostParameters();
    if (this._communicationConfiguration != null && !this._communicationConfiguration.locked) {
      this._connection?.isConfigured?.();
    }
    if (this._connectRequested) {
      this.tryNextPort();
    }
  }
  dispose() {
    let e = decodeObfuscatedStringA;
    if (!this.disposed) {
      this.context.events?.removeEventListener?.(HabboCommunicationEvent.AUTHENTICATED, this.onAuthenticated);
      this.context.events?.removeEventListener?.("unload", this.onContextUnload);
      this._tryNextPortTimer.stop();
      this._tryNextPortTimer.removeEventListener(TimerEvent.TIMER, this.onTryNextPort);
      this._connection?.dispose?.();
      this._connection = null;
      this._habboWebApiSession?.dispose();
      this._habboWebApiSession = null;
      super.dispose();
    }
  }
  disconnect() {
    let e = decodeObfuscatedStringA;
    this._connection?.close();
  }
  updateHostParameters() {
    let e = decodeObfuscatedStringA;
    this.ensureDefaults();
    let t = [65162, 65162, 65158, 65155];
    let r = [65234, 65174, 65168, 65175, 65165, 65229];
    let a = [65170, 65162, 65157, 65155];
    let s = [65186, 65168, 65178, 65171, 65171];
    let o = "";
    let d = this.getProperty(HabboCommunicationManager.getKeyValue([this._hostKeyPart, s, r, a], 0), null);
    if (d == null) {
      Core.crash(
        HabboCommunicationManager.getKeyValue([this._hostKeyPart, s, r, a], 0),
        Core.ERROR_CATEGORY_CONNECT_TO_PROXY,
      );
      return;
    }
    if (d.startsWith("ws://") || d.startsWith("wss://")) {
      ErrorReportStorage.addDebugData("CommunicationConfigInit", "Config Received");
      ErrorReportStorage.addDebugData("CommunicationConfigInit", "Config Ready");
      o = this.getProperty(HabboCommunicationManager.getKeyValue([this._hostKeyPart, s, r, t], 0), null);
    } else {
      let c = [];
      for (let f = 1; f < 5; f++)
        switch (((d = d.substring(0, d.length - f)), f)) {
          case 3:
            c.push(r);
            break;
          case 2:
            c.push(s);
            break;
          case 4:
            c.push(t);
            break;
          case 1:
            c.push(this._hostKeyPart);
            break;
        }
      o = this.getProperty(HabboCommunicationManager.getKeyValue(c, 0), null);
    }
    if (o == null) {
      Core.crash(
        HabboCommunicationManager.getKeyValue([this._hostKeyPart, s, r, t], 0),
        Core.ERROR_CATEGORY_CONNECT_TO_PROXY,
      );
      return;
    }
    this._ports = [];
    for (let c of o.split(",")) this._ports.push(Number.parseInt(c.replace(" ", ""), 10));
    this._host = d;
  }
  recreateSocket() {
    let e = decodeObfuscatedStringA;
    this._connectionAttempt = 1;
    this._firstConnectAttempt = true;
    this._connection?.createSocket?.();
  }
  initConnection(e) {
    let t = decodeObfuscatedStringA;
    let r = {
      UbYfG: __name(function (a, s) {
        return a == s;
      }, "UbYfG"),
    };
    switch (e) {
      case HabboConnectionType.HABBO_MAIN:
        if (r.UbYfG(this._connection, null)) {
          Core.crash("Tried to connect to proxy but connection was null", Core.ERROR_CATEGORY_CONNECT_TO_PROXY);
          return;
        }
        this._connectRequested = true;
        if (this.allRequiredDependenciesInjected) {
          this.tryNextPort();
        }
        break;
      default:
        break;
    }
  }
  addHabboConnectionMessageEvent(e) {
    let t = decodeObfuscatedStringA;
    this._connection?.addMessageEvent(e);
    return e;
  }
  removeHabboConnectionMessageEvent(e) {
    let t = decodeObfuscatedStringA;
    this._connection?.removeMessageEvent(e);
  }
  connectionInit(e, t) {
    let r = decodeObfuscatedStringA;
    ErrorReportStorage.setParameter(HabboErrorVariableEnum.ERROR_VARIABLE_HOST, e);
    ErrorReportStorage.setParameter(HabboErrorVariableEnum.ERROR_VARIABLE_PORT, String(t));
  }
  messageReceived(e) {
    let t = decodeObfuscatedStringA;
    ErrorReportStorage.setParameter(HabboErrorVariableEnum.ERROR_VARIABLE_RECEIVED_MESSAGE_TIME, String(Date.now()));
    this.appendMessageQueueLog("R:" + e);
  }
  messageSent(e) {
    let t = decodeObfuscatedStringA;
    ErrorReportStorage.setParameter(HabboErrorVariableEnum.ERROR_VARIABLE_SENT_MESSAGE_TIME, String(Date.now()));
    this.appendMessageQueueLog("S:" + e);
  }
  messageParseError(e) {
    let t = decodeObfuscatedStringA;
    ErrorReportStorage.setParameter(HabboErrorVariableEnum.ERROR_VARIABLE_SENT_MESSAGE_DATA, String(e));
    ErrorReportStorage.addDebugData("MESSAGE_QUEUE", this._messageQueueLog);
  }
  setMessageQueueErrorDebugData() {
    let e = decodeObfuscatedStringA;
    ErrorReportStorage.addDebugData("MESSAGE_QUEUE", this._messageQueueLog);
  }
  initializeEncryption() {
    return new ArcFour();
  }
  initializeKeyExchange(e, t) {
    return new DiffieHellman(e, t);
  }
  createHabboWebApiSession(e, t) {
    let r = decodeObfuscatedStringA;
    this.resetHabboWebApiSession();
    let a = new HabboWebApiSession(t);
    a.addListener(e);
    this._habboWebApiSession = a;
    this.events.dispatchEvent?.(new FlashEvent(HabboCommunicationEvent.POCKET_SESSION_CREATED));
    return a;
  }
  getHabboWebApiSession() {
    return this._habboWebApiSession;
  }
  resetHabboWebApiSession() {
    let e = decodeObfuscatedStringA;
    this._habboWebApiSession?.dispose();
    this._habboWebApiSession = null;
  }
  appendMessageQueueLog(e) {
    let t = decodeObfuscatedStringA;
    this._messageQueueLog = this._messageQueueLog.length > 0 ? this._messageQueueLog + "," + e : e;
    if (this._messageQueueLog.length > 150) {
      this._messageQueueLog = this._messageQueueLog.substring(this._messageQueueLog.length - 150);
    }
  }
  ensureDefaults() {
    let e = decodeObfuscatedStringA;
    this._messages ??= new HabboMessages();
    this._ports ??= [];
    this._hostKeyPart ??= [65191, 65178, 65178, 65177, 65185];
    this._suggestedLoginActions ??= [];
  }
  tryNextPort() {
    let e = decodeObfuscatedStringA;
    let t = {
      IGyFp: __name(function (r, a) {
        return r == a;
      }, "IGyFp"),
      ayUAQ: "ws://",
      qYNYv: "wss://",
    };
    if (!t.IGyFp(this._connection, null) && !this._connection.connected) {
      this._portIndex += 1;
      if (this._portIndex >= this._ports.length) {
        ErrorReportStorage.addDebugData("ConnectionRetry", "Connection attempt " + this._connectionAttempt);
        this._connectionAttempt += 1;
        let r = HabboCommunicationManager.MAX_CONNECTION_ATTEMPTS;
        if (this._ports.length === 1) {
          r += 1;
        }
        if (this._connectionAttempt <= r) this._portIndex = 0;
        else {
          if (this._connectionFailureReported) return;
          this._connectionFailureReported = true;
          Core.error("Connection failed to host and ports", true, Core.ERROR_CATEGORY_CONNECT_TO_PROXY);
          return;
        }
      }
      this._connection.timeout = this._connectionAttempt * 1e4;
      if (this._host.startsWith(t.ayUAQ) || this._host.startsWith(t.qYNYv)) {
        this._connection.init(this._host, this._ports[this._portIndex], this._tcpNoDelay);
      } else {
        this._connection.init(
          "" +
            this._host +
            HabboCommunicationManager.getKeyValue(
              [
                [65244, 65185, 65191, 65189, 65188],
                [65174, 65238, 65184],
                [65171, 65172],
              ],
              0,
            ),
          this._ports[this._portIndex],
          this._tcpNoDelay,
        );
      }
      if (this._firstConnectAttempt) {
        this._portIndex -= 1;
        this._firstConnectAttempt = false;
      }
    }
  }
  scheduleNextPortAttempt() {
    let e = decodeObfuscatedStringA;
    this._tryNextPortTimer.start();
  }
  onContextUnload = setFunctionName((e) => {
    let t = decodeObfuscatedStringA;
    this._connection?.send(new DisconnectMessageComposer());
  }, "onContextUnload");
  onIOError = setFunctionName((e) => {
    let t = decodeObfuscatedStringA;
    ErrorReportStorage.addDebugData(
      "Communication IO Error",
      "IOError " + e.type + " on connect: " + e.text + ". Port was " + this._ports[this._portIndex],
    );
    this.scheduleNextPortAttempt();
  }, "onIOError");
  onConnect = setFunctionName((e) => {
    let t = decodeObfuscatedStringA;
    ErrorReportStorage.addDebugData("Connection", "Connected with " + this._connectionAttempt + " attempts");
  }, "onConnect");
  onTryNextPort = setFunctionName((e) => {
    this.tryNextPort();
  }, "onTryNextPort");
  onSecurityError = setFunctionName((e) => {
    let t = decodeObfuscatedStringA;
    let r = { xKvYA: "Communication Security Error" };
    ErrorReportStorage.addDebugData(
      r.xKvYA,
      "SecurityError on connect: " + e.text + ". Port was " + this._ports[this._portIndex],
    );
    this.scheduleNextPortAttempt();
  }, "onSecurityError");
  handleAuthenticated(e) {
    let t = decodeObfuscatedStringA;
    this._connection?.isAuthenticated?.();
  }
  onAntiSpamTriggered = setFunctionName((e) => {
    let t = decodeObfuscatedStringA;
    let r = {
      FyhgB: __name(function (s, o) {
        return s(o);
      }, "FyhgB"),
    };
    let a = e.getParser().blockedMessageId;
    ErrorReportStorage.addDebugData("AntiSpamBlockedMessage", r.FyhgB(String, a));
  }, "onAntiSpamTriggered");
  handleConfigurationComplete(e) {
    let t = decodeObfuscatedStringA;
    this._connection?.isConfigured?.();
  }
  static getKeyValue(e, t) {
    let r = decodeObfuscatedStringA;
    let a = "";
    let s = t;
    for (let o of e)
      for (let d of o) {
        a += String.fromCharCode(65290 - d + s);
        s -= 1;
      }
    return a;
  }
};
