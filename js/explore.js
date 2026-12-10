
const projectGrid = document.querySelector("#projectGrid");
// Preload project images
projects.forEach(function (project) {
    if (project.mainImage) {
        const img = new Image();
        img.src = project.mainImage;
    }
});

const searchInput = document.querySelector("#searchInput");
const sortSelect = document.querySelector("#sortSelect");

const openFiltersBtn = document.querySelector("#openFiltersBtn");
const closeFiltersBtn = document.querySelector("#closeFiltersBtn");
const filterPanel = document.querySelector("#filterPanel");
const filterOverlay = document.querySelector("#filterOverlay");

const applyFiltersBtn = document.querySelector("#applyFiltersBtn");
const resetFiltersBtn = document.querySelector("#resetFiltersBtn");
const resultsCount = document.querySelector("#resultsCount");

let activeCategory = "All";
let activeSort = "newest";


function displayProjects(projectList) {

    projectGrid.innerHTML = projectList.map((project, index) => {

        const imageClasses = [
            "image-one",
            "image-two",
            "image-three"
        ];

        const imageClass = imageClasses[index % 3];

        return `
    <article class="project-card"
        onclick="window.location.href='project.html?id=${project.id}'">

        <div class="project-image ${imageClass}"
     style="${project.mainImage ? `background-image: url('${project.mainImage}')` : ''}">
        </div>

        <h3>${project.title}</h3>

        <p>${project.category}</p>

        <p>Designed in ${project.year}</p>

        <p>${project.location}</p>

    </article>
`;
    }).join("");

}


function filterProjects() {

    const searchTerm = searchInput.value.toLowerCase();

    let filteredProjects = projects.filter(function (project) {

        const matchesSearch =
            project.title.toLowerCase().includes(searchTerm) ||
            project.category.toLowerCase().includes(searchTerm) ||
            project.location.toLowerCase().includes(searchTerm);

        const matchesCategory =
            activeCategory === "All" ||
            project.category === activeCategory;

        return matchesSearch && matchesCategory;

    });


    if (activeSort === "newest") {

        filteredProjects.sort((a, b) => b.year - a.year);

    }

    else if (activeSort === "oldest") {

        filteredProjects.sort((a, b) => a.year - b.year);

    }

    else if (activeSort === "alphabetical") {

        filteredProjects.sort((a, b) =>
            a.title.localeCompare(b.title)
        );

    }


    displayProjects(filteredProjects);

    resultsCount.textContent =
        `${filteredProjects.length} projects found`;

}


// Search

searchInput.addEventListener("input", filterProjects);


// Open panel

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


openFiltersBtn.addEventListener("click", openFilters);

closeFiltersBtn.addEventListener("click", closeFilters);

filterOverlay.addEventListener("click", closeFilters);

document.addEventListener("keydown", function (event) {

    if (event.key === "Escape") {
        closeFilters();
    }

});


// Apply filters

applyFiltersBtn.addEventListener("click", function () {

    const selectedCategory = document.querySelector(
        'input[name="category"]:checked'
    );

    activeCategory = selectedCategory.value;
    activeSort = sortSelect.value;

    filterProjects();
    closeFilters();

});


// Reset filters

resetFiltersBtn.addEventListener("click", function () {

    activeCategory = "All";
    activeSort = "newest";

    searchInput.value = "";

    document.querySelector(
        'input[name="category"][value="All"]'
    ).checked = true;

    sortSelect.value = "newest";

    filterProjects();

});


// Initial display

filterProjects();
