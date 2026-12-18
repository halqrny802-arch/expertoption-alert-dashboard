const latestStates = new Map();

chrome.runtime.onMessage.addListener((message, sender) => {
  if (message?.type === "sentiment-state" && sender.tab?.id !== undefined) {
    latestStates.set(sender.tab.id, message.state);
    return;
  }

  if (message?.type === "sentiment-signal") {
    const direction = message.direction === "CALL" ? "Call" : "Put";
    chrome.notifications.create({
      type: "basic",
      iconUrl: "notification.svg",
      title: `ExpertOption: تنبيه ${direction}`,
      message: `قراءة ${direction} بلغت ${message.percent}%. تنبيه تجريبي فقط؛ لا ينفّذ صفقة.`,
      priority: 1
    });
  }
});

chrome.runtime.onMessageExternal.addListener((message, _sender, sendResponse) => {
  if (message?.type !== "get-sentiment-state") return;

  const freshest = [...latestStates.values()]
    .filter((state) => Date.now() - state.updatedAt < 10000)
    .sort((a, b) => b.updatedAt - a.updatedAt)[0];

  sendResponse({ state: freshest ?? null });
});
