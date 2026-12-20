var URLLoader = class extends EventDispatcher {
  static {
    __name(this, "URLLoader");
  }
  data = null;
  dataFormat = URLLoaderDataFormat.TEXT;
  constructor(e) {
    super();
    if (e) {
      this.load(e);
    }
  }
  async load(e, t) {
    this.dispatchEvent(new FlashEvent(FlashEvent.OPEN));
    try {
      t?.throwIfAborted();
      let headers = new Headers();
      for (let f of e.requestHeaders) headers.set(f.name, f.value);
      let a = { method: e.method, headers, signal: t, credentials: e.manageCookies ? "include" : "same-origin" };
      if (e.method !== URLRequestMethod.GET && e.data != null) {
        if (typeof e.data == "string") {
          a.body = e.data;
        } else {
          if (e.data instanceof URLVariables) {
            a.body = e.data.toString();
          } else {
            a.body = JSON.stringify(e.data);
          }
        }
      }
      let s = e.method === URLRequestMethod.GET;
      let o = e.url;
      if (s && e.data != null) {
        let f = e.data instanceof URLVariables ? e.data.toString() : new URLSearchParams(e.data).toString();
        if (f.length > 0) {
          o += o.includes("?") ? `&${f}` : `?${f}`;
        }
      }
      let d = resolveHttpRequestUrl(o, s && !e.manageCookies);
      let c = await fetch(d, a);
      t?.throwIfAborted();
      this.dispatchEvent(new HTTPStatusEvent(HTTPStatusEvent.HTTP_STATUS, false, false, c.status));
      this.dispatchEvent(new FlashProgressEvent(FlashProgressEvent.PROGRESS, false, false, 0, 0));
      this.data =
        this.dataFormat === "binary" ? ByteArray.wrapBytes(new Uint8Array(await c.arrayBuffer())) : await c.text();
      t?.throwIfAborted();
      if (!c.ok) throw new IOErrorEvent(IOErrorEvent.IO_ERROR, false, false, `Failed to load ${d}: ${c.status}`);
      this.dispatchEvent(new FlashProgressEvent(FlashProgressEvent.PROGRESS, false, false, 1, 1));
      this.dispatchEvent(new FlashEvent(FlashEvent.COMPLETE));
    } catch (error) {
      let a =
        error instanceof IOErrorEvent
          ? error
          : new IOErrorEvent(
              IOErrorEvent.IO_ERROR,
              false,
              false,
              error instanceof Error ? error.message : String(error),
            );
      this.dispatchEvent(a);
      this.dispatchEvent(new FlashErrorEvent(FlashErrorEvent.ERROR, false, false, a.text));
    }
  }
};
