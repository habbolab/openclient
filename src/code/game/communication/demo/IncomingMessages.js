var demoIncomingMessagesDefineProperty = Object.defineProperty;
var demoIncomingMessagesSetName = __name(
  (a, value) => demoIncomingMessagesDefineProperty(a, "name", { value, configurable: true }),
  "__name",
);
var IncomingMessages = class {
  static {
    __name(this, "IncomingMessages");
  }
  constructor(component, communication) {
    this._component = component;
    this._communication = communication;
    let connection = this._communication?.connection ?? null;
    if (connection == null) throw new Error("Connection is required to initialize!");
    connection.addEventListener?.(FlashEvent.CONNECT, this.onConnectionEstablished);
    connection.addEventListener?.(FlashEvent.CLOSE, this.onConnectionDisconnected);
    this.addHabboConnectionMessageEvent(new InitDiffieHandshakeEvent(this.onInitDiffieHandshake));
    this.addHabboConnectionMessageEvent(new CompleteDiffieHandshakeEvent(this.onCompleteDiffieHandshake));
    this.addHabboConnectionMessageEvent(new AuthenticationOKMessageEvent(this.onAuthenticationOK));
    this.addHabboConnectionMessageEvent(new LoginFailedHotelClosedMessageEvent(this.onLoginFailedHotelClosed));
    this.addHabboConnectionMessageEvent(new PingMessageEvent(this.onPing));
    this.addHabboConnectionMessageEvent(new ErrorReportEvent(this.onErrorReport));
    this.addHabboConnectionMessageEvent(new GenericErrorEvent(this.onGenericError));
    this.addHabboConnectionMessageEvent(new DisconnectReasonEvent(this.onDisconnectReason));
    this.addHabboConnectionMessageEvent(new MaintenanceStatusMessageEvent(this.onMaintenance));
    this.addHabboConnectionMessageEvent(new UniqueMachineIDEvent(this.onUniqueMachineId));
    this.addHabboConnectionMessageEvent(new IdentityAccountsEvent(this.onIdentityAccounts));
    this._component?.context.events.addEventListener?.("unload", this.unloading);
  }
  static {
    demoIncomingMessagesSetName(this, "IncomingMessages");
  }
  _keyExchange = null;
  _privateKey = "";
  _handshakeInProgress = false;
  _authenticated = false;
  _logoutInProgress = false;
  _messageEvents = [];
  _rsa = null;
  dispose() {
    if (this._communication != null) {
      let connection = this._communication.connection;
      connection?.removeEventListener?.(FlashEvent.CONNECT, this.onConnectionEstablished);
      connection?.removeEventListener?.(FlashEvent.CLOSE, this.onConnectionDisconnected);
      for (let r of this._messageEvents) this._communication.removeHabboConnectionMessageEvent?.(r);
    }
    this._component?.context.events.removeEventListener?.("unload", this.unloading);
    this._messageEvents = [];
    this._component = null;
    this._communication = null;
    this._keyExchange = null;
    this._rsa?.dispose();
    this._rsa = null;
  }
  addHabboConnectionMessageEvent(messageEvent) {
    this._communication?.addHabboConnectionMessageEvent(messageEvent);
    this._messageEvents.push(messageEvent);
  }
  unloading = demoIncomingMessagesSetName((e) => {
    this._logoutInProgress = true;
  }, "unloading");
  onInitDiffieHandshake = demoIncomingMessagesSetName((e) => {
    let connection = e.connection;
    if (connection == null) return;
    let byteArray = new ByteArray();
    let byteArray2 = new ByteArray();
    byteArray.writeBytes(CryptoTools.hexStringToByteArray(e.encryptedPrime));
    byteArray2.writeBytes(CryptoTools.hexStringToByteArray(e.encryptedGenerator));
    let byteArray3 = new ByteArray();
    let o = new ByteArray();
    // patch 001-optional-key-exchange
    this._rsa = RSAKey.parsePublicKey(
      globalThis.__ocKey ??
        "C5DFF029848CD5CF4A84ADEFB2DA6685704920D5EBE8850B82C419A97B95302DE3B8021F37719FEBD4B3516E04D1E4702E74C468C9FF4BBBB5DD44A1E3A08687EDBEF7C30A176F7C8C83226A77F7982F7442D884D8149E924C486F43035C07B9167EA998416919DA4116D5E0598C11BA1542B4160136F04135C06EDF80170245E73C0DAD63895F52DCED3735582C5852744C8EC40AF576F26A9C8DC5B64ED3DAD40EFAAC6A76A1F5C2A422A8A4691F8991356467BDA61E1D34D0F35531058C8F741E4661ACFCB15C806A996AC312A8D33BF45079B89E11787537B37364749B883BDBFDE51A1A55086CF16159F5DEBCC76342AC2EF6950DA0C70C5845C97DFD49",
      "10001",
    );
    // end patch 001-optional-key-exchange
    this._rsa.verify(byteArray, byteArray3, byteArray.length);
    this._rsa.verify(byteArray2, o, byteArray2.length);
    let bigInteger = new BigInteger(byteArray3.toString(), 10);
    let bigInteger2 = new BigInteger(o.toString(), 10);
    let f = BigInteger.nbv(2);
    if (bigInteger.compareTo(f) <= 0 || bigInteger2.compareTo(bigInteger) >= 0 || bigInteger.equals(bigInteger2)) {
      Core.crash("Invalid DH prime and generator", Core.ERROR_CATEGORY_COMMMUNICATION_INIT);
      return;
    }
    this._keyExchange = this._communication?.initializeKeyExchange(bigInteger, bigInteger2) ?? null;
    let l = null;
    let b = 10;
    let _ = null;
    for (; b > 0 && this._keyExchange != null;) {
      _ = this.generateRandomHexString(30);
      this._keyExchange.init(_);
      let publicKey = this._keyExchange.getPublicKey(10);
      if (publicKey.length < 64) {
        if (l == null || publicKey.length > l.length) {
          l = publicKey;
          this._privateKey = _;
        }
      } else {
        l = publicKey;
        this._privateKey = _;
        break;
      }
      b--;
    }
    if (_ !== this._privateKey) {
      this._keyExchange?.init(this._privateKey);
    }
    if (l == null || this._rsa == null) return;
    let u = new ByteArray();
    let p = new ByteArray();
    u.writeMultiByte(l, "iso-8859-1");
    this._rsa.encrypt(u, p, u.length);
    connection.sendUnencrypted(new CompleteDiffieHandshakeMessageComposer(CryptoTools.byteArrayToHexString(p)));
  }, "onInitDiffieHandshake");
  onCompleteDiffieHandshake = demoIncomingMessagesSetName((e) => {
    let connection = e.connection;
    if (connection == null) return;
    let byteArray = new ByteArray();
    let byteArray2 = new ByteArray();
    byteArray.writeBytes(CryptoTools.hexStringToByteArray(e.encryptedPublicKey));
    this._rsa?.verify(byteArray, byteArray2, byteArray.length);
    this._rsa?.dispose();
    this._rsa = null;
    this._keyExchange?.generateSharedKey(byteArray2.toString(), 10);
    if (this._keyExchange != null && !this._keyExchange.isSharedKeyValid()) return;
    let s = this._keyExchange?.getSharedKey(16).toUpperCase() ?? "";
    let o = CryptoTools.hexStringToByteArray(s);
    let d = null;
    let c = this._communication?.initializeEncryption() ?? null;
    o.position = 0;
    c?.init(o);
    if (e.serverClientEncryption) {
      d = this._communication?.initializeEncryption() ?? null;
      d?.init(o);
    }
    if (c != null) {
      connection.setEncryption(c, d);
    }
    this._handshakeInProgress = false;
    this._component?.dispatchLoginStepEvent(HabboCommunicationEvent.HANDSHAKED);
    this._component?.sendConnectionParameters(connection);
  }, "onCompleteDiffieHandshake");
  onAuthenticationOK = demoIncomingMessagesSetName((e) => {
    let connection = e.connection;
    if (connection != null) {
      this._component?.dispatchLoginStepEvent(HabboCommunicationEvent.AUTHENTICATED);
      connection.send(new InfoRetrieveMessageComposer());
      connection.send(new EventLogMessageComposer("Login", "socket", "client.auth_ok"));
      connection.send(new GetFurnitureAliasesMessageComposer());
      if (this._communication != null) {
        this._communication.suggestedLoginActions = e.suggestedLoginActions;
      }
      this._component?.loginOk();
      this._authenticated = true;
    }
  }, "onAuthenticationOK");
  onLoginFailedHotelClosed = demoIncomingMessagesSetName((e) => {
    let r = ClassUtils.getParserAs(e, LoginFailedHotelClosedMessageParser);
    if (r != null) {
      this._component?.handleLoginFailedHotelClosedMessage(r.openHour, r.openMinute);
    }
  }, "onLoginFailedHotelClosed");
  onGenericError = demoIncomingMessagesSetName((e) => {
    switch (e.parser.errorCode) {
      case -3:
        this._component?.alert("${connection.error.id.title}", "${connection.login.error.-3.desc}");
        break;
      case -400:
        this._component?.alert("${connection.error.id.title}", "${connection.login.error.-400.desc}");
        break;
    }
  }, "onGenericError");
  onPing = demoIncomingMessagesSetName((e) => {
    e.connection?.send(new PongMessageComposer());
  }, "onPing");
  onUniqueMachineId = demoIncomingMessagesSetName((e) => {
    CommunicationUtils.writeSOLProperty(CommunicationUtils.SOL_PROPERTY_MACHINE_ID, e.machineID);
  }, "onUniqueMachineId");
  onIdentityAccounts = demoIncomingMessagesSetName((e) => {
    let r = [];
    let accounts = e.getParser().accounts ?? new Map();
    for (let [i, s] of accounts.entries()) {
      let avatarData = new AvatarData(null);
      avatarData.id = i;
      avatarData.name = s;
      r.push(avatarData);
    }
    this._component?.onUserList(r);
  }, "onIdentityAccounts");
  onErrorReport = demoIncomingMessagesSetName((e) => {
    let r = ClassUtils.getParserAs(e, ErrorReportMessageParser);
    if (r != null) {
      this._component?.handleErrorMessage(r.errorCode, r.messageId);
    }
  }, "onErrorReport");
  onConnectionEstablished = demoIncomingMessagesSetName((e = null) => {
    let connection = this._communication?.connection ?? null;
    if (connection != null) {
      this._component?.dispatchLoginStepEvent(HabboCommunicationEvent.ESTABLISHED);
      this._logoutInProgress = false;
      this._handshakeInProgress = true;
      this._component?.dispatchLoginStepEvent(HabboCommunicationEvent.HANDSHAKING);
      connection.sendUnencrypted(new ClientHelloMessageComposer());
      // patch 001-optional-key-exchange
      if (globalThis.__ocKey !== "") {
        connection.sendUnencrypted(new InitDiffieHandshakeMessageComposer());
      } else {
        this._handshakeInProgress = false;
        this._component?.dispatchLoginStepEvent(HabboCommunicationEvent.HANDSHAKED);
        this._component?.sendConnectionParameters(connection);
      }
      // end patch 001-optional-key-exchange
    }
  }, "onConnectionEstablished");
  onMaintenance = demoIncomingMessagesSetName((e) => {
    let t = e.parser.minutesUntilMaintenance.toString();
    this._component?.localization.registerParameter("disconnected.maintenance_status", "%minutes%", t);
    let localization = this._component?.localization.getLocalization("disconnected.maintenance_status") ?? "";
    this._component?.disconnected(DisconnectReasonEvent.MAINTENANCE_BREAK, localization);
  }, "onMaintenance");
  onDisconnectReason = demoIncomingMessagesSetName((e) => {
    if (this._handshakeInProgress) {
      this._component?.dispatchLoginStepEvent(HabboCommunicationEvent.HANDSHAKE_FAIL);
    }
    this._component?.disconnected(e.reason, e.getReasonName() ?? "");
    this._handshakeInProgress = false;
    this._logoutInProgress = true;
    true;
  }, "onDisconnectReason");
  handleWebLogout(disconnectReasonEvent) {
    let r = this._component?.getProperty(HabboProperty.LOGOUT_URL) ?? "";
    if (r.length !== 0) {
      r = replaceReasonPlaceholder(r, disconnectReasonEvent.reasonString);
      r = this.setOriginProperty(r);
      r += `&id=${disconnectReasonEvent.reason}`;
      if ((this._component?.context.configuration?.getInteger("spaweb", 0) ?? 0) === 1) {
        HabboWebTools.sendDisconnectToWeb(disconnectReasonEvent.reason, disconnectReasonEvent.reasonString);
      } else {
        HabboWebTools.openWebPage(r, "_self");
      }
    }
  }
  setOriginProperty(e) {
    return e.includes("%origin%")
      ? e.replace("%origin%", this._component?.getProperty(HabboProperty.CLIENT_ORIGIN) ?? "")
      : e;
  }
  onConnectionDisconnected = demoIncomingMessagesSetName((e) => {
    if (this._component?.isRoomViewerMode) return;
    if (this._handshakeInProgress) {
      this._component?.dispatchLoginStepEvent(HabboCommunicationEvent.HANDSHAKE_FAIL);
    }
    let t = e.type === FlashEvent.CLOSE && !this._logoutInProgress;
    let r =
      t &&
      this._authenticated &&
      !true &&
      ExternalInterface.available &&
      this._component?.context.configuration?.getInteger("spaweb", 0) === 1;
    this._authenticated = false;
    if (
      ExternalInterface.available &&
      (ExternalInterface.call("FlashExternalInterface.logDisconnection", "Communication failure, client disconnected."),
      t && !true)
    ) {
      let r = this._component?.getProperty(HabboProperty.LOGOUT_DISCONNECT_URL) ?? "";
      r = this.setOriginProperty(r);
      if ((this._component?.context.configuration?.getInteger("spaweb", 0) ?? 0) === 1) {
        HabboWebTools.sendDisconnectToWeb(-1, HabboCommunicationEvent.HANDSHAKE_FAIL);
      } else {
        HabboWebTools.openWebPage(r, "_self");
      }
    }
    if (t) {
      this._component?.disconnected(
        DisconnectReasonEvent.DISCONNECTED,
        "",
        r
          ? () => {
              if (this._component != null && !this._logoutInProgress && !this._authenticated) {
                ExternalInterface.call("FlashExternalInterface.reconnectAfterDisconnect");
              }
            }
          : void 0,
      );
    }
  }, "onConnectionDisconnected");
  generateRandomHexString(e = 16) {
    let r = "";
    for (let i = 0; i < e; i++)
      r += Math.floor(Math.random() * 255)
        .toString(16)
        .padStart(2, "0");
    return r;
  }
};
