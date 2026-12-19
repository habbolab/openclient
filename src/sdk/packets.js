(() => {
  const { Packet } = oc;
  const SUFFIX = /(MessageEvent|MessageComposer|Event|Composer)$/;
  const short = (name) => String(name ?? "").replace(SUFFIX, "");
  const handlers = { in: [], out: [] };
  const seen = new Map();
  let tapped = false;

  let table = null;
  const ids = () => {
    if (!table || table.protocol !== globalThis.__ocProtocol) {
      const all = oc.messages();
      const shorten = (list) => Object.fromEntries(Object.entries(list).map(([name, id]) => [short(name), id]));
      table = { protocol: globalThis.__ocProtocol, in: shorten(all.events), out: shorten(all.composers) };
    }
    return table;
  };
  const idOf = (direction, name) => {
    if (typeof name == "number") return name;
    const list = ids()[direction];
    return list[short(name)] ?? -1;
  };
  const nameOf = (direction, id) => {
    const list = ids()[direction];
    return Object.keys(list).find((name) => list[name] === id) ?? "";
  };
  const classOf = (direction, name) =>
    direction === "in"
      ? oc.class(`${short(name)}MessageEvent`) ?? oc.class(`${short(name)}Event`)
      : oc.class(`${short(name)}MessageComposer`) ?? oc.class(`${short(name)}Composer`);

  const getters = (proto) => {
    const out = [];
    for (let at = proto; at && at !== Object.prototype; at = Object.getPrototypeOf(at))
      for (const [key, descriptor] of Object.entries(Object.getOwnPropertyDescriptors(at)))
        if (descriptor.get && !out.includes(key) && !key.startsWith("_")) out.push(key);
    return out;
  };

  const composerFields = new Map();
  const fieldsOf = (type) => {
    if (composerFields.has(type)) return composerFields.get(type);
    const source = Function.prototype.toString.call(type);
    const head = /constructor\s*\(([^)]*)\)\s*\{/.exec(source);
    const params = head ? head[1].split(",").map((part) => part.split("=")[0].trim()).filter(Boolean) : [];
    const fields = [];
    if (head) {
      const body = source.slice(head.index + head[0].length);
      for (const match of body.matchAll(/this\.(_[A-Za-z0-9_]+)\s*=\s*([A-Za-z_$][\w$]*)?/g)) {
        const name = match[1].replace(/^_+/, "");
        if (fields.some((field) => field.name === name)) continue;
        fields.push({ name, key: match[1], param: match[2] ? params.indexOf(match[2]) : -1 });
      }
    }
    const result = { params, fields };
    composerFields.set(type, result);
    return result;
  };

  const assign = (target, values) => {
    for (const [key, value] of Object.entries(values ?? {})) {
      const own = [`_${key}`, key].find((candidate) => candidate in target && !Object.getOwnPropertyDescriptor(Object.getPrototypeOf(target), candidate)?.get);
      target[own ?? `_${key}`] = value;
    }
  };

  const plain = (value, depth = 0, seen = new Set()) => {
    if (value === null || typeof value != "object") return value;
    if (seen.has(value) || depth > 8) return "…";
    seen.add(value);
    if (value instanceof Map) return plain(Object.fromEntries(value), depth + 1, seen);
    if (ArrayBuffer.isView(value)) return Packet.hex(value);
    if (Array.isArray(value)) return value.map((item) => plain(item, depth + 1, seen));
    if (value.getValues && value.getKeys) return plain(Object.fromEntries(value.getKeys().map((key, at) => [key, value.getValues()[at]])), depth + 1, seen);
    const out = {};
    const named = getters(Object.getPrototypeOf(value));
    const keys = [...named, ...Object.keys(value).filter((key) => !named.includes(key.replace(/^_+/, "")))];
    for (const key of keys) {
      let item;
      try {
        item = value[key];
      } catch {
        continue;
      }
      if (typeof item == "function") continue;
      out[key.replace(/^_+/, "")] = plain(item, depth + 1, seen);
    }
    return out;
  };

  const matches = (filter, message) => {
    if (filter == null || filter === "*") return true;
    if (typeof filter == "number") return filter === message.id;
    if (typeof filter == "string") return short(filter) === message.name;
    if (filter instanceof RegExp) return filter.test(message.name);
    if (Array.isArray(filter)) return filter.some((item) => matches(item, message));
    if (typeof filter == "function") return Boolean(filter(message));
    return false;
  };

  const parseIncoming = (name, bytes) => {
    const type = classOf("in", typeof name == "number" ? nameOf("in", name) : name);
    if (!type) throw new Error(`no incoming message ${name}`);
    const parser = new (new type(() => {}).parserClass)();
    parser.flush?.();
    const data = new (oc.class("EvaMessageDataWrapper"))(idOf("in", name), new (oc.class("ByteArray"))(Uint8Array.from(bytes instanceof Packet ? bytes.bytes : bytes)));
    parser.parse(data);
    return parser;
  };

  class Message {
    constructor(direction, raw) {
      this.direction = direction;
      this.raw = raw;
      this.id = raw.id;
      this.name = short(raw.name) || nameOf(direction, raw.id) || String(raw.id);
      this.time = Date.now();
      this.injected = Boolean(raw.injected);
      this._packet = null;
      this._live = true;
    }
    detach() {
      this._live = false;
      if (this.direction !== "in" || !this.raw.values) return;
      if (this._packet?.changed) this._snapshot = null;
      else this._snapshot = Object.assign(Object.create(Object.getPrototypeOf(this.raw.values)), this.raw.values);
    }
    get values() {
      if (this.direction === "in") {
        if (this._live && this.raw.values) return this.raw.values;
        if (this._snapshot) return this._snapshot;
        const bytes = this._packet?.changed ? this._packet.bytes : this.raw.bytes;
        if (!bytes) return this.raw.values;
        if (this._parsed === undefined) {
          try {
            this._parsed = parseIncoming(this.name, bytes);
          } catch {
            this._parsed = null;
          }
        }
        return this._parsed;
      }
      if (!this._values) {
        const composer = this.raw.composer;
        const { fields } = composer ? fieldsOf(composer.constructor) : { fields: [] };
        this._values = new Proxy(
          {},
          {
            get: (_, key) => (composer && typeof key == "string" ? composer[`_${key}`] : undefined),
            set: (_, key, value) => {
              if (composer) composer[`_${String(key)}`] = value;
              return true;
            },
            ownKeys: () => fields.map((field) => field.name),
            getOwnPropertyDescriptor: (_, key) => (fields.some((field) => field.name === key) ? { enumerable: true, configurable: true } : undefined),
          },
        );
      }
      return this._values;
    }
    get args() {
      return this.direction === "out" ? this.raw.values : null;
    }
    get packet() {
      if (!this._packet) {
        this._packet = new Packet(this.raw.bytes ?? new Uint8Array(), { id: this.id, name: this.name, direction: this.direction });
        this._packet.parts = this.parts;
      }
      return this._packet;
    }
    get parts() {
      if (this.direction === "in" && this.raw.reads) {
        const parts = this.raw.reads.map(([kind, value]) => [kind, value]);
        if (this.raw.left?.length) parts.push(["x", this.raw.left]);
        return parts;
      }
      if (this.direction === "out" && Array.isArray(this.raw.values)) return this.raw.values.map((value) => [Packet.kindOf(value), value?.value ?? (value?.toUint8Array ? value.toUint8Array() : value)]);
      return null;
    }
    get blocked() {
      return this.raw.blocked;
    }
    block() {
      this.raw.block();
    }
    replace(values) {
      if (this.direction === "out") Object.assign(this.values, values);
      else if (this._live && this.raw.values) assign(this.raw.values, values);
    }
    toJSON() {
      return { direction: this.direction, name: this.name, id: this.id, time: this.time, values: plain(this.direction === "in" ? this.values : { ...this.values }) };
    }
    toExpression() {
      return this.packet.toExpression(this.parts ?? undefined);
    }
  }

  const dispatch = (direction) => (raw) => {
    if (raw.failed) return;
    if (direction === "in" && raw.reads) seen.set(raw.id, raw.reads.map(([kind]) => kind));
    const list = handlers[direction];
    if (!list.length) return;
    const message = new Message(direction, raw);
    for (const handler of list.slice()) {
      if (!handler.context.active || !matches(handler.filter, message)) continue;
      handler.run(message);
    }
    if (message._packet?.changed && !raw.blocked) raw.setBytes(message._packet.bytes);
    message.detach();
  };

  const ensure = () => {
    if (tapped) return;
    tapped = true;
    oc.tap.incoming(dispatch("in"));
    oc.tap.outgoing(dispatch("out"));
  };

  const toBytes = (value) => (value instanceof Packet ? value.bytes : value instanceof Uint8Array ? value : Uint8Array.from(value ?? []));

  const fieldNames = (name) => fieldsOf(classOf("out", name)).fields.filter((field) => field.param >= 0).map((field) => field.name);
  const argsFor = (direction, name, values) => {
    const type = classOf(direction, name);
    if (!type) throw new Error(`no ${direction === "in" ? "incoming" : "outgoing"} message ${name}`);
    const { params, fields } = fieldsOf(type);
    const args = new Array(params.length).fill(undefined);
    const rest = {};
    for (const [key, value] of Object.entries(values)) {
      const field = fields.find((item) => item.name === key);
      if (field && field.param >= 0) args[field.param] = value;
      else rest[key] = value;
    }
    return { args, rest };
  };

  const deliver = (direction, target, values) => {
    if (typeof target == "string" && target.trim().startsWith("{")) {
      const packet = Packet.parse(target);
      if (packet.direction !== direction) throw new Error(`${packet.name} is an ${packet.direction === "in" ? "incoming" : "outgoing"} message`);
      const id = packet.id >= 0 ? packet.id : idOf(packet.direction, packet.name);
      if (id < 0) throw new Error(`no message ${packet.name}`);
      return packet.direction === "in" ? oc.injectRaw(id, packet.bytes) > 0 : oc.sendRaw(id, packet.bytes);
    }
    if (target instanceof Packet) {
      const id = target.id >= 0 ? target.id : idOf(direction, target.name);
      if (id < 0) throw new Error(`no message ${target.name}`);
      return direction === "in" ? oc.injectRaw(id, target.bytes) > 0 : oc.sendRaw(id, target.bytes);
    }
    const [first] = values;
    if (typeof target == "number" || first instanceof Uint8Array || first instanceof Packet) {
      const id = idOf(direction, target);
      if (id < 0) throw new Error(`no message ${target}`);
      const bytes = toBytes(first);
      return direction === "in" ? oc.injectRaw(id, bytes) > 0 : oc.sendRaw(id, bytes);
    }
    if (direction === "in") {
      if (!classOf("in", target)) throw new Error(`no incoming message ${target}`);
      return oc.inject(short(target), first ?? {}) > 0;
    }
    if (values.length === 1 && first && typeof first == "object" && !Array.isArray(first) && !(first instanceof Uint8Array) && !first.constructor?.name?.match(/^(Short|Byte|Long)$/)) {
      const { args, rest } = argsFor("out", target, first);
      const unknown = Object.keys(rest);
      const fixed = unknown.filter((key) => fieldsOf(classOf("out", target)).fields.some((field) => field.name === key));
      if (fixed.length) throw new Error(`${short(target)} can not set ${fixed.join(", ")} when sending; it takes ${fieldNames(target).join(", ") || "nothing"}`);
      if (unknown.length) throw new Error(`${short(target)} has no field ${unknown.join(", ")}; it has ${fieldNames(target).join(", ") || "none"}`);
      return oc.send(short(target), ...args) !== false;
    }
    return oc.send(short(target), ...values) !== false;
  };
  const label = (filter) => (typeof filter == "function" ? "message" : Array.isArray(filter) ? filter.map(label).join(",") : String(filter));

  oc.sdk.feature("packets", (context) => {
    ensure();
    const intercept = (direction, filter, fn) => {
      if (typeof filter == "function" && fn === undefined) [filter, fn] = ["*", filter];
      const directions = direction === "*" ? ["in", "out"] : [direction];
      const added = directions.map((side) => {
        if (!handlers[side]) throw new Error('the direction is "in", "out" or "*"');
        const handler = { filter, context, run: context.guard(fn, `intercept ${side} ${label(filter)}`) };
        handlers[side].push(handler);
        return () => {
          const at = handlers[side].indexOf(handler);
          if (at >= 0) handlers[side].splice(at, 1);
        };
      });
      return context.own(() => added.forEach((remove) => remove()));
    };

    const waitFor = (direction, filter = "*", { timeout = 10000, where } = {}) => {
      let cancel = () => {};
      const waiting = new Promise((done, failed) => {
        let settled = false;
        let stop = () => {};
        let release = () => {};
        let timer = null;
        const end = () => {
          settled = true;
          clearTimeout(timer);
          stop();
          release();
        };
        const finish = (error, message) => {
          if (settled) return;
          end();
          if (error) failed(error);
          else done(message);
        };
        cancel = () => settled || end();
        release = context.own(() => finish(new Error("the extension stopped")));
        if (settled) return;
        if (timeout > 0) timer = setTimeout(() => finish(new Error(`no ${direction} ${label(filter)} within ${timeout} ms`)), timeout);
        stop = intercept(direction, filter, (message) => {
          if (where && !where(message)) return;
          finish(null, message);
        });
      });
      waiting.cancel = cancel;
      return waiting;
    };

    return {
      intercept,
      on: intercept,
      send: (target, ...values) => deliver("out", target, values),
      inject: (target, ...values) => deliver("in", target, values),
      waitFor,
      request: async (name, values, reply, options = {}) => {
        const waiting = waitFor("in", reply, options);
        try {
          deliver("out", name, values === undefined ? [] : Array.isArray(values) ? values : [values]);
        } catch (error) {
          waiting.cancel();
          throw error;
        }
        return waiting;
      },
      structure: (name, direction) => {
        const side = direction ?? (classOf("in", name) ? "in" : "out");
        const type = classOf(side, name);
        if (!type) return null;
        const id = idOf(side, name);
        if (side === "in") {
          const parser = new type(() => {}).parserClass;
          return { direction: "in", name: short(name), id, fields: getters(parser.prototype), types: (seen.get(id) ?? []).map((kind) => Packet.TYPES[kind] ?? kind) };
        }
        const { fields } = fieldsOf(type);
        return { direction: "out", name: short(name), id, fields: fields.filter((field) => field.param >= 0).map((field) => field.name), types: [] };
      },
      id: (name, direction = "out") => idOf(direction, name),
      name: (id, direction = "in") => nameOf(direction, id),
      names: () => ({ in: { ...ids().in }, out: { ...ids().out } }),
      parse: parseIncoming,
      plain,
      Packet,
    };
  });
})();
