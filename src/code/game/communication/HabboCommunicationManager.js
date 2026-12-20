var HabboCommunicationManager = class HabboCommunicationManager extends Component {
  static {
    __name(this, "HabboCommunicationManager");
  }
  static {
    __tv(this, "HabboCommunicationManager");
  }
  static MAX_CONNECTION_ATTEMPTS = 2;
  constructor(context, flags = 0, assetLibraryCollection = null) {
    let a = __li;
    super(context, flags, assetLibraryCollection);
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
    context.events?.addEventListener?.("unload", this.onContextUnload);
    this._tryNextPortTimer.addEventListener(TimerEvent.TIMER, this.onTryNextPort);
  }
  get dependencies() {
    let e = __li;
    let t = {
      LxVCd: __name(function (r, a, s) {
        return r(a, s);
      }, "LxVCd"),
    };
    return super.dependencies.concat([
      new ComponentDependency(new IIDCoreCommunicationManager(), (communication) => {
        let a = __li;
        this._communication = communication;
      }),
      new ComponentDependency(
        new IIDHabboConfigurationManager(),
        (communicationConfiguration) => {
          let a = __li;
          this._communicationConfiguration = communicationConfiguration;
        },
        false,
        [
          {
            type: FlashEvent.COMPLETE,
            callback: t.LxVCd(__tv, (event) => this.handleConfigurationComplete(event), "callback"),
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
  set mode(mode) {
    let t = __li;
    this._mode = mode;
  }
  get port() {
    let e = __li;
    return this._ports.length === 0 || this._portIndex < 0 || this._portIndex >= this._ports.length
      ? 0
      : this._ports[this._portIndex];
  }
  get suggestedLoginActions() {
    return this._suggestedLoginActions;
  }
  set suggestedLoginActions(suggestedLoginActions) {
    let t = __li;
    this._suggestedLoginActions = suggestedLoginActions;
  }
  set tcpNoDelay(tcpNoDelay) {
    let t = __li;
    this._tcpNoDelay = tcpNoDelay;
  }
  initComponent() {
    let e = __li;
    this.ensureDefaults();
    this.onAuthenticated ??= (event) => this.handleAuthenticated(event);
    this.context.events?.addEventListener?.(HabboCommunicationEvent.AUTHENTICATED, this.onAuthenticated);
    this._connection = this._communication?.createConnection(this) ?? null;
    this._connection?.registerMessageClasses(this._messages);
    this._connection?.addListener(IOErrorEvent.IO_ERROR, (event) => this.onIOError(event));
    this._connection?.addListener(SecurityErrorEvent.SECURITY_ERROR, (event) => this.onSecurityError(event));
    this._connection?.addListener(FlashEvent.CONNECT, (event) => this.onConnect(event));
    this.updateHostParameters();
    if (this._communicationConfiguration != null && !this._communicationConfiguration.locked) {
      this._connection?.isConfigured?.();
    }
    if (this._connectRequested) {
      this.tryNextPort();
    }
  }
  dispose() {
    let e = __li;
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
    let e = __li;
    this._connection?.close();
  }
  updateHostParameters() {
    let e = __li;
    let t = { gvFLA: "wss://", yZEYl: "CommunicationConfigInit" };
    this.ensureDefaults();
    let r = [65162, 65162, 65158, 65155];
    let a = [65234, 65174, 65168, 65175, 65165, 65229];
    let s = [65170, 65162, 65157, 65155];
    let o = [65186, 65168, 65178, 65171, 65171];
    let portsValue = "";
    let host = this.getProperty(HabboCommunicationManager.getKeyValue([this._hostKeyPart, o, a, s], 0), null);
    if (host == null) {
      Core.crash(
        HabboCommunicationManager.getKeyValue([this._hostKeyPart, o, a, s], 0),
        Core.ERROR_CATEGORY_CONNECT_TO_PROXY,
      );
      return;
    }
    if (host.startsWith("ws://") || host.startsWith(t.gvFLA)) {
      ErrorReportStorage.addDebugData(t.yZEYl, "Config Received");
      ErrorReportStorage.addDebugData("CommunicationConfigInit", "Config Ready");
      portsValue = this.getProperty(HabboCommunicationManager.getKeyValue([this._hostKeyPart, o, a, r], 0), null);
    } else {
      let f = [];
      for (let i = 1; i < 5; i++)
        switch (((host = host.substring(0, host.length - i)), i)) {
          case 3:
            f.push(a);
            break;
          case 2:
            f.push(o);
            break;
          case 4:
            f.push(r);
            break;
          case 1:
            f.push(this._hostKeyPart);
            break;
        }
      portsValue = this.getProperty(HabboCommunicationManager.getKeyValue(f, 0), null);
    }
    if (portsValue == null) {
      Core.crash(
        HabboCommunicationManager.getKeyValue([this._hostKeyPart, o, a, r], 0),
        Core.ERROR_CATEGORY_CONNECT_TO_PROXY,
      );
      return;
    }
    this._ports = [];
    for (let f of portsValue.split(",")) this._ports.push(Number.parseInt(f.replace(" ", ""), 10));
    this._host = host;
  }
  recreateSocket() {
    let e = __li;
    this._connectionAttempt = 1;
    this._firstConnectAttempt = true;
    this._connection?.createSocket?.();
  }
  initConnection(connectionType) {
    let t = __li;
    switch (connectionType) {
      case HabboConnectionType.HABBO_MAIN:
        if (this._connection == null) {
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
  addHabboConnectionMessageEvent(messageEvent) {
    let t = __li;
    this._connection?.addMessageEvent(messageEvent);
    return messageEvent;
  }
  removeHabboConnectionMessageEvent(messageEvent) {
    let t = __li;
    this._connection?.removeMessageEvent(messageEvent);
  }
  connectionInit(host, port) {
    let r = __li;
    let a = {
      HxUGM: __name(function (s, o) {
        return s(o);
      }, "HxUGM"),
    };
    ErrorReportStorage.setParameter(HabboErrorVariableEnum.ERROR_VARIABLE_HOST, host);
    ErrorReportStorage.setParameter(HabboErrorVariableEnum.ERROR_VARIABLE_PORT, a.HxUGM(String, port));
  }
  messageReceived(message) {
    let t = __li;
    ErrorReportStorage.setParameter(HabboErrorVariableEnum.ERROR_VARIABLE_RECEIVED_MESSAGE_TIME, String(Date.now()));
    this.appendMessageQueueLog("R:" + message);
  }
  messageSent(message) {
    let t = __li;
    ErrorReportStorage.setParameter(HabboErrorVariableEnum.ERROR_VARIABLE_SENT_MESSAGE_TIME, String(Date.now()));
    this.appendMessageQueueLog("S:" + message);
  }
  messageParseError(wrapper) {
    let t = __li;
    ErrorReportStorage.setParameter(HabboErrorVariableEnum.ERROR_VARIABLE_SENT_MESSAGE_DATA, String(wrapper));
    ErrorReportStorage.addDebugData("MESSAGE_QUEUE", this._messageQueueLog);
  }
  setMessageQueueErrorDebugData() {
    let e = __li;
    ErrorReportStorage.addDebugData("MESSAGE_QUEUE", this._messageQueueLog);
  }
  initializeEncryption() {
    return new ArcFour();
  }
  initializeKeyExchange(prime, generator) {
    return new DiffieHellman(prime, generator);
  }
  createHabboWebApiSession(listener, apiBaseUrl) {
    let r = __li;
    this.resetHabboWebApiSession();
    let habboWebApiSession = new HabboWebApiSession(apiBaseUrl);
    habboWebApiSession.addListener(listener);
    this._habboWebApiSession = habboWebApiSession;
    this.events.dispatchEvent?.(new FlashEvent(HabboCommunicationEvent.POCKET_SESSION_CREATED));
    return habboWebApiSession;
  }
  getHabboWebApiSession() {
    return this._habboWebApiSession;
  }
  resetHabboWebApiSession() {
    let e = __li;
    this._habboWebApiSession?.dispose();
    this._habboWebApiSession = null;
  }
  appendMessageQueueLog(message) {
    let t = __li;
    let r = {
      XgFrB: __name(function (a, s) {
        return a - s;
      }, "XgFrB"),
    };
    this._messageQueueLog = this._messageQueueLog.length > 0 ? this._messageQueueLog + "," + message : message;
    if (this._messageQueueLog.length > 150) {
      this._messageQueueLog = this._messageQueueLog.substring(r.XgFrB(this._messageQueueLog.length, 150));
    }
  }
  ensureDefaults() {
    let e = __li;
    this._messages ??= new HabboMessages();
    this._ports ??= [];
    this._hostKeyPart ??= [65191, 65178, 65178, 65177, 65185];
    this._suggestedLoginActions ??= [];
  }
  tryNextPort() {
    let e = __li;
    if (this._connection != null && !this._connection.connected) {
      this._portIndex += 1;
      if (this._portIndex >= this._ports.length) {
        ErrorReportStorage.addDebugData("ConnectionRetry", "Connection attempt " + this._connectionAttempt);
        this._connectionAttempt += 1;
        let maxAttempts = HabboCommunicationManager.MAX_CONNECTION_ATTEMPTS;
        if (this._ports.length === 1) {
          maxAttempts += 1;
        }
        if (this._connectionAttempt <= maxAttempts) this._portIndex = 0;
        else {
          if (this._connectionFailureReported) return;
          this._connectionFailureReported = true;
          Core.error("Connection failed to host and ports", true, Core.ERROR_CATEGORY_CONNECT_TO_PROXY);
          return;
        }
      }
      this._connection.timeout = this._connectionAttempt * 1e4;
      if (this._host.startsWith("ws://") || this._host.startsWith("wss://")) {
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
    let e = __li;
    this._tryNextPortTimer.start();
  }
  onContextUnload = __tv((event) => {
    let t = __li;
    this._connection?.send(new DisconnectMessageComposer());
  }, "onContextUnload");
  onIOError = __tv((event) => {
    let t = __li;
    ErrorReportStorage.addDebugData(
      "Communication IO Error",
      "IOError " + event.type + " on connect: " + event.text + ". Port was " + this._ports[this._portIndex],
    );
    this.scheduleNextPortAttempt();
  }, "onIOError");
  onConnect = __tv((event) => {
    let t = __li;
    this._tryNextPortTimer.stop();
    ErrorReportStorage.addDebugData("Connection", "Connected with " + this._connectionAttempt + " attempts");
  }, "onConnect");
  onTryNextPort = __tv((event) => {
    this.tryNextPort();
  }, "onTryNextPort");
  onSecurityError = __tv((event) => {
    let t = __li;
    let r = { ITTDU: "Communication Security Error" };
    ErrorReportStorage.addDebugData(
      r.ITTDU,
      "SecurityError on connect: " + event.text + ". Port was " + this._ports[this._portIndex],
    );
    this.scheduleNextPortAttempt();
  }, "onSecurityError");
  handleAuthenticated(event) {
    let t = __li;
    this._connection?.isAuthenticated?.();
  }
  onAntiSpamTriggered = __tv((event) => {
    let t = __li;
    let r = {
      jGGcY: __name(function (s, o) {
        return s(o);
      }, "jGGcY"),
    };
    let blockedMessageId = event.getParser().blockedMessageId;
    ErrorReportStorage.addDebugData("AntiSpamBlockedMessage", r.jGGcY(String, blockedMessageId));
  }, "onAntiSpamTriggered");
  handleConfigurationComplete(event) {
    let t = __li;
    this._connection?.isConfigured?.();
  }
  static getKeyValue(parts, start) {
    let r = __li;
    let a = {
      mmERW: __name(function (d, c) {
        return d + c;
      }, "mmERW"),
      potFD: __name(function (d, c) {
        return d - c;
      }, "potFD"),
    };
    let result = "";
    let offset = start;
    for (let part of parts)
      for (let code of part) {
        result += String.fromCharCode(a.mmERW(a.potFD(65290, code), offset));
        offset -= 1;
      }
    return result;
  }
};
