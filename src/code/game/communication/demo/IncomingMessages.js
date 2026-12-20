var demoIncomingMessagesDefineProperty = Object.defineProperty;
var demoIncomingMessagesSetName = __name(
  (target, value) => demoIncomingMessagesDefineProperty(target, "name", { value, configurable: true }),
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
      for (let messageEvent of this._messageEvents)
        this._communication.removeHabboConnectionMessageEvent?.(messageEvent);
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
  unloading = demoIncomingMessagesSetName((event) => {
    this._logoutInProgress = true;
  }, "unloading");
  onInitDiffieHandshake = demoIncomingMessagesSetName((event) => {
    let connection = event.connection;
    if (connection == null) return;
    let encryptedPrime = new ByteArray();
    let encryptedGenerator = new ByteArray();
    encryptedPrime.writeBytes(CryptoTools.hexStringToByteArray(event.encryptedPrime));
    encryptedGenerator.writeBytes(CryptoTools.hexStringToByteArray(event.encryptedGenerator));
    let decryptedPrime = new ByteArray();
    let decryptedGenerator = new ByteArray();
    // patch 001-optional-key-exchange
    this._rsa = RSAKey.parsePublicKey(
      globalThis.__ocKey ??
        "C5DFF029848CD5CF4A84ADEFB2DA6685704920D5EBE8850B82C419A97B95302DE3B8021F37719FEBD4B3516E04D1E4702E74C468C9FF4BBBB5DD44A1E3A08687EDBEF7C30A176F7C8C83226A77F7982F7442D884D8149E924C486F43035C07B9167EA998416919DA4116D5E0598C11BA1542B4160136F04135C06EDF80170245E73C0DAD63895F52DCED3735582C5852744C8EC40AF576F26A9C8DC5B64ED3DAD40EFAAC6A76A1F5C2A422A8A4691F8991356467BDA61E1D34D0F35531058C8F741E4661ACFCB15C806A996AC312A8D33BF45079B89E11787537B37364749B883BDBFDE51A1A55086CF16159F5DEBCC76342AC2EF6950DA0C70C5845C97DFD49",
      "10001",
    );
    // end patch 001-optional-key-exchange
    this._rsa.verify(encryptedPrime, decryptedPrime, encryptedPrime.length);
    this._rsa.verify(encryptedGenerator, decryptedGenerator, encryptedGenerator.length);
    let bigInteger = new BigInteger(decryptedPrime.toString(), 10);
    let bigInteger2 = new BigInteger(decryptedGenerator.toString(), 10);
    let two = BigInteger.nbv(2);
    if (bigInteger.compareTo(two) <= 0 || bigInteger2.compareTo(bigInteger) >= 0 || bigInteger.equals(bigInteger2)) {
      Core.crash("Invalid DH prime and generator", Core.ERROR_CATEGORY_COMMMUNICATION_INIT);
      return;
    }
    this._keyExchange = this._communication?.initializeKeyExchange(bigInteger, bigInteger2) ?? null;
    let bestPublicKey = null;
    let attemptsLeft = 10;
    let privateKey = null;
    for (; attemptsLeft > 0 && this._keyExchange != null;) {
      privateKey = this.generateRandomHexString(30);
      this._keyExchange.init(privateKey);
      let publicKey = this._keyExchange.getPublicKey(10);
      if (publicKey.length < 64) {
        if (bestPublicKey == null || publicKey.length > bestPublicKey.length) {
          bestPublicKey = publicKey;
          this._privateKey = privateKey;
        }
      } else {
        bestPublicKey = publicKey;
        this._privateKey = privateKey;
        break;
      }
      attemptsLeft--;
    }
    if (privateKey !== this._privateKey) {
      this._keyExchange?.init(this._privateKey);
    }
    if (bestPublicKey == null || this._rsa == null) return;
    let publicKeyBytes = new ByteArray();
    let encryptedBytes = new ByteArray();
    publicKeyBytes.writeMultiByte(bestPublicKey, "iso-8859-1");
    this._rsa.encrypt(publicKeyBytes, encryptedBytes, publicKeyBytes.length);
    connection.sendUnencrypted(
      new CompleteDiffieHandshakeMessageComposer(CryptoTools.byteArrayToHexString(encryptedBytes)),
    );
  }, "onInitDiffieHandshake");
  onCompleteDiffieHandshake = demoIncomingMessagesSetName((event) => {
    let connection = event.connection;
    if (connection == null) return;
    let encryptedKey = new ByteArray();
    let decryptedKey = new ByteArray();
    encryptedKey.writeBytes(CryptoTools.hexStringToByteArray(event.encryptedPublicKey));
    this._rsa?.verify(encryptedKey, decryptedKey, encryptedKey.length);
    this._rsa?.dispose();
    this._rsa = null;
    this._keyExchange?.generateSharedKey(decryptedKey.toString(), 10);
    if (this._keyExchange != null && !this._keyExchange.isSharedKeyValid()) return;
    let sharedKey = this._keyExchange?.getSharedKey(16).toUpperCase() ?? "";
    let sharedKeyBytes = CryptoTools.hexStringToByteArray(sharedKey);
    let serverEncryption = null;
    let encryption = this._communication?.initializeEncryption() ?? null;
    sharedKeyBytes.position = 0;
    encryption?.init(sharedKeyBytes);
    if (event.serverClientEncryption) {
      serverEncryption = this._communication?.initializeEncryption() ?? null;
      serverEncryption?.init(sharedKeyBytes);
    }
    if (encryption != null) {
      connection.setEncryption(encryption, serverEncryption);
    }
    this._handshakeInProgress = false;
    this._component?.dispatchLoginStepEvent(HabboCommunicationEvent.HANDSHAKED);
    this._component?.sendConnectionParameters(connection);
  }, "onCompleteDiffieHandshake");
  onAuthenticationOK = demoIncomingMessagesSetName((event) => {
    let connection = event.connection;
    if (connection != null) {
      this._component?.dispatchLoginStepEvent(HabboCommunicationEvent.AUTHENTICATED);
      connection.send(new InfoRetrieveMessageComposer());
      connection.send(new EventLogMessageComposer("Login", "socket", "client.auth_ok"));
      connection.send(new GetFurnitureAliasesMessageComposer());
      if (this._communication != null) {
        this._communication.suggestedLoginActions = event.suggestedLoginActions;
      }
      this._component?.loginOk();
      this._authenticated = true;
    }
  }, "onAuthenticationOK");
  onLoginFailedHotelClosed = demoIncomingMessagesSetName((event) => {
    let parser = ClassUtils.getParserAs(event, LoginFailedHotelClosedMessageParser);
    if (parser != null) {
      this._component?.handleLoginFailedHotelClosedMessage(parser.openHour, parser.openMinute);
    }
  }, "onLoginFailedHotelClosed");
  onGenericError = demoIncomingMessagesSetName((event) => {
    switch (event.parser.errorCode) {
      case -3:
        this._component?.alert("${connection.error.id.title}", "${connection.login.error.-3.desc}");
        break;
      case -400:
        this._component?.alert("${connection.error.id.title}", "${connection.login.error.-400.desc}");
        break;
    }
  }, "onGenericError");
  onPing = demoIncomingMessagesSetName((event) => {
    event.connection?.send(new PongMessageComposer());
  }, "onPing");
  onUniqueMachineId = demoIncomingMessagesSetName((event) => {
    CommunicationUtils.writeSOLProperty(CommunicationUtils.SOL_PROPERTY_MACHINE_ID, event.machineID);
  }, "onUniqueMachineId");
  onIdentityAccounts = demoIncomingMessagesSetName((event) => {
    let avatars = [];
    let accounts = event.getParser().accounts ?? new Map();
    for (let [accountId, accountName] of accounts.entries()) {
      let avatarData = new AvatarData(null);
      avatarData.id = accountId;
      avatarData.name = accountName;
      avatars.push(avatarData);
    }
    this._component?.onUserList(avatars);
  }, "onIdentityAccounts");
  onErrorReport = demoIncomingMessagesSetName((event) => {
    let parser = ClassUtils.getParserAs(event, ErrorReportMessageParser);
    if (parser != null) {
      this._component?.handleErrorMessage(parser.errorCode, parser.messageId);
    }
  }, "onErrorReport");
  onConnectionEstablished = demoIncomingMessagesSetName((event = null) => {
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
  onMaintenance = demoIncomingMessagesSetName((event) => {
    let minutes = event.parser.minutesUntilMaintenance.toString();
    this._component?.localization.registerParameter("disconnected.maintenance_status", "%minutes%", minutes);
    let localization = this._component?.localization.getLocalization("disconnected.maintenance_status") ?? "";
    this._component?.disconnected(DisconnectReasonEvent.MAINTENANCE_BREAK, localization);
  }, "onMaintenance");
  onDisconnectReason = demoIncomingMessagesSetName((event) => {
    if (this._handshakeInProgress) {
      this._component?.dispatchLoginStepEvent(HabboCommunicationEvent.HANDSHAKE_FAIL);
    }
    this._component?.disconnected(event.reason, event.getReasonName() ?? "");
    this._handshakeInProgress = false;
    this._logoutInProgress = true;
    true;
  }, "onDisconnectReason");
  handleWebLogout(disconnectReasonEvent) {
    let logoutUrl = this._component?.getProperty(HabboProperty.LOGOUT_URL) ?? "";
    if (logoutUrl.length !== 0) {
      logoutUrl = replaceReasonPlaceholder(logoutUrl, disconnectReasonEvent.reasonString);
      logoutUrl = this.setOriginProperty(logoutUrl);
      logoutUrl += `&id=${disconnectReasonEvent.reason}`;
      if ((this._component?.context.configuration?.getInteger("spaweb", 0) ?? 0) === 1) {
        HabboWebTools.sendDisconnectToWeb(disconnectReasonEvent.reason, disconnectReasonEvent.reasonString);
      } else {
        HabboWebTools.openWebPage(logoutUrl, "_self");
      }
    }
  }
  setOriginProperty(url) {
    return url.includes("%origin%")
      ? url.replace("%origin%", this._component?.getProperty(HabboProperty.CLIENT_ORIGIN) ?? "")
      : url;
  }
  onConnectionDisconnected = demoIncomingMessagesSetName((event) => {
    if (this._component?.isRoomViewerMode) return;
    if (this._handshakeInProgress) {
      this._component?.dispatchLoginStepEvent(HabboCommunicationEvent.HANDSHAKE_FAIL);
    }
    let unexpectedClose = event.type === FlashEvent.CLOSE && !this._logoutInProgress;
    let shouldReconnect =
      unexpectedClose &&
      this._authenticated &&
      !true &&
      ExternalInterface.available &&
      this._component?.context.configuration?.getInteger("spaweb", 0) === 1;
    this._authenticated = false;
    if (
      ExternalInterface.available &&
      (ExternalInterface.call("FlashExternalInterface.logDisconnection", "Communication failure, client disconnected."),
      unexpectedClose && !true)
    ) {
      let disconnectUrl = this._component?.getProperty(HabboProperty.LOGOUT_DISCONNECT_URL) ?? "";
      disconnectUrl = this.setOriginProperty(disconnectUrl);
      if ((this._component?.context.configuration?.getInteger("spaweb", 0) ?? 0) === 1) {
        HabboWebTools.sendDisconnectToWeb(-1, HabboCommunicationEvent.HANDSHAKE_FAIL);
      } else {
        HabboWebTools.openWebPage(disconnectUrl, "_self");
      }
    }
    if (unexpectedClose) {
      this._component?.disconnected(
        DisconnectReasonEvent.DISCONNECTED,
        "",
        shouldReconnect
          ? () => {
              if (this._component != null && !this._logoutInProgress && !this._authenticated) {
                ExternalInterface.call("FlashExternalInterface.reconnectAfterDisconnect");
              }
            }
          : void 0,
      );
    }
  }, "onConnectionDisconnected");
  generateRandomHexString(length = 16) {
    let result = "";
    for (let i = 0; i < length; i++)
      result += Math.floor(Math.random() * 255)
        .toString(16)
        .padStart(2, "0");
    return result;
  }
};
