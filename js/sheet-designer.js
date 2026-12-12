// عناصر اصلی صفحه شیت‌بندی
const sheetCanvas = document.querySelector("#sheetCanvas");
const sheetSlots = document.querySelector("#sheetSlots");

const layoutSelect = document.querySelector("#layoutSelect");
const orientationSelect = document.querySelector("#orientationSelect");
const themeSelect = document.querySelector("#themeSelect");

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
}

let selectedSlotIndex = 0;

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

// ذخیره خودکار تنظیمات و شیت در حافظه مرورگر
let saveNoticeTimer = null;

function saveDraft() {
    const draft = {
        layout: layoutSelect.value,
        orientation: orientationSelect.value,
        theme: themeSelect.value,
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

    // قرار دادن ایمن متن کپشن‌ها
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
            if (event.target.closest(".slot-caption") || event.target.closest(".slot-controls")) {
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

// آپدیت زنده کارتوش معماری
function syncTitleBlock(shouldSave) {
    previewTitle.textContent = sheetTitleInput.value.trim() || (isFa ? "پروژه بدون عنوان" : "Untitled Project");
    previewAuthor.textContent = sheetAuthorInput.value.trim() || "—";
    previewScale.textContent = sheetScaleInput.value.trim() || "—";
    previewLocation.textContent = sheetLocationInput.value.trim() || "—";
    previewConcept.textContent = sheetConceptInput.value.trim() || "";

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
// خروجی مستقیم عکس باکیفیت PNG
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

        const palettes = {
            ivory: {
                bg: "#F2E8D5",
                text: "#302F2B",
                muted: "#796F60",
                border: "#D8C5A5",
                accent: "#762B35",
                kicker: "#176B70",
                slotBg: "rgba(121, 111, 96, 0.08)",
                stamp: "#762B35"
            },
            white: {
                bg: "#FFFFFF",
                text: "#1F1F1D",
                muted: "#6E6A63",
                border: "#DDD6C7",
                accent: "#762B35",
                kicker: "#176B70",
                slotBg: "rgba(121, 111, 96, 0.06)",
                stamp: "#762B35"
            },
            dark: {
                bg: "#232220",
                text: "#F2E8D5",
                muted: "#D8C5A5",
                border: "#44423D",
                accent: "#762B35",
                kicker: "#B49A52",
                slotBg: "rgba(242, 232, 213, 0.05)",
                stamp: "#B49A52"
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
        const footerH = 136;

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

        const footerLineY = H - padBottom - footerH;
        ctx.strokeStyle = p.border;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(padX, footerLineY);
        ctx.lineTo(W - padX, footerLineY);
        ctx.stroke();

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
            gridW - 260,
            34,
            3
        );

        ctx.direction = "ltr";
        ctx.textAlign = isFa ? "left" : "right";
        ctx.fillStyle = p.stamp;
        ctx.font = 'bold 30px Georgia, serif';
        ctx.fillText("ARCHNOVA.", endX, H - padBottom - 10);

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
                ? "به دلیل محدودیت امنیتی مرورگر روی فایل‌های محلی (file://)، وقتی از عکس‌های پوشه پروژه استفاده شده باشد خروجی PNG مسدود می‌شود.\n\nراه‌حل:\n۱. از دکمه «خروجی / چاپ PDF» استفاده کنید (همیشه کار می‌کند).\n۲. یا عکس را از گالری الهام / آپلود از سیستم وارد کنید.\n۳. یا سایت را با Live Server در VS Code (یا روی اینترنت) باز کنید."
                : "Browser security blocks PNG export on local file:// pages when using local folder images.\n\nSolutions:\n1. Use 'Export / Print PDF' (always works).\n2. Use Live Inspiration images or upload from your PC.\n3. Open the project via VS Code Live Server or a web host."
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
    localStorage.removeItem(DRAFT_KEY);
    renderSlots();
    showSaveStatus(isFa ? "✓ شیت پاک شد" : "✓ Sheet cleared");
});

// اجرای اولیه صفحه
loadDraft();
applyCanvasClasses();
syncTitleBlock(false);
renderSlots();
renderSidebarProjects();
