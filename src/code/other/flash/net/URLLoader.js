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
      for (let header of request.requestHeaders) headers.set(header.name, header.value);
      let fetchOptions = {
        method: request.method,
        headers,
        signal,
        credentials: request.manageCookies ? "include" : "same-origin",
      };
      if (request.method !== URLRequestMethod.GET && request.data != null) {
        if (typeof request.data == "string") {
          fetchOptions.body = request.data;
        } else {
          if (request.data instanceof URLVariables) {
            fetchOptions.body = request.data.toString();
          } else {
            fetchOptions.body = JSON.stringify(request.data);
          }
        }
      }
      let isGet = request.method === URLRequestMethod.GET;
      let url = request.url;
      if (isGet && request.data != null) {
        let queryString =
          request.data instanceof URLVariables ? request.data.toString() : new URLSearchParams(request.data).toString();
        if (queryString.length > 0) {
          url += url.includes("?") ? `&${queryString}` : `?${queryString}`;
        }
      }
      let resolvedUrl = resolveHttpRequestUrl(url, isGet && !request.manageCookies);
      let response = await fetch(resolvedUrl, fetchOptions);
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
      let errorEvent =
        error instanceof IOErrorEvent
          ? error
          : new IOErrorEvent(
              IOErrorEvent.IO_ERROR,
              false,
              false,
              error instanceof Error ? error.message : String(error),
            );
      this.dispatchEvent(errorEvent);
      this.dispatchEvent(new FlashErrorEvent(FlashErrorEvent.ERROR, false, false, errorEvent.text));
    }
  }
};
