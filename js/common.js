// ۱. حافظه مشترک پروژه‌های ذخیره‌شده برای Sheet Designer
const ArchNovaStore = {
    KEY: "archnova_board_projects",

    getPinnedIds() {
        try {
            return JSON.parse(localStorage.getItem(this.KEY)) || [];
        } catch {
            return [];
        }
    },

    isPinned(id) {
        return this.getPinnedIds().includes(Number(id));
    },

    togglePin(id) {
        const numericId = Number(id);
        const current = this.getPinnedIds();
        const updated = current.includes(numericId)
            ? current.filter((item) => item !== numericId)
            : [...current, numericId];

        localStorage.setItem(this.KEY, JSON.stringify(updated));
        return updated.includes(numericId);
    }
};

// ۲. مدیریت زبان سایت (EN / FA)
const ArchNovaLang = {
    KEY: "archnova_lang",

    get() {
        return localStorage.getItem(this.KEY) || "en";
    },

    set(lang) {
        localStorage.setItem(this.KEY, lang);
        window.location.reload();
    }
};

const currentLang = ArchNovaLang.get();

// بارگذاری خودکار فونت فارسی وزیرمتن
(function loadPersianFont() {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "https://fonts.googleapis.com/css2?family=Gulzar&family=Vazirmatn:wght@400;600;700&display=swap";
    document.head.appendChild(link);
})();

// تنظیم جهت صفحه و جایگزینی اطلاعات فارسی پروژه‌ها قبل از اجرای بقیه اسکریپت‌ها
if (currentLang === "fa") {
    document.documentElement.lang = "fa";
    document.documentElement.dir = "rtl";

    if (typeof projects !== "undefined" && Array.isArray(projects)) {
        projects.forEach(function (project) {
            if (project.fa) {
                project.title = project.fa.title || project.title;
                project.location = project.fa.location || project.location;
                project.description = project.fa.description || project.description;
                project.architect = project.fa.architect || project.architect;
                project.area = project.fa.area || project.area;
                project.materials = project.fa.materials || project.materials;
                project.status = project.fa.status || project.status;
            }
        });
    }
} else {
    document.documentElement.lang = "en";
    document.documentElement.dir = "ltr";
}

// فرهنگ لغت دسته‌بندی‌ها
const categoryFaMap = {
    Residential: "مسکونی",
    Public: "عمومی",
    Cultural: "فرهنگی",
    Landscape: "منظر و محوطه"
};

function replaceCategoriesToFa(text) {
    let result = text;
    Object.keys(categoryFaMap).forEach(function (key) {
        result = result.replace(new RegExp(`\\b${key}\\b`, "g"), categoryFaMap[key]);
    });
    return result;
}

// راه‌اندازی دکمه‌های زبان و ترجمه متن‌های صفحه پس از بارگذاری
document.addEventListener("DOMContentLoaded", function () {
    // فعال کردن دکمه‌های EN / FA در هدر
    const langSpans = document.querySelectorAll(".language span");
    if (langSpans.length >= 2) {
        const enBtn = langSpans[0];
        const faBtn = langSpans[1];

        enBtn.classList.toggle("active-lang", currentLang === "en");
        faBtn.classList.toggle("active-lang", currentLang === "fa");

        enBtn.addEventListener("click", function () {
            if (currentLang !== "en") ArchNovaLang.set("en");
        });

        faBtn.addEventListener("click", function () {
            if (currentLang !== "fa") ArchNovaLang.set("fa");
        });
    }

    if (currentLang !== "fa") return;

    // ابزار کمکی برای تغییر متن بدون خطا
    function setText(selector, text) {
        const el = document.querySelector(selector);
        if (el) el.textContent = text;
    }

    // هدر و فوتر مشترک
    const navLinks = document.querySelectorAll(".navigation a");
    const navFa = ["کاوش پروژه‌ها", "دسته‌بندی‌ها", "طراح شیت"];
    navLinks.forEach(function (link, idx) {
        if (navFa[idx]) link.textContent = navFa[idx];
    });
    setText(".footer p", "ArchNova. — طراحی‌شده برای ذهن‌های خلاق.");

    // صفحه اصلی (index.html)
    setText(".eyebrow", "معماری · طراحی · ایده");
    setText(".hero h1", "فضاها داستان‌ها را روایت می‌کنند.");
    const persianSub = document.querySelector(".hero .persian-text");
    if (persianSub) {
        persianSub.textContent = "Spaces tell stories.";
        persianSub.setAttribute("dir", "ltr");
    }
    setText(
        ".hero .description",
        "پروژه‌های معماری را کشف کنید، ایده‌های خلاقانه ببینید و طرح‌های خود را به شیت ارائه تبدیل کنید."
    );
    setText(".explore-button", "مشاهده پروژه‌ها ←");
    setText(".section-heading h2", "پروژه‌های برگزیده");
    setText(".section-heading p", "Featured Architectural Projects");

    const searchInputEl = document.querySelector("#searchInput");
    if (searchInputEl) searchInputEl.placeholder = "جستجو در پروژه‌های معماری...";

    setText("#openFiltersBtn span:first-child", "فیلترها");
    setText(".filter-panel-header h3", "فیلترها");

    const filterTitles = document.querySelectorAll(".filter-group h4");
    if (filterTitles[0]) filterTitles[0].textContent = "مرتب‌سازی بر اساس";
    if (filterTitles[1]) filterTitles[1].textContent = "دسته‌بندی پروژه";

    const sortOptions = {
        newest: "جدیدترین",
        oldest: "قدیمی‌ترین",
        alphabetical: "حروف الفبا"
    };
    document.querySelectorAll("#sortSelect option").forEach(function (opt) {
        if (sortOptions[opt.value]) opt.textContent = sortOptions[opt.value];
    });

    const radioLabels = {
        All: "همه پروژه‌ها",
        Residential: "مسکونی",
        Public: "عمومی",
        Cultural: "فرهنگی",
        Landscape: "منظر و محوطه"
    };
    document.querySelectorAll(".filter-group label").forEach(function (label) {
        const input = label.querySelector("input");
        if (input && radioLabels[input.value]) {
            label.lastChild.textContent = " " + radioLabels[input.value];
        }
    });

    setText("#resetFiltersBtn", "پاک کردن");
    setText("#applyFiltersBtn", "اعمال فیلتر");
    setText(".categories h2", "جستجو بر اساس دسته‌بندی");

    document.querySelectorAll(".category-list article").forEach(function (tile) {
        const key = tile.getAttribute("data-category");
        if (key && categoryFaMap[key]) {
            tile.textContent = categoryFaMap[key];
        }
    });

    // صفحه جزئیات پروژه (project.html)
    const factMap = {
        ARCHITECT: "معمار",
        AREA: "متراژ",
        MATERIALS: "متریال",
        STATUS: "وضعیت"
    };
    document.querySelectorAll(".fact-item span").forEach(function (span) {
        const key = span.textContent.trim().toUpperCase();
        if (factMap[key]) span.textContent = factMap[key];
    });
    setText(".project-description h2", "کانسپت معماری");
    setText(".project-actions-box h3", "شیت ارائه");
    setText(
        ".project-actions-box p",
        "این پروژه را ذخیره کنید تا تصویر و مشخصات آن را در صفحه طراح شیت استفاده کنید."
    );
    setText(".project-gallery h2", "گالری پروژه");
    setText(".back-to-explore", "→ بازگشت به پروژه‌ها");
    setText(".not-found-state h1", "پروژه پیدا نشد");

    // صفحه طراح شیت (sheet-designer.html)
    setText(".sidebar-header h2", "طراح شیت");
    setText(".sidebar-header p", "ابزار چیدمان شیت ارائه معماری");

    const controlHeadings = document.querySelectorAll(".control-section h3");
    if (controlHeadings[0]) controlHeadings[0].textContent = "۱. چیدمان و کاغذ";
    if (controlHeadings[1]) controlHeadings[1].textContent = "۲. کارتوش معماری";
    if (controlHeadings[2]) controlHeadings[2].textContent = "۳. افزودن تصویر به فریم";

    const labelMap = {
        layoutSelect: "قالب چیدمان",
        orientationSelect: "جهت کاغذ",
        themeSelect: "رنگ کاغذ",
        sheetTitleInput: "عنوان پروژه",
        sheetAuthorInput: "معمار / دانشجو",
        sheetScaleInput: "مقیاس",
        sheetLocationInput: "موقعیت و سال",
        sheetConceptInput: "توضیح کانسپت"
    };
    Object.keys(labelMap).forEach(function (id) {
        const label = document.querySelector(`label[for="${id}"]`);
        if (label) label.textContent = labelMap[id];
    });

    const optionMap = {
        editorial: "سرمقاله‌ای (۱ بزرگ بالا + ۲ پایین)",
        grid: "شبکه کلاسیک (۴ فریم مساوی)",
        showcase: "ویترین عمودی (۱ بلند + ۲ کناری)",
        duo: "مینیمال دوتایی (۲ فریم بزرگ)",
        landscape: "افقی (A3)",
        portrait: "عمودی (A3)",
        ivory: "کرم آرک‌نووا",
        white: "سفید استودیویی",
        dark: "ذغالی تیره"
    };
    document.querySelectorAll(".designer-sidebar option").forEach(function (opt) {
        if (optionMap[opt.value]) opt.textContent = optionMap[opt.value];
    });

    // مقادیر پیش‌فرض فارسی برای کارتوش شیت
    const sheetTitleIn = document.querySelector("#sheetTitleInput");
    if (sheetTitleIn && sheetTitleIn.value === "Modern Residence") {
        sheetTitleIn.value = "اقامتگاه مدرن";
        document.querySelector("#sheetAuthorInput").value = "استودیو آرک‌نووا";
        document.querySelector("#sheetLocationInput").value = "تهران، ایران · ۱۴۰۴";
        document.querySelector("#sheetConceptInput").value =
            "مطالعه معماری معاصر با تمرکز بر نور طبیعی، هندسه شفاف و توالی فضایی.";
        sheetTitleIn.dispatchEvent(new Event("input"));
    }

    setText("#uploadImageBtn", "+ آپلود رندر / پلان از سیستم");
    const savedHeaders = document.querySelectorAll(".saved-projects-block h4");
    if (savedHeaders[0]) savedHeaders[0].textContent = "ذخیره‌شده از بخش کاوش";
    if (savedHeaders[1]) savedHeaders[1].textContent = "انتخاب سریع از آرشیو";
    setText(
        ".empty-mini-note",
        "هنوز پروژه‌ای ذخیره نشده. در صفحه هر پروژه روی دکمه افزودن به طراح شیت کلیک کنید."
    );
    setText("#exportPdfBtn", "خروجی / چاپ PDF");
    setText("#resetSheetBtn", "پاک کردن شیت");
    setText(
        ".stage-hint",
        "روی هر فریم کلیک کنید تا انتخاب شود، سپس از پنل کناری تصویر آپلود کنید یا پروژه انتخاب کنید. برای ویرایش زیرنویس، مستقیم روی متن زیر هر عکس کلیک کنید."
    );
    setText(".sheet-kicker", "شیت ارائه معماری ARCHNOVA");

    const sheetMetaMap = {
        ARCHITECT: "معمار",
        LOCATION: "موقعیت",
        SCALE: "مقیاس",
        "CONCEPT STATEMENT": "بیانیه کانسپت"
    };
    document.querySelectorAll(".meta-label").forEach(function (el) {
        const key = el.textContent.trim().toUpperCase();
        if (sheetMetaMap[key]) el.textContent = sheetMetaMap[key];
    });

    // ترجمه بخش‌های پویا (که بعد از جستجو، فیلتر یا کلیک تغییر می‌کنند)
    let isUpdatingDynamic = false;

    function translateDynamicParts() {
        if (isUpdatingDynamic) return;
        isUpdatingDynamic = true;

        // شمارنده نتایج صفحه اصلی
        const resCount = document.querySelector("#resultsCount");
        if (resCount) {
            const match = resCount.textContent.match(/^(\d+)\s+projects?\s+found$/i);
            if (match) resCount.textContent = `${match[1]} پروژه پیدا شد`;
        }

        // دسته‌بندی روی کارت‌ها و صفحه جزئیات و سایدبار شیت
        document
            .querySelectorAll(".project-card p, .detail-category, .mini-project-info span")
            .forEach(function (el) {
                const updated = replaceCategoriesToFa(el.textContent);
                if (updated !== el.textContent) el.textContent = updated;
            });

        // وضعیت خالی جستجو
        const emptyBtn = document.querySelector("#emptyResetBtn");
        if (emptyBtn) {
            if (emptyBtn.textContent.trim() === "Show All Projects") {
                emptyBtn.textContent = "نمایش همه پروژه‌ها";
            }
            const emptyP = emptyBtn.previousElementSibling;
            if (emptyP && emptyP.textContent.includes("No architectural projects")) {
                emptyP.textContent = "هیچ پروژه معماری با جستجوی شما پیدا نشد.";
            }
        }

        // دکمه ذخیره در صفحه جزئیات
        const pinBtn = document.querySelector("#pinBoardBtn");
        if (pinBtn) {
            const txt = pinBtn.textContent.trim();
            if (txt === "✓ Saved to Sheet Designer") {
                pinBtn.textContent = "✓ ذخیره شد در طراح شیت";
            } else if (txt === "+ Add to Sheet Designer") {
                pinBtn.textContent = "+ افزودن به طراح شیت";
            }
        }

        // دکمه‌های کوچک سایدبار شیت
        document.querySelectorAll(".use-img-btn").forEach(function (btn) {
            if (btn.textContent.trim() === "+ Img") btn.textContent = "+ تصویر";
        });
        document.querySelectorAll(".use-info-btn").forEach(function (btn) {
            if (btn.textContent.trim() === "Info") btn.textContent = "مشخصات";
        });

        // راهنمای فریم انتخاب‌شده و متن داخل فریم‌های خالی
        const frameInd = document.querySelector("#selectedFrameIndicator");
        if (frameInd) {
            const match = frameInd.textContent.match(/Active Frame:\s*#(\d+)/i);
            if (match) {
                frameInd.textContent = `فریم انتخاب‌شده: #${match[1]} (روی هر فریم شیت کلیک کنید)`;
            }
        }
        document.querySelectorAll(".slot-placeholder p").forEach(function (p) {
            if (p.textContent.trim() === "Click to select & upload image") {
                p.textContent = "برای انتخاب و آپلود تصویر کلیک کنید";
            }
        });

        isUpdatingDynamic = false;
    }

    translateDynamicParts();

    // زیر نظر گرفتن تغییرات زنده برای حفظ ترجمه هنگام کار با صفحه
    const observer = new MutationObserver(translateDynamicParts);
    [
        "#projectGrid",
        "#resultsCount",
        "#pinBoardBtn",
        "#sheetSlots",
        "#selectedFrameIndicator"
    ].forEach(function (selector) {
        const target = document.querySelector(selector);
        if (target) {
            observer.observe(target, { childList: true, subtree: true, characterData: true });
        }
    });
});

// =========================================================
// POLISH PACK: FAVICON, INSPIRATION NAV LINK & SAVED BADGE
// =========================================================

(function initArchNovaPolish() {
    const isFaPage = document.documentElement.dir === "rtl";

    // ۱. ساخت آیکون اختصاصی تب مرورگر (کاشی شمسه ایرانی)
    const faviconSvg = `
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
            <polygon points="32,2 41,11 53,11 53,23 62,32 53,41 53,53 41,53 32,62 23,53 11,53 11,41 2,32 11,23 11,11 23,11" fill="#263F70" stroke="#B49A52" stroke-width="3.5"/>
            <circle cx="32" cy="32" r="15" fill="#176B70" stroke="#F2E8D5" stroke-width="2.5"/>
            <polygon points="32,21 37,27 43,32 37,37 32,43 27,37 21,32 27,27" fill="#762B35"/>
            <circle cx="32" cy="32" r="3.8" fill="#B49A52"/>
        </svg>
    `.trim();

    let faviconEl = document.querySelector('link[rel="icon"]');
    if (!faviconEl) {
        faviconEl = document.createElement("link");
        faviconEl.rel = "icon";
        document.head.appendChild(faviconEl);
    }
    faviconEl.type = "image/svg+xml";
    faviconEl.href = "data:image/svg+xml," + encodeURIComponent(faviconSvg);

    // ۲. اضافه کردن لینک «گالری الهام» به منوی بالای همه صفحات
    const nav = document.querySelector(".navigation");
    const designerLink = nav ? nav.querySelector('a[href*="sheet-designer.html"]') : null;

    if (nav && designerLink && !nav.querySelector('a[href*="#inspiration"]')) {
        const isHomePage = Boolean(document.querySelector("#inspiration"));
        const inspLink = document.createElement("a");
        inspLink.href = isHomePage ? "#inspiration" : "index.html#inspiration";
        inspLink.textContent = isFaPage ? "گالری الهام" : "Inspiration";
        nav.insertBefore(inspLink, designerLink);
    }

    // ۳. ساخت و به‌روزرسانی زنده شمارنده آیتم‌های ذخیره‌شده کنار «طراح شیت»
    if (!designerLink) return;

    let badge = designerLink.querySelector(".nav-badge");
    if (!badge) {
        badge = document.createElement("span");
        badge.className = "nav-badge";
        badge.style.display = "none";
        designerLink.appendChild(badge);
    }

    let lastTotal = -1;

    function getTotalSavedCount() {
        let projectsCount = 0;
        if (
            typeof ArchNovaStore !== "undefined" &&
            typeof ArchNovaStore.getPinnedIds === "function"
        ) {
            projectsCount = ArchNovaStore.getPinnedIds().length;
        }

        let liveCount = 0;
        try {
            const liveSaved = JSON.parse(
                localStorage.getItem("archnova_pinned_live_images") || "[]"
            );
            liveCount = Array.isArray(liveSaved) ? liveSaved.length : 0;
        } catch {
            liveCount = 0;
        }

        return projectsCount + liveCount;
    }

    function updateSavedBadge(animate) {
        const total = getTotalSavedCount();

        if (total > 0) {
            badge.textContent = isFaPage ? total.toLocaleString("fa-IR") : String(total);
            badge.style.display = "inline-flex";

            if (animate && total !== lastTotal) {
                badge.classList.remove("badge-pop");
                void badge.offsetWidth;
                badge.classList.add("badge-pop");
            }
        } else {
            badge.style.display = "none";
        }

        lastTotal = total;
    }

    // اجرای اولیه و هماهنگ‌سازی خودکار با هر کلیک روی دکمه‌های ذخیره یا حذف
    updateSavedBadge(false);

    document.addEventListener(
        "click",
        function (event) {
            if (
                event.target.closest(
                    ".pin-save-btn, .pin-board-btn, .saved-live-block .mini-btn"
                )
            ) {
                setTimeout(function () {
                    updateSavedBadge(true);
                }, 25);
            }
        },
        true
    );

    window.addEventListener("storage", function () {
        updateSavedBadge(false);
    });

    window.addEventListener("pageshow", function () {
        updateSavedBadge(false);
    });
})();

// =========================================================
// GLOBAL DARK MODE TOGGLE (ALL PAGES + PERSISTENT STORAGE)
// =========================================================

(function initArchNovaDarkMode() {
    const THEME_KEY = "archnova_theme";
    const isFaPage = document.documentElement.dir === "rtl";

    const moonSvg = `
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>
        </svg>
    `.trim();

    const sunSvg = `
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <circle cx="12" cy="12" r="5"></circle>
            <line x1="12" y1="1" x2="12" y2="3"></line>
            <line x1="12" y1="21" x2="12" y2="23"></line>
            <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line>
            <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line>
            <line x1="1" y1="12" x2="3" y2="12"></line>
            <line x1="21" y1="12" x2="23" y2="12"></line>
            <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line>
            <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>
        </svg>
    `.trim();

    function getSavedTheme() {
        try {
            return localStorage.getItem(THEME_KEY) === "dark" ? "dark" : "light";
        } catch {
            return "light";
        }
    }

    function applyTheme(theme) {
        const isDark = theme === "dark";
        document.documentElement.setAttribute("data-theme", isDark ? "dark" : "light");

        const btn = document.querySelector("#themeToggleBtn");
        if (btn) {
            btn.innerHTML = isDark ? sunSvg : moonSvg;
            const label = isDark
                ? isFaPage
                    ? "تغییر به حالت روشن"
                    : "Switch to Light Mode"
                : isFaPage
                  ? "تغییر به حالت شب"
                  : "Switch to Dark Mode";
            btn.setAttribute("title", label);
            btn.setAttribute("aria-label", label);
            btn.setAttribute("aria-pressed", String(isDark));
        }
    }

    // اعمال فوری تم ذخیره‌شده هنگام باز شدن صفحه
    applyTheme(getSavedTheme());

    // ساخت دکمه تغییر تم داخل نوار بالای صفحه
    const nav = document.querySelector(".navigation");
    if (nav && !document.querySelector("#themeToggleBtn")) {
        const toggleBtn = document.createElement("button");
        toggleBtn.type = "button";
        toggleBtn.id = "themeToggleBtn";
        toggleBtn.className = "theme-toggle-btn";
        nav.appendChild(toggleBtn);

        applyTheme(getSavedTheme());

        toggleBtn.addEventListener("click", function () {
            const nextTheme =
                document.documentElement.getAttribute("data-theme") === "dark"
                    ? "light"
                    : "dark";
            try {
                localStorage.setItem(THEME_KEY, nextTheme);
            } catch {
                // نادیده گرفتن خطای دسترسی به حافظه
            }
            applyTheme(nextTheme);
        });
    }

    // هماهنگ‌سازی تم هنگام بازگشت با دکمه Back یا تغییر در تب دیگر
    window.addEventListener("storage", function (event) {
        if (event.key === THEME_KEY) {
            applyTheme(getSavedTheme());
        }
    });

    window.addEventListener("pageshow", function () {
        applyTheme(getSavedTheme());
    });
})();

// =========================================================
// RESPONSIVE MOBILE HAMBURGER MENU (ALL PAGES)
// =========================================================

(function initArchNovaMobileMenu() {
    const header = document.querySelector(".header");
    const nav = document.querySelector(".navigation");
    if (!header || !nav || document.querySelector("#mobileMenuBtn")) return;

    const isFaPage = document.documentElement.dir === "rtl";

    // اطمینان از اینکه هدر برای قرارگیری دقیق منوی کشویی موقعیت معتبر دارد
    if (window.getComputedStyle(header).position === "static") {
        header.style.position = "relative";
    }

    const menuIconSvg = `
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
            <line x1="3" y1="6" x2="21" y2="6"></line>
            <line x1="3" y1="12" x2="21" y2="12"></line>
            <line x1="3" y1="18" x2="21" y2="18"></line>
        </svg>
    `.trim();

    const closeIconSvg = `
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
        </svg>
    `.trim();

    const menuBtn = document.createElement("button");
    menuBtn.type = "button";
    menuBtn.id = "mobileMenuBtn";
    menuBtn.className = "mobile-menu-btn";
    menuBtn.setAttribute("aria-expanded", "false");
    menuBtn.setAttribute("aria-label", isFaPage ? "باز کردن منو" : "Open menu");
    menuBtn.innerHTML = menuIconSvg;

    nav.parentNode.insertBefore(menuBtn, nav);

    function setMenuState(open) {
        nav.classList.toggle("mobile-open", open);
        menuBtn.classList.toggle("is-open", open);
        menuBtn.setAttribute("aria-expanded", String(open));
        menuBtn.setAttribute(
            "aria-label",
            open
                ? isFaPage
                    ? "بستن منو"
                    : "Close menu"
                : isFaPage
                  ? "باز کردن منو"
                  : "Open menu"
        );
        menuBtn.innerHTML = open ? closeIconSvg : menuIconSvg;
    }

    menuBtn.addEventListener("click", function (event) {
        event.stopPropagation();
        setMenuState(!nav.classList.contains("mobile-open"));
    });

    // بستن خودکار منو بعد از کلیک روی هر لینک
    nav.addEventListener("click", function (event) {
        if (event.target.closest("a")) {
            setMenuState(false);
        }
    });

    // بستن منو با کلیک بیرون از هدر
    document.addEventListener("click", function (event) {
        if (
            nav.classList.contains("mobile-open") &&
            !header.contains(event.target)
        ) {
            setMenuState(false);
        }
    });

    // بستن منو با کلید Esc یا بزرگ شدن صفحه
    document.addEventListener("keydown", function (event) {
        if (event.key === "Escape" && nav.classList.contains("mobile-open")) {
            setMenuState(false);
        }
    });

    window.addEventListener("resize", function () {
        if (window.innerWidth > 820 && nav.classList.contains("mobile-open")) {
            setMenuState(false);
        }
    });
})();
