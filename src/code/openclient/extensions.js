// patch 058-extensions
var ocExtensions = (() => {
  const base = new URL("./", import.meta.url);
  let communication = null;
  const waiting = [];
  const overrides = new Map();

  const fail = (message) => {
    throw new Error(`oc: ${message}`);
  };
  const fieldOf = (object, field) => {
    if (typeof field !== "string" || !field.startsWith("#")) return field;
    const tail = `$${field.slice(1)}`;
    for (let at = object; at && at !== Object.prototype; at = Object.getPrototypeOf(at)) {
      const found = Object.getOwnPropertyNames(at).find((key) => key.endsWith(tail));
      if (found) return found;
    }
    return field;
  };
  const pixi = {
    get Filter() {
      return Filter;
    },
    get GlProgram() {
      return GlProgram;
    },
    get GpuProgram() {
      return GpuProgram;
    },
    get defaultFilterVert() {
      return defaultFilterVert;
    },
  };
  const classOf = (name) => pixi[name] ?? __ocNamed.get(name);
  const need = (...candidates) => {
    for (const name of candidates) {
      const found = classOf(name);
      if (found) return found;
    }
    return fail(`no class ${candidates[0]}`);
  };

  function wrap(className, method, replacement) {
    const type = typeof className == "function" ? className : need(className);
    const [inside, own] = [fieldOf(type.prototype, method), fieldOf(type, method)];
    const holder =
      inside in type.prototype ? type.prototype : own in type ? type : fail(`${type.name} has no ${method}`);
    method = holder === type ? own : inside;
    const found = Object.getOwnPropertyDescriptor(holder, method) ?? {
      value: holder[method],
      writable: true,
      configurable: true,
    };
    const part = found.get ? "get" : "value";
    const original = found[part];
    if (typeof original != "function") fail(`${type.name}.${method} is not a method`);
    const before = Object.getOwnPropertyDescriptor(holder, method);
    let active = true;
    const wrapped = function (...args) {
      if (!active) return original.apply(this, args);
      return replacement.call(this, (...again) => original.apply(this, again), ...args);
    };
    found[part] = wrapped;
    Object.defineProperty(holder, method, found);
    return () => {
      active = false;
      if (Object.getOwnPropertyDescriptor(holder, method)?.[part] !== wrapped) return;
      if (before) Object.defineProperty(holder, method, before);
      else delete holder[method];
    };
  }

  function onMessage(name, listener) {
    const type = need(name, `${name}MessageEvent`, `${name}Event`);
    const event = new type((message) => listener(message.parser, message));
    let removed = false;
    const listen = () => !removed && communication.addHabboConnectionMessageEvent(event);
    if (communication?.connection) listen();
    else waiting.push(listen);
    return () => {
      removed = true;
      communication?.removeHabboConnectionMessageEvent?.(event);
    };
  }

  function send(name, ...args) {
    if (!communication?.connection) fail("nothing can be sent before the game has started");
    const link = communication.connection;
    const composer = new (need(name, `${name}MessageComposer`, `${name}Composer`))(...args);
    const queue = fieldOf(link, "#pendingClientMessages");
    if (link.send(composer) !== false) return true;
    return link[queue]?.at?.(-1) === composer;
  }

  const listening = () => {
    if (communication?.connection) for (const listen of waiting.splice(0)) attempt("a message listener", listen);
  };
  function started(manager) {
    communication = manager;
    listening();
  }
  function lifecycle() {
    wrap(HabboCommunicationManager, "initComponent", function (original, ...args) {
      const result = original(...args);
      if (this === communication) listening();
      return result;
    });
    const emit = (type, payload) => attempt(`the ${type} event`, () => api.sdk?.emit?.(type, payload));
    wrap(SocketConnection, "createSocket", function (original, ...args) {
      const result = original(...args);
      const socket = this[fieldOf(this, "#socket")];
      const connect = socket?.connect;
      if (typeof connect != "function") return result;
      socket.connect = function (...again) {
        const value = connect.apply(this, again);
        const link = this[fieldOf(this, "#connection")];
        const address = String(link?.url ?? again[0]);
        link?.addEventListener?.("open", () => emit("connect", { address }), { once: true });
        link?.addEventListener?.(
          "close",
          (event) => emit("disconnect", { address, code: event.code, reason: event.reason }),
          { once: true },
        );
        return value;
      };
      return result;
    });
  }

  function attempt(what, run) {
    try {
      return run();
    } catch (error) {
      console.error(`oc: ${what} failed`, error);
    }
  }

  const HEADER = 20;
  const through = async (bytes, stream) =>
    new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer());
  async function readBundle(bytes) {
    const head = new DataView(bytes.buffer, bytes.byteOffset, HEADER);
    const packed = head.getUint32(8, true);
    const index = JSON.parse(
      new TextDecoder().decode(
        await through(bytes.subarray(HEADER, HEADER + packed), new DecompressionStream("deflate")),
      ),
    );
    const payload = bytes.subarray(HEADER + packed);
    const entries = [];
    for (const row of index.entries) {
      const stored = payload.subarray(row.offset, row.offset + row.storedLength);
      const data =
        row.compression == "deflate" ? await through(stored, new DecompressionStream("deflate")) : stored.slice();
      entries.push({ name: row.name, mimeType: row.mimeType, data, ...(row.params ? { params: row.params } : {}) });
    }
    delete index.entries;
    return { index, entries };
  }
  async function writeBundle({ index, entries }) {
    let offset = 0;
    const rows = entries.map((entry) => {
      const length = entry.data.length;
      const row = {
        name: entry.name,
        mimeType: entry.mimeType,
        offset,
        storedLength: length,
        originalLength: length,
        compression: "none",
        ...(entry.params ? { params: entry.params } : {}),
      };
      offset += length;
      return row;
    });
    const text = new TextEncoder().encode(JSON.stringify({ ...index, entries: rows }));
    const packed = await through(text, new CompressionStream("deflate"));
    const out = new Uint8Array(HEADER + packed.length + offset);
    const head = new DataView(out.buffer);
    out.set([72, 65, 66, 0]);
    head.setUint16(4, 1, true);
    head.setUint16(6, 1, true);
    head.setUint32(8, packed.length, true);
    head.setUint32(12, text.length, true);
    head.setUint32(16, offset, true);
    out.set(packed, HEADER);
    let at = HEADER + packed.length;
    for (const entry of entries) {
      out.set(entry.data, at);
      at += entry.data.length;
    }
    return out;
  }

  let fetching = false;
  function override(bundle, change) {
    if (!fetching) {
      fetching = true;
      ocFetch.add("assets", async (input, init, plain) => {
        const address = typeof input == "string" ? input : (input?.url ?? String(input));
        const wanted = overrides
          .get(/([^/?#]+)\.hab(?:[?#]|$)/.exec(address)?.[1].toLowerCase())
          ?.map((entry) => entry.change);
        if (!wanted?.length) return plain(input, init);
        const source = wanted.findLast((item) => typeof item == "string");
        const changes = wanted.filter((item) => typeof item == "function");
        const response = await plain(source === undefined ? input : new URL(source, base), init);
        if (!response.ok || !changes.length) return response;
        const read = await readBundle(new Uint8Array(await response.arrayBuffer()));
        let entries = read.entries;
        for (const change of changes) entries = (await change(entries, read.index)) ?? entries;
        return new Response(await writeBundle({ index: read.index, entries }), { status: 200 });
      });
    }
    const key = toKebabCase(String(bundle)).replace(/^habbo-/, "");
    const entry = { change };
    overrides.set(key, [...(overrides.get(key) ?? []), entry]);
    return () => {
      const left = (overrides.get(key) ?? []).filter((item) => item !== entry);
      if (left.length) overrides.set(key, left);
      else overrides.delete(key);
    };
  }

  const incoming = [];
  const outgoing = [];
  let table = null;
  const messages = () => (table ??= new HabboMessages());
  const idOf = (list, type) => Number(Object.keys(list).find((id) => list[id] === type) ?? -1);
  const tell = (listeners, ...message) => {
    for (const listener of listeners.slice()) attempt("a message listener", () => listener(...message));
  };
  const inTaps = [];
  const outTaps = [];
  const tapped = (message) => {
    message.blocked = false;
    message.replaced = null;
    message.block = () => {
      message.blocked = true;
    };
    message.setBytes = (bytes) => {
      message.replaced = Uint8Array.from(bytes);
    };
    return message;
  };
  let watching = false;
  function watch() {
    if (watching) return;
    watching = true;
    encoding();
    const type = SocketConnection.prototype;
    const parseKey = fieldOf(type, "#parseReceivedMessage");
    const parse = type[parseKey];
    const READS = {
      readString: "s",
      readInteger: "i",
      readLong: "l",
      readBoolean: "b",
      readShort: "u",
      readByte: "y",
      readFloat: "f",
      readDouble: "d",
    };
    const read = (connection, data, observed, guarded) => {
      const raw = observed ? data?.[fieldOf(data, "#data")] : null;
      const bytes = raw?.toUint8Array?.().slice(raw.position) ?? null;
      const reads = [];
      if (observed && data) {
        for (const [method, kind] of Object.entries(READS)) {
          const original = data[method];
          if (typeof original != "function") continue;
          data[method] = function (...args) {
            const value = original.apply(this, args);
            reads.push([kind, value]);
            return value;
          };
        }
      }
      const crash = Core.crash;
      let failed = null;
      if (guarded) Core.crash = (...args) => void (failed = args);
      let events;
      try {
        events = parse.call(connection, data);
      } finally {
        Core.crash = crash;
        if (observed && data) for (const method of Object.keys(READS)) delete data[method];
      }
      const event = events?.[0] ?? null;
      const left = raw && raw.position < raw.length ? raw.toUint8Array().slice(raw.position) : null;
      return { events, failed, bytes, reads: event?.parser ? reads : null, left, event };
    };
    type[parseKey] = function receive(data) {
      const taps = untapped ? [] : inTaps;
      untapped = false;
      if (idMaps.length && data && !repairing && !internal.has(data)) {
        const key = fieldOf(data, "#id");
        let id = data[key];
        for (const map of idMaps) if (map.receive) id = map.receive(id, this) ?? id;
        data[key] = id;
      }
      const observed = incoming.length > 0 || taps.length > 0;
      let { events, failed, bytes, reads, left, event } = read(this, data, observed, taps.length > 0);
      if (failed) {
        const id = data.getID();
        const message = tapped({
          name: messages().events[id]?.name ?? "",
          id,
          values: null,
          event: null,
          bytes,
          reads: null,
          left: null,
          failed: true,
          injected: injecting,
          connection: this,
        });
        for (const tap of taps.slice()) attempt("a packet tap", () => tap(message));
        if (message.blocked) return null;
        if (!message.replaced || repairing) {
          Core.crash(...failed);
          return events;
        }
        data[fieldOf(data, "#data")] = new ByteArray(message.replaced);
        repairing = true;
        try {
          return receive.call(this, data);
        } finally {
          repairing = false;
        }
      }
      const nameOf = (found) => (found?.constructor ?? messages().events[data.getID()])?.name ?? "";
      if (observed) {
        const id = data.getID();
        if (taps.length) {
          const message = tapped({
            name: nameOf(event),
            id,
            values: event?.parser ?? null,
            event,
            bytes,
            reads,
            left,
            injected: injecting,
            repaired: repairing,
            connection: this,
          });
          for (const tap of taps.slice()) attempt("a packet tap", () => tap(message));
          if (message.replaced && !message.blocked) {
            data[fieldOf(data, "#data")] = new ByteArray(message.replaced);
            const again = read(this, data, incoming.length > 0, true);
            ({ events, bytes, reads, left, event } = again);
            if (again.failed) {
              console.error(`oc: the replaced ${message.name || id} could not be read`, ...again.failed);
              events = null;
            }
          }
          if (message.blocked) events = null;
        }
        if (incoming.length)
          tell(incoming, {
            name: nameOf(event),
            id,
            values: event?.parser ?? null,
            event,
            bytes,
            reads,
            left,
            injected: injecting,
            blocked: events == null,
          });
      }
      if (names.length && events) tell(names, "in", nameOf(event) || String(data.getID()));
      return events;
    };
    for (const method of ["send", "sendUnencrypted"]) {
      const original = type[method];
      type[method] = function (composer) {
        let replaced = null;
        if (outTaps.length) {
          const id = idOf(messages().composers, composer.constructor);
          const values = composer.getMessageArray();
          const message = tapped({
            name: composer.constructor.name,
            id,
            values,
            composer,
            bytes: id >= 0 ? encode(id, values) : null,
            encrypted: method === "send",
            connection: this,
          });
          for (const tap of outTaps.slice()) attempt("a packet tap", () => tap(message));
          if (message.blocked) return false;
          replaced = message.replaced;
        }
        const values = outgoing.length ? composer.getMessageArray() : null;
        const id = outgoing.length ? idOf(messages().composers, composer.constructor) : -1;
        const bytes = outgoing.length ? (replaced ?? (id >= 0 ? encode(id, values) : null)) : null;
        sending = { connection: this, encrypted: method === "send", bytes: replaced };
        let sent;
        try {
          sent = original.call(this, composer);
        } finally {
          sending = null;
        }
        if (names.length && sent) tell(names, "out", composer.constructor.name);
        if (outgoing.length) tell(outgoing, { name: composer.constructor.name, id, values, composer, sent, bytes });
        return sent;
      };
    }
  }
  let injecting = false;
  let repairing = false;
  let untapped = false;
  let sending = null;
  const idMaps = [];
  const internal = new WeakSet();
  const names = [];
  const wireId = (id, connection, encrypted) => {
    for (const map of idMaps) if (map.send) id = map.send(id, connection, encrypted) ?? id;
    return id;
  };
  function encoding() {
    const plain = EvaWireFormat.prototype.encode;
    EvaWireFormat.prototype.encode = function (id, ...rest) {
      let packet;
      if (sending?.bytes && id >= 0) {
        packet = new ByteArray();
        packet.writeInt(sending.bytes.length + 2);
        packet.writeShort(id);
        if (sending.bytes.length) packet.writeBytes(new ByteArray(Uint8Array.from(sending.bytes)));
      } else packet = plain.call(this, id, ...rest);
      const wire = sending && id >= 0 ? wireId(id, sending.connection, sending.encrypted) : id;
      if (wire !== id) {
        const end = packet.position;
        packet.position = 4;
        packet.writeShort(wire);
        packet.position = end;
      }
      return packet;
    };
  }
  function mapIds(map) {
    watch();
    idMaps.push(map);
    return drop(idMaps, map);
  }
  function encode(id, values) {
    return new EvaWireFormat()
      .encode(id, values ?? [])
      .toUint8Array()
      .subarray(6);
  }
  function connection() {
    if (!communication?.connection) fail("there is no connection yet");
    return communication.connection;
  }
  function sendRaw(id, bytes) {
    const link = connection();
    const socket = link[fieldOf(link, "#socket")];
    const encryption = link[fieldOf(link, "#clientToServerEncryption")];
    if (link.disposed || !socket?.connected || (encryption == null && globalThis.__ocKey !== "")) return false;
    if (outTaps.length) {
      const message = tapped({
        name: messages().composers[id]?.name ?? "",
        id,
        values: null,
        composer: null,
        bytes: Uint8Array.from(bytes),
        injected: true,
        encrypted: true,
        connection: link,
      });
      for (const tap of outTaps.slice()) attempt("a packet tap", () => tap(message));
      if (message.blocked) return false;
      if (message.replaced) bytes = message.replaced;
    }
    const packet = new ByteArray();
    packet.writeInt(bytes.length + 2);
    packet.writeShort(wireId(id, link, true));
    if (bytes.length) packet.writeBytes(new ByteArray(Uint8Array.from(bytes)));
    encryption?.encipher(packet);
    socket.writeBytes(packet);
    socket.flush();
    const type = messages().composers[id];
    tell(outgoing, {
      name: type?.name ?? "",
      id,
      values: null,
      composer: null,
      sent: true,
      bytes: Uint8Array.from(bytes),
      raw: true,
    });
    return true;
  }
  function injectRaw(id, bytes) {
    const link = connection();
    const data = new EvaMessageDataWrapper(id, new ByteArray(Uint8Array.from(bytes)));
    internal.add(data);
    injecting = true;
    try {
      watch();
      const events = link[fieldOf(link, "#parseReceivedMessage")](data);
      if (!events?.length) return 0;
      link[fieldOf(link, "#handleReceivedMessage")](id, events);
      return events.length;
    } finally {
      injecting = false;
    }
  }
  const drop = (list, listener) => () => {
    const at = list.indexOf(listener);
    if (at >= 0) list.splice(at, 1);
  };
  function onAnyMessage(listener) {
    watch();
    incoming.push(listener);
    return drop(incoming, listener);
  }
  function onNames(listener) {
    watch();
    names.push(listener);
    return drop(names, listener);
  }
  function onAnySend(listener) {
    watch();
    outgoing.push(listener);
    return drop(outgoing, listener);
  }
  const tap = {
    incoming: (listener) => {
      watch();
      inTaps.push(listener);
      return drop(inTaps, listener);
    },
    outgoing: (listener) => {
      watch();
      outTaps.push(listener);
      return drop(outTaps, listener);
    },
  };

  function inject(name, values = {}) {
    if (!communication?.connection) fail("nothing can be injected before the game has started");
    const type = need(name, `${name}MessageEvent`, `${name}Event`);
    const id = idOf(messages().events, type);
    const connection = communication.connection;
    const events = connection[fieldOf(connection, "#messageClassManager")].getMessageEventsForID(id) ?? [];
    if (!events.length) return 0;
    const parser = events[0].parser;
    parser.flush();
    for (const [key, value] of Object.entries(values ?? {})) {
      const field = [`_${key}`, key].find((name) => name in parser && !getterOnly(parser, name));
      parser[field ?? `_${key}`] = value;
    }
    if (inTaps.length) {
      const message = tapped({
        name: type.name,
        id,
        values: parser,
        event: events[0],
        bytes: null,
        reads: null,
        left: null,
        injected: true,
        connection,
      });
      for (const tap of inTaps.slice()) attempt("a packet tap", () => tap(message));
      if (message.blocked) {
        tell(incoming, { name: type.name, id, values: parser, event: events[0], injected: true, blocked: true });
        return 0;
      }
      if (message.replaced) {
        untapped = true;
        try {
          return injectRaw(id, message.replaced);
        } finally {
          untapped = false;
        }
      }
    }
    tell(incoming, { name: type.name, id, values: parser, event: events[0], injected: true, blocked: false });
    connection[fieldOf(connection, "#handleReceivedMessage")](id, events);
    return events.length;
  }
  function getterOnly(object, name) {
    for (let at = object; at && at !== Object.prototype; at = Object.getPrototypeOf(at)) {
      const found = Object.getOwnPropertyDescriptor(at, name);
      if (found) return Boolean(found.get && !found.set);
    }
    return false;
  }

  const script = (address, data = {}) =>
    new Promise((done, failed) => {
      const tag = document.createElement("script");
      tag.src = address;
      for (const [key, value] of Object.entries(data)) tag.dataset[key] = value;
      tag.onload = () => done();
      tag.onerror = () => failed(new Error(`${address} did not load`));
      document.head.append(tag);
    });
  const ready = [];
  let settings = null;
  const api = {
    class: classOf,
    ready: (work) => {
      ready.push(Promise.resolve(typeof work == "function" ? work() : work));
    },
    mapIds,
    script,
    tap,
    release: {
      name: __OC_RELEASE__,
      built: __OC_BUILD_DATE__,
      script: import.meta.url,
      get config() {
        return settings;
      },
      get protocol() {
        return globalThis.__ocProtocol ?? null;
      },
    },
    useProtocol: (data, from = "protocol") => {
      ocProtocol.apply(data, from);
      table = null;
    },
    get session() {
      return globalThis.__GAME_SESSION__ ?? null;
    },
    // patch 079-ticket-later
    login: (ticket) => ocLogin.login(ticket),
    texts: () => ocLogin.texts(),
    get waiting() {
      return ocLogin.waiting;
    },
    loading: {
      get text() {
        return ocLoading.text;
      },
      watch: (listener) => ocLoading.watch(listener),
    },
    // end patch 079-ticket-later
    wrap,
    get: (object, field) => object[fieldOf(object, field)],
    set: (object, field, value) => {
      object[fieldOf(object, field)] = value;
    },
    onMessage,
    send,
    onAnyMessage,
    onAnySend,
    inject,
    sendRaw,
    injectRaw,
    messages: () => ({
      events: Object.fromEntries(Object.entries(messages().events).map(([id, type]) => [type.name, Number(id)])),
      composers: Object.fromEntries(Object.entries(messages().composers).map(([id, type]) => [type.name, Number(id)])),
    }),
    assets: {
      override,
      text: (entry) => new TextDecoder().decode(entry.data),
      setText: (entry, text) => {
        entry.data = new TextEncoder().encode(text);
      },
    },
  };

  async function load(config) {
    settings = config;
    globalThis.oc = api;
    attempt("the client hooks", lifecycle);
    for (const file of config?.sdk ?? []) {
      try {
        await script(new URL(`sdk/${file}`, base).href);
      } catch (error) {
        console.error(`oc: sdk/${file} failed to load`, error);
      }
    }
    try {
      await api.sdk?.start?.();
    } catch (error) {
      console.error("oc: the extensions failed to start", error);
    }
    for (const result of await Promise.allSettled(ready.splice(0)))
      if (result.status == "rejected") console.error("oc: an extension's start failed", result.reason);
  }

  return { load, started, names: onNames };
})();
// end patch 058-extensions
