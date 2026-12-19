(() => {
  const contexts = new Map();
  const listeners = new Map();

  const pending = new Map();
  const flush = (prefix = "") => {
    for (const [key, entry] of [...pending]) {
      if (!key.startsWith(prefix)) continue;
      pending.delete(key);
      clearTimeout(entry.timer);
      entry.run();
    }
  };
  const cancel = (prefix) => {
    for (const [key, entry] of [...pending]) {
      if (!key.startsWith(prefix)) continue;
      pending.delete(key);
      clearTimeout(entry.timer);
    }
  };
  const later = (key, run) => {
    const entry = pending.get(key);
    if (entry) {
      entry.run = run;
      return;
    }
    const next = { run, timer: setTimeout(() => pending.get(key) === next && flush(key), 250) };
    pending.set(key, next);
  };
  globalThis.addEventListener?.("pagehide", () => flush());

  const read = (key, fallback) => {
    flush(`${key}\n`);
    try {
      return JSON.parse(localStorage.getItem(key) ?? "null") ?? fallback;
    } catch {
      return fallback;
    }
  };
  const write = (key, value) => {
    try {
      if (value === undefined) localStorage.removeItem(key);
      else localStorage.setItem(key, JSON.stringify(value));
    } catch {}
  };

  const emit = (type, payload) => {
    for (const entry of [...(listeners.get(type) ?? [])]) entry.run(payload);
  };

  const demands = [];
  const demand = (test, start) => {
    demands.push([test, start]);
    for (const type of listeners.keys()) if (test(type)) start();
  };

  const wraps = new Map();
  const dispatcher = (type, method) => {
    let methods = wraps.get(type);
    if (!methods) wraps.set(type, (methods = new Map()));
    let chain = methods.get(method);
    if (chain) return chain;
    chain = [];
    methods.set(method, chain);
    oc.wrap(type, method, function (original, ...args) {
      let call = (...a) => original(...a);
      for (const link of chain) {
        const inner = call;
        const self = this;
        call = (...a) => {
          let reached = false;
          let thrown = null;
          const next = (...b) => {
            reached = true;
            try {
              return inner(...b);
            } catch (error) {
              thrown = { error };
              throw error;
            }
          };
          try {
            return link.fn.call(self, next, ...a);
          } catch (error) {
            if (thrown && thrown.error === error) throw error;
            link.context.fail(error, `wrap ${method}`);
            return reached ? undefined : inner(...a);
          }
        };
      }
      return call(...args);
    });
    return chain;
  };

  const pick = (values, keys) => (keys ? Object.fromEntries(keys.filter((key) => key in values).map((key) => [key, values[key]])) : { ...values });

  const makeState = (initial, persist, keys) => {
    const saved = persist?.load();
    const values = { ...initial, ...(saved && typeof saved == "object" && !Array.isArray(saved) ? pick(saved, keys) : {}) };
    const watchers = new Set();
    const notify = (key) => {
      if (persist && (!keys || keys.includes(key))) persist.save(() => pick(values, keys));
      for (const watcher of [...watchers]) watcher(key, values[key]);
    };
    const methods = {
      ref: (key) => ({
        get: () => proxy[key],
        set: (value) => {
          proxy[key] = value;
        },
        watch: (fn) => methods.watch((changed, value) => changed === key && fn(value)),
      }),
      watch: (fn) => {
        watchers.add(fn);
        return () => watchers.delete(fn);
      },
      toJSON: () => ({ ...values }),
    };
    const proxy = new Proxy(values, {
      get: (target, key) => (key in methods && !(key in target) ? methods[key] : target[key]),
      set: (target, key, value) => {
        if (target[key] === value) return true;
        target[key] = value;
        notify(key);
        return true;
      },
    });
    return proxy;
  };

  const makeList = (initial, { max, save, owner }) => {
    let items = Array.isArray(initial) ? initial.slice() : [];
    const watchers = new Set();
    const limit = Number(max) > 0 ? Math.floor(Number(max)) : Infinity;
    const test = (what) => (typeof what == "function" ? what : (item) => item === what);
    const list = {
      version: 0,
      get length() {
        return items.length;
      },
      push: (...added) => {
        items.push(...added);
        if (items.length > limit) items.splice(0, items.length - limit);
        changed();
        return items.length;
      },
      remove: (what) => {
        const match = test(what);
        const before = items.length;
        items = items.filter((item) => !match(item));
        if (items.length !== before) changed();
        return before - items.length;
      },
      update: (what, changes) => {
        const match = test(what);
        let count = 0;
        for (const item of items) {
          if (!match(item)) continue;
          Object.assign(item, typeof changes == "function" ? changes(item) : changes);
          count++;
        }
        if (count) changed();
        return count;
      },
      clear: () => {
        if (!items.length) return;
        items = [];
        changed();
      },
      find: (fn) => items.find(fn),
      filter: (fn) => items.filter(fn),
      map: (fn) => items.map(fn),
      toArray: () => items.slice(),
      toJSON: () => items.slice(),
      [Symbol.iterator]: () => items.slice()[Symbol.iterator](),
      watch: (fn) => {
        const run = owner.guard(fn, "a list watcher");
        watchers.add(run);
        return owner.own(() => watchers.delete(run));
      },
    };
    const changed = () => {
      list.version++;
      if (save) save(() => items.slice());
      for (const watcher of [...watchers]) watcher(list);
    };
    if (items.length > limit) items.splice(0, items.length - limit);
    return list;
  };

  class Context {
    constructor(id, info = {}) {
      this.id = id;
      this.info = info;
      this.active = true;
      this.errors = [];
      this._disposers = [];
      this._features = {};
    }

    get images() {
      return this.info?.images ?? {};
    }

    get layouts() {
      return this.info?.layouts ?? {};
    }

    fail(error, what = "a callback") {
      this.errors.push({ time: new Date().toISOString(), what, message: String(error?.message ?? error), stack: String(error?.stack ?? "") });
      if (this.errors.length > 25) this.errors.shift();
      console.error(`[${this.id}] ${what} failed`, error);
      emit("extension-error", { id: this.id, what, error });
    }

    guard(fn, what) {
      return (...args) => {
        if (!this.active) return undefined;
        try {
          const result = fn(...args);
          if (result && typeof result.then == "function") result.then(undefined, (error) => this.fail(error, what));
          return result;
        } catch (error) {
          this.fail(error, what);
          return undefined;
        }
      };
    }

    own(dispose) {
      if (!this.active) {
        dispose();
        return () => {};
      }
      let done = false;
      const once = () => {
        if (done) return;
        done = true;
        dispose();
      };
      this._disposers.push(once);
      return () => {
        const at = this._disposers.indexOf(once);
        if (at >= 0) this._disposers.splice(at, 1);
        once();
      };
    }

    dispose() {
      if (!this.active) return;
      this.active = false;
      flush(`openclient.ext.${this.id}\n`);
      for (const dispose of this._disposers.splice(0).reverse()) {
        try {
          dispose();
        } catch (error) {
          console.error(`[${this.id}] cleaning up failed`, error);
        }
      }
      emit("extension-stopped", { id: this.id });
    }

    on(type, fn) {
      for (const [test, start] of demands) if (test(type)) start();
      const entry = { run: this.guard(fn, `the ${type} listener`) };
      if (!listeners.has(type)) listeners.set(type, new Set());
      listeners.get(type).add(entry);
      return this.own(() => listeners.get(type)?.delete(entry));
    }

    listen(target, type, fn, options) {
      const run = this.guard(fn, `the ${type} listener`);
      target.addEventListener(type, run, options);
      return this.own(() => target.removeEventListener(type, run, options));
    }

    setTimeout(fn, ms) {
      const run = this.guard(fn, "a timer");
      const timer = setTimeout(() => {
        off();
        run();
      }, ms);
      const off = this.own(() => clearTimeout(timer));
      return off;
    }

    setInterval(fn, ms) {
      const timer = setInterval(this.guard(fn, "a timer"), ms);
      return this.own(() => clearInterval(timer));
    }

    wrap(className, method, fn) {
      const type = typeof className == "function" ? className : oc.class(className);
      if (!type) throw new Error(`no class ${className}`);
      const chain = dispatcher(type, method);
      const link = { fn, context: this };
      chain.push(link);
      return this.own(() => {
        const at = chain.indexOf(link);
        if (at >= 0) chain.splice(at, 1);
      });
    }

    get storage() {
      const key = `openclient.ext.${this.id}`;
      return (this._storage ??= {
        get: (name, fallback) => read(key, {})[name] ?? fallback,
        set: (name, value) => write(key, { ...read(key, {}), [name]: value }),
        remove: (name) => {
          const all = read(key, {});
          delete all[name];
          write(key, all);
        },
        all: () => read(key, {}),
        clear: () => {
          cancel(`${key}\n`);
          write(key, undefined);
        },
      });
    }

    persisted(name) {
      return {
        load: (fallback) => this.storage.get(name, fallback),
        save: (values) => later(`openclient.ext.${this.id}\n${name}`, () => this.storage.set(name, values())),
      };
    }

    state(initial = {}, { persist = false, keys } = {}) {
      const name = typeof persist == "string" ? persist : "state";
      const store = persist ? this.persisted(name) : null;
      return makeState(initial, store && { load: () => store.load({}), save: store.save }, Array.isArray(keys) ? keys.map(String) : null);
    }

    list(name, { persist = false, max } = {}) {
      const key = String(name ?? "list");
      const lists = (this._lists ??= new Map());
      if (lists.has(key)) return lists.get(key);
      const store = persist ? this.persisted(key) : null;
      const list = makeList(store?.load([]) ?? [], { max, save: store?.save, owner: this });
      lists.set(key, list);
      return list;
    }

    mapIds(map) {
      return this.own(oc.mapIds(map) ?? (() => {}));
    }

    get tap() {
      return (this._tap ??= {
        incoming: (fn) => this.own(oc.tap.incoming(this.guard(fn, "an incoming tap"))),
        outgoing: (fn) => this.own(oc.tap.outgoing(this.guard(fn, "an outgoing tap"))),
      });
    }

    get assets() {
      return (this._assets ??= {
        override: (bundle, change) => this.own(oc.assets.override(bundle, typeof change == "function" ? this.guard(change, `the ${bundle} override`) : change) ?? (() => {})),
        text: (entry) => oc.assets.text(entry),
        setText: (entry, text) => oc.assets.setText(entry, text),
      });
    }

    get settings() {
      const schema = Array.isArray(this.info?.settings) ? this.info.settings : [];
      return (this._settings ??= this.state(Object.fromEntries(schema.map((item) => [item.key, item.default])), { persist: "settings" }));
    }

    log(...args) {
      console.log(`[${this.id}]`, ...args);
    }
  }

  const feature = (name, make) => {
    Object.defineProperty(Context.prototype, name, {
      configurable: true,
      get() {
        return (this._features[name] ??= make(this));
      },
    });
    Object.defineProperty(oc, name, { configurable: true, get: () => global[name] });
  };

  const global = new Context("openclient", { name: "openclient" });
  global.dispose = () => {};

  const extension = (id, info) => {
    const key = String(id ?? document.currentScript?.dataset?.ocId ?? "").trim();
    if (!key) return global;
    let context = contexts.get(key);
    if (!context || !context.active) {
      context = new Context(key, info ?? oc.extensions?.info?.(key) ?? {});
      contexts.set(key, context);
    }
    return context;
  };

  oc.sdk = { feature, emit, read, write, contexts, global, demand, flush };
  oc.extension = extension;
  oc.base = (tag = document.currentScript) => tag?.dataset?.ocBase ?? new URL("./", tag?.src || location.href).href;
  oc.on = (type, fn) => global.on(type, fn);

})();
