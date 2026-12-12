// حافظه مشترک برای ذخیره پروژه‌های انتخاب‌شده جهت استفاده در Sheet Designer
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

// انیمیشن نرم هنگام رفتن از یک صفحه به صفحه دیگر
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
