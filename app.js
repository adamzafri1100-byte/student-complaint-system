(() => {
  "use strict";

  const STORAGE_KEY = "campusvoice_student_v2";

  function simpleHash(str) {
    let h = 2166136261;
    const salted = "cv_student_2026_" + str;
    for (let i = 0; i < salted.length; i++) {
      h ^= salted.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0).toString(16);
  }

  function createInitialState() {
    return {
      nextStudentId: 5,
      nextComplaintId: 7,
      nextReviewId: 9,
      currentStudentId: null,
      students: [
        { id: 1, fullName: "Muhammad Ilhan", studentId: "STU2026001", username: "ilhan", password: simpleHash("1234") },
        { id: 2, fullName: "Izhar Hanafi", studentId: "STU2026002", username: "izhar", password: simpleHash("1234") },
        { id: 3, fullName: "Adam Zafri", studentId: "STU2026003", username: "adam", password: simpleHash("1234") },
        { id: 4, fullName: "Putera Muhammad", studentId: "STU2026004", username: "putera", password: simpleHash("1234") }
      ],
      complaints: [
        {
          id: 1,
          title: "Wi-Fi disconnecting in Library Level 3",
          description: "The campus Wi-Fi keeps dropping every 10 minutes near the quiet study desks on Level 3. Students cannot submit assignments or access online journals.",
          category: "IT / Wi-Fi",
          priority: "High",
          location: "Main Library, Level 3",
          status: "In Review",
          authorId: 1,
          anonymous: false,
          createdAt: "2026-12-27T09:30:00",
          updatedAt: "2026-12-27T09:30:00"
        },
        {
          id: 2,
          title: "Projector HDMI cable faulty in Lecture Hall B",
          description: "The HDMI port at the podium displays a pink tint and flickers continuously during morning classes. Please replace the cable.",
          category: "Facilities",
          priority: "Urgent",
          location: "Block B, Lecture Hall B",
          status: "Pending",
          authorId: 4,
          anonymous: false,
          createdAt: "2026-12-28T11:15:00",
          updatedAt: "2026-12-28T11:15:00"
        },
        {
          id: 3,
          title: "Air conditioning too warm in Lab 2",
          description: "Lab 2 becomes very stuffy after 11:00 AM with 30 computers running. Several students felt uncomfortable during practical sessions.",
          category: "Facilities",
          priority: "Medium",
          location: "Faculty of Computing, Lab 2",
          status: "Resolved",
          authorId: 2,
          anonymous: false,
          createdAt: "2026-12-24T14:20:00",
          updatedAt: "2026-12-28T16:00:00"
        },
        {
          id: 4,
          title: "Limited healthy food choices after 6 PM",
          description: "By early evening, the main cafeteria only has fried snacks left. Could at least one stall stay open until 9 PM during revision week?",
          category: "Cafeteria",
          priority: "Low",
          location: "Main Student Cafeteria",
          status: "Pending",
          authorId: 3,
          anonymous: true,
          createdAt: "2026-12-26T18:45:00",
          updatedAt: "2026-12-26T18:45:00"
        },
        {
          id: 5,
          title: "Broken street lamp along Hostel Block C walkway",
          description: "Two lamps near the pedestrian path between Hostel Block C and the bus stop are completely out, making it dark to walk back after evening classes.",
          category: "Safety",
          priority: "High",
          location: "Hostel Block C Walkway",
          status: "In Review",
          authorId: 4,
          anonymous: false,
          createdAt: "2026-12-25T20:10:00",
          updatedAt: "2026-12-25T20:10:00"
        },
        {
          id: 6,
          title: "Extend computer lab hours on Saturday",
          description: "Final-year project teams need access to workstations on Saturdays from 9 AM to 5 PM to finish testing and demonstrations.",
          category: "Academic",
          priority: "Medium",
          location: "Faculty of Computing Labs",
          status: "Pending",
          authorId: 1,
          anonymous: false,
          createdAt: "2026-12-22T10:05:00",
          updatedAt: "2026-12-22T10:05:00"
        }
      ],
      reviews: [
        { id: 1, complaintId: 1, authorId: 2, content: "Same issue here! My quiz session disconnected twice yesterday afternoon.", rating: 2, createdAt: "2026-12-27T12:15:00" },
        { id: 2, complaintId: 1, authorId: 4, content: "Happened to our group too near the Level 3 window desks.", rating: 3, createdAt: "2026-12-27T16:40:00" },
        { id: 3, complaintId: 2, authorId: 1, content: "It flickered during our morning lecture as well.", rating: 2, createdAt: "2026-12-28T13:05:00" },
        { id: 4, complaintId: 3, authorId: 4, content: "Much cooler today during the 2 PM session. Thanks for reporting!", rating: 5, createdAt: "2026-12-28T16:30:00" },
        { id: 5, complaintId: 3, authorId: 2, content: "Temperature feels great now, very comfortable.", rating: 5, createdAt: "2026-12-29T09:00:00" },
        { id: 6, complaintId: 4, authorId: 1, content: "A simple rice or sandwich stall open until 9 PM would help a lot.", rating: 4, createdAt: "2026-12-28T18:10:00" },
        { id: 7, complaintId: 5, authorId: 2, content: "Walking there after 7 PM feels quite unsafe. Hope it gets fixed soon.", rating: 4, createdAt: "2026-12-26T08:45:00" },
        { id: 8, complaintId: 6, authorId: 3, content: "Strongly support this! Saturday lab hours would really help FYP groups.", rating: 5, createdAt: "2026-12-23T11:30:00" }
      ]
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (_) {}
    const fresh = createInitialState();
    saveState(fresh);
    return fresh;
  }

  function saveState(s = state) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
  }

  let state = loadState();
  let activeComplaintId = null;
  let selectedRating = 0;

  const filters = {
    query: "",
    scope: "All", // All, MY, Pending, In Review, Resolved
    category: "All"
  };

  // ==================== HELPERS ====================
  const $ = (id) => document.getElementById(id);

  function escapeHtml(text) {
    return String(text ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatDate(iso) {
    if (!iso) return "";
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso;
    return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
  }

  function formatDateTime(iso) {
    if (!iso) return "";
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso;
    return d.toLocaleString("en-GB", {
      day: "2-digit", month: "short", year: "numeric",
      hour: "2-digit", minute: "2-digit"
    });
  }

  function statusClass(status) {
    return "status-" + status.toLowerCase().replace(/\s+/g, "-");
  }

  function getStudentById(id) {
    return state.students.find((s) => s.id === id) || { fullName: "Unknown Student", studentId: "" };
  }

  function currentStudent() {
    if (!state.currentStudentId) return null;
    return state.students.find((s) => s.id === state.currentStudentId) || null;
  }

  function renderStars(count) {
    if (!count || count <= 0) return "";
    return "★".repeat(count) + "☆".repeat(5 - count);
  }

  function showToast(msg, type = "info") {
    const el = document.createElement("div");
    el.className = `toast ${type}`;
    el.textContent = msg;
    $("toast-container").appendChild(el);
    setTimeout(() => el.remove(), 3200);
  }

  function openModal(id) {
    $(id).classList.remove("hidden");
  }

  function closeModal(id) {
    $(id).classList.add("hidden");
  }

  function syncScopeChips(val) {
    $("complaint-scope-chips").querySelectorAll(".chip").forEach((chip) => {
      chip.classList.toggle("active", chip.dataset.value === val);
    });
  }

  // ==================== AUTH ====================
  function switchAuthTab(mode) {
    const isLogin = mode === "login";
    $("tab-login").classList.toggle("active", isLogin);
    $("tab-register").classList.toggle("active", !isLogin);
    $("login-form").classList.toggle("hidden", !isLogin);
    $("register-form").classList.toggle("hidden", isLogin);
    $("login-error").classList.add("hidden");
    $("register-error").classList.add("hidden");
  }

  function performLogin(username, password) {
    const student = state.students.find(
      (s) => s.username.toLowerCase() === username.trim().toLowerCase() && s.password === simpleHash(password)
    );
    if (!student) {
      $("login-error").textContent = "Invalid username or password. Use the quick buttons below (password: 1234).";
      $("login-error").classList.remove("hidden");
      return;
    }
    state.currentStudentId = student.id;
    saveState();
    resetFilters();
    renderApp();
    showToast(`Signed in as ${student.fullName}`, "success");
  }

  function performRegister(e) {
    e.preventDefault();
    const fullName = $("reg-name").value.trim();
    const studentId = $("reg-code").value.trim().toUpperCase();
    const username = $("reg-username").value.trim().toLowerCase();
    const password = $("reg-password").value;

    if (!fullName || !studentId || !username || password.length < 4) {
      $("register-error").textContent = "Please complete all fields (password min. 4 characters).";
      $("register-error").classList.remove("hidden");
      return;
    }
    if (state.students.some((s) => s.username.toLowerCase() === username)) {
      $("register-error").textContent = "Username is already taken. Choose another one.";
      $("register-error").classList.remove("hidden");
      return;
    }

    const newStudent = {
      id: state.nextStudentId++,
      fullName,
      studentId,
      username,
      password: simpleHash(password)
    };
    state.students.push(newStudent);
    state.currentStudentId = newStudent.id;
    saveState();
    $("register-form").reset();
    resetFilters();
    renderApp();
    showToast(`Account created! Welcome, ${fullName}.`, "success");
  }

  function logout() {
    state.currentStudentId = null;
    saveState();
    renderApp();
  }

  function resetFilters() {
    filters.query = "";
    filters.scope = "All";
    filters.category = "All";
    $("complaint-search").value = "";
    $("complaint-category-filter").value = "All";
    syncScopeChips("All");
  }

  // ==================== RENDER APP ====================
  function renderApp() {
    const me = currentStudent();
    if (!me) {
      $("auth-view").classList.remove("hidden");
      $("app-view").classList.add("hidden");
      return;
    }
    $("auth-view").classList.add("hidden");
    $("app-view").classList.remove("hidden");

    $("user-name-label").textContent = me.fullName;
    $("greeting-title").textContent = `Hello, ${me.fullName}`;
    $("greeting-subtitle").textContent =
      `Student ID: ${me.studentId} — Make complaints, review complaints, and edit or delete your own.`;

    renderComplaints();
  }

  function getComplaintStats(complaintId) {
    const list = state.reviews.filter((r) => r.complaintId === complaintId);
    const rated = list.filter((r) => r.rating > 0);
    const avg = rated.length ? rated.reduce((sum, r) => sum + r.rating, 0) / rated.length : 0;
    return { count: list.length, avg, ratingCount: rated.length };
  }

  function renderComplaints() {
    const me = currentStudent();
    if (!me) return;

    $("kpi-total").textContent = state.complaints.length;
    $("kpi-mine").textContent = state.complaints.filter((c) => c.authorId === me.id).length;
    $("kpi-pending").textContent = state.complaints.filter((c) => c.status === "Pending").length;
    $("kpi-reviews").textContent = state.reviews.length;

    const q = filters.query.trim().toLowerCase();
    const list = state.complaints
      .filter((c) => {
        if (filters.scope === "MY" && c.authorId !== me.id) return false;
        if (["Pending", "In Review", "Resolved"].includes(filters.scope) && c.status !== filters.scope) return false;
        if (filters.category !== "All" && c.category !== filters.category) return false;
        if (q) {
          const hit =
            c.title.toLowerCase().includes(q) ||
            c.description.toLowerCase().includes(q) ||
            (c.location || "").toLowerCase().includes(q) ||
            c.category.toLowerCase().includes(q);
          if (!hit) return false;
        }
        return true;
      })
      .sort((a, b) => new Date(b.updatedAt || b.createdAt) - new Date(a.updatedAt || a.createdAt));

    $("complaint-count-label").textContent =
      `Showing ${list.length} of ${state.complaints.length} complaints`;

    const container = $("complaint-list");
    if (list.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <h4>No complaints found</h4>
          <p>Try another filter or click "+ Make Complaint" to submit a new one.</p>
        </div>`;
      return;
    }

    container.innerHTML = list.map((c) => {
      const author = getStudentById(c.authorId);
      const isMine = c.authorId === me.id;
      const displayAuthor = c.anonymous ? (isMine ? `${author.fullName} (Hidden)` : "Anonymous") : author.fullName;
      const stats = getComplaintStats(c.id);
      const editedTag = c.updatedAt && c.updatedAt !== c.createdAt ? " · Edited" : "";

      return `
        <article class="complaint-card" data-complaint-id="${c.id}">
          <div class="card-top">
            <div class="card-badges">
              <span class="pill category-pill">${escapeHtml(c.category)}</span>
              <span class="pill category-pill"><span class="priority-dot priority-${escapeHtml(c.priority)}"></span>${escapeHtml(c.priority)}</span>
              ${isMine ? `<span class="pill role-STUDENT">MY COMPLAINT</span>` : ""}
            </div>
            <span class="pill ${statusClass(c.status)}">${escapeHtml(c.status)}</span>
          </div>
          <h3 class="card-title">${escapeHtml(c.title)}</h3>
          <p class="card-desc">${escapeHtml(c.description)}</p>
          ${c.location ? `<div class="card-location">📍 ${escapeHtml(c.location)}</div>` : ""}
          ${isMine ? `
            <div class="card-owner-actions">
              <button class="btn btn-outline btn-xs" data-card-edit="${c.id}" type="button">✎ Edit</button>
              <button class="btn btn-danger-outline btn-xs" data-card-delete="${c.id}" type="button">Delete</button>
            </div>
          ` : ""}
          <div class="card-footer">
            <div class="card-author">
              <span class="card-author-name">${escapeHtml(displayAuthor)}</span>
            </div>
            <div class="card-stats">
              ${stats.ratingCount > 0 ? `<span class="stat-star">★ ${stats.avg.toFixed(1)}</span>` : ""}
              <span>💬 ${stats.count}</span>
              <span>${formatDate(c.createdAt)}${editedTag}</span>
            </div>
          </div>
        </article>`;
    }).join("");

    container.querySelectorAll(".complaint-card").forEach((card) => {
      card.addEventListener("click", (e) => {
        if (e.target.closest("[data-card-edit]") || e.target.closest("[data-card-delete]")) return;
        openComplaintDetail(Number(card.dataset.complaintId));
      });
    });

    container.querySelectorAll("[data-card-edit]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        openEditComplaintModal(Number(btn.dataset.cardEdit));
      });
    });

    container.querySelectorAll("[data-card-delete]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        deleteComplaintById(Number(btn.dataset.cardDelete));
      });
    });
  }

  // ==================== MAKE / EDIT / DELETE COMPLAINT ====================
  function openNewComplaintModal() {
    $("form-complaint-id").value = "";
    $("complaint-form-heading").textContent = "Make a Complaint";
    $("complaint-form-sub").textContent = "Provide clear details about the issue you want to report.";
    $("btn-submit-complaint-form").textContent = "Submit Complaint";
    $("complaint-form").reset();
    $("comp-priority").value = "Medium";
    openModal("modal-complaint-form");
  }

  function openEditComplaintModal(id) {
    const me = currentStudent();
    const c = state.complaints.find((item) => item.id === id);
    if (!me || !c || c.authorId !== me.id) {
      showToast("You can only edit your own complaints.", "error");
      return;
    }

    $("form-complaint-id").value = String(c.id);
    $("complaint-form-heading").textContent = "Edit Your Complaint";
    $("complaint-form-sub").textContent = "Update the details below and save your changes.";
    $("btn-submit-complaint-form").textContent = "Save Changes";
    $("comp-title").value = c.title;
    $("comp-category").value = c.category;
    $("comp-priority").value = c.priority;
    $("comp-location").value = c.location || "";
    $("comp-desc").value = c.description;
    $("comp-anon").checked = Boolean(c.anonymous);
    openModal("modal-complaint-form");
  }

  function saveComplaintForm(e) {
    e.preventDefault();
    const me = currentStudent();
    if (!me) return;

    const editIdRaw = $("form-complaint-id").value;
    const title = $("comp-title").value.trim();
    const category = $("comp-category").value;
    const priority = $("comp-priority").value;
    const location = $("comp-location").value.trim();
    const description = $("comp-desc").value.trim();
    const anonymous = $("comp-anon").checked;

    if (!title || !description) {
      showToast("Please fill in title and description.", "error");
      return;
    }

    const now = new Date().toISOString();

    if (editIdRaw) {
      const id = Number(editIdRaw);
      const c = state.complaints.find((item) => item.id === id);
      if (!c || c.authorId !== me.id) {
        showToast("You can only edit your own complaints.", "error");
        return;
      }
      c.title = title;
      c.category = category;
      c.priority = priority;
      c.location = location;
      c.description = description;
      c.anonymous = anonymous;
      c.updatedAt = now;
      saveState();
      closeModal("modal-complaint-form");
      renderComplaints();
      if (!$("modal-detail").classList.contains("hidden") && activeComplaintId === id) {
        openComplaintDetail(id);
      }
      showToast("Complaint updated successfully!", "success");
    } else {
      state.complaints.push({
        id: state.nextComplaintId++,
        title,
        description,
        category,
        priority,
        location,
        status: "Pending",
        authorId: me.id,
        anonymous,
        createdAt: now,
        updatedAt: now
      });
      saveState();
      closeModal("modal-complaint-form");
      renderComplaints();
      showToast("Complaint submitted successfully!", "success");
    }
  }

  function deleteComplaintById(id) {
    const me = currentStudent();
    const c = state.complaints.find((item) => item.id === id);
    if (!me || !c || c.authorId !== me.id) {
      showToast("You can only delete your own complaints.", "error");
      return;
    }
    if (!confirm(`Delete "${c.title}"? This will also remove its reviews.`)) return;

    state.complaints = state.complaints.filter((item) => item.id !== id);
    state.reviews = state.reviews.filter((r) => r.complaintId !== id);
    saveState();

    if (activeComplaintId === id) {
      activeComplaintId = null;
      closeModal("modal-detail");
    }
    renderComplaints();
    showToast("Complaint deleted.");
  }

  // ==================== COMPLAINT DETAIL & REVIEWS ====================
  function openComplaintDetail(id) {
    const me = currentStudent();
    if (!me) return;
    const c = state.complaints.find((item) => item.id === id);
    if (!c) return;

    activeComplaintId = id;
    updateStarPicker(0);
    $("review-input").value = "";

    const author = getStudentById(c.authorId);
    const isMine = c.authorId === me.id;
    const displayAuthor = c.anonymous
      ? (isMine ? `${author.fullName} (Hidden publicly)` : "Anonymous")
      : `${author.fullName} (${author.studentId})`;
    const editedText = c.updatedAt && c.updatedAt !== c.createdAt
      ? ` • Edited ${formatDateTime(c.updatedAt)}`
      : "";

    $("detail-badges").innerHTML = `
      <span class="pill ${statusClass(c.status)}">${escapeHtml(c.status)}</span>
      <span class="pill category-pill">${escapeHtml(c.category)}</span>
      <span class="pill category-pill"><span class="priority-dot priority-${escapeHtml(c.priority)}"></span>${escapeHtml(c.priority)} Priority</span>
    `;
    $("detail-title").textContent = c.title;
    $("detail-meta").innerHTML = `
      <span class="pill role-STUDENT">STUDENT</span>
      <span>By <strong>${escapeHtml(displayAuthor)}</strong></span>
      <span>•</span>
      <span>${formatDateTime(c.createdAt)}${editedText}</span>
      ${c.location ? `<span>• 📍 ${escapeHtml(c.location)}</span>` : ""}
    `;
    $("detail-desc").textContent = c.description;

    $("detail-owner-actions").classList.toggle("hidden", !isMine);

    renderDetailReviews();
    openModal("modal-detail");
  }

  function renderDetailReviews() {
    const me = currentStudent();
    if (!me || activeComplaintId == null) return;

    const list = state.reviews
      .filter((r) => r.complaintId === activeComplaintId)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    const rated = list.filter((r) => r.rating > 0);
    if (rated.length > 0) {
      const avg = rated.reduce((s, r) => s + r.rating, 0) / rated.length;
      $("detail-rating-summary").textContent = `★ ${avg.toFixed(1)} (${rated.length} review${rated.length > 1 ? "s" : ""})`;
    } else {
      $("detail-rating-summary").textContent = "No ratings yet";
    }

    const container = $("detail-reviews-list");
    if (list.length === 0) {
      container.innerHTML = `<div class="empty-state"><h4>No reviews yet</h4><p>Be the first student to review this complaint.</p></div>`;
      return;
    }

    container.innerHTML = list.map((r) => {
      const author = getStudentById(r.authorId);
      const isMyReview = r.authorId === me.id;
      return `
        <div class="comment-item">
          <div class="comment-item-head">
            <div class="mod-author-meta">
              <span class="mod-author-name">${escapeHtml(author.fullName)}</span>
              <span class="pill role-STUDENT">STUDENT</span>
              ${r.rating > 0 ? `<span class="stat-star">${renderStars(r.rating)}</span>` : ""}
            </div>
            <span class="mod-date">${formatDateTime(r.createdAt)}</span>
          </div>
          <p class="comment-item-body">${escapeHtml(r.content)}</p>
          ${isMyReview ? `
            <div class="comment-item-actions">
              <button class="btn btn-danger-outline btn-xs" data-delete-review="${r.id}" type="button">Delete Review</button>
            </div>
          ` : ""}
        </div>`;
    }).join("");

    container.querySelectorAll("[data-delete-review]").forEach((btn) => {
      btn.addEventListener("click", () => deleteReviewById(Number(btn.dataset.deleteReview)));
    });
  }

  function updateStarPicker(rating) {
    selectedRating = rating;
    document.querySelectorAll("#star-picker .star-btn").forEach((btn) => {
      btn.classList.toggle("active", Number(btn.dataset.star) <= rating);
    });
    const labels = ["Select stars (optional)", "1/5 Poor", "2/5 Fair", "3/5 Good", "4/5 Very Good", "5/5 Excellent"];
    $("star-label").textContent = labels[rating] || labels[0];
  }

  function postReview(e) {
    e.preventDefault();
    const me = currentStudent();
    if (!me || activeComplaintId == null) return;

    const content = $("review-input").value.trim();
    if (!content) {
      showToast("Please write a review comment.", "error");
      return;
    }

    state.reviews.push({
      id: state.nextReviewId++,
      complaintId: activeComplaintId,
      authorId: me.id,
      content,
      rating: selectedRating,
      createdAt: new Date().toISOString()
    });
    saveState();

    $("review-input").value = "";
    updateStarPicker(0);
    renderDetailReviews();
    renderComplaints();
    showToast("Review posted!", "success");
  }

  function deleteReviewById(reviewId) {
    const me = currentStudent();
    const r = state.reviews.find((item) => item.id === reviewId);
    if (!me || !r || r.authorId !== me.id) return;
    if (!confirm("Delete your review?")) return;
    state.reviews = state.reviews.filter((item) => item.id !== reviewId);
    saveState();
    renderDetailReviews();
    renderComplaints();
    showToast("Review deleted.");
  }

  // ==================== EVENTS ====================
  function bindEvents() {
    $("tab-login").addEventListener("click", () => switchAuthTab("login"));
    $("tab-register").addEventListener("click", () => switchAuthTab("register"));
    $("login-form").addEventListener("submit", (e) => {
      e.preventDefault();
      performLogin($("login-username").value, $("login-password").value);
    });
    $("register-form").addEventListener("submit", performRegister);

    document.querySelectorAll("[data-demo-user]").forEach((btn) => {
      btn.addEventListener("click", () => {
        $("login-username").value = btn.dataset.demoUser;
        $("login-password").value = btn.dataset.demoPass;
        performLogin(btn.dataset.demoUser, btn.dataset.demoPass);
      });
    });

    $("btn-logout").addEventListener("click", logout);
    $("btn-group-info").addEventListener("click", () => openModal("modal-group"));
    $("btn-open-new-complaint").addEventListener("click", openNewComplaintModal);
    $("complaint-form").addEventListener("submit", saveComplaintForm);

    $("complaint-search").addEventListener("input", (e) => {
      filters.query = e.target.value;
      renderComplaints();
    });
    $("complaint-category-filter").addEventListener("change", (e) => {
      filters.category = e.target.value;
      renderComplaints();
    });
    $("complaint-scope-chips").querySelectorAll(".chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        filters.scope = chip.dataset.value;
        syncScopeChips(chip.dataset.value);
        renderComplaints();
      });
    });
    $("btn-reset-filters").addEventListener("click", () => {
      resetFilters();
      renderComplaints();
    });

    $("btn-detail-edit").addEventListener("click", () => {
      if (activeComplaintId != null) openEditComplaintModal(activeComplaintId);
    });
    $("btn-detail-delete").addEventListener("click", () => {
      if (activeComplaintId != null) deleteComplaintById(activeComplaintId);
    });

    document.querySelectorAll("#star-picker .star-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const val = Number(btn.dataset.star);
        updateStarPicker(selectedRating === val ? 0 : val);
      });
    });
    $("add-review-form").addEventListener("submit", postReview);

    $("btn-reset-demo-data").addEventListener("click", () => {
      if (!confirm("Reset all demo data back to default?")) return;
      const keep = state.currentStudentId;
      state = createInitialState();
      if (state.students.some((s) => s.id === keep)) state.currentStudentId = keep;
      saveState();
      closeModal("modal-group");
      resetFilters();
      renderApp();
      showToast("Demo data restored.", "success");
    });

    document.querySelectorAll("[data-close-modal]").forEach((btn) => {
      btn.addEventListener("click", () => closeModal(btn.dataset.closeModal));
    });
    document.querySelectorAll(".modal-backdrop").forEach((backdrop) => {
      backdrop.addEventListener("click", (e) => {
        if (e.target === backdrop) closeModal(backdrop.id);
      });
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        document.querySelectorAll(".modal-backdrop:not(.hidden)").forEach((m) => m.classList.add("hidden"));
      }
    });
  }

  bindEvents();
  renderApp();
})();
