// عناصر اصلی صفحه شیت‌بندی
const sheetCanvas = document.querySelector("#sheetCanvas");
const sheetSlots = document.querySelector("#sheetSlots");

const layoutSelect = document.querySelector("#layoutSelect");
const orientationSelect = document.querySelector("#orientationSelect");
const themeSelect = document.querySelector("#themeSelect");

const accentSwatches = document.querySelectorAll(".accent-swatch");
const toggleNorthArrow = document.querySelector("#toggleNorthArrow");
const toggleScaleBar = document.querySelector("#toggleScaleBar");
const sheetNorthArrow = document.querySelector("#sheetNorthArrow");
const sheetScaleBar = document.querySelector("#sheetScaleBar");
const scaleMidLabel = document.querySelector("#scaleMidLabel");
const scaleMaxLabel = document.querySelector("#scaleMaxLabel");

const sheetTitleInput = document.querySelector("#sheetTitleInput");
const sheetAuthorInput = document.querySelector("#sheetAuthorInput");
const sheetScaleInput = document.querySelector("#sheetScaleInput");
const sheetLocationInput = document.querySelector("#sheetLocationInput");
const sheetConceptInput = document.querySelector("#sheetConceptInput");

const previewTitle = document.querySelector("#previewTitle");
const previewAuthor = document.querySelector("#previewAuthor");
const previewScale = document.querySelector("#previewScale");
const previewLocation = document.querySelector("#previewLocation");
const previewConcept = document.querySelector("#previewConcept");

const selectedFrameIndicator = document.querySelector("#selectedFrameIndicator");
const imageUploadInput = document.querySelector("#imageUploadInput");
const uploadImageBtn = document.querySelector("#uploadImageBtn");
const pinnedProjectsList = document.querySelector("#pinnedProjectsList");
const pinnedInspirationList = document.querySelector("#pinnedInspirationList");
const savedInspirationHeading = document.querySelector("#savedInspirationHeading");
const archiveProjectsList = document.querySelector("#archiveProjectsList");

const autosaveStatus = document.querySelector("#autosaveStatus");
const previewModeBtn = document.querySelector("#previewModeBtn");
const exportPdfBtn = document.querySelector("#exportPdfBtn");
const exportPngBtn = document.querySelector("#exportPngBtn");
const resetSheetBtn = document.querySelector("#resetSheetBtn");

const DRAFT_KEY = "archnova_sheet_draft";
const LIVE_PINS_KEY = "archnova_pinned_live_images";
const isFa = document.documentElement.dir === "rtl";

// ترجمه بخش‌های جدید در حالت فارسی
if (isFa) {
    if (exportPngBtn) exportPngBtn.textContent = "دانلود عکس باکیفیت PNG";
    if (autosaveStatus) autosaveStatus.textContent = "✓ ذخیره خودکار فعال است";
    if (savedInspirationHeading) savedInspirationHeading.textContent = "ذخیره‌شده از گالری الهام";
    if (previewModeBtn) previewModeBtn.textContent = "پیش‌نمایش تمام‌صفحه";

    const accentLabel = document.querySelector("#accentColorLabel");
    const symbolsLabel = document.querySelector("#archSymbolsLabel");
    const northLabel = document.querySelector("#northArrowLabel");
    const scaleLabel = document.querySelector("#scaleBarLabel");

    if (accentLabel) accentLabel.textContent = "رنگ خط کارتوش و مهر";
    if (symbolsLabel) symbolsLabel.textContent = "علائم معماری روی شیت";
    if (northLabel) northLabel.textContent = "فلش جهت شمال";
    if (scaleLabel) scaleLabel.textContent = "مقیاس خطی";
}

let selectedSlotIndex = 0;
let activeAccent = "#762B35";

const defaultCaptions = isFa
    ? [
          "۰۱ — پرسپکتیو اصلی / نمای شاخص",
          "۰۲ — پلان معماری / دیاگرام فضایی",
          "۰۳ — مقطع / جزئیات متریال",
          "۰۴ — نما / سایت‌پلان"
      ]
    : [
          "01 — Main Perspective / Hero View",
          "02 — Floor Plan / Spatial Diagram",
          "03 — Section / Material Detail",
          "04 — Elevation / Site Context"
      ];

let slotsData = defaultCaptions.map(function (caption) {
    return {
        src: "",
        caption: caption,
        fit: "cover"
    };
});

// تبدیل اعداد فارسی/عربی به انگلیسی برای محاسبه دقیق مقیاس خطی
function normalizeDigits(str) {
    return String(str || "")
        .replace(/[۰-۹]/g, (d) => "۰۱۲۳۴۵۶۷۸۹".indexOf(d))
        .replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d));
}

function getScaleBarValues(scaleText) {
    const normalized = normalizeDigits(scaleText);
    const colonMatch = normalized.match(/:\s*(\d+(?:\.\d+)?)/);
    const fallbackMatch = normalized.match(/(\d+(?:\.\d+)?)/);
    const denom = colonMatch
        ? parseFloat(colonMatch[1])
        : fallbackMatch
          ? parseFloat(fallbackMatch[1])
          : 100;

    if (!denom || denom <= 0 || !isFinite(denom)) {
        return { mid: "2.5", max: "5m" };
    }

    // برای یک مقیاس ۵ سانتی‌متری روی کاغذ: طول واقعی = مقیاس / ۲۰ متر
    const maxMeters = Math.round((denom / 20) * 100) / 100;
    const midMeters = Math.round((maxMeters / 2) * 100) / 100;

    return {
        mid: String(midMeters),
        max: `${maxMeters}m`
    };
}

function getEffectiveAccentColor() {
    if (themeSelect.value === "dark" && activeAccent.toLowerCase() === "#302f2b") {
        return "#D8C5A5";
    }
    return activeAccent;
}

function applyAccentColor() {
    const color = getEffectiveAccentColor();
    sheetCanvas.style.setProperty("--sheet-accent", color);

    accentSwatches.forEach(function (btn) {
        const isMatch =
            (btn.getAttribute("data-color") || "").toLowerCase() === activeAccent.toLowerCase();
        btn.classList.toggle("active", isMatch);
    });
}

function syncArchSymbols() {
    const showNorth = toggleNorthArrow ? toggleNorthArrow.checked : false;
    const showScale = toggleScaleBar ? toggleScaleBar.checked : false;

    if (sheetNorthArrow) {
        sheetNorthArrow.style.display = showNorth ? "flex" : "none";
    }
    if (sheetScaleBar) {
        sheetScaleBar.style.display = showScale ? "flex" : "none";
    }

    const scaleValues = getScaleBarValues(sheetScaleInput.value);
    if (scaleMidLabel) scaleMidLabel.textContent = scaleValues.mid;
    if (scaleMaxLabel) scaleMaxLabel.textContent = scaleValues.max;
}

// ذخیره خودکار تنظیمات و شیت در حافظه مرورگر
let saveNoticeTimer = null;

function saveDraft() {
    const draft = {
        layout: layoutSelect.value,
        orientation: orientationSelect.value,
        theme: themeSelect.value,
        accent: activeAccent,
        showNorth: toggleNorthArrow ? toggleNorthArrow.checked : true,
        showScale: toggleScaleBar ? toggleScaleBar.checked : true,
        title: sheetTitleInput.value,
        author: sheetAuthorInput.value,
        scale: sheetScaleInput.value,
        location: sheetLocationInput.value,
        concept: sheetConceptInput.value,
        slots: slotsData
    };

    try {
        localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
        showSaveStatus(isFa ? "✓ تغییرات ذخیره شد" : "✓ Changes saved");
    } catch (error) {
        try {
            const lightDraft = {
                ...draft,
                slots: slotsData.map((s) => ({
                    src: s.src.startsWith("data:") ? "" : s.src,
                    caption: s.caption,
                    fit: s.fit
                }))
            };
            localStorage.setItem(DRAFT_KEY, JSON.stringify(lightDraft));
            showSaveStatus(
                isFa
                    ? "✓ چیدمان ذخیره شد (عکس آپلودی حجیم است)"
                    : "✓ Layout saved (uploaded image too large for browser cache)"
            );
        } catch {
            // نادیده گرفتن خطای پر بودن حافظه
        }
    }
}

function showSaveStatus(message) {
    if (!autosaveStatus) return;
    autosaveStatus.textContent = message;
    clearTimeout(saveNoticeTimer);
    saveNoticeTimer = setTimeout(function () {
        autosaveStatus.textContent = isFa ? "✓ ذخیره خودکار فعال است" : "✓ Auto-save active";
    }, 2200);
}

function loadDraft() {
    try {
        const raw = localStorage.getItem(DRAFT_KEY);
        if (!raw) return;

        const draft = JSON.parse(raw);

        if (draft.layout) layoutSelect.value = draft.layout;
        if (draft.orientation) orientationSelect.value = draft.orientation;
        if (draft.theme) themeSelect.value = draft.theme;
        if (typeof draft.accent === "string") activeAccent = draft.accent;
        if (toggleNorthArrow && typeof draft.showNorth === "boolean") {
            toggleNorthArrow.checked = draft.showNorth;
        }
        if (toggleScaleBar && typeof draft.showScale === "boolean") {
            toggleScaleBar.checked = draft.showScale;
        }

        if (typeof draft.title === "string") sheetTitleInput.value = draft.title;
        if (typeof draft.author === "string") sheetAuthorInput.value = draft.author;
        if (typeof draft.scale === "string") sheetScaleInput.value = draft.scale;
        if (typeof draft.location === "string") sheetLocationInput.value = draft.location;
        if (typeof draft.concept === "string") sheetConceptInput.value = draft.concept;

        if (Array.isArray(draft.slots) && draft.slots.length === 4) {
            slotsData = draft.slots.map(function (slot, idx) {
                return {
                    src: slot.src || "",
                    caption: slot.caption || defaultCaptions[idx],
                    fit: slot.fit === "contain" ? "contain" : "cover"
                };
            });
        }
    } catch {
        // ادامه با مقادیر پیش‌فرض
    }
}

function applyCanvasClasses() {
    sheetCanvas.classList.remove("landscape", "portrait", "theme-ivory", "theme-white", "theme-dark");
    sheetCanvas.classList.add(orientationSelect.value, `theme-${themeSelect.value}`);
    applyAccentColor();
}

function getVisibleSlotCount(layout) {
    if (layout === "duo") return 2;
    if (layout === "editorial" || layout === "showcase") return 3;
    return 4;
}

// ساخت و نمایش فریم‌های شیت
function renderSlots() {
    const currentLayout = layoutSelect.value;
    const count = getVisibleSlotCount(currentLayout);

    if (selectedSlotIndex >= count) {
        selectedSlotIndex = 0;
    }

    sheetSlots.className = `sheet-slots layout-${currentLayout}`;

    sheetSlots.innerHTML = slotsData
        .slice(0, count)
        .map(function (slot, index) {
            const isSelected = index === selectedSlotIndex;
            const isContain = slot.fit === "contain";

            const fitBtnLabel = isFa
                ? isContain
                    ? "پر کردن کادر"
                    : "نمایش کامل"
                : isContain
                  ? "Fill Frame"
                  : "Fit Plan";

            const fitBtnTitle = isFa
                ? "تغییر حالت بین نمایش کامل پلان بدون برش و پر کردن کادر"
                : "Toggle between full uncropped plan (Fit) and edge-to-edge (Fill)";

            return `
                <div class="sheet-slot ${isSelected ? "selected" : ""}" data-index="${index}">
                    <div class="slot-frame ${isContain ? "fit-contain" : "fit-cover"}">
                        ${
                            slot.src
                                ? `
                                    <img src="${slot.src}" alt="">
                                    <div class="slot-controls">
                                        <button type="button" class="slot-fit-btn" data-fit="${index}" title="${fitBtnTitle}">
                                            ${fitBtnLabel}
                                        </button>
                                        <button type="button" class="slot-remove-btn" data-remove="${index}" title="${isFa ? "حذف تصویر" : "Remove image"}">×</button>
                                    </div>
                                `
                                : `
                                    <div class="slot-placeholder">
                                        <span class="slot-number">0${index + 1}</span>
                                        <p>${isFa ? "برای انتخاب و آپلود تصویر کلیک کنید" : "Click to select & upload image"}</p>
                                    </div>
                                `
                        }
                    </div>
                    <div
                        class="slot-caption"
                        contenteditable="true"
                        spellcheck="false"
                        data-caption="${index}"
                    ></div>
                </div>
            `;
        })
        .join("");

    document.querySelectorAll(".slot-caption").forEach(function (captionEl) {
        const idx = Number(captionEl.getAttribute("data-caption"));
        captionEl.textContent = slotsData[idx].caption;
    });

    updateFrameIndicator();
    attachSlotEvents();
}

function updateFrameIndicator() {
    selectedFrameIndicator.textContent = isFa
        ? `فریم انتخاب‌شده: #${selectedSlotIndex + 1} (روی هر فریم شیت کلیک کنید)`
        : `Active Frame: #${selectedSlotIndex + 1} (click any frame on the sheet)`;
}

function attachSlotEvents() {
    document.querySelectorAll(".sheet-slot").forEach(function (slotEl) {
        slotEl.addEventListener("click", function (event) {
            if (
                document.body.classList.contains("sheet-preview-mode") ||
                event.target.closest(".slot-controls") ||
                event.target.closest(".slot-caption")
            ) {
                return;
            }
            selectedSlotIndex = Number(slotEl.getAttribute("data-index"));

            document.querySelectorAll(".sheet-slot").forEach(function (el) {
                el.classList.toggle(
                    "selected",
                    Number(el.getAttribute("data-index")) === selectedSlotIndex
                );
            });
            updateFrameIndicator();
        });

        slotEl.addEventListener("dblclick", function (event) {
            if (
                document.body.classList.contains("sheet-preview-mode") ||
                event.target.closest(".slot-caption") ||
                event.target.closest(".slot-controls")
            ) {
                return;
            }
            selectedSlotIndex = Number(slotEl.getAttribute("data-index"));
            imageUploadInput.click();
        });
    });

    document.querySelectorAll(".slot-fit-btn").forEach(function (btn) {
        btn.addEventListener("click", function (event) {
            event.stopPropagation();
            const idx = Number(btn.getAttribute("data-fit"));
            slotsData[idx].fit = slotsData[idx].fit === "contain" ? "cover" : "contain";
            renderSlots();
            saveDraft();
        });
    });

    document.querySelectorAll(".slot-remove-btn").forEach(function (btn) {
        btn.addEventListener("click", function (event) {
            event.stopPropagation();
            const idx = Number(btn.getAttribute("data-remove"));
            slotsData[idx].src = "";
            slotsData[idx].fit = "cover";
            renderSlots();
            saveDraft();
        });
    });

    document.querySelectorAll(".slot-caption").forEach(function (captionEl) {
        captionEl.addEventListener("input", function () {
            const idx = Number(captionEl.getAttribute("data-caption"));
            slotsData[idx].caption = captionEl.textContent;
            saveDraft();
        });
    });
}

// آپدیت زنده کارتوش و مقیاس خطی
function syncTitleBlock(shouldSave) {
    previewTitle.textContent = sheetTitleInput.value.trim() || (isFa ? "پروژه بدون عنوان" : "Untitled Project");
    previewAuthor.textContent = sheetAuthorInput.value.trim() || "—";
    previewScale.textContent = sheetScaleInput.value.trim() || "—";
    previewLocation.textContent = sheetLocationInput.value.trim() || "—";
    previewConcept.textContent = sheetConceptInput.value.trim() || "";

    syncArchSymbols();
    if (shouldSave) saveDraft();
}

[
    sheetTitleInput,
    sheetAuthorInput,
    sheetScaleInput,
    sheetLocationInput,
    sheetConceptInput
].forEach(function (inputEl) {
    inputEl.addEventListener("input", function () {
        syncTitleBlock(true);
    });
});

layoutSelect.addEventListener("change", function () {
    renderSlots();
    saveDraft();
});

orientationSelect.addEventListener("change", function () {
    applyCanvasClasses();
    saveDraft();
});

themeSelect.addEventListener("change", function () {
    applyCanvasClasses();
    saveDraft();
});

accentSwatches.forEach(function (btn) {
    btn.addEventListener("click", function () {
        activeAccent = btn.getAttribute("data-color") || "#762B35";
        applyAccentColor();
        saveDraft();
    });
});

if (toggleNorthArrow) {
    toggleNorthArrow.addEventListener("change", function () {
        syncArchSymbols();
        saveDraft();
    });
}

if (toggleScaleBar) {
    toggleScaleBar.addEventListener("change", function () {
        syncArchSymbols();
        saveDraft();
    });
}

// حالت پیش‌نمایش تمام‌صفحه
const previewFloatingBar = document.createElement("div");
previewFloatingBar.className = "preview-floating-bar";
previewFloatingBar.innerHTML = `
    <button type="button" id="exitPreviewBtn" class="preview-bar-btn exit-btn">
        ${isFa ? "✕ خروج از پیش‌نمایش (Esc)" : "✕ Exit Preview (Esc)"}
    </button>
    <button type="button" id="previewPrintBtn" class="preview-bar-btn print-btn">
        ${isFa ? "خروجی / چاپ PDF" : "Export / Print PDF"}
    </button>
`;
document.body.appendChild(previewFloatingBar);

function setPreviewMode(enabled) {
    document.body.classList.toggle("sheet-preview-mode", enabled);
    if (enabled) {
        window.scrollTo({ top: 0, behavior: "smooth" });
    }
}

if (previewModeBtn) {
    previewModeBtn.addEventListener("click", function () {
        setPreviewMode(true);
    });
}

previewFloatingBar.querySelector("#exitPreviewBtn").addEventListener("click", function () {
    setPreviewMode(false);
});

previewFloatingBar.querySelector("#previewPrintBtn").addEventListener("click", function () {
    window.print();
});

document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && document.body.classList.contains("sheet-preview-mode")) {
        setPreviewMode(false);
    }
});

// آپلود عکس از کامپیوتر
uploadImageBtn.addEventListener("click", function () {
    imageUploadInput.click();
});

imageUploadInput.addEventListener("change", function (event) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function (loadEvent) {
        slotsData[selectedSlotIndex].src = loadEvent.target.result;
        renderSlots();
        saveDraft();
    };
    reader.readAsDataURL(file);
    imageUploadInput.value = "";
});

// =========================================================
// مدیریت پروژه‌ها و عکس‌های ذخیره‌شده از گالری الهام در سایدبار
// =========================================================

function getPinnedInspirationImages() {
    try {
        return JSON.parse(localStorage.getItem(LIVE_PINS_KEY)) || [];
    } catch {
        return [];
    }
}

function removePinnedInspiration(id) {
    const updated = getPinnedInspirationImages().filter((item) => item.id !== id);
    localStorage.setItem(LIVE_PINS_KEY, JSON.stringify(updated));
    renderPinnedInspiration();
}

function applyInspirationImage(item) {
    slotsData[selectedSlotIndex].src = item.fullUrl || item.thumbUrl;
    slotsData[selectedSlotIndex].caption = item.title || defaultCaptions[selectedSlotIndex];
    renderSlots();
    saveDraft();
}

function createInspirationChip(item) {
    const row = document.createElement("div");
    row.className = "mini-project-item";

    const img = document.createElement("img");
    img.src = item.thumbUrl;
    img.alt = item.title || "";
    img.onerror = function () {
        this.style.display = "none";
    };

    const info = document.createElement("div");
    info.className = "mini-project-info";

    const strong = document.createElement("strong");
    strong.textContent = item.title || (isFa ? "تصویر الهام" : "Inspiration Image");

    const span = document.createElement("span");
    span.textContent = isFa ? "گالری الهام" : "Live Inspiration";

    info.appendChild(strong);
    info.appendChild(span);

    const actions = document.createElement("div");
    actions.className = "mini-project-actions";

    const addBtn = document.createElement("button");
    addBtn.type = "button";
    addBtn.className = "mini-btn use-img-btn";
    addBtn.title = isFa ? "قرار دادن در فریم انتخاب‌شده" : "Put image in active frame";
    addBtn.textContent = isFa ? "+ تصویر" : "+ Img";
    addBtn.addEventListener("click", function () {
        applyInspirationImage(item);
    });

    const delBtn = document.createElement("button");
    delBtn.type = "button";
    delBtn.className = "mini-btn";
    delBtn.title = isFa ? "حذف از لیست ذخیره‌شده" : "Remove from saved list";
    delBtn.textContent = "×";
    delBtn.addEventListener("click", function () {
        removePinnedInspiration(item.id);
    });

    actions.appendChild(addBtn);
    actions.appendChild(delBtn);

    row.appendChild(img);
    row.appendChild(info);
    row.appendChild(actions);

    return row;
}

function renderPinnedInspiration() {
    if (!pinnedInspirationList) return;

    const pinnedImages = getPinnedInspirationImages();
    pinnedInspirationList.innerHTML = "";

    if (pinnedImages.length === 0) {
        pinnedInspirationList.innerHTML = `<p class="empty-mini-note">${
            isFa
                ? "هنوز عکسی از گالری الهام ذخیره نشده. در صفحه اصلی روی «+ ذخیره برای شیت» کلیک کنید."
                : 'No inspiration photos saved yet. Click "+ Save for Sheet" in the Live Inspiration Feed.'
        }</p>`;
        return;
    }

    pinnedImages.forEach(function (item) {
        pinnedInspirationList.appendChild(createInspirationChip(item));
    });
}

function applyProjectImage(project) {
    slotsData[selectedSlotIndex].src = project.mainImage;
    slotsData[selectedSlotIndex].caption = `${project.title} — ${project.location}`;
    renderSlots();
    saveDraft();
}

function fillTitleBlockFromProject(project) {
    sheetTitleInput.value = project.title;
    sheetAuthorInput.value = project.architect || (isFa ? "استودیو آرک‌نووا" : "Studio ArchNova");
    sheetLocationInput.value = `${project.location} · ${project.year}`;
    sheetConceptInput.value = project.description || "";
    syncTitleBlock(true);
}

function createProjectChip(project) {
    const item = document.createElement("div");
    item.className = "mini-project-item";

    item.innerHTML = `
        <img src="${project.mainImage}" alt="${project.title}" onerror="this.style.display='none'">
        <div class="mini-project-info">
            <strong>${project.title}</strong>
            <span>${project.category}</span>
        </div>
        <div class="mini-project-actions">
            <button type="button" class="mini-btn use-img-btn" title="${isFa ? "قرار دادن در فریم انتخاب‌شده" : "Put image in active frame"}">${isFa ? "+ تصویر" : "+ Img"}</button>
            <button type="button" class="mini-btn use-info-btn" title="${isFa ? "پر کردن کارتوش" : "Fill title block"}">${isFa ? "مشخصات" : "Info"}</button>
        </div>
    `;

    item.querySelector(".use-img-btn").addEventListener("click", function () {
        applyProjectImage(project);
    });

    item.querySelector(".use-info-btn").addEventListener("click", function () {
        fillTitleBlockFromProject(project);
    });

    return item;
}

function renderSidebarProjects() {
    const pinnedIds =
        typeof ArchNovaStore !== "undefined" ? ArchNovaStore.getPinnedIds() : [];

    const pinnedProjects = projects.filter(function (project) {
        return pinnedIds.includes(project.id);
    });

    pinnedProjectsList.innerHTML = "";
    if (pinnedProjects.length === 0) {
        pinnedProjectsList.innerHTML = `<p class="empty-mini-note">${
            isFa
                ? "هنوز پروژه‌ای ذخیره نشده. در صفحه هر پروژه روی دکمه افزودن به طراح شیت کلیک کنید."
                : 'No saved projects yet. Click "+ Add to Sheet Designer" on any project page.'
        }</p>`;
    } else {
        pinnedProjects.forEach(function (project) {
            pinnedProjectsList.appendChild(createProjectChip(project));
        });
    }

    renderPinnedInspiration();

    archiveProjectsList.innerHTML = "";
    projects.forEach(function (project) {
        archiveProjectsList.appendChild(createProjectChip(project));
    });
}

// =========================================================
// خروجی مستقیم عکس باکیفیت PNG (شامل فلش شمال، مقیاس خطی و رنگ کارتوش)
// =========================================================

function loadImageElement(src) {
    return new Promise(function (resolve) {
        if (!src) {
            resolve(null);
            return;
        }
        const img = new Image();
        if (src.startsWith("http")) {
            img.crossOrigin = "anonymous";
        }
        img.onload = function () {
            resolve(img);
        };
        img.onerror = function () {
            resolve(null);
        };
        img.src = src;
    });
}

function drawFittedImage(ctx, img, x, y, w, h, fitMode) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();

    if (fitMode === "contain") {
        const pad = 16;
        const availW = w - pad * 2;
        const availH = h - pad * 2;
        const scale = Math.min(availW / img.width, availH / img.height);
        const drawW = img.width * scale;
        const drawH = img.height * scale;
        const dx = x + (w - drawW) / 2;
        const dy = y + (h - drawH) / 2;
        ctx.drawImage(img, dx, dy, drawW, drawH);
    } else {
        const scale = Math.max(w / img.width, h / img.height);
        const drawW = img.width * scale;
        const drawH = img.height * scale;
        const dx = x + (w - drawW) / 2;
        const dy = y + (h - drawH) / 2;
        ctx.drawImage(img, dx, dy, drawW, drawH);
    }

    ctx.restore();
}

function drawWrappedText(ctx, text, x, y, maxWidth, lineHeight, maxLines) {
    const words = text.split(/\s+/);
    let line = "";
    let lineCount = 0;

    for (let i = 0; i < words.length; i++) {
        const testLine = line ? `${line} ${words[i]}` : words[i];
        if (ctx.measureText(testLine).width > maxWidth && line) {
            ctx.fillText(line, x, y + lineCount * lineHeight);
            line = words[i];
            lineCount++;
            if (lineCount >= maxLines - 1) break;
        } else {
            line = testLine;
        }
    }
    if (line && lineCount < maxLines) {
        ctx.fillText(line, x, y + lineCount * lineHeight);
    }
}

function drawNorthArrowOnCanvas(ctx, cx, cy, textColor, accentColor) {
    ctx.save();
    ctx.direction = "ltr";
    ctx.textAlign = "center";

    // حرف N بالای قطب‌نما
    ctx.fillStyle = textColor;
    ctx.font = "bold 16px Arial, sans-serif";
    ctx.fillText("N", cx, cy - 28);

    // دایره ظریف دور فلش
    ctx.strokeStyle = textColor;
    ctx.globalAlpha = 0.55;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy + 4, 22, 0, Math.PI * 2);
    ctx.stroke();

    ctx.globalAlpha = 1;

    // نیمه پرشده فلش (با رنگ انتخابی کارتوش)
    ctx.fillStyle = accentColor;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 18);
    ctx.lineTo(cx, cy + 4);
    ctx.lineTo(cx - 10, cy + 13);
    ctx.closePath();
    ctx.fill();

    // نیمه خطی فلش
    ctx.strokeStyle = textColor;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 18);
    ctx.lineTo(cx + 10, cy + 13);
    ctx.lineTo(cx, cy + 4);
    ctx.closePath();
    ctx.stroke();

    ctx.restore();
}

function drawScaleBarOnCanvas(ctx, x, y, width, textColor, mutedColor, scaleText) {
    const vals = getScaleBarValues(scaleText);
    const barH = 10;
    const segW = width / 4;

    ctx.save();
    ctx.direction = "ltr";

    for (let i = 0; i < 4; i++) {
        const sx = x + i * segW;
        if (i % 2 === 0) {
            ctx.fillStyle = textColor;
            ctx.fillRect(sx, y, segW, barH);
        } else {
            ctx.strokeStyle = textColor;
            ctx.lineWidth = 2;
            ctx.strokeRect(sx, y, segW, barH);
        }
    }

    ctx.fillStyle = mutedColor;
    ctx.font = "bold 15px Arial, sans-serif";

    ctx.textAlign = "left";
    ctx.fillText("0", x, y + 29);

    ctx.textAlign = "center";
    ctx.fillText(vals.mid, x + width / 2, y + 29);

    ctx.textAlign = "right";
    ctx.fillText(vals.max, x + width, y + 29);

    ctx.restore();
}

async function exportSheetAsPng() {
    const originalBtnText = exportPngBtn.textContent;
    exportPngBtn.textContent = isFa ? "در حال ساخت PNG..." : "Generating PNG...";
    exportPngBtn.disabled = true;

    try {
        const isLandscape = orientationSelect.value === "landscape";
        const W = isLandscape ? 2100 : 1485;
        const H = isLandscape ? 1485 : 2100;

        const canvas = document.createElement("canvas");
        canvas.width = W;
        canvas.height = H;
        const ctx = canvas.getContext("2d");

        const effectiveAccent = getEffectiveAccentColor();

        const palettes = {
            ivory: {
                bg: "#F2E8D5",
                text: "#302F2B",
                muted: "#796F60",
                border: "#D8C5A5",
                accent: effectiveAccent,
                kicker: "#176B70",
                slotBg: "rgba(121, 111, 96, 0.08)",
                stamp: effectiveAccent
            },
            white: {
                bg: "#FFFFFF",
                text: "#1F1F1D",
                muted: "#6E6A63",
                border: "#DDD6C7",
                accent: effectiveAccent,
                kicker: "#176B70",
                slotBg: "rgba(121, 111, 96, 0.06)",
                stamp: effectiveAccent
            },
            dark: {
                bg: "#232220",
                text: "#F2E8D5",
                muted: "#D8C5A5",
                border: "#44423D",
                accent: effectiveAccent,
                kicker: "#B49A52",
                slotBg: "rgba(242, 232, 213, 0.05)",
                stamp: effectiveAccent
            }
        };

        const p = palettes[themeSelect.value] || palettes.ivory;
        const displayFont = isFa ? '"Gulzar", "Vazirmatn", serif' : 'Georgia, serif';
        const bodyFont = isFa ? '"Vazirmatn", Tahoma, sans-serif' : 'Arial, sans-serif';

        ctx.fillStyle = p.bg;
        ctx.fillRect(0, 0, W, H);

        const padX = 84;
        const padTop = 76;
        const padBottom = 64;
        const headerH = 148;
        const footerH = 148;

        ctx.direction = isFa ? "rtl" : "ltr";

        const startX = isFa ? W - padX : padX;
        const endX = isFa ? padX : W - padX;

        ctx.textAlign = isFa ? "right" : "left";
        ctx.fillStyle = p.kicker;
        ctx.font = `bold 18px ${bodyFont}`;
        ctx.fillText(
            isFa ? "شیت ارائه معماری ARCHNOVA" : "ARCHNOVA PRESENTATION BOARD",
            startX,
            padTop + 18
        );

        ctx.fillStyle = p.text;
        ctx.font = `${isFa ? "56px" : "60px"} ${displayFont}`;
        ctx.fillText(previewTitle.textContent, startX, padTop + 98);

        const metaCols = [
            { label: isFa ? "مقیاس" : "SCALE", val: previewScale.textContent },
            { label: isFa ? "موقعیت" : "LOCATION", val: previewLocation.textContent },
            { label: isFa ? "معمار" : "ARCHITECT", val: previewAuthor.textContent }
        ];

        ctx.textAlign = isFa ? "left" : "right";
        metaCols.forEach(function (col, i) {
            const offset = i * 240;
            const colX = isFa ? endX + offset : endX - offset;

            ctx.fillStyle = p.muted;
            ctx.font = `bold 16px ${bodyFont}`;
            ctx.fillText(col.label, colX, padTop + 56);

            ctx.fillStyle = p.text;
            ctx.font = `24px ${bodyFont}`;
            ctx.fillText(col.val, colX, padTop + 92);
        });

        const headerLineY = padTop + headerH - 18;
        ctx.strokeStyle = p.accent;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(padX, headerLineY);
        ctx.lineTo(W - padX, headerLineY);
        ctx.stroke();

        const gridTop = headerLineY + 34;
        const gridBottom = H - padBottom - footerH - 28;
        const gridW = W - padX * 2;
        const gridH = gridBottom - gridTop;
        const gap = 30;
        const captionH = 38;

        const layout = layoutSelect.value;
        let rects = [];

        if (layout === "editorial") {
            const topH = (gridH - gap) * 0.58;
            const botH = gridH - gap - topH;
            const halfW = (gridW - gap) / 2;
            rects = [
                { x: padX, y: gridTop, w: gridW, h: topH },
                { x: padX, y: gridTop + topH + gap, w: halfW, h: botH },
                { x: padX + halfW + gap, y: gridTop + topH + gap, w: halfW, h: botH }
            ];
        } else if (layout === "grid") {
            const halfW = (gridW - gap) / 2;
            const halfH = (gridH - gap) / 2;
            rects = [
                { x: padX, y: gridTop, w: halfW, h: halfH },
                { x: padX + halfW + gap, y: gridTop, w: halfW, h: halfH },
                { x: padX, y: gridTop + halfH + gap, w: halfW, h: halfH },
                { x: padX + halfW + gap, y: gridTop + halfH + gap, w: halfW, h: halfH }
            ];
        } else if (layout === "showcase") {
            const leftW = (gridW - gap) * 0.57;
            const rightW = gridW - gap - leftW;
            const halfH = (gridH - gap) / 2;
            rects = [
                { x: padX, y: gridTop, w: leftW, h: gridH },
                { x: padX + leftW + gap, y: gridTop, w: rightW, h: halfH },
                { x: padX + leftW + gap, y: gridTop + halfH + gap, w: rightW, h: halfH }
            ];
        } else {
            const halfW = (gridW - gap) / 2;
            rects = [
                { x: padX, y: gridTop, w: halfW, h: gridH },
                { x: padX + halfW + gap, y: gridTop, w: halfW, h: gridH }
            ];
        }

        const loadedImages = await Promise.all(
            rects.map(function (_, idx) {
                return loadImageElement(slotsData[idx].src);
            })
        );

        rects.forEach(function (rect, idx) {
            const slot = slotsData[idx];
            const imgH = rect.h - captionH;

            ctx.fillStyle = p.slotBg;
            ctx.fillRect(rect.x, rect.y, rect.w, imgH);

            if (loadedImages[idx]) {
                drawFittedImage(ctx, loadedImages[idx], rect.x, rect.y, rect.w, imgH, slot.fit);
            }

            ctx.strokeStyle = p.border;
            ctx.lineWidth = 2;
            ctx.strokeRect(rect.x, rect.y, rect.w, imgH);

            ctx.fillStyle = p.muted;
            ctx.font = `20px ${bodyFont}`;
            ctx.textAlign = isFa ? "right" : "left";
            const capX = isFa ? rect.x + rect.w - 4 : rect.x + 4;
            ctx.fillText(slot.caption || "", capX, rect.y + imgH + 28);
        });

        // بخش کانسپت + علائم معماری + مهر پایین شیت
        const footerLineY = H - padBottom - footerH;
        ctx.strokeStyle = p.border;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(padX, footerLineY);
        ctx.lineTo(W - padX, footerLineY);
        ctx.stroke();

        const showNorth = toggleNorthArrow ? toggleNorthArrow.checked : false;
        const showScale = toggleScaleBar ? toggleScaleBar.checked : false;
        const reserveRight = showNorth || showScale ? 440 : 260;

        ctx.direction = isFa ? "rtl" : "ltr";
        ctx.textAlign = isFa ? "right" : "left";
        ctx.fillStyle = p.muted;
        ctx.font = `bold 16px ${bodyFont}`;
        ctx.fillText(isFa ? "بیانیه کانسپت" : "CONCEPT STATEMENT", startX, footerLineY + 34);

        ctx.fillStyle = p.text;
        ctx.font = `22px ${bodyFont}`;
        drawWrappedText(
            ctx,
            previewConcept.textContent,
            startX,
            footerLineY + 70,
            gridW - reserveRight,
            34,
            3
        );

        // رسم فلش شمال و مقیاس خطی
        const symbolY = footerLineY + 56;
        if (!isFa) {
            if (showNorth) {
                drawNorthArrowOnCanvas(ctx, endX - 24, symbolY, p.text, p.accent);
            }
            if (showScale) {
                const scaleX = showNorth ? endX - 285 : endX - 205;
                drawScaleBarOnCanvas(ctx, scaleX, symbolY - 6, 200, p.text, p.muted, previewScale.textContent);
            }
        } else {
            if (showNorth) {
                drawNorthArrowOnCanvas(ctx, endX + 24, symbolY, p.text, p.accent);
            }
            if (showScale) {
                const scaleX = showNorth ? endX + 85 : endX + 5;
                drawScaleBarOnCanvas(ctx, scaleX, symbolY - 6, 200, p.text, p.muted, previewScale.textContent);
            }
        }

        // مهر ARCHNOVA
        ctx.direction = "ltr";
        ctx.textAlign = isFa ? "left" : "right";
        ctx.fillStyle = p.stamp;
        ctx.font = "bold 30px Georgia, serif";
        ctx.fillText("ARCHNOVA.", endX, H - padBottom - 4);

        const pngDataUrl = canvas.toDataURL("image/png");
        const downloadLink = document.createElement("a");
        const safeName = (sheetTitleInput.value.trim() || "ArchNova-Sheet")
            .replace(/[^\w\u0600-\u06FF-]+/g, "_");
        downloadLink.download = `${safeName}.png`;
        downloadLink.href = pngDataUrl;
        downloadLink.click();
    } catch (err) {
        alert(
            isFa
                ? "به دلیل محدودیت امنیتی مرورگر روی فایل‌های محلی (file://)، وقتی از عکس‌های پوشه پروژه استفاده شده باشد خروجی PNG مسدود می‌شود.\n\nراه‌حل:\n۱. از لینک آنلاین گیت‌هاب استفاده کنید.\n۲. یا از دکمه «خروجی / چاپ PDF» استفاده کنید."
                : "Browser security blocks PNG export on local file:// pages when using local folder images.\n\nSolutions:\n1. Use your live GitHub Pages link.\n2. Or use 'Export / Print PDF'."
        );
    } finally {
        exportPngBtn.textContent = originalBtnText;
        exportPngBtn.disabled = false;
    }
}

exportPdfBtn.addEventListener("click", function () {
    window.print();
});

exportPngBtn.addEventListener("click", exportSheetAsPng);

resetSheetBtn.addEventListener("click", function () {
    slotsData = defaultCaptions.map(function (caption) {
        return { src: "", caption: caption, fit: "cover" };
    });
    selectedSlotIndex = 0;
    activeAccent = "#762B35";
    if (toggleNorthArrow) toggleNorthArrow.checked = true;
    if (toggleScaleBar) toggleScaleBar.checked = true;
    localStorage.removeItem(DRAFT_KEY);
    applyCanvasClasses();
    syncArchSymbols();
    renderSlots();
    showSaveStatus(isFa ? "✓ شیت پاک شد" : "✓ Sheet cleared");
});

// اجرای اولیه صفحه
loadDraft();
applyCanvasClasses();
syncTitleBlock(false);
renderSlots();
renderSidebarProjects();

// =========================================================
// DRAG & DROP: UPLOAD FROM DESKTOP + SWAP FRAMES ON SHEET
// =========================================================

(function initSheetDragAndDrop() {
    if (!sheetSlots) return;

    let draggedSlotIndex = null;

    // فعال‌سازی قابلیت کشیدن فقط برای فریم‌هایی که تصویر دارند
    function enableFrameDragging() {
        sheetSlots.querySelectorAll(".sheet-slot").forEach(function (slotEl) {
            const frame = slotEl.querySelector(".slot-frame");
            const img = frame ? frame.querySelector("img") : null;

            if (frame) {
                frame.setAttribute("draggable", img ? "true" : "false");
                frame.classList.toggle("is-draggable", Boolean(img));
            }
            if (img) {
                img.setAttribute("draggable", "false");
            }
        });
    }

    function clearDragVisuals() {
        sheetSlots.querySelectorAll(".sheet-slot").forEach(function (el) {
            el.classList.remove("is-dragging", "is-drag-over");
        });
    }

    // جلوگیری از باز شدن ناخواسته عکس در مرورگر اگر کنار فریم رها شد
    ["dragover", "drop"].forEach(function (evtName) {
        window.addEventListener(evtName, function (event) {
            if (
                event.dataTransfer &&
                event.dataTransfer.types &&
                Array.from(event.dataTransfer.types).includes("Files")
            ) {
                event.preventDefault();
            }
        });
    });

    sheetSlots.addEventListener("dragstart", function (event) {
        if (
            document.body.classList.contains("sheet-preview-mode") ||
            event.target.closest(".slot-controls, .slot-caption")
        ) {
            event.preventDefault();
            return;
        }

        const slotEl = event.target.closest(".sheet-slot");
        if (!slotEl) return;

        const idx = Number(slotEl.getAttribute("data-index"));
        if (!slotsData[idx] || !slotsData[idx].src) {
            event.preventDefault();
            return;
        }

        draggedSlotIndex = idx;
        event.dataTransfer.effectAllowed = "move";
        event.dataTransfer.setData("text/plain", String(idx));
        slotEl.classList.add("is-dragging");
    });

    sheetSlots.addEventListener("dragover", function (event) {
        if (document.body.classList.contains("sheet-preview-mode")) return;

        const slotEl = event.target.closest(".sheet-slot");
        if (!slotEl) return;

        event.preventDefault();
        const targetIndex = Number(slotEl.getAttribute("data-index"));
        event.dataTransfer.dropEffect = draggedSlotIndex !== null ? "move" : "copy";

        sheetSlots.querySelectorAll(".sheet-slot").forEach(function (el) {
            const isTarget = el === slotEl && targetIndex !== draggedSlotIndex;
            el.classList.toggle("is-drag-over", isTarget);
        });
    });

    sheetSlots.addEventListener("dragleave", function (event) {
        const slotEl = event.target.closest(".sheet-slot");
        if (slotEl && !slotEl.contains(event.relatedTarget)) {
            slotEl.classList.remove("is-drag-over");
        }
    });

    sheetSlots.addEventListener("drop", function (event) {
        event.preventDefault();
        clearDragVisuals();

        if (document.body.classList.contains("sheet-preview-mode")) {
            draggedSlotIndex = null;
            return;
        }

        const targetSlot = event.target.closest(".sheet-slot");
        if (!targetSlot) {
            draggedSlotIndex = null;
            return;
        }

        const targetIndex = Number(targetSlot.getAttribute("data-index"));

        // حالت ۱: کشیدن مستقیم عکس از پوشه کامپیوتر روی فریم
        const files = event.dataTransfer ? event.dataTransfer.files : null;
        if (files && files.length > 0) {
            const imageFile = Array.from(files).find(function (f) {
                return f.type.startsWith("image/") || /\.(jpe?g|png|webp|gif)$/i.test(f.name);
            });

            if (imageFile) {
                const reader = new FileReader();
                reader.onload = function (loadEvent) {
                    slotsData[targetIndex].src = loadEvent.target.result;
                    selectedSlotIndex = targetIndex;
                    renderSlots();
                    saveDraft();
                };
                reader.readAsDataURL(imageFile);
            }

            draggedSlotIndex = null;
            return;
        }

        // حالت ۲: جابه‌جایی دو فریم با کشیدن روی هم
        if (draggedSlotIndex !== null && draggedSlotIndex !== targetIndex) {
            const temp = slotsData[draggedSlotIndex];
            slotsData[draggedSlotIndex] = slotsData[targetIndex];
            slotsData[targetIndex] = temp;

            selectedSlotIndex = targetIndex;
            renderSlots();
            saveDraft();
        }

        draggedSlotIndex = null;
    });

    sheetSlots.addEventListener("dragend", function () {
        clearDragVisuals();
        draggedSlotIndex = null;
    });

    // همگام‌سازی خودکار بعد از هر بار تغییر چیدمان یا رندر مجدد فریم‌ها
    const slotObserver = new MutationObserver(enableFrameDragging);
    slotObserver.observe(sheetSlots, { childList: true });

    enableFrameDragging();
})();
