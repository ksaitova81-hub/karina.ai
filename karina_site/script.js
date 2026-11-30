/* ==========================================================================
   ПОРТРЕТНАЯ МАСТЕРСКАЯ КАРИНЫ (sa.kara_)
   Интерактивная логика сайта: калькулятор стоимости, фильтрация галереи,
   лайтбокс для фотографий, генерация сообщений для Telegram/WhatsApp
   и праздничный снегопад к Новому 2027 Году.
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {

    // --- ДАННЫЕ УСЛУГ И ЦЕН ---
    const PRICING = {
        halfface: {
            name: "Ч/Б половинки лиц (Модульная галерея)",
            pricePerUnit: 300,
            defaultCount: 5,
            unitLabel: "чел./питомец",
            counterTitle: "Количество человек (или питомцев):",
            counterSubtitle: "Для модульной арт-галереи в едином стиле на стену",
            hasCounter: true
        },
        calendar: {
            name: "Новогодний календарь на 2027 год",
            pricePerUnit: 400,
            defaultCount: 1,
            unitLabel: "шт.",
            counterTitle: "Количество настенных календарей (шт.):",
            counterSubtitle: "Праздничный постер с вашим фото и полной сеткой на 12 месяцев",
            hasCounter: true
        },
        family: {
            name: "Семейный портрет (Портрет поколений)",
            pricePerUnit: 300,
            defaultCount: 3,
            unitLabel: "чел.",
            counterTitle: "Количество человек на общем фото:",
            counterSubtitle: "Объединение родных с разных фотографий на одном диване",
            hasCounter: true
        },
        hero: {
            name: "Портрет героя (полевой или парадный образ)",
            fixedPrice: 700,
            hasCounter: false
        },
        mourning: {
            name: "Траурный портрет (портрет памяти)",
            fixedPrice: 700,
            hasCounter: false
        },
        docs: {
            name: "Фото на документы / Деловой портрет",
            fixedPrice: 200,
            hasCounter: false
        }
    };

    let currentService = 'halfface';
    let currentCount = 5;

    // Элементы калькулятора
    const serviceOptions = document.querySelectorAll('.service-option');
    const peopleCounterBox = document.getElementById('peopleCounterBox');
    const counterTitle = document.getElementById('counterTitle');
    const counterSubtitle = document.getElementById('counterSubtitle');
    const personCountVal = document.getElementById('personCountVal');
    const btnMinusPerson = document.getElementById('btnMinusPerson');
    const btnPlusPerson = document.getElementById('btnPlusPerson');

    // Элементы чека
    const receiptServiceName = document.getElementById('receiptServiceName');
    const receiptDetails = document.getElementById('receiptDetails');
    const receiptTotalPrice = document.getElementById('receiptTotalPrice');
    const btnOrderWhatsapp = document.getElementById('btnOrderWhatsapp');
    const btnOrderTelegram = document.getElementById('btnOrderTelegram');

    // Переключение услуг в калькуляторе
    serviceOptions.forEach(option => {
        option.addEventListener('click', () => {
            serviceOptions.forEach(opt => opt.classList.remove('active'));
            option.classList.add('active');

            currentService = option.dataset.service;
            const config = PRICING[currentService];

            if (config && config.hasCounter) {
                peopleCounterBox.style.display = 'flex';
                if (counterTitle) counterTitle.textContent = config.counterTitle;
                if (counterSubtitle) counterSubtitle.textContent = config.counterSubtitle;
                currentCount = config.defaultCount;
                if (personCountVal) personCountVal.textContent = currentCount;
            } else {
                peopleCounterBox.style.display = 'none';
            }

            calculatePrice();
        });
    });

    // Изменение количества
    if (btnMinusPerson && btnPlusPerson) {
        btnMinusPerson.addEventListener('click', () => {
            if (currentCount > 1) {
                currentCount--;
                personCountVal.textContent = currentCount;
                calculatePrice();
            }
        });

        btnPlusPerson.addEventListener('click', () => {
            if (currentCount < 30) {
                currentCount++;
                personCountVal.textContent = currentCount;
                calculatePrice();
            }
        });
    }

    // Расчет стоимости
    function calculatePrice() {
        let total = 0;
        let detailsText = "";
        const config = PRICING[currentService];

        if (!config) return;

        if (config.hasCounter) {
            total = currentCount * config.pricePerUnit;
            receiptServiceName.textContent = config.name;
            detailsText = `${currentCount} ${config.unitLabel} × ${config.pricePerUnit} ₽`;
        } else {
            total = config.fixedPrice;
            receiptServiceName.textContent = config.name;
            if (currentService === 'hero') {
                detailsText = "Фиксированная стоимость (всё включено)";
            } else if (currentService === 'mourning') {
                detailsText = "Неограниченное число правок";
            } else if (currentService === 'docs') {
                detailsText = "Студийный свет и замена одежды";
            }
        }

        if (receiptDetails) receiptDetails.textContent = detailsText;
        if (receiptTotalPrice) receiptTotalPrice.textContent = `${total.toLocaleString('ru-RU')} ₽`;

        updateMessengerLinks(total);
    }

    // Формирование ссылки для Telegram и WhatsApp с готовым текстом
    function updateMessengerLinks(total) {
        let orderDesc = "";
        if (currentService === 'halfface') {
            orderDesc = `Ч/Б половинки лиц на ${currentCount} участник(ов)`;
        } else if (currentService === 'calendar') {
            orderDesc = `Новогодний календарь на 2027 год (${currentCount} шт.)`;
        } else if (currentService === 'family') {
            orderDesc = `Семейный портрет поколений на ${currentCount} человек(а)`;
        } else if (currentService === 'hero') {
            orderDesc = `Портрет героя на фоне флага (с наградами/шевронами)`;
        } else if (currentService === 'mourning') {
            orderDesc = `Траурный портрет памяти`;
        } else if (currentService === 'docs') {
            orderDesc = `Фото на документы / Деловой портрет`;
        }

        const message = `Здравствуйте, Карина! Хочу заказать: ${orderDesc}. Расчётная стоимость: ${total} ₽. Оплата строго после согласования эскиза с водяным знаком. Прикрепляю фотографии.`;
        const encodedMsg = encodeURIComponent(message);

        if (btnOrderTelegram) {
            btnOrderTelegram.href = `https://t.me/sakar1na`;
            btnOrderTelegram.onclick = (e) => {
                if (navigator.clipboard) {
                    navigator.clipboard.writeText(message);
                    const originalText = btnOrderTelegram.innerHTML;
                    btnOrderTelegram.innerHTML = "<span>✓ Текст скопирован! Открываю чат...</span>";
                    setTimeout(() => {
                        btnOrderTelegram.innerHTML = originalText;
                    }, 2500);
                }
            };
        }

        if (btnOrderWhatsapp) {
            btnOrderWhatsapp.href = `https://api.whatsapp.com/send?text=${encodedMsg}`;
        }
    }

    // --- ФИЛЬТРАЦИЯ ГАЛЕРЕИ (ТАБЫ) ---
    const filterTabs = document.querySelectorAll('.tab-btn');
    const galleryCards = document.querySelectorAll('.gallery-card');

    filterTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            filterTabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');

            const filterValue = tab.dataset.filter;

            galleryCards.forEach(card => {
                if (filterValue === 'all' || card.dataset.category === filterValue) {
                    card.style.display = 'block';
                } else {
                    card.style.display = 'none';
                }
            });
        });
    });

    // --- ЛАЙТБОКС (ПРОСМОТР В ПОЛНЫЙ ЭКРАН) ---
    const lightbox = document.getElementById('lightboxModal');
    const lightboxImg = document.getElementById('lightboxImg');
    const lightboxCaption = document.getElementById('lightboxCaption');
    const lightboxClose = document.getElementById('lightboxClose');

    if (lightbox) {
        galleryCards.forEach(card => {
            card.addEventListener('click', () => {
                const img = card.querySelector('.gallery-img');
                const title = card.querySelector('.gallery-info h4')?.textContent || '';
                const desc = card.querySelector('.gallery-info p')?.textContent || '';

                if (img) {
                    lightboxImg.src = img.src;
                    lightboxCaption.textContent = `${title} — ${desc}`;
                    lightbox.classList.add('active');
                    document.body.style.overflow = 'hidden';
                }
            });
        });

        lightboxClose.addEventListener('click', closeLightbox);
        lightbox.addEventListener('click', (e) => {
            if (e.target === lightbox) {
                closeLightbox();
            }
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && lightbox.classList.contains('active')) {
                closeLightbox();
            }
        });

        function closeLightbox() {
            lightbox.classList.remove('active');
            document.body.style.overflow = 'auto';
        }
    }

    // Инициализация стартовой цены
    calculatePrice();

    // ==========================================================================
    // ПРАЗДНИЧНЫЙ СНЕГОПАД К НОВОМУ ГОДУ (FALLING SNOWFLAKES)
    // ==========================================================================
    const snowCanvas = document.getElementById('snowCanvas');
    if (snowCanvas && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        const ctx = snowCanvas.getContext('2d');
        let width = snowCanvas.width = window.innerWidth;
        let height = snowCanvas.height = window.innerHeight;

        window.addEventListener('resize', () => {
            width = snowCanvas.width = window.innerWidth;
            height = snowCanvas.height = window.innerHeight;
        });

        const numFlakes = width < 768 ? 32 : 55;
        const flakes = [];

        for (let i = 0; i < numFlakes; i++) {
            flakes.push({
                x: Math.random() * width,
                y: Math.random() * height,
                radius: Math.random() * 2.5 + 1.2,
                density: Math.random() * numFlakes,
                speedY: Math.random() * 0.9 + 0.5,
                speedX: Math.random() * 0.6 - 0.3,
                alpha: Math.random() * 0.55 + 0.35,
                isGold: Math.random() < 0.25 // 25% золотистых волшебных искорок
            });
        }

        let animationFrameId;
        let angle = 0;

        function renderSnow() {
            ctx.clearRect(0, 0, width, height);
            angle += 0.01;

            for (let i = 0; i < numFlakes; i++) {
                const f = flakes[i];
                f.y += f.speedY;
                f.x += Math.sin(angle + f.density) * 0.45 + f.speedX;

                if (f.y > height + 5) {
                    f.y = -5;
                    f.x = Math.random() * width;
                }
                if (f.x > width + 5) {
                    f.x = -5;
                } else if (f.x < -5) {
                    f.x = width + 5;
                }

                ctx.beginPath();
                ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2, false);
                if (f.isGold) {
                    ctx.fillStyle = `rgba(236, 197, 116, ${f.alpha})`;
                } else {
                    ctx.fillStyle = `rgba(255, 255, 255, ${f.alpha})`;
                }
                ctx.fill();
            }

            animationFrameId = requestAnimationFrame(renderSnow);
        }

        // Запуск снегопада
        renderSnow();

        // Остановка при неактивной вкладке для экономии ресурсов
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                cancelAnimationFrame(animationFrameId);
            } else {
                renderSnow();
            }
        });
    }

});
