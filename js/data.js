const projects = [
    {
        id: 1,
        title: "Modern Residence",
        category: "Residential",
        location: "Tehran, Iran",
        year: 2025,
        description: "A contemporary residential project focused on natural daylight, minimalist geometry, and seamless indoor-outdoor living.",
        architect: "Studio ArchNova",
        area: "420 m²",
        materials: ["Exposed Concrete", "Walnut Wood", "Low-E Glass"],
        status: "Completed",
        mainImage: "images/modern_residence/main.jpg",
        galleryImages: [],
        fa: {
            title: "اقامتگاه مدرن",
            location: "تهران، ایران",
            description: "یک پروژه مسکونی معاصر با تمرکز بر نورگیری طبیعی، هندسه مینیمال و پیوند روان میان فضای داخلی و حیاط.",
            architect: "استودیو آرک‌نووا",
            area: "۴۲۰ متر مربع",
            materials: ["بتن اکسپوز", "چوب گردو", "شیشه دوجداره"],
            status: "تکمیل‌شده"
        }
    },

    {
        id: 2,
        title: "Urban Museum",
        category: "Public",
        location: "Isfahan, Iran",
        year: 2024,
        description: "A public cultural space connecting contemporary exhibition galleries with traditional Persian courtyard rhythms.",
        architect: "Parto Architects",
        area: "3,800 m²",
        materials: ["Brick", "Travertine Stone", "Steel"],
        status: "Under Construction",
        mainImage: "images/urban_museum/main.jpg",
        galleryImages: [],
        fa: {
            title: "موزه شهری",
            location: "اصفهان، ایران",
            description: "فضایی عمومی و فرهنگی که گالری‌های نمایشگاهی معاصر را با ریتم حیاط‌های سنتی ایرانی پیوند می‌دهد.",
            architect: "معماران پرتو",
            area: "۳٬۸۰۰ متر مربع",
            materials: ["آجر", "سنگ تراورتن", "فولاد"],
            status: "در حال ساخت"
        }
    },

    {
        id: 3,
        title: "Garden House",
        category: "Residential",
        location: "Shiraz, Iran",
        year: 2023,
        description: "A tranquil residence inspired by Persian gardens, organized around a central water axis and shaded verandas.",
        architect: "Kavir Design Group",
        area: "610 m²",
        materials: ["Limestone", "Cedar Wood", "Handmade Tile"],
        status: "Completed",
        mainImage: "images/garden_house/main.jpg",
        galleryImages: [],
        fa: {
            title: "خانه باغ",
            location: "شیراز، ایران",
            description: "خانه‌ای آرام با الهام از باغ‌های ایرانی که پیرامون یک محور آب مرکزی و ایوان‌های سایه‌دار شکل گرفته است.",
            architect: "گروه طراحی کویر",
            area: "۶۱۰ متر مربع",
            materials: ["سنگ آهک", "چوب سدر", "کاشی دست‌ساز"],
            status: "تکمیل‌شده"
        }
    },

    {
        id: 4,
        title: "Cultural Center",
        category: "Cultural",
        location: "Tabriz, Iran",
        year: 2025,
        description: "A contemporary center for art, workshops, and community gatherings with a sculpted brick facade.",
        architect: "Azar Architecture Lab",
        area: "2,450 m²",
        materials: ["Red Brick", "Concrete", "Glass"],
        status: "Concept Design",
        mainImage: "images/cultural_center/main.jpg",
        galleryImages: [],
        fa: {
            title: "مرکز فرهنگی",
            location: "تبریز، ایران",
            description: "مرکزی معاصر برای هنر، کارگاه‌های آموزشی و رویدادهای شهری با نمای آجری حجم‌پردازی‌شده.",
            architect: "آزمایشگاه معماری آذر",
            area: "۲٬۴۵۰ متر مربع",
            materials: ["آجر قرمز", "بتن", "شیشه"],
            status: "طراحی کانسپت"
        }
    },

    {
        id: 5,
        title: "Desert Pavilion",
        category: "Landscape",
        location: "Yazd, Iran",
        year: 2024,
        description: "A desert landscape pavilion using passive cooling principles, rammed earth walls, and framed horizon views.",
        architect: "Khesht Studio",
        area: "180 m²",
        materials: ["Rammed Earth", "Kahgel", "Timber"],
        status: "Completed",
        mainImage: "images/desert_pavilion/main.jpg",
        galleryImages: [],
        fa: {
            title: "پاویون کویر",
            location: "یزد، ایران",
            description: "یک پاویون منظر در اقلیم کویری با بهره‌گیری از سرمایش طبیعی، دیوارهای کوبیده‌خاک و قاب‌بندی افق.",
            architect: "استودیو خشت",
            area: "۱۸۰ متر مربع",
            materials: ["خاک کوبیده", "کاهگل", "چوب"],
            status: "تکمیل‌شده"
        }
    }
];
