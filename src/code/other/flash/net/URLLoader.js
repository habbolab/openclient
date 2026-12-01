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
  async load(e) {
    this.dispatchEvent(new FlashEvent(FlashEvent.OPEN));
    try {
      let t = new Headers();
      for (let c of e.requestHeaders) t.set(c.name, c.value);
      let r = { method: e.method, headers: t, credentials: e.manageCookies ? "include" : "same-origin" };
      if (e.method !== URLRequestMethod.GET && e.data != null) {
        if (typeof e.data == "string") {
          r.body = e.data;
        } else {
          if (e.data instanceof URLVariables) {
            r.body = e.data.toString();
          } else {
            r.body = JSON.stringify(e.data);
          }
        }
      }
      let a = e.method === URLRequestMethod.GET;
      let s = e.url;
      if (a && e.data != null) {
        let c = e.data instanceof URLVariables ? e.data.toString() : new URLSearchParams(e.data).toString();
        if (c.length > 0) {
          s += s.includes("?") ? `&${c}` : `?${c}`;
        }
      }
      let o = resolveHttpRequestUrl(s, a && !e.manageCookies);
      let d = await fetch(o, r);
      this.dispatchEvent(new HTTPStatusEvent(HTTPStatusEvent.HTTP_STATUS, false, false, d.status));
      this.dispatchEvent(new FlashProgressEvent(FlashProgressEvent.PROGRESS, false, false, 0, 0));
      this.data =
        this.dataFormat === "binary" ? ByteArray.wrapBytes(new Uint8Array(await d.arrayBuffer())) : await d.text();
      if (!d.ok) throw new IOErrorEvent(IOErrorEvent.IO_ERROR, false, false, `Failed to load ${o}: ${d.status}`);
      this.dispatchEvent(new FlashProgressEvent(FlashProgressEvent.PROGRESS, false, false, 1, 1));
      this.dispatchEvent(new FlashEvent(FlashEvent.COMPLETE));
    } catch (t) {
      let r =
        t instanceof IOErrorEvent
          ? t
          : new IOErrorEvent(IOErrorEvent.IO_ERROR, false, false, t instanceof Error ? t.message : String(t));
      this.dispatchEvent(r);
      this.dispatchEvent(new FlashErrorEvent(FlashErrorEvent.ERROR, false, false, r.text));
    }
  }
};
