// گرفتن شماره پروژه از آدرس صفحه
const params = new URLSearchParams(window.location.search);
const projectId = Number(params.get("id"));

// پیدا کردن پروژه از داخل فایل data.js
const selectedProject = projects.find(function (project) {
    return project.id === projectId;
});

const projectDetails = document.querySelector("#projectDetails");

if (selectedProject) {
    // تغییر عنوان تب مرورگر به اسم پروژه
    document.title = `${selectedProject.title} | ArchNova`;

    const materialsText =
        selectedProject.materials && selectedProject.materials.length > 0
            ? selectedProject.materials.join(", ")
            : "—";

    const isPinned =
        typeof ArchNovaStore !== "undefined" &&
        ArchNovaStore.isPinned(selectedProject.id);

    projectDetails.innerHTML = `
        <article class="project-detail">

            <div class="project-detail-hero">
                <img
                    src="${selectedProject.mainImage}"
                    alt="${selectedProject.title}"
                    class="project-detail-main-image"
                    onerror="this.style.display='none'"
                >

                <div class="project-detail-overlay">
                    <p class="detail-category">${selectedProject.category} · ${selectedProject.year}</p>
                    <h1>${selectedProject.title}</h1>
                    <span class="detail-location">${selectedProject.location}</span>
                </div>
            </div>

            <section class="project-facts">

                <div class="fact-item">
                    <span>ARCHITECT</span>
                    <h3>${selectedProject.architect || "—"}</h3>
                </div>

                <div class="fact-item">
                    <span>AREA</span>
                    <h3>${selectedProject.area || "—"}</h3>
                </div>

                <div class="fact-item">
                    <span>MATERIALS</span>
                    <h3>${materialsText}</h3>
                </div>

                <div class="fact-item">
                    <span>STATUS</span>
                    <h3>${selectedProject.status || "—"}</h3>
                </div>

            </section>

            <section class="project-body">

                <div class="project-description">
                    <h2>Architectural Concept</h2>
                    <p>${selectedProject.description || "Project description coming soon."}</p>
                </div>

                <aside class="project-actions-box">
                    <h3>Presentation Board</h3>
                    <p>Save this project to use its image and specs inside the Sheet Designer.</p>
                    <button
                        type="button"
                        id="pinBoardBtn"
                        class="pin-board-btn ${isPinned ? "pinned" : ""}"
                    >
                        ${isPinned ? "✓ Saved to Sheet Designer" : "+ Add to Sheet Designer"}
                    </button>
                </aside>

            </section>

            ${
                selectedProject.galleryImages && selectedProject.galleryImages.length > 0
                    ? `
                        <section class="project-gallery">
                            <h2>Project Gallery</h2>
                            <div class="gallery-grid">
                                ${selectedProject.galleryImages
                                    .map(function (image, idx) {
                                        return `
                                            <img
                                                src="${image}"
                                                alt="${selectedProject.title} — view ${idx + 1}"
                                                class="gallery-thumb"
                                            >
                                        `;
                                    })
                                    .join("")}
                            </div>
                        </section>
                    `
                    : ""
            }

            <div class="detail-footer-nav">
                <a href="index.html#explore" class="back-to-explore">
                    ← Back to Explore
                </a>
            </div>

        </article>

        <!-- پنجره بزرگ‌نمایی عکس‌های گالری -->
        <div class="lightbox" id="lightbox" aria-hidden="true">
            <button class="lightbox-close" id="lightboxClose" aria-label="Close">×</button>
            <img id="lightboxImg" src="" alt="">
        </div>
    `;

    // فعال کردن دکمه ذخیره برای Sheet Designer
    const pinBtn = document.querySelector("#pinBoardBtn");
    if (pinBtn && typeof ArchNovaStore !== "undefined") {
        pinBtn.addEventListener("click", function () {
            const nowPinned = ArchNovaStore.togglePin(selectedProject.id);
            pinBtn.classList.toggle("pinned", nowPinned);
            pinBtn.textContent = nowPinned
                ? "✓ Saved to Sheet Designer"
                : "+ Add to Sheet Designer";
        });
    }

    // فعال کردن بزرگ‌نمایی گالری
    const lightbox = document.querySelector("#lightbox");
    const lightboxImg = document.querySelector("#lightboxImg");
    const lightboxClose = document.querySelector("#lightboxClose");

    document.querySelectorAll(".gallery-thumb").forEach(function (img) {
        img.addEventListener("click", function () {
            lightboxImg.src = img.src;
            lightboxImg.alt = img.alt;
            lightbox.classList.add("open");
            lightbox.setAttribute("aria-hidden", "false");
        });
    });

    function closeLightbox() {
        lightbox.classList.remove("open");
        lightbox.setAttribute("aria-hidden", "true");
    }

    lightboxClose.addEventListener("click", closeLightbox);
    lightbox.addEventListener("click", function (event) {
        if (event.target === lightbox) closeLightbox();
    });
    document.addEventListener("keydown", function (event) {
        if (event.key === "Escape") closeLightbox();
    });

} else {
    projectDetails.innerHTML = `
        <section class="not-found-state">
            <h1>Project Not Found</h1>
            <a href="index.html" class="back-to-explore">← Back to Explore</a>
        </section>
    `;
}
