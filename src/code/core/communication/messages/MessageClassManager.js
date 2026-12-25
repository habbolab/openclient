var MessageClassManager = class {
  static {
    __name(this, "MessageClassManager");
  }
  #composerIdsByClassName = new globalThis.Map();
  #preEncryptionComposerIds = new WeakMap();
  #eventIdsByClassName = new globalThis.Map();
  #messageEventsById = new globalThis.Map();
  dispose() {
    for (let messageEvents of this.#messageEventsById.values())
      for (let messageEvent of messageEvents) messageEvent.dispose();
    this.#messageEventsById.clear();
  }
  registerMessages(messageConfiguration) {
    for (let [messageId, messageClass] of Object.entries(messageConfiguration.events))
      this.#registerMessageEventClass(Number.parseInt(messageId, 10), messageClass);
    for (let [messageId, messageClass] of Object.entries(messageConfiguration.composers))
      this.#registerMessageComposerClass(Number.parseInt(messageId, 10), messageClass);
  }
  registerMessageEvent(messageEvent) {
    let simpleQualifiedClassName = ClassUtils.getSimpleQualifiedClassName(messageEvent);
    let messageId = this.#eventIdsByClassName.get(simpleQualifiedClassName);
    // patch 081-messages-the-hotel-lacks
    if (messageId == null && globalThis.__ocProtocol != null) return;
    // end patch 081-messages-the-hotel-lacks
    if (messageId == null) throw new Error(`${simpleQualifiedClassName}`);
    let existingEvents = this.#messageEventsById.get(messageId);
    if (existingEvents != null && existingEvents.length > 0) {
      messageEvent.parser = existingEvents[0].parser;
    } else {
      messageEvent.parser = new messageEvent.parserClass();
      this.#messageEventsById.set(messageId, []);
    }
    this.#messageEventsById.get(messageId).push(messageEvent);
  }
  unregisterMessageEvent(messageEvent) {
    let simpleQualifiedClassName = ClassUtils.getSimpleQualifiedClassName(messageEvent);
    let messageId = this.#eventIdsByClassName.get(simpleQualifiedClassName);
    if (messageId == null) return;
    let messageEvents = this.#messageEventsById.get(messageId);
    if (messageEvents == null) return;
    let index = messageEvents.indexOf(messageEvent);
    if (index >= 0) {
      messageEvents.splice(index, 1);
      if (messageEvents.length === 0) {
        this.#messageEventsById.delete(messageId);
      }
    }
  }
  getMessageIDForComposer(messageComposer) {
    return this.#composerIdsByClassName.get(ClassUtils.getSimpleQualifiedClassName(messageComposer)) ?? -1;
  }
  getPreEncryptionMessageID(messageComposer) {
    return this.#preEncryptionComposerIds.get(Object.getPrototypeOf(messageComposer)) ?? -1;
  }
  getMessageEventsForID(messageId) {
    return this.#messageEventsById.get(messageId);
  }
  #registerMessageComposerClass(messageId, composerClass) {
    if (!ClassUtils.implementsInterface(composerClass, IMessageComposer)) throw new Error(`${messageId}`);
    let simpleQualifiedClassName = ClassUtils.getSimpleQualifiedClassName(composerClass);
    if (this.#composerIdsByClassName.has(simpleQualifiedClassName)) throw new Error(`${simpleQualifiedClassName}`);
    this.#composerIdsByClassName.set(simpleQualifiedClassName, messageId);
    if (composerClass.prototype instanceof IPreEncryptionMessage) {
      this.#preEncryptionComposerIds.set(composerClass.prototype, messageId);
    }
  }
  #registerMessageEventClass(messageId, eventClass) {
    if (!ClassUtils.implementsInterface(eventClass, IMessageEvent)) throw new Error(`${messageId}`);
    let simpleQualifiedClassName = ClassUtils.getSimpleQualifiedClassName(eventClass);
    if (this.#eventIdsByClassName.has(simpleQualifiedClassName)) throw new Error(`${simpleQualifiedClassName}`);
    this.#eventIdsByClassName.set(simpleQualifiedClassName, messageId);
  }
};
