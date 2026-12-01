(() => {
  const contexts = new Map();
  const listeners = new Map();

  const read = (key, fallback) => {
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
          const next = (...b) => {
            reached = true;
            return inner(...b);
          };
          try {
            return link.fn.call(self, next, ...a);
          } catch (error) {
            link.context.fail(error, `wrap ${method}`);
            return reached ? undefined : inner(...a);
          }
        };
      }
      return call(...args);
    });
    return chain;
  };

  const makeState = (initial, persist) => {
    const saved = persist?.load();
    const values = { ...initial, ...(saved && typeof saved == "object" && !Array.isArray(saved) ? saved : {}) };
    const watchers = new Set();
    const notify = (key) => {
      if (persist) persist.save({ ...values });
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
      this._disposers.push(dispose);
      return () => {
        const at = this._disposers.indexOf(dispose);
        if (at >= 0) this._disposers.splice(at, 1);
        dispose();
      };
    }

    dispose() {
      if (!this.active) return;
      this.active = false;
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
      const dispose = () => clearTimeout(timer);
      const timer = setTimeout(() => {
        const at = this._disposers.indexOf(dispose);
        if (at >= 0) this._disposers.splice(at, 1);
        run();
      }, ms);
      return this.own(dispose);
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
        clear: () => write(key, undefined),
      });
    }

    state(initial = {}, { persist = false } = {}) {
      const name = typeof persist == "string" ? persist : "state";
      return makeState(initial, persist ? { load: () => this.storage.get(name, {}), save: (values) => this.storage.set(name, values) } : null);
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

  oc.sdk = { feature, emit, read, write, contexts, global };
  oc.extension = extension;
  oc.base = (tag = document.currentScript) => tag?.dataset?.ocBase ?? new URL("./", tag?.src || location.href).href;
  oc.on = (type, fn) => global.on(type, fn);

  const Socket = globalThis.WebSocket;
  globalThis.WebSocket = class extends Socket {
    constructor(...args) {
      super(...args);
      const address = String(args[0]);
      this.addEventListener("open", () => emit("connect", { address }), { once: true });
      this.addEventListener("close", (event) => emit("disconnect", { address, code: event.code, reason: event.reason }), { once: true });
    }
  };
})();
