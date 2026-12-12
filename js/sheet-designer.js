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
const archiveProjectsList = document.querySelector("#archiveProjectsList");

const exportPdfBtn = document.querySelector("#exportPdfBtn");
const resetSheetBtn = document.querySelector("#resetSheetBtn");

// وضعیت فعلی شیت (حداکثر ۴ فریم عکس)
let selectedSlotIndex = 0;

const defaultCaptions = [
    "01 — Main Perspective / Hero View",
    "02 — Floor Plan / Spatial Diagram",
    "03 — Section / Material Detail",
    "04 — Elevation / Site Context"
];

let slotsData = defaultCaptions.map(function (caption) {
    return {
        src: "",
        caption: caption
    };
});

// تعداد فریم‌های قابل نمایش برای هر قالب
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

            return `
                <div class="sheet-slot ${isSelected ? "selected" : ""}" data-index="${index}">
                    <div class="slot-frame">
                        ${
                            slot.src
                                ? `
                                    <img src="${slot.src}" alt="${slot.caption}">
                                    <button type="button" class="slot-remove-btn" data-remove="${index}" title="Remove image">×</button>
                                `
                                : `
                                    <div class="slot-placeholder">
                                        <span class="slot-number">0${index + 1}</span>
                                        <p>Click to select & upload image</p>
                                    </div>
                                `
                        }
                    </div>
                    <div
                        class="slot-caption"
                        contenteditable="true"
                        spellcheck="false"
                        data-caption="${index}"
                    >${slot.caption}</div>
                </div>
            `;
        })
        .join("");

    updateFrameIndicator();
    attachSlotEvents();
}

function updateFrameIndicator() {
    selectedFrameIndicator.textContent = `Active Frame: #${selectedSlotIndex + 1} (click any frame on the sheet)`;
}

function attachSlotEvents() {
    // انتخاب فریم با کلیک
    document.querySelectorAll(".sheet-slot").forEach(function (slotEl) {
        slotEl.addEventListener("click", function (event) {
            if (event.target.closest(".slot-remove-btn") || event.target.closest(".slot-caption")) {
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

        // دابل‌کلیک روی فریم خالی برای باز کردن مستقیم پنجره آپلود
        slotEl.addEventListener("dblclick", function (event) {
            if (event.target.closest(".slot-caption")) return;
            selectedSlotIndex = Number(slotEl.getAttribute("data-index"));
            imageUploadInput.click();
        });
    });

    // دکمه حذف عکس از یک فریم
    document.querySelectorAll(".slot-remove-btn").forEach(function (btn) {
        btn.addEventListener("click", function (event) {
            event.stopPropagation();
            const idx = Number(btn.getAttribute("data-remove"));
            slotsData[idx].src = "";
            renderSlots();
        });
    });

    // ذخیره خودکار کپشن‌ها وقتی کاربر مستقیم رویشان تایپ می‌کند
    document.querySelectorAll(".slot-caption").forEach(function (captionEl) {
        captionEl.addEventListener("input", function () {
            const idx = Number(captionEl.getAttribute("data-caption"));
            slotsData[idx].caption = captionEl.textContent;
        });
    });
}

// آپدیت زنده کارتوش معماری
function syncTitleBlock() {
    previewTitle.textContent = sheetTitleInput.value.trim() || "Untitled Project";
    previewAuthor.textContent = sheetAuthorInput.value.trim() || "—";
    previewScale.textContent = sheetScaleInput.value.trim() || "—";
    previewLocation.textContent = sheetLocationInput.value.trim() || "—";
    previewConcept.textContent = sheetConceptInput.value.trim() || "";
}

[
    sheetTitleInput,
    sheetAuthorInput,
    sheetScaleInput,
    sheetLocationInput,
    sheetConceptInput
].forEach(function (inputEl) {
    inputEl.addEventListener("input", syncTitleBlock);
});

// تغییر قالب، جهت و رنگ کاغذ
layoutSelect.addEventListener("change", renderSlots);

orientationSelect.addEventListener("change", function () {
    sheetCanvas.classList.remove("landscape", "portrait");
    sheetCanvas.classList.add(orientationSelect.value);
});

themeSelect.addEventListener("change", function () {
    sheetCanvas.classList.remove("theme-ivory", "theme-white", "theme-dark");
    sheetCanvas.classList.add(`theme-${themeSelect.value}`);
});

// آپلود عکس از کامپیوتر کاربر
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
    };
    reader.readAsDataURL(file);

    // خالی کردن مقدار تا دوباره بتوان همان فایل را انتخاب کرد
    imageUploadInput.value = "";
});

// پر کردن شیت با عکس یا اطلاعات یک پروژه از آرشیو
function applyProjectImage(project) {
    slotsData[selectedSlotIndex].src = project.mainImage;
    slotsData[selectedSlotIndex].caption = `${project.title} — ${project.location}`;
    renderSlots();
}

function fillTitleBlockFromProject(project) {
    sheetTitleInput.value = project.title;
    sheetAuthorInput.value = project.architect || "Studio ArchNova";
    sheetLocationInput.value = `${project.location} · ${project.year}`;
    sheetConceptInput.value = project.description || "";
    syncTitleBlock();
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
            <button type="button" class="mini-btn use-img-btn" title="Put image in active frame">+ Img</button>
            <button type="button" class="mini-btn use-info-btn" title="Fill title block">Info</button>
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

// نمایش پروژه‌های ذخیره‌شده و آرشیو در منوی سمت چپ
function renderSidebarProjects() {
    const pinnedIds =
        typeof ArchNovaStore !== "undefined" ? ArchNovaStore.getPinnedIds() : [];

    const pinnedProjects = projects.filter(function (project) {
        return pinnedIds.includes(project.id);
    });

    pinnedProjectsList.innerHTML = "";
    if (pinnedProjects.length === 0) {
        pinnedProjectsList.innerHTML = `<p class="empty-mini-note">No saved projects yet. Click "+ Add to Sheet Designer" on any project page.</p>`;
    } else {
        pinnedProjects.forEach(function (project) {
            pinnedProjectsList.appendChild(createProjectChip(project));
        });
    }

    archiveProjectsList.innerHTML = "";
    projects.forEach(function (project) {
        archiveProjectsList.appendChild(createProjectChip(project));
    });
}

// دکمه خروجی PDF / پرینت
exportPdfBtn.addEventListener("click", function () {
    window.print();
});

// دکمه پاک کردن شیت
resetSheetBtn.addEventListener("click", function () {
    slotsData = defaultCaptions.map(function (caption) {
        return { src: "", caption: caption };
    });
    selectedSlotIndex = 0;
    renderSlots();
});

// اجرای اولیه صفحه
syncTitleBlock();
renderSlots();
renderSidebarProjects();
