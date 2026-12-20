var MessageClassManager = class {
  static {
    __name(this, "MessageClassManager");
  }
  static {
    messageClassSetFunctionName(this, "MessageClassManager");
  }
  #composerIdsByClassName = new globalThis.Map();
  #preEncryptionComposerIds = new WeakMap();
  #eventIdsByClassName = new globalThis.Map();
  #messageEventsById = new globalThis.Map();
  dispose() {
    for (let e of this.#messageEventsById.values()) for (let t of e) t.dispose();
    this.#messageEventsById.clear();
  }
  registerMessages(messageConfiguration) {
    for (let [t, r] of Object.entries(messageConfiguration.events))
      this.#registerMessageEventClass(Number.parseInt(t, 10), r);
    for (let [t, r] of Object.entries(messageConfiguration.composers))
      this.#registerMessageComposerClass(Number.parseInt(t, 10), r);
  }
  registerMessageEvent(messageEvent) {
    let simpleQualifiedClassName = ClassUtils.getSimpleQualifiedClassName(messageEvent);
    let r = this.#eventIdsByClassName.get(simpleQualifiedClassName);
    if (r == null) throw new Error(`d93a15542c820870 ${simpleQualifiedClassName}`);
    let a = this.#messageEventsById.get(r);
    if (a != null && a.length > 0) {
      messageEvent.parser = a[0].parser;
    } else {
      messageEvent.parser = new messageEvent.parserClass();
      this.#messageEventsById.set(r, []);
    }
    this.#messageEventsById.get(r).push(messageEvent);
  }
  unregisterMessageEvent(messageEvent) {
    let simpleQualifiedClassName = ClassUtils.getSimpleQualifiedClassName(messageEvent);
    let r = this.#eventIdsByClassName.get(simpleQualifiedClassName);
    if (r == null) return;
    let a = this.#messageEventsById.get(r);
    if (a == null) return;
    let index = a.indexOf(messageEvent);
    if (index >= 0) {
      a.splice(index, 1);
      if (a.length === 0) {
        this.#messageEventsById.delete(r);
      }
    }
  }
  getMessageIDForComposer(messageComposer) {
    return this.#composerIdsByClassName.get(ClassUtils.getSimpleQualifiedClassName(messageComposer)) ?? -1;
  }
  getPreEncryptionMessageID(e) {
    return this.#preEncryptionComposerIds.get(Object.getPrototypeOf(e)) ?? -1;
  }
  getMessageEventsForID(e) {
    return this.#messageEventsById.get(e);
  }
  #registerMessageComposerClass(e, t) {
    if (!ClassUtils.implementsInterface(t, IMessageComposer)) throw new Error(`4e9db792ad5f1049 ${e}`);
    let simpleQualifiedClassName = ClassUtils.getSimpleQualifiedClassName(t);
    if (this.#composerIdsByClassName.has(simpleQualifiedClassName))
      throw new Error(`bce9f874bbc73e5a ${simpleQualifiedClassName}`);
    this.#composerIdsByClassName.set(simpleQualifiedClassName, e);
    if (t.prototype instanceof IPreEncryptionMessage) {
      this.#preEncryptionComposerIds.set(t.prototype, e);
    }
  }
  #registerMessageEventClass(e, t) {
    if (!ClassUtils.implementsInterface(t, IMessageEvent)) throw new Error(`31290bad0f022952 ${e}`);
    let simpleQualifiedClassName = ClassUtils.getSimpleQualifiedClassName(t);
    if (this.#eventIdsByClassName.has(simpleQualifiedClassName))
      throw new Error(`52caf16f9fb9d943 ${simpleQualifiedClassName}`);
    this.#eventIdsByClassName.set(simpleQualifiedClassName, e);
  }
};
