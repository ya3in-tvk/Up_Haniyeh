const API_BASE = "https://haniyeh-api.ytavakoli2386.workers.dev";
const SESSION_KEY = "haniyehTelegramSession";
const IRAN_OFFSET = "+03:30";

const todayTaskList = document.getElementById("todayTaskList");
const futureTaskList = document.getElementById("futureTaskList");
const overdueTaskList = document.getElementById("overdueTaskList");
const completedTaskList = document.getElementById("completedTaskList");

const addTaskBtn = document.getElementById("addTaskBtn");
const taskModal = document.getElementById("taskModal");
const closeModal = document.getElementById("closeModal");
const taskForm = document.getElementById("taskForm");

const totalTasks = document.getElementById("totalTasks");
const completedTasks = document.getElementById("completedTasks");
const totalPoints = document.getElementById("totalPoints");

const taskTitle = document.getElementById("taskTitle");
const taskDescription = document.getElementById("taskDescription");
const taskDate = document.getElementById("taskDate");
const taskDifficulty = document.getElementById("taskDifficulty");
const pointsPreview = document.getElementById("pointsPreview");

const motivationMessage = document.getElementById("motivationMessage");
const feedbackMessage = document.getElementById("feedbackMessage");
const clearCompletedBtn = document.getElementById("clearCompletedBtn");

const telegramConnectBtn = document.getElementById("telegramConnectBtn");
const telegramStatus = document.getElementById("telegramStatus");

const reminderForm = document.getElementById("reminderForm");
const reminderId = document.getElementById("reminderId");
const reminderTitle = document.getElementById("reminderTitle");
const reminderMessage = document.getElementById("reminderMessage");
const reminderType = document.getElementById("reminderType");
const reminderDateTime = document.getElementById("reminderDateTime");
const reminderTime = document.getElementById("reminderTime");
const reminderOnceFields = document.getElementById("reminderOnceFields");
const reminderRecurringFields = document.getElementById(
  "reminderRecurringFields",
);
const reminderWeekdays = document.getElementById("reminderWeekdays");
const remindersList = document.getElementById("remindersList");
const cancelReminderEditBtn = document.getElementById("cancelReminderEditBtn");
const saveReminderBtn = document.getElementById("saveReminderBtn");

const taskReminderEnabled = document.getElementById("taskReminderEnabled");
const taskReminderFields = document.getElementById("taskReminderFields");
const taskReminderType = document.getElementById("taskReminderType");
const taskReminderDateTime = document.getElementById("taskReminderDateTime");
const taskReminderTime = document.getElementById("taskReminderTime");
const taskReminderOnceFields = document.getElementById(
  "taskReminderOnceFields",
);
const taskReminderRecurringFields = document.getElementById(
  "taskReminderRecurringFields",
);
const taskReminderWeekdays = document.getElementById("taskReminderWeekdays");

const points = {
  easy: 5,
  medium: 10,
  hard: 15,
};

const dailyMessages = [
  "هر موفقیت بزرگی با یک قدم کوچک شروع می‌شود. 🌱",
  "امروز فرصت تازه‌ای برای بهتر شدن داری.",
  "به خودت ایمان داشته باش؛ تو توانایی انجامش را داری.",
  "مهم نیست چقدر آهسته پیش می‌روی، مهم این است که متوقف نشوی.",
  "برای رسیدن به هدف‌هایت، فقط شروع کن!",
  "تو از چیزی که فکر می‌کنی قوی‌تری.",
  "هر تلاش کوچکی ارزشمند است.",
  "امروز می‌تواند بهترین روز برای شروع باشد.",
  "به جای نگرانی، یک قدم به جلو بردار.",
  "موفقیت نتیجه استمرار است، نه شانس.",
  "به خودت افتخار کن که هنوز در تلاش هستی.",
  "قرار نیست کامل باشی؛ فقط بهتر از دیروز باش.",
  "هر کاری که امروز انجام می‌دهی، آینده‌ات را می‌سازد.",
  "از سختی‌ها نترس؛ آن‌ها تو را قوی‌تر می‌کنند.",
  "تو برای رسیدن به آرزوهایت توانایی داری.",
  "یک قدم امروز، یک موفقیت فرداست.",
  "به مسیرت ادامه بده؛ نتیجه تلاش‌هایت ارزشمند است.",
  "امروز را با انگیزه شروع کن!",
  "هیچ تلاشی بی‌ارزش نیست.",
  "به جای بهانه، یک فرصت برای پیشرفت پیدا کن.",
  "تو مسئول ساختن آینده زیبای خودت هستی.",
  "هر روز فرصتی برای یادگیری و رشد است.",
  "با قدم‌های کوچک می‌توان به هدف‌های بزرگ رسید.",
  "به خودت زمان بده و ادامه بده.",
  "تسلیم نشدن خودش یک موفقیت بزرگ است.",
  "امروز برای خودت یک خاطره خوب بساز.",
  "توانایی‌های تو بیشتر از محدودیت‌هایت هستند.",
  "به جای مقایسه، روی پیشرفت خودت تمرکز کن.",
  "تو همین حالا هم در مسیر موفقیت هستی.",
  "بهترین زمان برای شروع، همین امروز است.",
];

let selectedGregorianDate = null;
let reminders = [];
let isConnecting = false;

let savedData = {};

try {
  savedData = JSON.parse(localStorage.getItem("haniyehData")) || {};
} catch (error) {
  savedData = {};
}

let tasks = Array.isArray(savedData.tasks) ? savedData.tasks : [];
let taskGroups = Array.isArray(savedData.taskGroups)
  ? savedData.taskGroups
  : [];
let expandedGroupIds = new Set(
  Array.isArray(savedData.expandedGroupIds) ? savedData.expandedGroupIds : [],
);
let taskGroupSelect = null;
let editingTaskId = null;
let score = Number(savedData.score) || 0;

// تبدیل ارقام فارسی و عربی به انگلیسی

function normalizeDigits(value) {
  const persianDigits = "۰۱۲۳۴۵۶۷۸۹";
  const arabicDigits = "٠١٢٣٤٥٦٧٨٩";

  return String(value)
    .replace(/[۰-۹]/g, (digit) => persianDigits.indexOf(digit))
    .replace(/[٠-٩]/g, (digit) => arabicDigits.indexOf(digit));
}

// ذخیره اطلاعات کارها

function saveData() {
  localStorage.setItem(
    "haniyehData",
    JSON.stringify({
      tasks: tasks,
      taskGroups: taskGroups,
      expandedGroupIds: Array.from(expandedGroupIds),
      score: score,
    }),
  );
}

// دریافت توکن اتصال تلگرام

function getSessionToken() {
  return localStorage.getItem(SESSION_KEY);
}

// درخواست به سرور

async function apiRequest(path, options = {}) {
  const headers = {
    ...(options.headers || {}),
  };

  if (getSessionToken()) {
    headers.Authorization = `Bearer ${getSessionToken()}`;
  }

  if (options.body) {
    headers["Content-Type"] = "application/json";
  }

  const response = await fetch(API_BASE + path, {
    ...options,
    headers,
  });

  const result = await response.json();

  if (!response.ok) {
    if (response.status === 401) {
      localStorage.removeItem(SESSION_KEY);
      updateTelegramStatus(false);
    }

    throw new Error(result.error || "ارتباط با سرور برقرار نشد.");
  }

  return result;
}

// تاریخ میلادی امروز

function getToday() {
  const date = new Date();

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

// تبدیل تاریخ میلادی به شمسی

function toPersianDate(dateString) {
  if (!dateString) return "";

  const parts = dateString.split("-").map(Number);

  if (parts.length !== 3 || parts.some(Number.isNaN)) {
    return "";
  }

  const date = new Date(parts[0], parts[1] - 1, parts[2], 12);

  return new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

// پیام روزانه

function getDailyMessage() {
  const today = getToday();
  const parts = today.split("-").map(Number);

  const dateNumber = Date.UTC(parts[0], parts[1] - 1, parts[2]);
  const startNumber = Date.UTC(2026, 0, 1);

  const dayNumber = Math.floor((dateNumber - startNumber) / 86400000);

  const index =
    ((dayNumber % dailyMessages.length) + dailyMessages.length) %
    dailyMessages.length;

  return dailyMessages[index];
}

function showDailyMessage() {
  motivationMessage.textContent = getDailyMessage();
}

function showFeedback(message) {
  feedbackMessage.textContent = message;
}

// تاریخ و ساعت تهران برای ورودی datetime-local

function iranDateTimeToISO(value) {
  if (!value) return null;

  const normalized = normalizeDigits(value);

  const date = new Date(`${normalized}:00${IRAN_OFFSET}`);

  if (Number.isNaN(date.getTime())) return null;

  return date.toISOString();
}

function isoToIranDateTime(value) {
  if (!value) return "";

  const date = new Date(Number(value) * 1000);

  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Tehran",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);

  const data = {};

  parts.forEach((part) => {
    data[part.type] = part.value;
  });

  return `${data.year}-${data.month}-${data.day}T${data.hour}:${data.minute}`;
}

function formatIranTimestamp(timestamp) {
  if (!timestamp) return "نامشخص";

  const date = new Date(Number(timestamp) * 1000);

  return new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
    timeZone: "Asia/Tehran",
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(date);
}

// دریافت روزهای انتخاب‌شده

function getSelectedWeekdays(container) {
  return Array.from(
    container.querySelectorAll('input[type="checkbox"]:checked'),
  ).map((input) => Number(input.value));
}

function setSelectedWeekdays(container, days) {
  const selected = days.map(Number);

  container.querySelectorAll('input[type="checkbox"]').forEach((input) => {
    input.checked = selected.includes(Number(input.value));
  });
}

// نمایش فیلدهای زمان‌بندی یادآور

function updateReminderFields(
  type,
  onceFields,
  recurringFields,
  weekdaysContainer,
) {
  onceFields.style.display = type === "once" ? "block" : "none";
  recurringFields.style.display = type === "once" ? "none" : "block";

  const weekdays = weekdaysContainer;

  weekdays.style.display = type === "weekly" ? "block" : "none";
}

reminderType.addEventListener("change", function () {
  updateReminderFields(
    reminderType.value,
    reminderOnceFields,
    reminderRecurringFields,
    reminderWeekdays,
  );
});

taskReminderType.addEventListener("change", function () {
  updateReminderFields(
    taskReminderType.value,
    taskReminderOnceFields,
    taskReminderRecurringFields,
    taskReminderWeekdays,
  );
});

taskReminderEnabled.addEventListener("change", function () {
  taskReminderFields.style.display = taskReminderEnabled.checked
    ? "block"
    : "none";
});

// دریافت اطلاعات زمان‌بندی یادآور

function getReminderData(type, dateInput, timeInput, weekdaysContainer) {
  if (type === "once") {
    const scheduledAt = iranDateTimeToISO(dateInput.value);

    if (!scheduledAt) {
      throw new Error("لطفاً تاریخ و ساعت یادآور را انتخاب کن.");
    }

    if (new Date(scheduledAt).getTime() <= Date.now()) {
      throw new Error("زمان یادآور باید در آینده باشد.");
    }

    return {
      schedule_type: "once",
      scheduled_at: scheduledAt,
      time_of_day: null,
      weekdays: [],
    };
  }

  const time = normalizeDigits(timeInput.value);

  if (!time) {
    throw new Error("لطفاً ساعت یادآور را مشخص کن.");
  }

  let weekdays = [];

  if (type === "weekly") {
    weekdays = getSelectedWeekdays(weekdaysContainer);

    if (weekdays.length === 0) {
      throw new Error("حداقل یک روز از هفته را انتخاب کن.");
    }
  }

  return {
    schedule_type: type,
    scheduled_at: null,
    time_of_day: time,
    weekdays: weekdays,
  };
}

// ساخت یادآور در سرور

async function createServerReminder(data) {
  return apiRequest("/api/reminders", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

// دریافت یادآورها

async function loadReminders() {
  if (!getSessionToken()) {
    reminders = [];
    renderReminders();
    return;
  }

  try {
    const result = await apiRequest("/api/reminders");

    reminders = result.reminders || [];

    renderReminders();
  } catch (error) {
    reminders = [];
    renderReminders();

    if (getSessionToken()) {
      alert("دریافت یادآورها ناموفق بود: " + error.message);
    }
  }
}

// وضعیت اتصال تلگرام

function updateTelegramStatus(connected) {
  if (connected) {
    telegramStatus.textContent = "حساب تلگرام شما به حانیه متصل است. ✅";
    telegramConnectBtn.textContent = "اتصال مجدد تلگرام";
  } else {
    telegramStatus.textContent = "حساب تلگرام هنوز متصل نشده است.";
    telegramConnectBtn.textContent = "اتصال تلگرام";
  }
}

// اتصال تلگرام

telegramConnectBtn.addEventListener("click", async function () {
  if (isConnecting) return;

  if (getSessionToken()) {
    const reconnect = confirm(
      "حساب تلگرام شما قبلاً متصل شده است. می‌خواهی دوباره متصل شوی؟",
    );

    if (!reconnect) return;
  }

  isConnecting = true;
  telegramConnectBtn.disabled = true;
  telegramStatus.textContent = "در حال ساخت لینک اتصال...";

  // باز کردن پنجره در همان لحظه کلیک برای جلوگیری از مسدود شدن popup
  const telegramWindow = window.open("about:blank", "_blank");

  try {
    const result = await fetch(API_BASE + "/api/link/start", {
      method: "POST",
    });

    const data = await result.json();

    if (!result.ok || !data.link || !data.token) {
      throw new Error(data.error || "ساخت لینک اتصال ناموفق بود.");
    }

    if (telegramWindow) {
      telegramWindow.location.href = data.link;
    } else {
      window.location.href = data.link;
      return;
    }

    telegramStatus.textContent =
      "لینک تلگرام باز شد. در ربات روی Start بزن و منتظر بمان...";

    const startedAt = Date.now();

    while (Date.now() - startedAt < 10 * 60 * 1000) {
      await new Promise((resolve) => setTimeout(resolve, 2000));

      const response = await fetch(
        API_BASE + "/api/link/status?token=" + encodeURIComponent(data.token),
      );

      const status = await response.json();

      if (status.linked && status.session_token) {
        localStorage.setItem(SESSION_KEY, status.session_token);

        updateTelegramStatus(true);

        telegramStatus.textContent = "حساب تلگرام با موفقیت متصل شد. 🌱";

        await loadReminders();

        alert("اتصال تلگرام با موفقیت انجام شد! 🎉");

        return;
      }
    }

    telegramStatus.textContent =
      "زمان اتصال تمام شد. دوباره روی دکمه اتصال تلگرام بزن.";

    if (telegramWindow && !telegramWindow.closed) {
      telegramWindow.close();
    }
  } catch (error) {
    telegramStatus.textContent = "خطا در اتصال: " + error.message;

    if (telegramWindow && !telegramWindow.closed) {
      telegramWindow.close();
    }

    alert("اتصال تلگرام ناموفق بود: " + error.message);
  } finally {
    isConnecting = false;
    telegramConnectBtn.disabled = false;
  }
});

// بررسی اتصال قبلی

async function initializeTelegram() {
  if (!getSessionToken()) {
    updateTelegramStatus(false);
    return;
  }

  try {
    const result = await apiRequest("/api/reminders");

    reminders = result.reminders || [];

    updateTelegramStatus(true);
    renderReminders();
  } catch (error) {
    updateTelegramStatus(false);
  }
}

// ثبت یا ویرایش یادآور مستقل

reminderForm.addEventListener("submit", async function (event) {
  event.preventDefault();

  if (!getSessionToken()) {
    alert("ابتدا حساب تلگرامت رو به حانیه متصل کن.");
    return;
  }

  try {
    const type = reminderType.value;

    const schedule = getReminderData(
      type,
      reminderDateTime,
      reminderTime,
      reminderWeekdays,
    );

    const data = {
      title: reminderTitle.value.trim(),
      message: reminderMessage.value.trim(),
      ...schedule,
    };

    if (!data.title) {
      alert("عنوان یادآور را وارد کن.");
      return;
    }

    saveReminderBtn.disabled = true;

    if (reminderId.value) {
      await apiRequest(
        "/api/reminders/" + encodeURIComponent(reminderId.value),
        {
          method: "PUT",
          body: JSON.stringify(data),
        },
      );

      alert("یادآور با موفقیت ویرایش شد. ✅");
    } else {
      await createServerReminder(data);

      alert("یادآور با موفقیت ثبت شد. 🔔");
    }

    resetReminderForm();
    await loadReminders();
  } catch (error) {
    alert(error.message);
  } finally {
    saveReminderBtn.disabled = false;
  }
});

// بازنشانی فرم یادآور

function resetReminderForm() {
  reminderForm.reset();

  reminderId.value = "";
  reminderType.value = "once";

  setSelectedWeekdays(reminderWeekdays, []);

  reminderOnceFields.style.display = "block";
  reminderRecurringFields.style.display = "none";
  reminderWeekdays.style.display = "none";

  saveReminderBtn.textContent = "ثبت یادآور";
  cancelReminderEditBtn.style.display = "none";
}

// لغو ویرایش

cancelReminderEditBtn.addEventListener("click", resetReminderForm);

// نمایش یادآورها

function renderReminders() {
  remindersList.innerHTML = "";

  if (!getSessionToken()) {
    remindersList.innerHTML =
      '<p class="empty-message">برای مشاهده یادآورها ابتدا تلگرام را متصل کن.</p>';
    return;
  }

  if (reminders.length === 0) {
    remindersList.innerHTML =
      '<p class="empty-message">هنوز یادآوری ثبت نشده است.</p>';
    return;
  }

  reminders.forEach((reminder) => {
    const item = document.createElement("div");
    item.className = "reminder-item";

    const header = document.createElement("div");
    header.className = "reminder-item-header";
    const title = document.createElement("h4");
    title.textContent = reminder.title;

    const schedule = document.createElement("p");
    if (reminder.schedule_type === "once") {
      schedule.textContent =
        "زمان یادآوری: " +
        formatIranTimestamp(
          Math.floor(new Date(reminder.scheduled_at).getTime() / 1000),
        );
    } else if (reminder.schedule_type === "daily") {
      schedule.textContent = "تکرار روزانه ساعت " + reminder.time_of_day;
    } else {
      const days = JSON.parse(reminder.weekdays || "[]");
      const names = {
        0: "یکشنبه",
        1: "دوشنبه",
        2: "سه‌شنبه",
        3: "چهارشنبه",
        4: "پنجشنبه",
        5: "جمعه",
        6: "شنبه",
      };
      schedule.textContent =
        "روزها: " +
        days.map((day) => names[day]).join("، ") +
        " | ساعت: " +
        reminder.time_of_day;
    }

    const toggleButton = document.createElement("button");
    toggleButton.type = "button";
    toggleButton.className = "reminder-details-toggle";
    toggleButton.setAttribute("aria-expanded", "false");
    toggleButton.innerHTML =
      '<span aria-hidden="true">⌄</span><span>جزئیات</span>';

    const details = document.createElement("div");
    details.className = "reminder-item-details";
    details.hidden = true;
    const message = document.createElement("p");
    message.textContent = reminder.message || "بدون توضیحات";
    const next = document.createElement("p");
    next.textContent =
      "ارسال بعدی: " + formatIranTimestamp(reminder.next_run_at);
    details.append(message, next);

    toggleButton.addEventListener("click", () => {
      const willExpand = details.hidden;
      details.hidden = !willExpand;
      toggleButton.setAttribute("aria-expanded", String(willExpand));
      toggleButton.querySelector("span").textContent = willExpand ? "⌃" : "⌄";
      toggleButton.querySelectorAll("span")[1].textContent = willExpand
        ? "بستن جزئیات"
        : "جزئیات";
      item.classList.toggle("is-expanded", willExpand);
    });
    header.append(title, toggleButton);

    const actions = document.createElement("div");
    actions.className = "reminder-actions";

    const editButton = document.createElement("button");
    editButton.className = "edit-reminder-btn";
    editButton.textContent = "ویرایش";

    editButton.addEventListener("click", function () {
      editReminder(reminder);
    });

    const deleteButton = document.createElement("button");
    deleteButton.className = "delete-reminder-btn";
    deleteButton.textContent = "حذف";

    deleteButton.addEventListener("click", async function () {
      if (!confirm("این یادآور حذف شود؟")) return;

      try {
        await apiRequest("/api/reminders/" + encodeURIComponent(reminder.id), {
          method: "DELETE",
        });

        await loadReminders();
      } catch (error) {
        alert(error.message);
      }
    });

    actions.append(editButton, deleteButton);
    details.appendChild(actions);
    item.append(header, schedule, details);
    remindersList.appendChild(item);
  });
}

// ویرایش یادآور

function editReminder(reminder) {
  reminderId.value = reminder.id;
  reminderTitle.value = reminder.title;
  reminderMessage.value = reminder.message || "";
  reminderType.value = reminder.schedule_type;

  setSelectedWeekdays(reminderWeekdays, JSON.parse(reminder.weekdays || "[]"));

  if (reminder.schedule_type === "once") {
    reminderDateTime.value = isoToIranDateTime(
      Math.floor(new Date(reminder.scheduled_at).getTime() / 1000),
    );

    reminderOnceFields.style.display = "block";
    reminderRecurringFields.style.display = "none";
  } else {
    reminderTime.value = reminder.time_of_day || "";

    reminderOnceFields.style.display = "none";
    reminderRecurringFields.style.display = "block";

    reminderWeekdays.style.display =
      reminder.schedule_type === "weekly" ? "block" : "none";
  }

  saveReminderBtn.textContent = "ذخیره تغییرات";
  cancelReminderEditBtn.style.display = "inline-block";

  reminderForm.scrollIntoView({
    behavior: "smooth",
    block: "center",
  });
}

// ساخت یادآور وابسته به کار

async function createTaskReminder(task) {
  const type = taskReminderType.value;

  const schedule = getReminderData(
    type,
    taskReminderDateTime,
    taskReminderTime,
    taskReminderWeekdays,
  );

  await createServerReminder({
    title: task.title,
    message: task.description || "زمان انجام این کار رسیده است.",
    task_id: String(task.id),
    ...schedule,
  });
}

// راه‌اندازی تقویم شمسی

function initializeDatepicker() {
  if (
    !window.jQuery ||
    !window.persianDate ||
    !window.jQuery.fn.persianDatepicker
  ) {
    alert(
      "تقویم شمسی بارگذاری نشد. اتصال اینترنت را بررسی و صفحه را دوباره بارگذاری کن.",
    );
    return;
  }

  $("#taskDate").persianDatepicker({
    format: "YYYY/MM/DD",
    initialValue: false,
    autoClose: true,
    observer: true,

    calendar: {
      persian: {
        locale: "fa",
      },
    },

    toolbox: {
      calendarSwitch: {
        enabled: false,
      },
    },

    onSelect: function (unix) {
      const date = new persianDate(unix);

      selectedGregorianDate = normalizeDigits(
        date.toCalendar("gregorian").format("YYYY-MM-DD"),
      );
    },
  });
}

// شروع برنامه

initializeDatepicker();

// باز کردن پنجره افزودن کار

addTaskBtn.addEventListener("click", function () {
  editingTaskId = null;
  const modalHeading = taskModal.querySelector(".modal-content h2");
  if (modalHeading) modalHeading.textContent = "افزودن کار جدید";
  const submitButton = taskForm.querySelector('button[type="submit"]');
  if (submitButton) submitButton.textContent = "ثبت کار";
  taskForm.reset();
  updateTaskGroupSelect();

  selectedGregorianDate = null;
  taskDate.value = "";

  taskReminderEnabled.checked = false;
  taskReminderFields.style.display = "none";

  taskReminderType.value = "once";
  taskReminderDateTime.value = "";
  taskReminderTime.value = "";

  setSelectedWeekdays(taskReminderWeekdays, []);

  taskReminderOnceFields.style.display = "block";
  taskReminderRecurringFields.style.display = "none";
  taskReminderWeekdays.style.display = "none";

  taskModal.style.display = "flex";

  pointsPreview.textContent = "امتیاز این کار: ۵";

  taskTitle.focus();
});

// بستن پنجره

function closeTaskModal() {
  taskModal.style.display = "none";
  editingTaskId = null;
  const modalHeading = taskModal.querySelector(".modal-content h2");
  if (modalHeading) modalHeading.textContent = "افزودن کار جدید";
  const submitButton = taskForm.querySelector('button[type="submit"]');
  if (submitButton) submitButton.textContent = "ثبت کار";

  taskForm.reset();
  selectedGregorianDate = null;

  taskReminderEnabled.checked = false;
  taskReminderFields.style.display = "none";

  pointsPreview.textContent = "امتیاز این کار: ۵";
}

closeModal.addEventListener("click", closeTaskModal);

// بستن پنجره با کلیک بیرون

window.addEventListener("click", function (event) {
  if (event.target === taskModal) {
    closeTaskModal();
  }
});

// تغییر امتیاز

taskDifficulty.addEventListener("change", function () {
  pointsPreview.textContent = `امتیاز این کار: ${points[taskDifficulty.value]}`;
});

// سازگاری دکمه «ثبت کار» با فرم
// اگر دکمه در HTML نوع submit نداشته باشد، کلیک آن فرم را ارسال نمی‌کند.
const taskSubmitButton = Array.from(
  document.querySelectorAll("#taskModal button, #taskModal input"),
).find((button) => /ثبت\s*کار/.test(button.textContent || button.value || ""));

if (taskSubmitButton) {
  taskSubmitButton.type = "submit";
  if (!taskSubmitButton.form && taskForm.id) {
    taskSubmitButton.setAttribute("form", taskForm.id);
  }
}

// ثبت کار جدید

taskForm.addEventListener("submit", async function (event) {
  event.preventDefault();

  const title = taskTitle.value.trim();
  const description = taskDescription.value.trim();
  const difficulty = taskDifficulty.value;
  const existingTask =
    editingTaskId == null
      ? null
      : tasks.find((item) => String(item.id) === String(editingTaskId));

  if (
    !title ||
    !taskDate.value ||
    !selectedGregorianDate ||
    !points[difficulty]
  ) {
    alert("لطفاً اطلاعات کار را کامل وارد کن و تاریخ را از تقویم انتخاب کن.");
    return;
  }

  const gregorianDate = selectedGregorianDate;
  if (
    gregorianDate < getToday() &&
    (!existingTask || gregorianDate !== existingTask.date)
  ) {
    alert("تاریخ جدید کار نمی‌تواند در گذشته باشد.");
    return;
  }

  if (taskReminderEnabled.checked && !getSessionToken()) {
    alert("برای ثبت یادآور، ابتدا تلگرام را به حانیه متصل کن.");
    return;
  }

  const submitButton =
    event.submitter || taskForm.querySelector('button[type="submit"]');
  if (submitButton) submitButton.disabled = true;

  try {
    if (existingTask) {
      const oldPoints =
        Number(existingTask.points) || points[existingTask.difficulty] || 0;
      existingTask.title = title;
      existingTask.description = description;
      existingTask.date = gregorianDate;
      existingTask.difficulty = difficulty;
      existingTask.points = points[difficulty];
      existingTask.groupId = taskGroupSelect
        ? taskGroupSelect.value || null
        : null;
      if (existingTask.completed) score += existingTask.points - oldPoints;

      saveData();
      renderTasks();
      showFeedback("تغییرات کار ذخیره شد. ✅");
      closeTaskModal();
      return;
    }

    const newTask = {
      id: Date.now(),
      title,
      description,
      date: gregorianDate,
      difficulty,
      points: points[difficulty],
      completed: false,
      completedDate: null,
      groupId: taskGroupSelect ? taskGroupSelect.value || null : null,
    };
    tasks.push(newTask);
    saveData();
    renderTasks();

    if (taskReminderEnabled.checked) {
      try {
        await createTaskReminder(newTask);
        await loadReminders();
        showFeedback("✨ کار و یادآورش با موفقیت ثبت شدند!");
      } catch (error) {
        alert("کار ثبت شد، اما ساخت یادآورش موفق نبود:\n" + error.message);
        showFeedback("کار جدیدت ثبت شد؛ اما یادآورش نیاز به بررسی دارد.");
      }
    } else {
      showFeedback("✨ یک کار جدید ثبت کردی؛ شروع خوبی داشته باش!");
    }
    closeTaskModal();
  } catch (error) {
    alert("ذخیره کار ناموفق بود: " + error.message);
  } finally {
    if (submitButton) submitButton.disabled = false;
  }
});

// ویرایش کارهای قبلی؛ امکان تغییر گروه از همین فرم وجود دارد.
function editTask(taskId) {
  const task = tasks.find((item) => String(item.id) === String(taskId));
  if (!task) return;

  editingTaskId = task.id;
  taskForm.reset();
  updateTaskGroupSelect();
  taskTitle.value = task.title || "";
  taskDescription.value = task.description || "";
  taskDifficulty.value = task.difficulty || "easy";
  selectedGregorianDate = task.date || null;
  taskDate.value = task.date ? toPersianDate(task.date) : "";
  if (taskGroupSelect)
    taskGroupSelect.value = task.groupId == null ? "" : String(task.groupId);

  // یادآورهای مستقل در بخش یادآورها ویرایش می‌شوند؛ هنگام ویرایش کار، یادآور تکراری نساز.
  taskReminderEnabled.checked = false;
  taskReminderFields.style.display = "none";
  taskReminderType.value = "once";
  taskReminderDateTime.value = "";
  taskReminderTime.value = "";
  setSelectedWeekdays(taskReminderWeekdays, []);
  taskReminderOnceFields.style.display = "block";
  taskReminderRecurringFields.style.display = "none";
  taskReminderWeekdays.style.display = "none";

  pointsPreview.textContent = `امتیاز این کار: ${points[taskDifficulty.value]}`;
  const modalHeading = taskModal.querySelector(".modal-content h2");
  if (modalHeading) modalHeading.textContent = "ویرایش کار";
  const submitButton = taskForm.querySelector('button[type="submit"]');
  if (submitButton) submitButton.textContent = "ذخیره تغییرات";
  taskModal.style.display = "flex";
  taskTitle.focus();
}

// حذف یادآورهای وابسته به یک کار

async function deleteTaskReminders(taskId) {
  if (!getSessionToken()) return;

  await apiRequest(
    "/api/reminders/task/" + encodeURIComponent(String(taskId)),
    { method: "DELETE" },
  );
}

// تکمیل کار

function completeTask(id) {
  const task = tasks.find((item) => item.id === id);

  if (!task || task.completed) return;

  task.completed = true;
  task.completedDate = getToday();

  score += task.points;

  saveData();
  renderTasks();

  const todayTasks = tasks.filter((item) => item.date === getToday());

  const allCompleted =
    todayTasks.length > 0 && todayTasks.every((item) => item.completed);

  if (allCompleted) {
    showFeedback("🏆 فوق‌العاده‌ای! تمام کارهای امروزت رو انجام دادی!");
  } else {
    showFeedback(
      `🎉 آفرین! ${task.points} امتیاز گرفتی. به همین قدرت ادامه بده!`,
    );
  }
}

// حذف کار

async function deleteTask(id) {
  if (!confirm("آیا از حذف این کار مطمئنی؟")) return;

  try {
    await deleteTaskReminders(id);

    tasks = tasks.filter((item) => item.id !== id);

    saveData();
    renderTasks();

    await loadReminders();
  } catch (error) {
    alert(
      "حذف کار انجام نشد. ابتدا اتصال تلگرام را بررسی کن:\n" + error.message,
    );
  }
}

// پاک کردن کارهای انجام‌شده

clearCompletedBtn.addEventListener("click", async function () {
  if (!confirm("تمام کارهای انجام‌شده حذف شوند؟ امتیازها حفظ می‌شوند.")) {
    return;
  }

  const completed = tasks.filter((item) => item.completed);

  try {
    // ابتدا یادآورهای تمام کارهای انجام‌شده حذف می‌شوند
    await Promise.all(completed.map((task) => deleteTaskReminders(task.id)));

    tasks = tasks.filter((item) => !item.completed);

    saveData();
    renderTasks();

    await loadReminders();
  } catch (error) {
    alert(
      "پاک کردن کارها انجام نشد. اتصال تلگرام را بررسی کن:\n" + error.message,
    );
  }
});

// ساخت نمایش فشرده و بازشوندهٔ یک کار
function createTaskElement(task) {
  const item = document.createElement("article");
  item.className = "task-item task-item-compact";
  if (task.completed) item.classList.add("completed");

  const main = document.createElement("div");
  main.className = "task-item-main";

  const heading = document.createElement("div");
  heading.className = "task-item-heading";
  const title = document.createElement("h3");
  title.className = "task-item-title";
  title.textContent = task.title || "بدون عنوان";

  const summary = document.createElement("div");
  summary.className = "task-item-summary";

  // --- اصلاح ۳: برچسب «عقب افتاده» قرمز ---
  const status = document.createElement("span");
  const isOverdue =
    !task.completed && task.date && task.date < getToday();
  status.className = `task-status-pill ${
    task.completed
      ? "is-complete"
      : isOverdue
        ? "is-overdue"
        : "is-pending"
  }`;
  status.textContent = task.completed
    ? "انجام‌شده"
    : isOverdue
      ? "عقب افتاده"
      : "در انتظار";

  const date = document.createElement("span");
  date.className = "task-summary-date";
  date.textContent = task.completed
    ? `انجام: ${toPersianDate(task.completedDate)}`
    : `موعد: ${toPersianDate(task.date)}`;
  summary.append(status, date);
  heading.append(title, summary);

  const details = document.createElement("div");
  details.className = "task-item-details";
  details.hidden = true;
  const description = document.createElement("p");
  description.className = "task-description";
  description.textContent = task.description || "بدون توضیحات";
  const dateLabel = document.createElement("p");
  dateLabel.className = "date-label";
  dateLabel.textContent = task.completed
    ? `تاریخ انجام: ${toPersianDate(task.completedDate)}`
    : `تاریخ موعد: ${toPersianDate(task.date)}`;
  const difficultyNames = { easy: "آسان", medium: "متوسط", hard: "سخت" };
  const difficultyLabel = document.createElement("p");
  difficultyLabel.textContent = `سختی: ${difficultyNames[task.difficulty] || "نامشخص"} | امتیاز: ${task.points}`;
  details.append(description, dateLabel, difficultyLabel);

  const actions = document.createElement("div");
  actions.className = "task-actions";
  const toggleButton = document.createElement("button");
  toggleButton.type = "button";
  toggleButton.className = "task-details-toggle";
  toggleButton.setAttribute("aria-expanded", "false");
  toggleButton.innerHTML =
    '<span class="task-toggle-arrow" aria-hidden="true">⌄</span><span class="task-toggle-label">جزئیات</span>';
  toggleButton.addEventListener("click", () => {
    const expanded = !details.hidden;
    details.hidden = expanded;
    toggleButton.setAttribute("aria-expanded", String(!expanded));
    toggleButton.querySelector(".task-toggle-arrow").textContent = expanded
      ? "⌄"
      : "⌃";
    toggleButton.querySelector(".task-toggle-label").textContent = expanded
      ? "جزئیات"
      : "بستن جزئیات";
    item.classList.toggle("is-expanded", !expanded);
  });
  actions.appendChild(toggleButton);

  if (!task.completed) {
    const completeButton = document.createElement("button");
    completeButton.className = "complete-btn";
    completeButton.textContent = "انجام شد";
    completeButton.addEventListener("click", () => completeTask(task.id));
    actions.appendChild(completeButton);
  }

  const editButton = document.createElement("button");
  editButton.type = "button";
  editButton.className = "edit-task-btn";
  editButton.textContent = "ویرایش";
  editButton.addEventListener("click", () => editTask(task.id));
  actions.appendChild(editButton);

  const deleteButton = document.createElement("button");
  deleteButton.className = "delete-btn";
  deleteButton.textContent = "حذف";
  deleteButton.addEventListener("click", () => deleteTask(task.id));
  actions.appendChild(deleteButton);

  main.append(heading, details);
  item.append(main, actions);
  return item;
}

// ==============================
// گروه‌بندی کارها در بخش «کارهای من»
// ==============================

let taskGroupsBoard = null;

function updateTaskGroupSelect() {
  if (!taskGroupSelect) return;

  const previousValue = taskGroupSelect.value;
  taskGroupSelect.innerHTML = "";

  if (taskGroups.length === 0) {
    const option = document.createElement("option");
    option.value = "";
    option.textContent = "بدون گروه (می‌توانی ابتدا یک گروه بسازی)";
    taskGroupSelect.appendChild(option);
    return;
  }

  taskGroups.forEach((group) => {
    const option = document.createElement("option");
    option.value = String(group.id);
    option.textContent = group.name;
    taskGroupSelect.appendChild(option);
  });

  const ungroupedOption = document.createElement("option");
  ungroupedOption.value = "";
  ungroupedOption.textContent = "بدون گروه";
  taskGroupSelect.appendChild(ungroupedOption);

  if (taskGroups.some((group) => String(group.id) === previousValue)) {
    taskGroupSelect.value = previousValue;
  } else {
    taskGroupSelect.value = String(taskGroups[0].id);
  }
}

function createTaskGroup(name) {
  const normalizedName = name.trim();

  if (!normalizedName) {
    alert("لطفاً نام گروه را وارد کن.");
    return false;
  }

  const duplicate = taskGroups.some(
    (group) =>
      group.name.trim().toLocaleLowerCase() ===
      normalizedName.toLocaleLowerCase(),
  );

  if (duplicate) {
    alert("گروهی با این نام از قبل وجود دارد.");
    return false;
  }

  taskGroups.push({
    id: `group-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    name: normalizedName,
  });

  saveData();
  renderTasks();
  updateTaskGroupSelect();
  return true;
}

function renameTaskGroup(groupId) {
  const group = taskGroups.find((item) => String(item.id) === String(groupId));
  if (!group) return;

  const nextName = prompt("نام جدید گروه را وارد کن:", group.name);
  if (nextName === null) return;

  const normalizedName = nextName.trim();
  if (!normalizedName) {
    alert("نام گروه نمی‌تواند خالی باشد.");
    return;
  }

  const duplicate = taskGroups.some(
    (item) =>
      String(item.id) !== String(groupId) &&
      item.name.trim().toLocaleLowerCase() ===
        normalizedName.toLocaleLowerCase(),
  );

  if (duplicate) {
    alert("گروهی با این نام از قبل وجود دارد.");
    return;
  }

  group.name = normalizedName;
  saveData();
  renderTasks();
  updateTaskGroupSelect();
}

function deleteTaskGroup(groupId) {
  const group = taskGroups.find((item) => String(item.id) === String(groupId));
  if (!group) return;

  const relatedTasks = tasks.filter(
    (task) => String(task.groupId || "") === String(groupId),
  );
  const warning = relatedTasks.length
    ? `\n\n${relatedTasks.length} کار این گروه به «بدون گروه» منتقل می‌شود. خود کارها حذف نمی‌شوند.`
    : "";

  if (!confirm(`گروه «${group.name}» حذف شود؟${warning}`)) return;

  tasks.forEach((task) => {
    if (String(task.groupId || "") === String(groupId)) {
      task.groupId = null;
    }
  });

  taskGroups = taskGroups.filter((item) => String(item.id) !== String(groupId));
  expandedGroupIds.delete(String(groupId));
  saveData();
  renderTasks();
  updateTaskGroupSelect();
}

function initializeTaskGroupsUI() {
  const tasksSection = document.querySelector(".tasks-section");
  if (!tasksSection) return;

  const tasksSectionBody = tasksSection.querySelector("#tasksSectionBody");
  if (!tasksSectionBody) return;

  tasksSectionBody.querySelectorAll(".task-category").forEach((category) => {
    category.style.display = "none";
  });

  taskGroupsBoard = document.createElement("div");
  taskGroupsBoard.id = "taskGroupsBoard";
  taskGroupsBoard.className = "task-groups-board";
  tasksSectionBody.insertBefore(taskGroupsBoard, tasksSectionBody.firstChild);

  const groupToolbar = document.createElement("div");
  groupToolbar.className = "task-groups-toolbar";

  const toolbarCopy = document.createElement("div");
  toolbarCopy.className = "task-groups-toolbar-copy";
  const toolbarTitle = document.createElement("h3");
  toolbarTitle.textContent = "گروه‌بندی کارها";
  const toolbarDescription = document.createElement("p");
  toolbarDescription.textContent =
    "ابتدا گروه‌ها را بساز؛ بعد هر کار را در گروه مربوط به خودش ثبت کن.";
  toolbarCopy.append(toolbarTitle, toolbarDescription);

  const groupCreateForm = document.createElement("form");
  groupCreateForm.className = "task-group-create-form";
  groupCreateForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const input = groupCreateForm.querySelector("input");
    if (createTaskGroup(input.value)) input.value = "";
  });

  const groupNameInput = document.createElement("input");
  groupNameInput.type = "text";
  groupNameInput.maxLength = 100;
  groupNameInput.placeholder = "مثلاً: ساختمان داده و الگوریتم";
  groupNameInput.setAttribute("aria-label", "نام گروه جدید");

  const addGroupButton = document.createElement("button");
  addGroupButton.type = "submit";
  addGroupButton.className = "primary-btn";
  addGroupButton.textContent = "+ افزودن گروه";

  groupCreateForm.append(groupNameInput, addGroupButton);
  groupToolbar.append(toolbarCopy, groupCreateForm);

  const finder = document.createElement("div");
  finder.className = "task-finder";
  const searchInput = document.createElement("input");
  searchInput.type = "search";
  searchInput.id = "taskSearchInput";
  searchInput.placeholder = "جست‌وجو در عنوان یا توضیحات کارها…";
  searchInput.setAttribute("aria-label", "جست‌وجوی کارها");
  const statusFilter = document.createElement("select");
  statusFilter.id = "taskStatusFilter";
  statusFilter.setAttribute("aria-label", "فیلتر وضعیت کارها");
  [
    ["all", "همهٔ کارها"],
    ["pending", "انجام‌نشده‌ها"],
    ["completed", "انجام‌شده‌ها"],
  ].forEach(([value, label]) => {
    const option = document.createElement("option");
    option.value = value;
    option.textContent = label;
    statusFilter.appendChild(option);
  });
  const expandAllButton = document.createElement("button");
  expandAllButton.type = "button";
  expandAllButton.className = "task-view-btn";
  expandAllButton.textContent = "بازکردن جزئیات همه";
  expandAllButton.addEventListener("click", () => {
    taskGroupsBoard
      .querySelectorAll(".task-item-details")
      .forEach((details) => {
        details.hidden = false;
      });
    taskGroupsBoard
      .querySelectorAll(".task-details-toggle")
      .forEach((button) => {
        button.setAttribute("aria-expanded", "true");
        button.querySelector(".task-toggle-arrow").textContent = "⌃";
        button.querySelector(".task-toggle-label").textContent = "بستن جزئیات";
        button.closest(".task-item")?.classList.add("is-expanded");
      });
  });
  const collapseAllButton = document.createElement("button");
  collapseAllButton.type = "button";
  collapseAllButton.className = "task-view-btn";
  collapseAllButton.textContent = "بستن جزئیات همه";
  collapseAllButton.addEventListener("click", () => {
    taskGroupsBoard
      .querySelectorAll(".task-item-details")
      .forEach((details) => {
        details.hidden = true;
      });
    taskGroupsBoard
      .querySelectorAll(".task-details-toggle")
      .forEach((button) => {
        button.setAttribute("aria-expanded", "false");
        button.querySelector(".task-toggle-arrow").textContent = "⌄";
        button.querySelector(".task-toggle-label").textContent = "جزئیات";
        button.closest(".task-item")?.classList.remove("is-expanded");
      });
  });
  const viewActions = document.createElement("div");
  viewActions.className = "task-view-actions";
  viewActions.append(expandAllButton, collapseAllButton);
  finder.append(searchInput, statusFilter, viewActions);
  searchInput.addEventListener("input", renderTasks);
  statusFilter.addEventListener("change", renderTasks);

  const groupList = document.createElement("div");
  groupList.className = "task-groups-list";

  taskGroupsBoard.append(groupToolbar, finder, groupList);

  taskGroupSelect = document.createElement("select");
  taskGroupSelect.id = "taskGroupSelect";
  taskGroupSelect.name = "taskGroupId";
  taskGroupSelect.setAttribute("aria-label", "گروه کار");

  const groupField = document.createElement("div");
  groupField.className = "task-group-select-wrap";
  const groupLabel = document.createElement("label");
  groupLabel.htmlFor = "taskGroupSelect";
  groupLabel.textContent = "گروه کار";
  const groupHint = document.createElement("p");
  groupHint.className = "task-group-select-hint";
  groupHint.textContent = "کار در گروه انتخاب‌شده نمایش داده می‌شود.";
  groupField.append(groupLabel, taskGroupSelect, groupHint);
  taskForm.insertBefore(groupField, taskForm.firstChild);

  updateTaskGroupSelect();
}

// --- اصلاح ۱: حفظ حالت باز/بسته گروه‌ها ---
function createTaskGroupCard(group, groupTasks, isUngrouped = false) {
  const card = document.createElement("section");
  card.className = "task-group-card";
  if (isUngrouped) card.classList.add("task-group-card-ungrouped");

  const groupKey = isUngrouped ? "__ungrouped__" : String(group.id);
  const isOpen = expandedGroupIds.has(groupKey);

  const header = document.createElement("div");
  header.className = "task-group-card-header";

  const titleArea = document.createElement("div");
  titleArea.className = "task-group-title-area";
  const title = document.createElement("h3");
  title.textContent = group.name;
  const completedCount = groupTasks.filter((task) => task.completed).length;
  const progress = document.createElement("p");
  progress.className = "task-group-progress";
  progress.textContent = `${groupTasks.length} کار · ${completedCount} انجام‌شده`;
  titleArea.append(title, progress);

  const actions = document.createElement("div");
  actions.className = "task-group-management-actions";

  const groupToggle = document.createElement("button");
  groupToggle.type = "button";
  groupToggle.className = "task-group-collapse-btn";
  groupToggle.setAttribute("aria-expanded", String(isOpen));
  groupToggle.innerHTML = isOpen
    ? '<span aria-hidden="true">⌃</span><span>بستن جزئیات</span>'
    : '<span aria-hidden="true">⌄</span><span>جزئیات</span>';

  if (!isUngrouped) {
    const renameButton = document.createElement("button");
    renameButton.type = "button";
    renameButton.className = "task-group-rename-btn";
    renameButton.textContent = "تغییر نام";
    renameButton.addEventListener("click", () => renameTaskGroup(group.id));

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "task-group-delete-btn";
    deleteButton.textContent = "حذف گروه";
    deleteButton.addEventListener("click", () => deleteTaskGroup(group.id));

    actions.append(renameButton, deleteButton);
  }
  actions.prepend(groupToggle);

  header.append(titleArea, actions);

  const taskList = document.createElement("div");
  taskList.className = "task-group-task-list";
  taskList.hidden = !isOpen;
  if (isOpen) card.classList.add("is-expanded");

  groupToggle.addEventListener("click", () => {
    const willExpand = taskList.hidden;
    taskList.hidden = !willExpand;
    if (willExpand) expandedGroupIds.add(groupKey);
    else expandedGroupIds.delete(groupKey);
    groupToggle.setAttribute("aria-expanded", String(willExpand));
    groupToggle.querySelector("span").textContent = willExpand ? "⌃" : "⌄";
    groupToggle.querySelectorAll("span")[1].textContent = willExpand
      ? "بستن جزئیات"
      : "جزئیات";
    card.classList.toggle("is-expanded", willExpand);
    saveData();
  });

  if (groupTasks.length === 0) {
    const empty = document.createElement("p");
    empty.className = "task-group-empty";
    empty.textContent =
      "هنوز کاری در این گروه ثبت نشده است. از دکمه «افزودن کار» برای ثبت کار استفاده کن.";
    taskList.appendChild(empty);
  } else {
    const orderedTasks = [
      ...groupTasks.filter((task) => !task.completed),
      ...groupTasks.filter((task) => task.completed),
    ];
    orderedTasks.forEach((task) =>
      taskList.appendChild(createTaskElement(task)),
    );
  }

  card.append(header, taskList);
  return card;
}

// نمایش دسته‌بندی‌شده کارها

function renderTasks() {
  todayTaskList.innerHTML = "";
  futureTaskList.innerHTML = "";
  overdueTaskList.innerHTML = "";
  completedTaskList.innerHTML = "";

  const today = getToday();

  const todayTasks = tasks.filter((task) => task.date === today);
  const completed = tasks.filter((task) => task.completed);

  totalTasks.textContent = todayTasks.filter((task) => !task.completed).length;

  completedTasks.textContent = tasks.filter((task) => !task.completed).length;

  totalPoints.textContent = score;

  if (taskGroupsBoard) {
    const groupList = taskGroupsBoard.querySelector(".task-groups-list");
    if (groupList) {
      groupList.innerHTML = "";
      const query = (document.getElementById("taskSearchInput")?.value || "")
        .trim()
        .toLocaleLowerCase();
      const statusFilter =
        document.getElementById("taskStatusFilter")?.value || "all";
      const visibleTasks = tasks.filter((task) => {
        const matchesText =
          !query ||
          `${task.title || ""} ${task.description || ""}`
            .toLocaleLowerCase()
            .includes(query);
        const matchesStatus =
          statusFilter === "all" ||
          (statusFilter === "completed" ? task.completed : !task.completed);
        return matchesText && matchesStatus;
      });

      taskGroups.forEach((group) => {
        const groupTasks = visibleTasks.filter(
          (task) => String(task.groupId || "") === String(group.id),
        );
        if (groupTasks.length || (!query && statusFilter === "all")) {
          groupList.appendChild(createTaskGroupCard(group, groupTasks));
        }
      });

      const knownGroupIds = new Set(
        taskGroups.map((group) => String(group.id)),
      );
      const ungroupedTasks = visibleTasks.filter(
        (task) => !task.groupId || !knownGroupIds.has(String(task.groupId)),
      );

      if (ungroupedTasks.length > 0 || taskGroups.length === 0) {
        groupList.appendChild(
          createTaskGroupCard(
            { id: null, name: "بدون گروه" },
            ungroupedTasks,
            true,
          ),
        );
      }

      if (taskGroups.length === 0 && ungroupedTasks.length === 0) {
        const empty = document.createElement("p");
        empty.className = "task-groups-empty-state";
        empty.textContent =
          query || statusFilter !== "all"
            ? "کاری با این جست‌وجو یا فیلتر پیدا نشد. عبارت یا وضعیت را تغییر بده."
            : "هنوز گروهی نساخته‌ای. نام گروه را بالا وارد کن و «افزودن گروه» را بزن.";
        groupList.appendChild(empty);
      } else if (
        (query || statusFilter !== "all") &&
        visibleTasks.length === 0
      ) {
        const empty = document.createElement("p");
        empty.className = "task-groups-empty-state";
        empty.textContent =
          "کاری با این جست‌وجو یا فیلتر پیدا نشد. عبارت یا وضعیت را تغییر بده.";
        groupList.appendChild(empty);
      }
    }
  }

  updateTaskGroupSelect();
  showDailyMessage();
}

// ==============================
// گزارش کامل کارها و یادآورها
// ==============================

const reportPage = document.getElementById("reportPage");
const reportDocument = document.getElementById("reportDocument");
const openReportBtn = document.getElementById("openReportBtn");
const closeReportBtn = document.getElementById("closeReportBtn");
const refreshReportBtn = document.getElementById("refreshReportBtn");
const printReportBtn = document.getElementById("printReportBtn");

function reportText(tag, className, value) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  element.textContent = value == null || value === "" ? "—" : String(value);
  return element;
}

function getTaskGroupName(task) {
  const group = taskGroups.find(
    (item) => String(item.id) === String(task.groupId || ""),
  );
  return group ? group.name : "بدون گروه";
}

function getReminderScheduleText(reminder) {
  if (reminder.schedule_type === "once") {
    const timestamp = reminder.scheduled_at
      ? Math.floor(new Date(reminder.scheduled_at).getTime() / 1000)
      : null;
    return (
      "یک‌بار در " +
      (timestamp ? formatIranTimestamp(timestamp) : "زمان نامشخص")
    );
  }
  if (reminder.schedule_type === "daily") {
    return "هر روز، ساعت " + (reminder.time_of_day || "نامشخص");
  }
  const dayNames = {
    0: "یکشنبه",
    1: "دوشنبه",
    2: "سه‌شنبه",
    3: "چهارشنبه",
    4: "پنجشنبه",
    5: "جمعه",
    6: "شنبه",
  };
  let days = [];
  try {
    days = JSON.parse(reminder.weekdays || "[]");
  } catch (_) {
    days = [];
  }
  return (
    "هر هفته: " +
    (days.map((day) => dayNames[day] || day).join("، ") || "روز مشخص نشده") +
    "؛ ساعت " +
    (reminder.time_of_day || "نامشخص")
  );
}

function addReportSection(parent, title, level = 2) {
  const heading = reportText(
    "h" + level,
    "report-heading report-heading-level-" + level,
    title,
  );
  parent.appendChild(heading);
  return heading;
}

function renderReport() {
  if (!reportDocument) return;
  reportDocument.innerHTML = "";

  const now = new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
    timeZone: "Asia/Tehran",
    dateStyle: "full",
    timeStyle: "short",
  }).format(new Date());

  const completed = tasks.filter((task) => task.completed);
  const pending = tasks.filter((task) => !task.completed);
  const overdue = pending.filter((task) => task.date && task.date < getToday());

  reportDocument.appendChild(
    reportText("p", "report-kicker", "HANIYEH | گزارش مدیریتی"),
  );
  reportDocument.appendChild(
    reportText("h1", "report-title", "گزارش کامل کارها و یادآورها"),
  );
  reportDocument.appendChild(
    reportText("p", "report-generated", "زمان تهیه گزارش: " + now + " (تهران)"),
  );

  // --- اصلاح ۲: حذف شماره‌ها از تیترها ---
  addReportSection(reportDocument, "خلاصه وضعیت", 2);
  const stats = document.createElement("div");
  stats.className = "report-stats-grid";
  [
    ["کل کارها", tasks.length],
    ["کارهای انجام‌شده", completed.length],
    ["کارهای انجام‌نشده", pending.length],
    ["کارهای عقب‌افتاده", overdue.length],
    ["کل یادآورها", getSessionToken() ? reminders.length : "—"],
    ["گروه‌های ثبت‌شده", taskGroups.length],
  ].forEach(([label, value]) => {
    const card = document.createElement("div");
    card.className = "report-stat-card";
    card.append(
      reportText("span", "report-stat-label", label),
      reportText("strong", "report-stat-value", value),
    );
    stats.appendChild(card);
  });
  reportDocument.appendChild(stats);

  addReportSection(reportDocument, "کارها به تفکیک گروه", 2);
  const groups = [
    ...taskGroups.map((group) => ({ id: String(group.id), name: group.name })),
    { id: "__ungrouped__", name: "بدون گروه" },
  ];
  groups.forEach((group) => {
    const groupTasks = tasks
      .filter((task) => {
        if (group.id === "__ungrouped__")
          return (
            !task.groupId ||
            !taskGroups.some(
              (known) => String(known.id) === String(task.groupId),
            )
          );
        return String(task.groupId || "") === group.id;
      })
      .sort((a, b) =>
        String(a.date || "9999").localeCompare(String(b.date || "9999")),
      );
    if (!groupTasks.length) return;
    addReportSection(reportDocument, "«" + group.name + "»", 3);
    groupTasks.forEach((task, index) => {
      const entry = document.createElement("section");
      entry.className = "report-entry";
      entry.appendChild(
        reportText("h4", "report-entry-title", index + 1 + ". " + task.title),
      );
      const details = document.createElement("dl");
      details.className = "report-details";
      const pairs = [
        [
          "وضعیت",
          task.completed
            ? "انجام‌شده"
            : task.date && task.date < getToday()
              ? "انجام‌نشده؛ موعد گذشته"
              : "انجام‌نشده",
        ],
        ["گروه", getTaskGroupName(task)],
        ["تاریخ موعد", task.date ? toPersianDate(task.date) : "ثبت نشده"],
        [
          "تاریخ انجام",
          task.completedDate ? toPersianDate(task.completedDate) : "—",
        ],
        [
          "سختی",
          { easy: "آسان", medium: "متوسط", hard: "سخت" }[task.difficulty] ||
            "نامشخص",
        ],
        ["امتیاز", task.points == null ? "—" : task.points],
        ["توضیحات", task.description || "بدون توضیحات"],
      ];
      pairs.forEach(([label, value]) => {
        details.append(
          reportText("dt", "", label),
          reportText("dd", "", value),
        );
      });
      entry.appendChild(details);
      const linkedReminders = reminders.filter(
        (reminder) => String(reminder.task_id || "") === String(task.id),
      );
      entry.appendChild(
        reportText(
          "p",
          "report-linked-reminders",
          linkedReminders.length
            ? "یادآورهای مرتبط: " +
                linkedReminders.map((item) => item.title).join("، ")
            : "یادآور مرتبط: ندارد",
        ),
      );
      reportDocument.appendChild(entry);
    });
  });
  if (tasks.length === 0)
    reportDocument.appendChild(
      reportText("p", "report-empty", "هنوز کاری ثبت نشده است."),
    );

  addReportSection(reportDocument, "فهرست کامل یادآورها", 2);
  if (!getSessionToken()) {
    reportDocument.appendChild(
      reportText(
        "p",
        "report-notice",
        "برای نمایش یادآورهای ثبت‌شده، ابتدا حساب تلگرام را متصل کن. در حال حاضر امکان دریافت فهرست یادآورها وجود ندارد.",
      ),
    );
  } else if (reminders.length === 0) {
    reportDocument.appendChild(
      reportText("p", "report-empty", "یادآوری ثبت نشده است."),
    );
  } else {
    const reminderGroups = new Map();
    reminders.forEach((reminder) => {
      const linkedTask = tasks.find(
        (task) => String(task.id) === String(reminder.task_id || ""),
      );
      const groupName = linkedTask
        ? getTaskGroupName(linkedTask)
        : "یادآور مستقل";
      if (!reminderGroups.has(groupName)) reminderGroups.set(groupName, []);
      reminderGroups.get(groupName).push({ reminder, linkedTask });
    });
    reminderGroups.forEach((items, groupName) => {
      addReportSection(reportDocument, "«" + groupName + "»", 3);
      items.forEach(({ reminder, linkedTask }, index) => {
        const entry = document.createElement("section");
        entry.className = "report-entry report-reminder-entry";
        entry.appendChild(
          reportText(
            "h4",
            "report-entry-title",
            index + 1 + ". " + (reminder.title || "یادآور بدون عنوان"),
          ),
        );
        const details = document.createElement("dl");
        details.className = "report-details";
        const nextRun = reminder.next_run_at
          ? formatIranTimestamp(reminder.next_run_at)
          : "نامشخص";
        [
          ["گروه", groupName],
          ["کار مرتبط", linkedTask ? linkedTask.title : "یادآور مستقل"],
          ["زمان‌بندی", getReminderScheduleText(reminder)],
          ["ارسال بعدی", nextRun],
          ["متن یادآور", reminder.message || "بدون توضیحات"],
        ].forEach(([label, value]) =>
          details.append(
            reportText("dt", "", label),
            reportText("dd", "", value),
          ),
        );
        entry.appendChild(details);
        reportDocument.appendChild(entry);
      });
    });
  }

  addReportSection(reportDocument, "یادداشت", 2);
  reportDocument.appendChild(
    reportText(
      "p",
      "report-footnote",
      "تاریخ‌های کارها بر اساس اطلاعات ثبت‌شده در برنامه نمایش داده می‌شوند. ساعت دقیق فقط برای یادآورهایی نمایش داده می‌شود که زمان‌بندی آن‌ها در سیستم ثبت شده است.",
    ),
  );
}

async function openReport() {
  if (getSessionToken()) {
    try {
      await loadReminders();
    } catch (_) {
      /* وضعیت یادآورها در گزارش مشخص می‌شود */
    }
  }
  renderReport();
  reportPage.classList.add("is-open");
  reportPage.setAttribute("aria-hidden", "false");
  document.body.classList.add("report-open");
  reportPage.scrollTop = 0;
}

function closeReport() {
  reportPage.classList.remove("is-open");
  reportPage.setAttribute("aria-hidden", "true");
  document.body.classList.remove("report-open");
}

openReportBtn?.addEventListener("click", openReport);
closeReportBtn?.addEventListener("click", closeReport);
refreshReportBtn?.addEventListener("click", async () => {
  if (getSessionToken()) await loadReminders();
  renderReport();
});
printReportBtn?.addEventListener("click", () => window.print());

// ==============================
// جمع/باز کردن کل سکشن‌های یادآورها و کارها
// ==============================

function initializeSectionCollapsers() {
  document.querySelectorAll(".section-collapse-btn").forEach((button) => {
    const targetId = button.getAttribute("data-target");
    const target = document.getElementById(targetId);
    if (!target) return;

    button.addEventListener("click", () => {
      const willCollapse = !target.hidden;
      target.hidden = willCollapse;
      button.setAttribute("aria-expanded", String(!willCollapse));
      const spans = button.querySelectorAll("span");
      if (spans[0]) spans[0].textContent = willCollapse ? "⌄" : "⌃";
      if (spans[1])
        spans[1].textContent = willCollapse ? "باز کردن" : "جمع کردن";
      button.closest("section")?.classList.toggle("is-collapsed", willCollapse);
    });
  });
}

// اجرای اولیه

initializeSectionCollapsers();
initializeTaskGroupsUI();
renderTasks();
initializeTelegram();

// --- (اختیاری) به‌روزرسانی خودکار برچسب عقب‌افتاده هر دقیقه ---
setInterval(() => {
  renderTasks();
}, 60 * 1000);
