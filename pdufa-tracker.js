const PDUFA_DATA = Array.isArray(window.PDUFA_DATA) ? window.PDUFA_DATA : [];

const state = {
  allEntries: [],
  months: [],
  selectedMonth: "",
  search: "",
  upcomingOnly: false,
};

const elements = {
  search: document.querySelector("#tracker-search"),
  upcomingToggle: document.querySelector("#upcoming-toggle"),
  monthNav: document.querySelector("#month-nav"),
  monthTitle: document.querySelector("#month-title"),
  monthDescription: document.querySelector("#month-description"),
  entryList: document.querySelector("#entry-list"),
  previousMonth: document.querySelector("#previous-month"),
  nextMonth: document.querySelector("#next-month"),
  summaryCount: document.querySelector("#summary-count"),
  summaryScope: document.querySelector("#summary-scope"),
  summaryNextDate: document.querySelector("#summary-next-date"),
  summaryNextName: document.querySelector("#summary-next-name"),
  summaryMonth: document.querySelector("#summary-month"),
  summaryMonthNote: document.querySelector("#summary-month-note"),
  summaryTherapyCount: document.querySelector("#summary-therapy-count"),
  summaryCompanyCount: document.querySelector("#summary-company-count"),
  entryTemplate: document.querySelector("#entry-template"),
};

function formatMonthLabel(monthKey) {
  const [year, month] = monthKey.split("-");
  const date = new Date(Number(year), Number(month) - 1, 1);
  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    year: "numeric",
  }).format(date);
}

function formatShortDate(date) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
  }).format(date);
}

function createLocalDate(isoDate) {
  const [year, month, day] = isoDate.split("-").map(Number);
  return new Date(year, month - 1, day);
}

function startOfToday() {
  const today = new Date();
  return new Date(today.getFullYear(), today.getMonth(), today.getDate());
}

function compareDateOnly(left, right) {
  return left.getTime() - right.getTime();
}

function statusForEntry(entry, today) {
  const delta = compareDateOnly(entry.dateObject, today);
  if (delta === 0) {
    return "today";
  }
  return delta > 0 ? "upcoming" : "past";
}

function matchesSearch(entry, query) {
  if (!query) {
    return true;
  }

  const haystack = [
    entry.ticker,
    entry.company,
    entry.therapy,
    entry.disease,
    entry.monthLabel,
  ]
    .join(" ")
    .toLowerCase();

  return haystack.includes(query);
}

function entriesForMonth(monthKey) {
  const today = startOfToday();
  return state.allEntries.filter((entry) => {
    if (entry.month !== monthKey) {
      return false;
    }
    if (state.upcomingOnly && compareDateOnly(entry.dateObject, today) < 0) {
      return false;
    }
    return matchesSearch(entry, state.search);
  });
}

function visibleEntries() {
  const today = startOfToday();
  return state.allEntries.filter((entry) => {
    if (state.upcomingOnly && compareDateOnly(entry.dateObject, today) < 0) {
      return false;
    }
    return matchesSearch(entry, state.search);
  });
}

function monthHasVisibleEntries(monthKey) {
  return entriesForMonth(monthKey).length > 0;
}

function firstUsableMonth() {
  const usableMonth = state.months.find((monthKey) => monthHasVisibleEntries(monthKey));
  return usableMonth || state.months[0] || "";
}

function sourceLabel(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "Source";
  }
}

function renderMonthNav() {
  elements.monthNav.replaceChildren();

  state.months.forEach((monthKey) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "month-chip";
    if (monthKey === state.selectedMonth) {
      button.classList.add("month-chip-active");
    }

    const label = document.createElement("span");
    label.className = "month-chip-label";
    label.textContent = formatMonthLabel(monthKey);

    const count = document.createElement("span");
    count.className = "month-chip-count";
    count.textContent = String(entriesForMonth(monthKey).length);

    button.append(label, count);
    button.addEventListener("click", () => {
      state.selectedMonth = monthKey;
      render();
    });

    elements.monthNav.append(button);
  });
}

function renderSummary(monthEntries, allVisible) {
  const today = startOfToday();
  const nextUpcoming = allVisible.find(
    (entry) => compareDateOnly(entry.dateObject, today) >= 0
  );
  const therapyCount = new Set(allVisible.map((entry) => entry.therapy)).size;
  const companyCount = new Set(allVisible.map((entry) => entry.company)).size;

  elements.summaryCount.textContent = String(allVisible.length);
  elements.summaryScope.textContent = state.upcomingOnly
    ? "Upcoming entries matching the current view."
    : "All entries matching the current view.";

  elements.summaryNextDate.textContent = nextUpcoming
    ? formatShortDate(nextUpcoming.dateObject)
    : "None left";
  elements.summaryNextName.textContent = nextUpcoming
    ? `${nextUpcoming.ticker} ${nextUpcoming.company}`
    : "Switch off Upcoming only to review earlier dates.";

  elements.summaryMonth.textContent = state.selectedMonth
    ? formatMonthLabel(state.selectedMonth)
    : "No month";
  elements.summaryMonthNote.textContent = `${monthEntries.length} event${
    monthEntries.length === 1 ? "" : "s"
  } selected`;

  elements.summaryTherapyCount.textContent = String(therapyCount);
  elements.summaryCompanyCount.textContent = `${companyCount} companies represented`;
}

function renderMonthPanel(monthEntries) {
  const activeMonthLabel = state.selectedMonth
    ? formatMonthLabel(state.selectedMonth)
    : "No month selected";

  elements.monthTitle.textContent = activeMonthLabel;
  elements.monthDescription.textContent =
    monthEntries.length > 0
      ? `${monthEntries.length} PDUFA event${
          monthEntries.length === 1 ? "" : "s"
        } in view for ${activeMonthLabel}.`
      : `No entries match the current filters for ${activeMonthLabel}.`;

  const currentIndex = state.months.indexOf(state.selectedMonth);
  elements.previousMonth.disabled = currentIndex <= 0;
  elements.nextMonth.disabled = currentIndex === -1 || currentIndex >= state.months.length - 1;

  elements.entryList.replaceChildren();

  if (monthEntries.length === 0) {
    const empty = document.createElement("div");
    empty.className = "entry-empty";
    empty.textContent =
      "Try another month, widen the search, or switch off Upcoming only.";
    elements.entryList.append(empty);
    return;
  }

  const today = startOfToday();

  monthEntries.forEach((entry) => {
    const fragment = elements.entryTemplate.content.cloneNode(true);

    fragment.querySelector(".entry-date").textContent = formatShortDate(entry.dateObject);
    fragment.querySelector(".entry-month-line").textContent = entry.date;
    fragment.querySelector(".entry-ticker").textContent = entry.ticker;
    fragment.querySelector(".entry-company").textContent = entry.company;
    fragment.querySelector(".entry-therapy").textContent = entry.therapy;
    fragment.querySelector(".entry-disease").textContent = entry.disease;
    fragment.querySelector(".entry-type").textContent = entry.dateType;

    const link = fragment.querySelector(".entry-source");
    link.href = entry.sourceUrl;
    link.textContent = sourceLabel(entry.sourceUrl);

    const status = statusForEntry(entry, today);
    const badge = fragment.querySelector(".status-badge");
    badge.textContent = status;
    badge.classList.add(`status-${status}`);

    elements.entryList.append(fragment);
  });
}

function render() {
  if (!state.selectedMonth || !state.months.includes(state.selectedMonth)) {
    state.selectedMonth = firstUsableMonth();
  }

  if (state.selectedMonth && !monthHasVisibleEntries(state.selectedMonth)) {
    state.selectedMonth = firstUsableMonth();
  }

  const monthEntries = entriesForMonth(state.selectedMonth);
  const allVisible = visibleEntries();

  renderMonthNav();
  renderSummary(monthEntries, allVisible);
  renderMonthPanel(monthEntries);
}

function attachEventHandlers() {
  elements.search.addEventListener("input", (event) => {
    state.search = event.target.value.trim().toLowerCase();
    render();
  });

  elements.upcomingToggle.addEventListener("change", (event) => {
    state.upcomingOnly = event.target.checked;
    render();
  });

  elements.previousMonth.addEventListener("click", () => {
    const index = state.months.indexOf(state.selectedMonth);
    if (index > 0) {
      state.selectedMonth = state.months[index - 1];
      render();
    }
  });

  elements.nextMonth.addEventListener("click", () => {
    const index = state.months.indexOf(state.selectedMonth);
    if (index >= 0 && index < state.months.length - 1) {
      state.selectedMonth = state.months[index + 1];
      render();
    }
  });
}

async function loadTracker() {
  if (!Array.isArray(PDUFA_DATA) || PDUFA_DATA.length === 0) {
    throw new Error("Embedded tracker data is unavailable.");
  }

  state.allEntries = PDUFA_DATA
    .map((row) => {
      const entry = {
        date: row.date,
        month: row.month,
        ticker: row.ticker,
        company: row.company,
        dateType: row.dateType,
        sourceUrl: row.sourceUrl,
        therapy: row.therapy,
        disease: row.disease,
      };

      entry.dateObject = createLocalDate(entry.date);
      entry.monthLabel = formatMonthLabel(entry.month);
      return entry;
    })
    .sort((left, right) => compareDateOnly(left.dateObject, right.dateObject));

  state.months = [...new Set(state.allEntries.map((entry) => entry.month))];

  const today = startOfToday();
  state.upcomingOnly = false;
  elements.upcomingToggle.checked = state.upcomingOnly;

  const firstUpcoming = state.allEntries.find(
    (entry) => compareDateOnly(entry.dateObject, today) >= 0
  );
  state.selectedMonth = state.months[0] || (firstUpcoming ? firstUpcoming.month : "");

  render();
}

function renderError(error) {
  elements.monthTitle.textContent = "Tracker unavailable";
  elements.monthDescription.textContent =
    "The embedded tracker data could not be loaded. Confirm the data module is present in this folder.";
  elements.entryList.innerHTML = `<div class="entry-empty">${error.message}</div>`;
}

attachEventHandlers();
loadTracker().catch(renderError);
