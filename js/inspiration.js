// گالری الهام زنده معماری متصل به دسته‌بندی‌های باکیفیت Wikimedia Commons (بدون نیاز به فیلترشکن)

const LIVE_PINS_KEY = "archnova_pinned_live_images";
const isFaLive = document.documentElement.dir === "rtl";

const liveGrid = document.querySelector("#liveFeedGrid");
const liveSearchForm = document.querySelector("#liveSearchForm");
const liveSearchInput = document.querySelector("#liveSearchInput");
const liveChipsContainer = document.querySelector("#liveTagChips");
const liveStatusText = document.querySelector("#liveStatusText");
const liveLoadMoreBtn = document.querySelector("#liveLoadMoreBtn");
const liveLightbox = document.querySelector("#liveLightbox");
const liveLightboxImg = document.querySelector("#liveLightboxImg");
const liveLightboxCaption = document.querySelector("#liveLightboxCaption");
const liveLightboxClose = document.querySelector("#liveLightboxClose");

// دسته‌بندی‌های دست‌چین‌شده و باکیفیت معماری (همگی دارای صدها عکس واقعی و مرتبط)
const liveTopics = [
    {
        labelEn: "Iranian Architecture",
        labelFa: "معماری ایرانی",
        category: "Category:Quality_images_of_architecture_in_Iran"
    },
    {
        labelEn: "World Architecture",
        labelFa: "سازه‌ها و معماری جهان",
        category: "Category:Quality_images_of_architectural_structures"
    },
    {
        labelEn: "Interior Spaces",
        labelFa: "طراحی داخلی",
        category: "Category:Quality_images_of_building_interiors"
    },
    {
        labelEn: "Facades & Brick",
        labelFa: "نما و مصالح",
        category: "Category:Facades"
    },
    {
        labelEn: "Plans & Drawings",
        labelFa: "پلان و ترسیمات",
        category: "Category:Floor_plans"
    },
    {
        labelEn: "Gardens & Landscape",
        labelFa: "باغ و منظر",
        category: "Category:Quality_images_of_gardens"
    }
];

// ترجمه کلمات پرکاربرد فارسی برای جستجوی دستی
const faToEnKeywords = {
    "معماری ایرانی": "Iran architecture",
    "معماری": "architecture",
    "مدرن": "modern building",
    "مسکونی": "modern house",
    "ویلا": "villa architecture",
    "آجر": "brick building facade",
    "بتن": "concrete architecture",
    "پلان": "floor plan",
    "مقطع": "architectural section",
    "نما": "building facade",
    "داخلی": "building interior",
    "باغ": "Persian garden",
    "حیاط": "courtyard architecture",
    "گنبد": "Persian dome",
    "یزد": "Yazd architecture",
    "اصفهان": "Isfahan architecture",
    "شیراز": "Shiraz architecture",
    "تهران": "Tehran architecture"
};

// کلمات غیرمرتبطی که نباید در گالری معماری نمایش داده شوند
const noisePattern =
    /\b(logo|map|flag|coat of arms|stamp|signature|portrait|urinal|toilet|restroom|sink|grave|cemetery|plaque|poster|ticket|newspaper|screenshot|selfie|scaffolding|einrüstung|diagram|chart|signage)\b/i;

let currentMode = "category"; // "category" یا "search"
let currentTarget = liveTopics[0].category;
let nextContinueToken = null;
let isFetchingLive = false;
let activeRequestId = 0;

// ذخیره و خواندن عکس‌های آنلاین برای طراح شیت
function getPinnedLiveImages() {
    try {
        return JSON.parse(localStorage.getItem(LIVE_PINS_KEY)) || [];
    } catch {
        return [];
    }
}

function isLiveImagePinned(id) {
    return getPinnedLiveImages().some((item) => item.id === id);
}

function togglePinLiveImage(item) {
    const current = getPinnedLiveImages();
    const exists = current.some((p) => p.id === item.id);
    const updated = exists
        ? current.filter((p) => p.id !== item.id)
        : [item, ...current];

    localStorage.setItem(LIVE_PINS_KEY, JSON.stringify(updated));
    return !exists;
}

// تنظیم متن‌های فارسی
function applyLiveSectionLanguage() {
    if (!isFaLive) return;

    const heading = document.querySelector("#liveInspirationHeading");
    const sub = document.querySelector("#liveInspirationSub");
    const searchBtn = document.querySelector("#liveSearchBtn");

    if (heading) heading.textContent = "گالری الهام زنده";
    if (sub) sub.textContent = "تصاویر دست‌چین‌شده معماری مستقیم از سرور (بدون نیاز به فیلترشکن)";
    if (liveSearchInput) {
        liveSearchInput.placeholder = "جستجو (مثلاً: یزد، نما، پلان، یا brick facade)...";
    }
    if (searchBtn) searchBtn.textContent = "جستجو";
    if (liveLoadMoreBtn) liveLoadMoreBtn.textContent = "بارگذاری عکس‌های بیشتر";
}

// نمایش کارت‌های اسکلتون متحرک برای بارگذاری نرم و بدون پرش
function showSkeletonCards() {
    const heights = [230, 310, 260, 290, 240, 320, 270, 250];
    liveGrid.innerHTML = heights
        .map(function (h) {
            return `
                <div class="pin-skeleton-card" aria-hidden="true">
                    <div class="pin-skeleton-img" style="height: ${h}px;"></div>
                    <div class="pin-skeleton-line"></div>
                </div>
            `;
        })
        .join("");
}

// ساخت دکمه‌های موضوعی
function renderTopicChips() {
    liveChipsContainer.innerHTML = liveTopics
        .map(function (topic, index) {
            return `
                <button
                    type="button"
                    class="live-chip ${index === 0 ? "active" : ""}"
                    data-category="${topic.category}"
                >
                    ${isFaLive ? topic.labelFa : topic.labelEn}
                </button>
            `;
        })
        .join("");

    document.querySelectorAll(".live-chip").forEach(function (btn) {
        btn.addEventListener("click", function () {
            document.querySelectorAll(".live-chip").forEach((b) => b.classList.remove("active"));
            btn.classList.add("active");
            liveSearchInput.value = "";

            currentMode = "category";
            currentTarget = btn.getAttribute("data-category");
            fetchLiveImages(true);
        });
    });
}

function cleanImageTitle(rawTitle) {
    return rawTitle
        .replace(/^File:/i, "")
        .replace(/\.[a-z0-9]+$/i, "")
        .replace(/[_-]+/g, " ")
        .trim();
}

function prepareSearchQuery(rawInput) {
    const trimmed = rawInput.trim();
    if (!trimmed) return "architecture";

    if (faToEnKeywords[trimmed]) {
        return faToEnKeywords[trimmed];
    }

    let translated = trimmed;
    Object.keys(faToEnKeywords).forEach(function (faWord) {
        if (translated.includes(faWord)) {
            translated = translated.replace(faWord, faToEnKeywords[faWord]);
        }
    });

    return translated;
}

// ساخت آدرس درخواست به سرور بر اساس حالت دسته‌بندی یا جستجو
function buildApiUrl(isReset) {
    const baseParams = {
        action: "query",
        prop: "imageinfo",
        iiprop: "url|size|mime",
        iiurlwidth: "640",
        format: "json",
        origin: "*"
    };

    if (currentMode === "category") {
        baseParams.generator = "categorymembers";
        baseParams.gcmtitle = currentTarget;
        baseParams.gcmtype = "file";
        baseParams.gcmlimit = "22";
        if (!isReset && nextContinueToken) {
            baseParams.gcmcontinue = nextContinueToken;
        }
    } else {
        baseParams.generator = "search";
        baseParams.gsrnamespace = "6";
        baseParams.gsrsearch = `${currentTarget} filetype:bitmap`;
        baseParams.gsrlimit = "22";
        if (!isReset && nextContinueToken) {
            baseParams.gsroffset = String(nextContinueToken);
        }
    }

    return "https://commons.wikimedia.org/w/api.php?" + new URLSearchParams(baseParams).toString();
}

// دریافت تصاویر از سرور
async function fetchLiveImages(resetGrid) {
    const thisRequest = ++activeRequestId;
    isFetchingLive = true;

    if (resetGrid) {
        nextContinueToken = null;
        showSkeletonCards();
        liveLoadMoreBtn.style.display = "none";
    } else {
        liveLoadMoreBtn.disabled = true;
        liveLoadMoreBtn.textContent = isFaLive ? "در حال بارگذاری..." : "Loading...";
    }

    liveStatusText.textContent = "";

    try {
        const response = await fetch(buildApiUrl(resetGrid));
        if (!response.ok) throw new Error("Network error");

        const data = await response.json();

        // اگر کاربر وسط کار دسته دیگری را زد، پاسخ قدیمی را نادیده بگیر
        if (thisRequest !== activeRequestId) return;

        const pagesObj = data.query && data.query.pages ? data.query.pages : null;

        if (!pagesObj) {
            if (resetGrid) {
                liveGrid.innerHTML = `
                    <div class="live-empty">
                        ${isFaLive ? "تصویری برای این جستجو پیدا نشد. کلمه ساده‌تری امتحان کنید." : "No images found. Try a simpler architectural keyword."}
                    </div>
                `;
            }
            liveLoadMoreBtn.style.display = "none";
            return;
        }

        const validItems = Object.values(pagesObj)
            .map(function (page) {
                const info = page.imageinfo && page.imageinfo[0];
                if (!info || !info.thumburl) return null;
                if (!["image/jpeg", "image/png", "image/webp"].includes(info.mime)) return null;
                if (info.width < 450 || info.height < 350) return null;

                const cleanTitle = cleanImageTitle(page.title);
                if (noisePattern.test(cleanTitle)) return null;

                // حذف عکس‌های خیلی کشیده یا خیلی باریک که چیدمان را خراب می‌کنند
                const tw = info.thumbwidth || info.width;
                const th = info.thumbheight || info.height;
                const ratio = tw / th;
                if (ratio > 2.3 || ratio < 0.48) return null;

                return {
                    id: `wiki_${page.pageid}`,
                    title: cleanTitle,
                    thumbUrl: info.thumburl,
                    fullUrl: info.thumburl,
                    width: tw,
                    height: th
                };
            })
            .filter(Boolean);

        if (resetGrid) {
            liveGrid.innerHTML = "";
        }

        if (validItems.length === 0 && resetGrid) {
            liveGrid.innerHTML = `
                <div class="live-empty">
                    ${isFaLive ? "تصویر مرتبطی برای این عبارت پیدا نشد." : "No matching photos found for this query."}
                </div>
            `;
            liveLoadMoreBtn.style.display = "none";
            return;
        }

        const fragment = document.createDocumentFragment();

        validItems.forEach(function (item) {
            const pinned = isLiveImagePinned(item.id);
            const card = document.createElement("article");
            card.className = "pin-card";

            // رزرو دقیق فضای عکس با aspect-ratio برای حذف کامل پرش و گلیچ
            card.innerHTML = `
                <div class="pin-image-wrap" style="aspect-ratio: ${item.width} / ${item.height};">
                    <img
                        src="${item.thumbUrl}"
                        alt="${item.title}"
                        width="${item.width}"
                        height="${item.height}"
                        loading="lazy"
                        decoding="async"
                    >
                    <button
                        type="button"
                        class="pin-save-btn ${pinned ? "pinned" : ""}"
                    >
                        ${
                            pinned
                                ? isFaLive
                                    ? "✓ ذخیره شد"
                                    : "✓ Saved"
                                : isFaLive
                                  ? "+ ذخیره برای شیت"
                                  : "+ Save for Sheet"
                        }
                    </button>
                </div>
                <p class="pin-title">${item.title}</p>
            `;

            const wrap = card.querySelector(".pin-image-wrap");
            const img = card.querySelector("img");

            function markLoaded() {
                img.classList.add("is-loaded");
                wrap.classList.add("is-loaded");
            }

            if (img.complete && img.naturalWidth > 0) {
                markLoaded();
            } else {
                img.addEventListener("load", markLoaded);
                img.addEventListener("error", function () {
                    card.remove();
                });
            }

            // بزرگ‌نمایی عکس با کلیک
            img.addEventListener("click", function () {
                liveLightboxImg.src = item.fullUrl;
                liveLightboxImg.alt = item.title;
                liveLightboxCaption.textContent = item.title;
                liveLightbox.classList.add("open");
                liveLightbox.setAttribute("aria-hidden", "false");
            });

            // ذخیره برای طراح شیت
            const saveBtn = card.querySelector(".pin-save-btn");
            saveBtn.addEventListener("click", function (event) {
                event.stopPropagation();
                const nowPinned = togglePinLiveImage(item);
                saveBtn.classList.toggle("pinned", nowPinned);
                saveBtn.textContent = nowPinned
                    ? isFaLive
                        ? "✓ ذخیره شد"
                        : "✓ Saved"
                    : isFaLive
                      ? "+ ذخیره برای شیت"
                      : "+ Save for Sheet";
            });

            fragment.appendChild(card);
        });

        liveGrid.appendChild(fragment);

        // بررسی وجود صفحه بعدی برای دکمه «بارگذاری بیشتر»
        const nextToken =
            data.continue &&
            (currentMode === "category" ? data.continue.gcmcontinue : data.continue.gsroffset);

        if (nextToken) {
            nextContinueToken = nextToken;
            liveLoadMoreBtn.style.display = "inline-block";
            liveLoadMoreBtn.disabled = false;
            liveLoadMoreBtn.textContent = isFaLive ? "بارگذاری عکس‌های بیشتر" : "Load More Inspiration";
        } else {
            nextContinueToken = null;
            liveLoadMoreBtn.style.display = "none";
        }
    } catch (error) {
        if (thisRequest !== activeRequestId) return;

        if (resetGrid) {
            liveGrid.innerHTML = `
                <div class="live-empty">
                    <p>${isFaLive ? "ارتباط با سرور تصاویر برقرار نشد. اینترنت خود را چک کنید و دوباره تلاش کنید." : "Could not reach the image server. Check your connection and try again."}</p>
                    <button type="button" id="retryLiveBtn" class="live-retry-btn">
                        ${isFaLive ? "تلاش مجدد" : "Try Again"}
                    </button>
                </div>
            `;
            const retryBtn = document.querySelector("#retryLiveBtn");
            if (retryBtn) {
                retryBtn.addEventListener("click", function () {
                    fetchLiveImages(true);
                });
            }
        }
    } finally {
        if (thisRequest === activeRequestId) {
            isFetchingLive = false;
        }
    }
}

// جستجوی دستی کاربر
if (liveSearchForm) {
    liveSearchForm.addEventListener("submit", function (event) {
        event.preventDefault();
        const userText = liveSearchInput.value.trim();
        if (!userText) return;

        document.querySelectorAll(".live-chip").forEach((b) => b.classList.remove("active"));
        currentMode = "search";
        currentTarget = prepareSearchQuery(userText);
        fetchLiveImages(true);
    });
}

// دکمه بارگذاری بیشتر
if (liveLoadMoreBtn) {
    liveLoadMoreBtn.addEventListener("click", function () {
        if (!isFetchingLive && nextContinueToken) {
            fetchLiveImages(false);
        }
    });
}

// بستن پنجره بزرگ‌نمایی
if (liveLightbox && liveLightboxClose) {
    const closeLiveLightbox = function () {
        liveLightbox.classList.remove("open");
        liveLightbox.setAttribute("aria-hidden", "true");
    };

    liveLightboxClose.addEventListener("click", closeLiveLightbox);
    liveLightbox.addEventListener("click", function (event) {
        if (event.target === liveLightbox) closeLiveLightbox();
    });
    document.addEventListener("keydown", function (event) {
        if (event.key === "Escape") closeLiveLightbox();
    });
}

// اجرای اولیه
if (liveGrid) {
    applyLiveSectionLanguage();
    renderTopicChips();
    fetchLiveImages(true);
}
