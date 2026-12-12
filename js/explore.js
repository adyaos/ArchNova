const projectGrid = document.querySelector("#projectGrid");
const searchInput = document.querySelector("#searchInput");
const sortSelect = document.querySelector("#sortSelect");

const openFiltersBtn = document.querySelector("#openFiltersBtn");
const closeFiltersBtn = document.querySelector("#closeFiltersBtn");
const filterPanel = document.querySelector("#filterPanel");
const filterOverlay = document.querySelector("#filterOverlay");

const applyFiltersBtn = document.querySelector("#applyFiltersBtn");
const resetFiltersBtn = document.querySelector("#resetFiltersBtn");
const resultsCount = document.querySelector("#resultsCount");
const categoryTiles = document.querySelectorAll(".category-list article");

let activeCategory = "All";
let activeSort = "newest";

// پیش‌بارگذاری عکس‌های پروژه‌ها برای نمایش سریع‌تر
projects.forEach(function (project) {
    if (project.mainImage) {
        const img = new Image();
        img.src = project.mainImage;
    }
});

function displayProjects(projectList) {
    if (projectList.length === 0) {
        projectGrid.innerHTML = `
            <div style="grid-column: 1 / -1; text-align: center; padding: 48px 20px; border: 1px dashed rgba(242, 232, 213, 0.45);">
                <p style="margin-bottom: 16px; color: var(--sandstone);">No architectural projects match your search.</p>
                <button type="button" id="emptyResetBtn" style="padding: 10px 20px; border: 1px solid var(--ivory); background: transparent; color: var(--ivory); cursor: pointer;">
                    Show All Projects
                </button>
            </div>
        `;

        document
            .querySelector("#emptyResetBtn")
            .addEventListener("click", resetFilters);
        return;
    }

    const imageClasses = ["image-one", "image-two", "image-three"];

    projectGrid.innerHTML = projectList
        .map(function (project, index) {
            const imageClass = imageClasses[index % 3];

            return `
                <a class="project-card" href="project.html?id=${project.id}">
                    <div
                        class="project-image ${imageClass}"
                        style="${project.mainImage ? `background-image: url('${project.mainImage}')` : ""}"
                    ></div>

                    <h3>${project.title}</h3>
                    <p>${project.category} · ${project.location} · ${project.year}</p>
                </a>
            `;
        })
        .join("");
}

function filterProjects() {
    const searchTerm = searchInput.value.trim().toLowerCase();

    let filteredProjects = projects.filter(function (project) {
        const matchesSearch =
            project.title.toLowerCase().includes(searchTerm) ||
            project.category.toLowerCase().includes(searchTerm) ||
            project.location.toLowerCase().includes(searchTerm) ||
            (project.architect && project.architect.toLowerCase().includes(searchTerm));

        const matchesCategory =
            activeCategory === "All" || project.category === activeCategory;

        return matchesSearch && matchesCategory;
    });

    if (activeSort === "newest") {
        filteredProjects.sort((a, b) => b.year - a.year);
    } else if (activeSort === "oldest") {
        filteredProjects.sort((a, b) => a.year - b.year);
    } else if (activeSort === "alphabetical") {
        filteredProjects.sort((a, b) => a.title.localeCompare(b.title));
    }

    displayProjects(filteredProjects);

    const word = filteredProjects.length === 1 ? "project" : "projects";
    resultsCount.textContent = `${filteredProjects.length} ${word} found`;
}

function openFilters() {
    filterPanel.classList.add("open");
    filterOverlay.classList.add("visible");
    document.body.style.overflow = "hidden";
}

function closeFilters() {
    filterPanel.classList.remove("open");
    filterOverlay.classList.remove("visible");
    document.body.style.overflow = "";
}

function resetFilters() {
    activeCategory = "All";
    activeSort = "newest";
    searchInput.value = "";

    const allRadio = document.querySelector('input[name="category"][value="All"]');
    if (allRadio) allRadio.checked = true;
    sortSelect.value = "newest";

    filterProjects();
}

// جستجو
searchInput.addEventListener("input", filterProjects);

// باز و بسته کردن پنل فیلتر
openFiltersBtn.addEventListener("click", openFilters);
closeFiltersBtn.addEventListener("click", closeFilters);
filterOverlay.addEventListener("click", closeFilters);

document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
        closeFilters();
    }
});

// اعمال و ریست فیلترها
applyFiltersBtn.addEventListener("click", function () {
    const selectedCategory = document.querySelector('input[name="category"]:checked');
    activeCategory = selectedCategory ? selectedCategory.value : "All";
    activeSort = sortSelect.value;

    filterProjects();
    closeFilters();
});

resetFiltersBtn.addEventListener("click", resetFilters);

// کلیک روی کارت‌های دسته‌بندی پایین صفحه
categoryTiles.forEach(function (tile) {
    tile.style.cursor = "pointer";

    tile.addEventListener("click", function () {
        const chosenCategory =
            tile.getAttribute("data-category") || tile.textContent.trim();

        activeCategory = chosenCategory;
        searchInput.value = "";

        const matchingRadio = document.querySelector(
            `input[name="category"][value="${chosenCategory}"]`
        );
        if (matchingRadio) matchingRadio.checked = true;

        filterProjects();

        const exploreSection =
            document.querySelector("#explore") || document.querySelector(".projects");
        if (exploreSection) {
            exploreSection.scrollIntoView({ behavior: "smooth" });
        }
    });
});

// نمایش اولیه پروژه‌ها
filterProjects();
