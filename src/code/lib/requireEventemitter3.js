var requireEventemitter3 = __commonJS((unused, rVe) => {
  "use strict";

  var hasOwnProperty = Object.prototype.hasOwnProperty;
  var prefix = "~";
  function Events() {}
  __name(Events, "Events");
  if (Object.create) {
    Events.prototype = Object.create(null);
    if (!new Events().__proto__) {
      prefix = false;
    }
  }
  function EE(fn, context, once) {
    this.fn = fn;
    this.context = context;
    this.once = once || false;
  }
  __name(EE, "EE");
  function addListener(emitter, event, listener, context, once) {
    if (typeof listener != "function") throw new TypeError("The listener must be a function");
    var x0t = new EE(listener, context || emitter, once);
    var eventKey = prefix ? prefix + event : event;
    if (emitter._events[eventKey]) {
      if (emitter._events[eventKey].fn) {
        emitter._events[eventKey] = [emitter._events[eventKey], x0t];
      } else {
        emitter._events[eventKey].push(x0t);
      }
    } else {
      emitter._events[eventKey] = x0t;
      emitter._eventsCount++;
    }
    return emitter;
  }
  __name(addListener, "addListener");
  function clearEvent(emitter, event) {
    if (--emitter._eventsCount === 0) {
      emitter._events = new Events();
    } else {
      delete emitter._events[event];
    }
  }
  __name(clearEvent, "clearEvent");
  function EventEmitter() {
    this._events = new Events();
    this._eventsCount = 0;
  }
  __name(EventEmitter, "EventEmitter");
  EventEmitter.prototype.eventNames = __name(function () {
    var names = [];
    var events;
    var key;
    if (this._eventsCount === 0) return names;
    for (key in (events = this._events))
      if (hasOwnProperty.call(events, key)) {
        names.push(prefix ? key.slice(1) : key);
      }
    return Object.getOwnPropertySymbols ? names.concat(Object.getOwnPropertySymbols(events)) : names;
  }, "eventNames");
  EventEmitter.prototype.listeners = __name(function (event) {
    var eventKey = prefix ? prefix + event : event;
    var handlers = this._events[eventKey];
    if (!handlers) return [];
    if (handlers.fn) return [handlers.fn];
    for (var i = 0, length = handlers.length, fns = new Array(length); i < length; i++) fns[i] = handlers[i].fn;
    return fns;
  }, "listeners");
  EventEmitter.prototype.listenerCount = __name(function (event) {
    var eventKey = prefix ? prefix + event : event;
    var handlers = this._events[eventKey];
    return handlers ? (handlers.fn ? 1 : handlers.length) : 0;
  }, "listenerCount");
  EventEmitter.prototype.emit = __name(function (event, arg1, arg2, arg3, arg4, arg5) {
    var eventKey = prefix ? prefix + event : event;
    if (!this._events[eventKey]) return false;
    var listeners = this._events[eventKey];
    var length = arguments.length;
    var args;
    var index;
    if (listeners.fn) {
      switch ((listeners.once && this.removeListener(event, listeners.fn, void 0, true), length)) {
        case 1:
          listeners.fn.call(listeners.context);
          return true;
        case 2:
          listeners.fn.call(listeners.context, arg1);
          return true;
        case 3:
          listeners.fn.call(listeners.context, arg1, arg2);
          return true;
        case 4:
          listeners.fn.call(listeners.context, arg1, arg2, arg3);
          return true;
        case 5:
          listeners.fn.call(listeners.context, arg1, arg2, arg3, arg4);
          return true;
        case 6:
          listeners.fn.call(listeners.context, arg1, arg2, arg3, arg4, arg5);
          return true;
      }
      for (index = 1, args = new Array(length - 1); index < length; index++) args[index - 1] = arguments[index];
      listeners.fn.apply(listeners.context, args);
    } else {
      var listenerCount = listeners.length;
      var argIndex;
      for (index = 0; index < listenerCount; index++)
        switch ((listeners[index].once && this.removeListener(event, listeners[index].fn, void 0, true), length)) {
          case 1:
            listeners[index].fn.call(listeners[index].context);
            break;
          case 2:
            listeners[index].fn.call(listeners[index].context, arg1);
            break;
          case 3:
            listeners[index].fn.call(listeners[index].context, arg1, arg2);
            break;
          case 4:
            listeners[index].fn.call(listeners[index].context, arg1, arg2, arg3);
            break;
          default:
            if (!args)
              for (argIndex = 1, args = new Array(length - 1); argIndex < length; argIndex++)
                args[argIndex - 1] = arguments[argIndex];
            listeners[index].fn.apply(listeners[index].context, args);
        }
    }
    return true;
  }, "emit");
  EventEmitter.prototype.on = __name(function (event, listener, context) {
    return addListener(this, event, listener, context, false);
  }, "on");
  EventEmitter.prototype.once = __name(function (event, listener, context) {
    return addListener(this, event, listener, context, true);
  }, "once");
  EventEmitter.prototype.removeListener = __name(function (event, listener, context, once) {
    var eventKey = prefix ? prefix + event : event;
    if (!this._events[eventKey]) return this;
    if (!listener) {
      clearEvent(this, eventKey);
      return this;
    }
    var listeners = this._events[eventKey];
    if (listeners.fn) {
      if (listeners.fn === listener && (!once || listeners.once) && (!context || listeners.context === context)) {
        clearEvent(this, eventKey);
      }
    } else {
      for (var i = 0, remaining = [], length = listeners.length; i < length; i++)
        if (
          listeners[i].fn !== listener ||
          (once && !listeners[i].once) ||
          (context && listeners[i].context !== context)
        ) {
          remaining.push(listeners[i]);
        }
      if (remaining.length) {
        this._events[eventKey] = remaining.length === 1 ? remaining[0] : remaining;
      } else {
        clearEvent(this, eventKey);
      }
    }
    return this;
  }, "removeListener");
  EventEmitter.prototype.removeAllListeners = __name(function (event) {
    var eventKey;
    if (event) {
      eventKey = prefix ? prefix + event : event;
      if (this._events[eventKey]) {
        clearEvent(this, eventKey);
      }
    } else {
      this._events = new Events();
      this._eventsCount = 0;
    }
    return this;
  }, "removeAllListeners");
  EventEmitter.prototype.off = EventEmitter.prototype.removeListener;
  EventEmitter.prototype.addListener = EventEmitter.prototype.on;
  EventEmitter.prefixed = prefix;
  EventEmitter.EventEmitter = EventEmitter;
  if (typeof rVe < "u") {
    rVe.exports = EventEmitter;
  }
});
