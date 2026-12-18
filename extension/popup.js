const statusElement = document.querySelector("#status");
const callElement = document.querySelector("#call");
const putElement = document.querySelector("#put");
const signalElement = document.querySelector("#signal");

function showValue(value) {
  return value === null ? "—" : `${value}%`;
}

function refresh() {
  chrome.tabs.query({ active: true, currentWindow: true }, ([tab]) => {
    if (!tab?.id) {
      statusElement.textContent = "تعذر تحديد التبويب الحالي.";
      return;
    }

    chrome.tabs.sendMessage(tab.id, { type: "get-sentiment-state" }, (state) => {
      if (chrome.runtime.lastError || !state) {
        statusElement.textContent = "افتح صفحة ExpertOption المدعومة أولًا.";
        callElement.textContent = "—";
        putElement.textContent = "—";
        signalElement.textContent = "لا توجد قراءة";
        return;
      }

      callElement.textContent = showValue(state.call);
      putElement.textContent = showValue(state.put);

      if (state.call === null || state.put === null) {
        statusElement.textContent = "لم أجد نسب Call/Put في الصفحة.";
        signalElement.textContent = "تحقق من أن الصفحة محمّلة بالكامل.";
        return;
      }

      statusElement.textContent = `عتبة التنبيه التجريبية: ${state.threshold}%`;
      signalElement.textContent = state.signal
        ? `تنبيه ${state.signal} — راجع بنفسك قبل أي قرار`
        : "لا توجد إشارة حاليًا";
    });
  });
}

refresh();
window.setInterval(refresh, 1500);
