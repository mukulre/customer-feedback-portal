// ITTechGenie Customer Feedback Portal
 // Uses localStorage. No backend or database required.

const STORAGE_KEY = "ittechgenie_feedback_v1";
const FIRST_FEEDBACK_ID = 1001;
const VALID_STATUSES = ["New", "Under Review", "Closed"];

let feedbackList = loadFeedback();

const form = document.getElementById("feedbackForm");
const tableBody = document.getElementById("feedbackTableBody");

const filterRating = document.getElementById("filterRating");
const filterCategory = document.getElementById("filterCategory");
const filterStatus = document.getElementById("filterStatus");

const successMessage = document.getElementById("successMessage");

// 1. Validate all required fields
function validateFeedback(feedback) {
  const errors = {};

  if (!feedback.customerName || !feedback.customerName.trim()) {
    errors.customerName = "Please enter the customer name.";
  }

  if (!feedback.serviceName || !feedback.serviceName.trim()) {
    errors.serviceName = "Please enter the service name.";
  }

  if (
    !Number.isInteger(Number(feedback.rating)) ||
    Number(feedback.rating) < 1 ||
    Number(feedback.rating) > 5
  ) {
    errors.rating = "Please select a rating from 1 to 5.";
  }

  const validCategories = [
    "Appreciation",
    "Suggestion",
    "Complaint",
    "General Feedback"
  ];

  if (!validCategories.includes(feedback.category)) {
    errors.category = "Please select a feedback category.";
  }

  if (!feedback.comments || !feedback.comments.trim()) {
    errors.comments = "Please enter your comments.";
  }

  return errors;
}

// 2. Generate unique feedback reference ID
function generateId(feedbackItems = feedbackList) {
  let highestNumber = FIRST_FEEDBACK_ID - 1;

  for (let i = 0; i < feedbackItems.length; i++) {
    const match = String(feedbackItems[i].id || "").match(/^FB-(\d+)$/);

    if (match) {
      const currentNumber = Number(match[1]);

      if (currentNumber > highestNumber) {
        highestNumber = currentNumber;
      }
    }
  }

  return "FB-" + (highestNumber + 1);
}

// 3. Filter feedback by rating, category and status
function filterFeedback(items, filters = {}) {
  return items.filter(function (item) {
    const ratingMatches =
      !filters.rating ||
      Number(item.rating) === Number(filters.rating);

    const categoryMatches =
      !filters.category ||
      item.category === filters.category;

    const statusMatches =
      !filters.status ||
      item.status === filters.status;

    return ratingMatches && categoryMatches && statusMatches;
  });
}

// 4. Calculate average rating
function calculateAverage(items) {
  if (items.length === 0) {
    return 0;
  }

  let total = 0;

  for (let i = 0; i < items.length; i++) {
    total += Number(items[i].rating);
  }

  return total / items.length;
}

// 5. Load feedback from localStorage
function loadFeedback() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (!saved) {
      return [];
    }

    const parsed = JSON.parse(saved);

    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.warn("Could not read saved feedback:", error);
    return [];
  }
}

// 6. Save feedback to localStorage
function saveFeedback() {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(feedbackList)
    );
  } catch (error) {
    alert("Feedback could not be saved in this browser.");
    console.error(error);
  }
}

// 7. Get feedback data from the form
function getFormFeedback() {
  const selectedRating = form.querySelector(
    'input[name="rating"]:checked'
  );

  return {
    customerName: document
      .getElementById("customerName")
      .value.trim(),

    serviceName: document
      .getElementById("serviceName")
      .value.trim(),

    rating: selectedRating
      ? Number(selectedRating.value)
      : 0,

    category: document.getElementById("category").value,

    comments: document
      .getElementById("comments")
      .value.trim()
  };
}

// 8. Show validation errors
function showValidationErrors(errors) {
  const fields = [
    "customerName",
    "serviceName",
    "rating",
    "category",
    "comments"
  ];

  for (let i = 0; i < fields.length; i++) {
    const fieldName = fields[i];

    const errorElement = document.getElementById(
      fieldName + "Error"
    );

    if (errorElement) {
      errorElement.textContent = errors[fieldName] || "";
    }

    if (fieldName !== "rating") {
      const input = document.getElementById(fieldName);

      if (input) {
        input.classList.toggle(
          "invalid",
          Boolean(errors[fieldName])
        );
      }
    }
  }
}

// 9. Update summary cards
function updateSummary() {
  document.getElementById("totalCount").textContent =
    feedbackList.length;

  document.getElementById("newCount").textContent =
    feedbackList.filter(item => item.status === "New").length;

  document.getElementById("reviewCount").textContent =
    feedbackList.filter(
      item => item.status === "Under Review"
    ).length;

  document.getElementById("closedCount").textContent =
    feedbackList.filter(item => item.status === "Closed").length;

  const average = calculateAverage(feedbackList);

  document.getElementById("averageRating").textContent =
    feedbackList.length ? average.toFixed(1) : "—";
     updateInsights();
}

// 10. Get selected filter values
function getCurrentFilters() {
  return {
    rating: filterRating.value,
    category: filterCategory.value,
    status: filterStatus.value
  };
}

// 11. Display feedback in the dashboard table
function renderTable() {
  const visibleFeedback = filterFeedback(
    feedbackList,
    getCurrentFilters()
  );

  tableBody.innerHTML = "";

  document.getElementById("recordCount").textContent =
    feedbackList.length;

  document.getElementById("tableMessage").textContent =
    "Showing " +
    visibleFeedback.length +
    " of " +
    feedbackList.length +
    " feedback entries";

  if (visibleFeedback.length === 0) {
    const row = document.createElement("tr");
    row.className = "empty-row";

    const cell = document.createElement("td");
    cell.colSpan = 6;

    cell.textContent =
      feedbackList.length === 0
        ? "No feedback yet. Be the first to share!"
        : "No feedback matches these filters.";

    row.appendChild(cell);
    tableBody.appendChild(row);

    return;
  }

  // Display newest feedback first
  for (let i = visibleFeedback.length - 1; i >= 0; i--) {
    const item = visibleFeedback[i];

    const row = document.createElement("tr");

    // Reference ID
    const refCell = document.createElement("td");
    refCell.className = "ref-id";
    refCell.textContent = item.id;

    // Customer name and service
    const customerCell = document.createElement("td");
    customerCell.className = "customer-cell";

    const customerName = document.createElement("strong");
    customerName.textContent = item.customerName;

    const serviceName = document.createElement("small");
    serviceName.textContent = item.serviceName;

    customerCell.append(customerName, serviceName);

    // Rating stars
    const ratingCell = document.createElement("td");
    ratingCell.className = "stars";

    ratingCell.textContent =
      "★".repeat(Number(item.rating)) +
      "☆".repeat(5 - Number(item.rating));

    // Category
    const categoryCell = document.createElement("td");

    const categoryTag = document.createElement("span");
    categoryTag.className =
      "category-tag " +
      item.category.toLowerCase().replaceAll(" ", "-");

    categoryTag.textContent = item.category;

    categoryCell.appendChild(categoryTag);

    // Comments
    const commentsCell = document.createElement("td");
    commentsCell.className = "comment-cell";
    commentsCell.textContent = item.comments;

    // Status dropdown
    const statusCell = document.createElement("td");

    const statusSelect = document.createElement("select");
    statusSelect.className = "status-select";
    statusSelect.dataset.feedbackId = item.id;

    for (let j = 0; j < VALID_STATUSES.length; j++) {
      const option = document.createElement("option");

      option.value = VALID_STATUSES[j];
      option.textContent = VALID_STATUSES[j];

      if (item.status === VALID_STATUSES[j]) {
        option.selected = true;
      }

      statusSelect.appendChild(option);
    }

    applyStatusStyle(statusSelect);
    statusCell.appendChild(statusSelect);

    row.append(
      refCell,
      customerCell,
      ratingCell,
      categoryCell,
      commentsCell,
      statusCell
    );

    tableBody.appendChild(row);
  }
}

// 12. Apply status dropdown colors
function applyStatusStyle(selectElement) {
  selectElement.classList.remove(
    "status-new",
    "status-under-review",
    "status-closed"
  );

  selectElement.classList.add(
    "status-" +
    selectElement.value.toLowerCase().replaceAll(" ", "-")
  );
}

// 13. Render the complete application
function renderApp() {
  updateSummary();
  renderTable();
}

// 14. Handle feedback form submission
form.addEventListener("submit", function (event) {
  event.preventDefault();

  successMessage.hidden = true;

  const newFeedback = getFormFeedback();

  const errors = validateFeedback(newFeedback);

  showValidationErrors(errors);

  // Stop submission if validation fails
  if (Object.keys(errors).length > 0) {
    const firstErrorField = Object.keys(errors)[0];

    if (firstErrorField === "rating") {
      form.querySelector(
        'input[name="rating"]'
      ).focus();
    } else {
      document.getElementById(
        firstErrorField
      ).focus();
    }

    return;
  }

  // Add unique ID and default status
  newFeedback.id = generateId(feedbackList);
  newFeedback.status = "New";
  newFeedback.createdAt = new Date().toISOString();

  // Add feedback to the array
  feedbackList.push(newFeedback);

  // Save and refresh dashboard
  saveFeedback();
  renderApp();

  // Reset form
  form.reset();
  showValidationErrors({});
  updateRatingPicker();

  successMessage.textContent =
    "Thank you! Your feedback was saved. Reference ID: " +
    newFeedback.id;

  successMessage.hidden = false;
});

// 15. Update the star rating display
function updateRatingPicker() {
  const checked = form.querySelector(
    'input[name="rating"]:checked'
  );

  const rating = checked
    ? Number(checked.value)
    : 0;

  const labels = form.querySelectorAll(
    ".rating-picker label"
  );

  labels.forEach(function (label, index) {
    label.classList.toggle(
      "active",
      index < rating
    );
  });

  document.getElementById("ratingHint").textContent =
    rating ? rating + " out of 5" : "Choose a rating";
}

// Rating change event
form.querySelectorAll(
  'input[name="rating"]'
).forEach(function (radio) {
  radio.addEventListener(
    "change",
    updateRatingPicker
  );
});

// Star hover effect
const ratingLabels = form.querySelectorAll(
  ".rating-picker label"
);

ratingLabels.forEach(function (label, index) {
  label.addEventListener("mouseenter", function () {
    ratingLabels.forEach(function (item, itemIndex) {
      item.classList.toggle(
        "hovered",
        itemIndex <= index
      );
    });
  });

  label.addEventListener("mouseleave", function () {
    ratingLabels.forEach(function (item) {
      item.classList.remove("hovered");
    });
  });
});

// 16. Filter event listeners
[
  filterRating,
  filterCategory,
  filterStatus
].forEach(function (filter) {
  filter.addEventListener("change", renderTable);
});

// Reset filters
document.getElementById(
  "resetFilters"
).addEventListener("click", function () {
  filterRating.value = "";
  filterCategory.value = "";
  filterStatus.value = "";

  renderTable();
});

// 17. Update feedback status
tableBody.addEventListener("change", function (event) {
  if (!event.target.matches(".status-select")) {
    return;
  }

  const feedbackId =
    event.target.dataset.feedbackId;

  const selectedStatus =
    event.target.value;

  const feedbackItem = feedbackList.find(
    item => item.id === feedbackId
  );

  if (
    feedbackItem &&
    VALID_STATUSES.includes(selectedStatus)
  ) {
    feedbackItem.status = selectedStatus;

    saveFeedback();

    applyStatusStyle(event.target);
    updateSummary();
  }
});

// 18. Clear all saved demo feedback
document.getElementById(
  "clearData"
).addEventListener("click", function () {
  if (feedbackList.length === 0) {
    return;
  }

  const confirmed = confirm(
    "Clear all feedback saved in this browser? This cannot be undone."
  );

  if (!confirmed) {
    return;
  }

  feedbackList = [];

  saveFeedback();
  renderApp();

  successMessage.hidden = true;
});
function getRatingDistribution(items) {
  const counts = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  items.forEach(function (item) {
    const r = Number(item.rating);
    if (counts[r] !== undefined) counts[r]++;
  });
  return counts;
}
 
function calculateSatisfactionRate(items) {
  if (items.length === 0) return 0;
  const satisfied = items.filter(item => Number(item.rating) >= 4).length;
  return Math.round((satisfied / items.length) * 100);
}
 
function renderBars(containerId, rows, total) {
  const container = document.getElementById(containerId);
  if (!container) return;
  container.innerHTML = "";
  rows.forEach(function (row) {
    const percent = total ? Math.round((row.count / total) * 100) : 0;
    const wrapper = document.createElement("div");
    wrapper.className = "bar-row";
    const label = document.createElement("span");
    label.textContent = row.label;
    const track = document.createElement("div");
    track.className = "bar-track";
    const fill = document.createElement("div");
    fill.className = "bar-fill";
    fill.style.width = percent + "%";
    track.appendChild(fill);
    const value = document.createElement("span");
    value.className = "bar-value";
    value.textContent = row.count;
    wrapper.append(label, track, value);
    container.appendChild(wrapper);
  });
}
 
function updateInsights() {
  const total = feedbackList.length;
  const rate = document.getElementById("satisfactionRate");
  if (rate) rate.textContent = total ? calculateSatisfactionRate(feedbackList) + "%" : "—";
  const open = document.getElementById("unresolvedCount");
  if (open) open.textContent = feedbackList.filter(i => i.status !== "Closed").length;
  const dist = getRatingDistribution(feedbackList);
  renderBars("ratingBars", [5, 4, 3, 2, 1].map(s => ({ label: s + " ★", count: dist[s] })), total);
  const cats = ["Appreciation", "Suggestion", "Complaint", "General Feedback"];
  renderBars("categoryBars", cats.map(c => ({ label: c, count: feedbackList.filter(i => i.category === c).length })), total);
}
// Start the application
renderApp();

// Expose required functions for testing in browser console
window.feedbackHelpers = {
   validateFeedback,
  generateId,
  filterFeedback,
  calculateAverage,
  getRatingDistribution,
  calculateSatisfactionRate
};
if (typeof module !== "undefined") {
  module.exports = { validateFeedback, generateId, filterFeedback, calculateAverage, getRatingDistribution, calculateSatisfactionRate };
}
 