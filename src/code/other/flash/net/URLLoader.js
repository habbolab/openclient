var URLLoader = class extends EventDispatcher {
  static {
    __name(this, "URLLoader");
  }
  data = null;
  dataFormat = URLLoaderDataFormat.TEXT;
  constructor(request) {
    super();
    if (request) {
      this.load(request);
    }
  }
  async load(request, signal) {
    this.dispatchEvent(new FlashEvent(FlashEvent.OPEN));
    try {
      signal?.throwIfAborted();
      let headers = new Headers();
      for (let f of request.requestHeaders) headers.set(f.name, f.value);
      let a = {
        method: request.method,
        headers,
        signal,
        credentials: request.manageCookies ? "include" : "same-origin",
      };
      if (request.method !== URLRequestMethod.GET && request.data != null) {
        if (typeof request.data == "string") {
          a.body = request.data;
        } else {
          if (request.data instanceof URLVariables) {
            a.body = request.data.toString();
          } else {
            a.body = JSON.stringify(request.data);
          }
        }
      }
      let isGet = request.method === URLRequestMethod.GET;
      let url = request.url;
      if (isGet && request.data != null) {
        let f =
          request.data instanceof URLVariables ? request.data.toString() : new URLSearchParams(request.data).toString();
        if (f.length > 0) {
          url += url.includes("?") ? `&${f}` : `?${f}`;
        }
      }
      let resolvedUrl = resolveHttpRequestUrl(url, isGet && !request.manageCookies);
      let response = await fetch(resolvedUrl, a);
      signal?.throwIfAborted();
      this.dispatchEvent(new HTTPStatusEvent(HTTPStatusEvent.HTTP_STATUS, false, false, response.status));
      this.dispatchEvent(new FlashProgressEvent(FlashProgressEvent.PROGRESS, false, false, 0, 0));
      this.data =
        this.dataFormat === "binary"
          ? ByteArray.wrapBytes(new Uint8Array(await response.arrayBuffer()))
          : await response.text();
      signal?.throwIfAborted();
      if (!response.ok)
        throw new IOErrorEvent(
          IOErrorEvent.IO_ERROR,
          false,
          false,
          `Failed to load ${resolvedUrl}: ${response.status}`,
        );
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
