document.addEventListener('DOMContentLoaded', function () {
    const themeToggle = document.getElementById('themeToggle');
    const body = document.body;

    // Функция применения темы
    function applyTheme(theme) {
        if (theme === 'dark') {
            body.classList.add('dark-theme');
            themeToggle.textContent = 'Светлая тема';
        } else {
            body.classList.remove('dark-theme');
            themeToggle.textContent = 'Темная тема';
        }
    }

    // Загрузка темы из localStorage
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme) {
        applyTheme(savedTheme);
    } else if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
        applyTheme('dark');
        localStorage.setItem('theme', 'dark');
    }

    // Переключение темы
    themeToggle.addEventListener('click', function () {
        if (body.classList.contains('dark-theme')) {
            applyTheme('light');
            localStorage.setItem('theme', 'light');
        } else {
            applyTheme('dark');
            localStorage.setItem('theme', 'dark');
        }
    });

    // === Остальной код (аккордеон, галерея и т.д.) ===
    const headers = document.querySelectorAll('.accordion-header');
    headers.forEach(header => {
        header.addEventListener('click', function () {
            const content = this.nextElementSibling;
            const isActive = content.classList.contains('active');

            document.querySelectorAll('.accordion-content').forEach(item => {
                item.classList.remove('active');
            });

            if (!isActive) {
                content.classList.add('active');
            }
        });
    });

    const scrollTopBtn = document.getElementById('scrollTopBtn');
    window.addEventListener('scroll', function () {
        scrollTopBtn.style.display = window.scrollY > 300 ? 'block' : 'none';
    });

    scrollTopBtn.addEventListener('click', function () {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    const filterButtons = document.querySelectorAll('.filter-btn');
    const galleryImages = document.querySelectorAll('.gallery img');

    filterButtons.forEach(button => {
        button.addEventListener('click', function () {
            filterButtons.forEach(btn => btn.classList.remove('active'));
            this.classList.add('active');

            const category = this.getAttribute('data-category');
            galleryImages.forEach(img => {
                img.style.display = (category === 'all' || img.getAttribute('data-category') === category)
                    ? 'block' : 'none';
            });
        });
    });

    const modal = document.getElementById('modal');
    const modalImage = document.getElementById('modalImage');
    const modalClose = document.getElementById('modalClose');

    galleryImages.forEach(img => {
        img.addEventListener('click', function () {
            modal.style.display = 'flex';
            modalImage.src = this.src;
            modalImage.alt = this.alt;
        });
    });

    modalClose.addEventListener('click', () => modal.style.display = 'none');
    modal.addEventListener('click', e => { if (e.target === modal) modal.style.display = 'none'; });
});
// === КАРУСЕЛЬ ОТЗЫВОВ (ОБНОВЛЕНА С FALLBACK) ===
const carouselTrack = document.getElementById('carouselTrack');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
let currentIndex = 0;
const totalSlides = 5;

// Локальные цитаты для fallback (если API не работает)
const fallbackQuotes = [
    { text: "Единственный способ делать великую работу — любить то, что ты делаешь.", author: "Стив Джобс" },
    { text: "Будущее принадлежит тем, кто верит в красоту своих мечт.", author: "Элеонора Рузвельт" },
    { text: "Успех — это не окончательный приговор, неудача — не фатальна: важно иметь мужество продолжать.", author: "Уинстон Черчилль" },
    { text: "Жизнь — это то, что происходит с тобой, пока ты строишь планы.", author: "Джон Леннон" },
    { text: "Будьте собой; все остальные роли уже заняты.", author: "Оскар Уайльд" }
];

// Функция: получить цитату (с fallback)
async function fetchQuote() {
    try {
        console.log('Попытка загрузки цитаты с API...');
        const response = await fetch('https://api.quotable.io/random');
        
        // Проверяем статус ответа
        if (!response.ok) {
            throw new Error(`HTTP ошибка: ${response.status}`);
        }
        
        const data = await response.json();
        console.log('Цитата загружена успешно:', data.content);
        
        return {
            text: data.content,
            author: data.author || 'Неизвестный автор'
        };
    } catch (error) {
        console.error('Ошибка загрузки с API:', error);
        console.log('Используем fallback-цитату');
        
        // Возвращаем случайную локальную цитату
        const randomFallback = fallbackQuotes[Math.floor(Math.random() * fallbackQuotes.length)];
        return randomFallback;
    }
}

// Создать карточку с "Загрузка..."
function createReviewCardPlaceholder() {
    const card = document.createElement('div');
    card.className = 'review-card loading-placeholder'; // Добавим класс для стиля
    card.innerHTML = `<p>Загрузка...</p>`;
    return card;
}

// Создать реальную карточку
function createReviewCard(quote) {
    const card = document.createElement('div');
    card.className = 'review-card';
    card.innerHTML = `
        <p>"${quote.text}"</p>
        <div class="author">— ${quote.author}</div>
    `;
    return card;
}

// Загрузить отзывы с "Загрузка..."
async function loadReviews() {
    carouselTrack.innerHTML = '';
    
    // Показываем 5 "Загрузка..."
    for (let i = 0; i < totalSlides; i++) {
        carouselTrack.appendChild(createReviewCardPlaceholder());
    }

    // Последовательно заменяем на реальные цитаты (или fallback)
    for (let i = 0; i < totalSlides; i++) {
        const quote = await fetchQuote();
        const card = createReviewCard(quote);
        carouselTrack.children[i].replaceWith(card);
        // Небольшая задержка для демонстрации прогресса (опционально)
        await new Promise(resolve => setTimeout(resolve, 300));
    }

    updateCarousel();
}

function updateCarousel() {
    const offset = -currentIndex * 100;
    carouselTrack.style.transform = `translateX(${offset}%)`;
}

nextBtn.addEventListener('click', () => {
    currentIndex = (currentIndex + 1) % totalSlides;
    updateCarousel();
});

prevBtn.addEventListener('click', () => {
    currentIndex = (currentIndex - 1 + totalSlides) % totalSlides;
    updateCarousel();
});

let autoSlide = setInterval(() => nextBtn.click(), 6000);
document.querySelector('.reviews-carousel').addEventListener('mouseenter', () => clearInterval(autoSlide));
document.querySelector('.reviews-carousel').addEventListener('mouseleave', () => {
    autoSlide = setInterval(() => nextBtn.click(), 6000);
});

// === СЛУЧАЙНЫЕ ИЗОБРАЖЕНИЯ (БЕЗ ИЗМЕНЕНИЙ) ===
const imagesContainer = document.getElementById('images');

async function loadRandomImages(count = 6) {
    imagesContainer.innerHTML = '';

    for (let i = 0; i < count; i++) {
        const img = document.createElement('img');
        img.className = 'loading';
        img.alt = 'Загрузка...';
        img.textContent = 'Загрузка...';
        imagesContainer.appendChild(img);
    }

    for (let i = 0; i < count; i++) {
        try {
            const response = await fetch(`https://picsum.photos/800/600?random=${Date.now() + i}`);
            const img = document.createElement('img');
            img.src = response.url;
            img.alt = 'Случайное изображение';
            img.onload = () => {
                imagesContainer.children[i].replaceWith(img);
            };
            img.onerror = () => {
                const fallback = document.createElement('img');
                fallback.className = 'loading';
                fallback.textContent = 'Ошибка загрузки';
                imagesContainer.children[i].replaceWith(fallback);
            };
        } catch (error) {
            console.error('Ошибка загрузки изображения:', error);
        }
    }
}

// === ЗАПУСК ПРИ ЗАГРУЗКЕ ===
document.addEventListener('DOMContentLoaded', function () {
    loadReviews();
    loadRandomImages(6);

    // Остальной код (темы, аккордеон, галерея и т.д.) — без изменений
    // ... (весь твой старый код для тем, аккордеона и т.д.)
});