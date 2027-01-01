var HabboCommunicationManager = class HabboCommunicationManager extends Component {
  static {
    __name(this, "HabboCommunicationManager");
  }
  static MAX_CONNECTION_ATTEMPTS = 2;
  constructor(context, flags = 0, assetLibraryCollection = null) {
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
    return super.dependencies.concat([
      new ComponentDependency(new IIDCoreCommunicationManager(), (func) => {
        this._communication = func;
      }),
      new ComponentDependency(
        new IIDHabboConfigurationManager(),
        (communication) => {
          this._communicationConfiguration = communication;
        },
        false,
        [
          {
            type: FlashEvent.COMPLETE,
            callback: __name(
              (communicationConfiguration) => this.handleConfigurationComplete(communicationConfiguration),
              "callback",
            ),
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
    this._mode = mode;
  }
  get port() {
    return this._ports.length === 0 || this._portIndex < 0 || this._portIndex >= this._ports.length
      ? 0
      : this._ports[this._portIndex];
  }
  get suggestedLoginActions() {
    return this._suggestedLoginActions;
  }
  set suggestedLoginActions(suggestedLoginActions) {
    this._suggestedLoginActions = suggestedLoginActions;
  }
  set tcpNoDelay(tcpNoDelay) {
    this._tcpNoDelay = tcpNoDelay;
  }
  initComponent() {
    this.ensureDefaults();
    this.onAuthenticated ??= (event) => this.handleAuthenticated(event);
    this.context.events?.addEventListener?.(HabboCommunicationEvent.AUTHENTICATED, this.onAuthenticated);
    this._connection = this._communication?.createConnection(this) ?? null;
    this._connection?.registerMessageClasses(this._messages);
    this._connection?.addListener(IOErrorEvent.IO_ERROR, (event) => this.onIOError(event));
    this._connection?.addListener(SecurityErrorEvent.SECURITY_ERROR, (event) => this.onSecurityError(event));
    this._connection?.addListener(FlashEvent.CONNECT, (event) => this.onConnect(event));
    this._connection?.addListener(FlashEvent.CLOSE, () => {
      ErrorReportStorage.userId_ = 0;
      ErrorReportStorage.addLog("connection_closed");
    });
    this.updateHostParameters();
    if (this._communicationConfiguration != null && !this._communicationConfiguration.locked) {
      this._connection?.isConfigured?.();
    }
    if (this._connectRequested) {
      this.tryNextPort();
    }
  }
  dispose() {
    let steps = "5|6|9|3|1|0|2|7|4|8".split("|");
    let stepIndex = 0;
    for (;;) {
      switch (steps[stepIndex++]) {
        case "0":
          this._connection?.dispose?.();
          continue;
        case "1":
          this._tryNextPortTimer.removeEventListener(TimerEvent.TIMER, this.onTryNextPort);
          continue;
        case "2":
          this._connection = null;
          continue;
        case "3":
          this._tryNextPortTimer.stop();
          continue;
        case "4":
          this._habboWebApiSession = null;
          continue;
        case "5":
          if (this.disposed) return;
          continue;
        case "6":
          this.context.events?.removeEventListener?.(HabboCommunicationEvent.AUTHENTICATED, this.onAuthenticated);
          continue;
        case "7":
          this._habboWebApiSession?.dispose();
          continue;
        case "8":
          super.dispose();
          continue;
        case "9":
          this.context.events?.removeEventListener?.("unload", this.onContextUnload);
          continue;
      }
      break;
    }
  }
  disconnect() {
    ErrorReportStorage.userId_ = 0;
    this._connection?.close();
  }
  updateHostParameters() {
    this.ensureDefaults();
    let portKeySegment = [65162, 65162, 65158, 65155];
    let infoKeySegment = [65234, 65174, 65168, 65175, 65165, 65229];
    let hostKeySegment = [65170, 65162, 65157, 65155];
    let connectionKeySuffix = [65186, 65168, 65178, 65171, 65171];
    let portsValue = "";
    let host = this.getProperty(
      HabboCommunicationManager.getKeyValue(
        [this._hostKeyPart, connectionKeySuffix, infoKeySegment, hostKeySegment],
        0,
      ),
      null,
    );
    if (host == null) {
      Core.criticalError(
        HabboCommunicationManager.getKeyValue(
          [this._hostKeyPart, connectionKeySuffix, infoKeySegment, hostKeySegment],
          0,
        ),
        Core.ERROR_CATEGORY_CONNECT_TO_PROXY,
      );
      return;
    }
    if (host.startsWith("ws://") || host.startsWith("wss://")) {
      ErrorReportStorage.addDebugData("CommunicationConfigInit", "Config Received");
      ErrorReportStorage.addDebugData("CommunicationConfigInit", "Config Ready");
      portsValue = this.getProperty(
        HabboCommunicationManager.getKeyValue(
          [this._hostKeyPart, connectionKeySuffix, infoKeySegment, portKeySegment],
          0,
        ),
        null,
      );
    } else {
      let keyParts = [];
      for (let i = 1; i < 5; i++)
        switch (((host = host.substring(0, host.length - i)), i)) {
          case 3:
            keyParts.push(infoKeySegment);
            break;
          case 2:
            keyParts.push(connectionKeySuffix);
            break;
          case 4:
            keyParts.push(portKeySegment);
            break;
          case 1:
            keyParts.push(this._hostKeyPart);
            break;
        }
      portsValue = this.getProperty(HabboCommunicationManager.getKeyValue(keyParts, 0), null);
    }
    if (portsValue == null) {
      Core.criticalError(
        HabboCommunicationManager.getKeyValue(
          [this._hostKeyPart, connectionKeySuffix, infoKeySegment, portKeySegment],
          0,
        ),
        Core.ERROR_CATEGORY_CONNECT_TO_PROXY,
      );
      return;
    }
    this._ports = [];
    for (let portText of portsValue.split(",")) this._ports.push(Number.parseInt(portText.replace(" ", ""), 10));
    this._host = host;
  }
  recreateSocket() {
    ErrorReportStorage.userId_ = 0;
    this._connectionAttempt = 1;
    this._firstConnectAttempt = true;
    this._connection?.createSocket?.();
  }
  initConnection(connectionType) {
    switch (connectionType) {
      case HabboConnectionType.HABBO_MAIN:
        if (this._connection == null) {
          Core.criticalError("Tried to connect to proxy but connection was null", Core.ERROR_CATEGORY_CONNECT_TO_PROXY);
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
    this._connection?.addMessageEvent(messageEvent);
    return messageEvent;
  }
  removeHabboConnectionMessageEvent(messageEvent) {
    this._connection?.removeMessageEvent(messageEvent);
  }
  connectionInit(host, port) {
    ErrorReportStorage.setParameter(HabboErrorVariableEnum.ERROR_VARIABLE_HOST, host);
    ErrorReportStorage.setParameter(HabboErrorVariableEnum.ERROR_VARIABLE_PORT, String(port));
  }
  messageReceived(message) {
    ErrorReportStorage.setParameter(HabboErrorVariableEnum.ERROR_VARIABLE_RECEIVED_MESSAGE_TIME, String(Date.now()));
    this.appendMessageQueueLog("R:" + message);
  }
  messageSent(message) {
    ErrorReportStorage.setParameter(HabboErrorVariableEnum.ERROR_VARIABLE_SENT_MESSAGE_TIME, String(Date.now()));
    this.appendMessageQueueLog("S:" + message);
  }
  messageParseError(wrapper) {
    ErrorReportStorage.setParameter(HabboErrorVariableEnum.ERROR_VARIABLE_SENT_MESSAGE_DATA, String(wrapper));
    ErrorReportStorage.addDebugData("MESSAGE_QUEUE", this._messageQueueLog);
  }
  setMessageQueueErrorDebugData() {
    ErrorReportStorage.addDebugData("MESSAGE_QUEUE", this._messageQueueLog);
  }
  initializeEncryption() {
    return new ArcFour();
  }
  initializeKeyExchange(prime, generator) {
    return new DiffieHellman(prime, generator);
  }
  createHabboWebApiSession(listener, apiBaseUrl) {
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
    this._habboWebApiSession?.dispose();
    this._habboWebApiSession = null;
  }
  appendMessageQueueLog(message) {
    this._messageQueueLog = this._messageQueueLog.length > 0 ? this._messageQueueLog + "," + message : message;
    if (this._messageQueueLog.length > 150) {
      this._messageQueueLog = this._messageQueueLog.substring(this._messageQueueLog.length - 150);
    }
  }
  ensureDefaults() {
    this._messages ??= new HabboMessages();
    this._ports ??= [];
    this._hostKeyPart ??= [65191, 65178, 65178, 65177, 65185];
    this._suggestedLoginActions ??= [];
  }
  tryNextPort() {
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
    ErrorReportStorage.addLog("connection_failed");
    this._tryNextPortTimer.start();
  }
  onContextUnload = __name((event) => {
    this._connection?.send(new DisconnectMessageComposer());
  }, "onContextUnload");
  onIOError = __name((event) => {
    ErrorReportStorage.addDebugData(
      "Communication IO Error",
      "IOError " + event.type + " on connect: " + event.text + ". Port was " + this._ports[this._portIndex],
    );
    this.scheduleNextPortAttempt();
  }, "onIOError");
  onConnect = __name((event) => {
    this._tryNextPortTimer.stop();
    ErrorReportStorage.addLog("connection_open");
    ErrorReportStorage.addDebugData("Connection", "Connected with " + this._connectionAttempt + " attempts");
  }, "onConnect");
  onTryNextPort = __name((event) => {
    this.tryNextPort();
  }, "onTryNextPort");
  onSecurityError = __name((event) => {
    ErrorReportStorage.addDebugData(
      "Communication Security Error",
      "SecurityError on connect: " + event.text + ". Port was " + this._ports[this._portIndex],
    );
    this.scheduleNextPortAttempt();
  }, "onSecurityError");
  handleAuthenticated(event) {
    this._connection?.isAuthenticated?.();
  }
  onAntiSpamTriggered = __name((event) => {
    let helpers = event.getParser().blockedMessageId;
    ErrorReportStorage.addDebugData("AntiSpamBlockedMessage", String(helpers));
  }, "onAntiSpamTriggered");
  handleConfigurationComplete(event) {
    this._connection?.isConfigured?.();
  }
  static getKeyValue(parts, start) {
    let result = "";
    let offset = start;
    for (let part of parts)
      for (let code of part) {
        result += String.fromCharCode(65290 - code + offset);
        offset -= 1;
      }
    return result;
  }
};
