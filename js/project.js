
// Get the project ID from the URL
const params = new URLSearchParams(window.location.search);
const projectId = Number(params.get("id"));

// Find the selected project
const selectedProject = projects.find(function (project) {
    return project.id === projectId;
});

// Get the HTML container
const projectDetails = document.querySelector("#projectDetails");

// Display the selected project
if (selectedProject) {

    projectDetails.innerHTML = `
        <section class="project-detail">

            <div class="project-detail-hero">
                <img
                    src="${selectedProject.mainImage}"
                    alt="${selectedProject.title}"
                    class="project-detail-main-image"
                >

                <div class="project-detail-overlay">
                    <p>${selectedProject.category}</p>
                    <h1>${selectedProject.title}</h1>
                    <span>${selectedProject.location}</span>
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
                    <h3>${selectedProject.materials?.join(", ") || "—"}</h3>
                </div>

                <div class="fact-item">
                    <span>STATUS</span>
                    <h3>${selectedProject.status || "—"}</h3>
                </div>

            </section>
            ${
                selectedProject.galleryImages &&
                selectedProject.galleryImages.length > 0
                ? `
                    <section class="project-gallery">
                        <h2>Project Gallery</h2>

                        <div class="gallery-grid">
                            ${selectedProject.galleryImages.map(function (image) {
                                return `
                                    <img
                                        src="${image}"
                                        alt="${selectedProject.title}"
                                    >
                                `;
                            }).join("")}
                        </div>
                    </section>
                `
                : ""
            }

            <a href="index.html" class="back-to-explore">
                ← Back to Explore
            </a>

        </section>
    `;

} else {

    projectDetails.innerHTML = `
        <h1>Project Not Found</h1>
        <a href="index.html">Back to Explore</a>
    `;

}
