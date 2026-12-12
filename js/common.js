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

// ۳. انیمیشن نرم هنگام رفتن از یک صفحه به صفحه دیگر
document.addEventListener("click", function (event) {
    const link = event.target.closest("a");
    if (!link) return;

    const destination = link.getAttribute("href");
    const isNewTabClick = event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;

    if (
        !isNewTabClick &&
        destination &&
        !destination.startsWith("#") &&
        !destination.startsWith("http") &&
        !link.hasAttribute("target")
    ) {
        event.preventDefault();
        document.body.classList.add("page-exit");

        setTimeout(function () {
            window.location.href = destination;
        }, 280);
    }
});

// رفع مشکل صفحه سفید هنگام زدن دکمه بازگشت (Back) مرورگر
window.addEventListener("pageshow", function () {
    document.body.classList.remove("page-exit");
});
