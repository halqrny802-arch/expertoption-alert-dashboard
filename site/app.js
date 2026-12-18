const extensionIdInput = document.querySelector("#extension-id");
const connectButton = document.querySelector("#connect");
const statusElement = document.querySelector("#status");
const connectionIndicator = document.querySelector("#connection-indicator");
const callValue = document.querySelector("#call-value");
const putValue = document.querySelector("#put-value");
const signalElement = document.querySelector("#signal");

const savedId = localStorage.getItem("expertoption-alert-extension-id");
if (savedId) extensionIdInput.value = savedId;

let connected = false;

function setStatus(message, isConnected = false) {
  statusElement.textContent = message;
  connectionIndicator.classList.toggle("online", isConnected);
  connected = isConnected;
}

function setReadings(state) {
  callValue.textContent = state.call === null ? "—" : `${state.call}%`;
  putValue.textContent = state.put === null ? "—" : `${state.put}%`;

  if (state.call === null || state.put === null) {
    signalElement.textContent = "افتح صفحة ExpertOption وانتظر ظهور النسب.";
  } else if (state.signal) {
    signalElement.textContent = `تنبيه ${state.signal} تجريبي — راجع بنفسك`;
  } else {
    signalElement.textContent = "لا توجد إشارة عند العتبة الحالية.";
  }
}

function refresh() {
  const extensionId = extensionIdInput.value.trim();
  if (!extensionId) {
    setStatus("الصق معرّف الإضافة للاتصال.");
    return;
  }

  if (!globalThis.chrome?.runtime?.sendMessage) {
    setStatus("تعذر الاتصال بإضافة Chrome. تحقق من المتصفح ومعرّف الإضافة.");
    return;
  }

  try {
    chrome.runtime.sendMessage(extensionId, { type: "get-sentiment-state" }, (response) => {
      if (chrome.runtime.lastError) {
        setStatus("لم أستطع الوصول للإضافة. تحقق من المعرّف ومن تثبيت الإضافة.");
        return;
      }

      if (!response?.state) {
        setStatus("تم الاتصال؛ افتح صفحة ExpertOption المدعومة في تبويب آخر.", true);
        callValue.textContent = "—";
        putValue.textContent = "—";
        signalElement.textContent = "بانتظار قراءة الصفحة.";
        return;
      }

      setReadings(response.state);
      setStatus("متصل — القراءة محلية داخل متصفحك.", true);
    });
  } catch {
    setStatus("تعذر الاتصال. أعد التحقق من معرّف الإضافة.");
  }
}

connectButton.addEventListener("click", () => {
  const extensionId = extensionIdInput.value.trim();
  if (extensionId) {
    localStorage.setItem("expertoption-alert-extension-id", extensionId);
  }
  refresh();
});

window.setInterval(() => {
  if (connected) refresh();
}, 2000);
