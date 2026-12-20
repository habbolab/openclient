var LoaderParserPriority;
var initLoaderParserPriority = __esm(() => {
  "use strict";

  LoaderParserPriority = ((priority) => {
    priority[(priority.Low = 0)] = "Low";
    priority[(priority.Normal = 1)] = "Normal";
    priority[(priority.High = 2)] = "High";
    return priority;
  })(LoaderParserPriority || {});
});
