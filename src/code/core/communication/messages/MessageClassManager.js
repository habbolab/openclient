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
  registerMessages(e) {
    for (let [t, r] of Object.entries(e.events)) this.#registerMessageEventClass(Number.parseInt(t, 10), r);
    for (let [t, r] of Object.entries(e.composers)) this.#registerMessageComposerClass(Number.parseInt(t, 10), r);
  }
  registerMessageEvent(e) {
    let t = ClassUtils.getSimpleQualifiedClassName(e);
    let r = this.#eventIdsByClassName.get(t);
    if (r == null) throw new Error(`2af4c1a422417ddb ${t}`);
    let a = this.#messageEventsById.get(r);
    if (a != null && a.length > 0) {
      e.parser = a[0].parser;
    } else {
      e.parser = new e.parserClass();
      this.#messageEventsById.set(r, []);
    }
    this.#messageEventsById.get(r).push(e);
  }
  unregisterMessageEvent(e) {
    let t = ClassUtils.getSimpleQualifiedClassName(e);
    let r = this.#eventIdsByClassName.get(t);
    if (r == null) return;
    let a = this.#messageEventsById.get(r);
    if (a == null) return;
    let s = a.indexOf(e);
    if (s >= 0) {
      a.splice(s, 1);
      if (a.length === 0) {
        this.#messageEventsById.delete(r);
      }
    }
  }
  getMessageIDForComposer(e) {
    return this.#composerIdsByClassName.get(ClassUtils.getSimpleQualifiedClassName(e)) ?? -1;
  }
  getPreEncryptionMessageID(e) {
    return this.#preEncryptionComposerIds.get(Object.getPrototypeOf(e)) ?? -1;
  }
  getMessageEventsForID(e) {
    return this.#messageEventsById.get(e);
  }
  #registerMessageComposerClass(e, t) {
    if (!ClassUtils.implementsInterface(t, IMessageComposer)) throw new Error(`b01bd9a82627d428 ${e}`);
    let r = ClassUtils.getSimpleQualifiedClassName(t);
    if (this.#composerIdsByClassName.has(r)) throw new Error(`65ab5fa0420784c7 ${r}`);
    this.#composerIdsByClassName.set(r, e);
    if (t.prototype instanceof IPreEncryptionMessage) {
      this.#preEncryptionComposerIds.set(t.prototype, e);
    }
  }
  #registerMessageEventClass(e, t) {
    if (!ClassUtils.implementsInterface(t, IMessageEvent)) throw new Error(`66b929ed7f174d2d ${e}`);
    let r = ClassUtils.getSimpleQualifiedClassName(t);
    if (this.#eventIdsByClassName.has(r)) throw new Error(`25af88bf828af9de ${r}`);
    this.#eventIdsByClassName.set(r, e);
  }
};
