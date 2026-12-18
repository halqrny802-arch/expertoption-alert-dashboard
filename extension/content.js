(() => {
  const threshold = 65;
  let previousSignal = null;
  let state = { call: null, put: null, signal: null, threshold };

  function readPercent(selector) {
    const text = document.querySelector(selector)?.textContent?.trim();
    if (!text) return null;

    const match = text.match(/(\d+(?:[.,]\d+)?)\s*%?/);
    if (!match) return null;

    const value = Number(match[1].replace(",", "."));
    return Number.isFinite(value) && value >= 0 && value <= 100
      ? value
      : null;
  }

  function update() {
    const call = readPercent(".tc-percents.call-percent");
    const put = readPercent(".tc-percents.put-percent");
    let signal = null;

    if (call !== null && put !== null) {
      if (call >= threshold && call > put) signal = "CALL";
      if (put >= threshold && put > call) signal = "PUT";
    }

    state = { call, put, signal, threshold, updatedAt: Date.now() };
    chrome.runtime.sendMessage(
      { type: "sentiment-state", state },
      () => void chrome.runtime.lastError
    );

    if (signal && signal !== previousSignal) {
      chrome.runtime.sendMessage({
        type: "sentiment-signal",
        direction: signal,
        percent: signal === "CALL" ? call : put
      });
    }

    previousSignal = signal;
  }

  chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
    if (message?.type === "get-sentiment-state") {
      sendResponse(state);
    }
  });

  update();
  window.setInterval(update, 1000);
})();
