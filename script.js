/* ==========================================================================
   МАСТЕРСКАЯ КАРИНЫ — ИНТЕРАКТИВНАЯ ЛОГИКА
   Калькулятор стоимости, быстрый выбор услуги, фильтрация галереи,
   модальный лайтбокс, мобильное меню и индикатор активного раздела.
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {

    // --- РЕЗЕРВНЫЙ ПОИСК ПУТИ ДЛЯ ИЗОБРАЖЕНИЙ ---
    const BRAND_PORTRAIT_FALLBACKS = [
        'karina_site/images/karina_brand_portrait.png',
        'images/karina_brand_portrait.png',
        'karina_site/karina_brand_portrait.png',
        'karina_brand_portrait.png',
        'karina_site/images/karina_brand_portrait.jpg',
        'images/karina_brand_portrait.jpg'
    ];

    function applyImageFallback(img) {
        if (!img || img.id === 'lightboxImg') return;
        const rawSrc = img.getAttribute('src') || '';

        if (rawSrc.includes('karina_brand_portrait')) {
            const step = Number(img.dataset.brandFallbackStep || 0);
            const candidates = BRAND_PORTRAIT_FALLBACKS.filter(p => p !== rawSrc);
            if (step < candidates.length) {
                img.dataset.brandFallbackStep = String(step + 1);
                img.setAttribute('src', candidates[step]);
            }
            return;
        }

        if (img.dataset.fallbackApplied) return;
        let altSrc = '';
        if (rawSrc.startsWith('images/')) {
            altSrc = 'karina_site/' + rawSrc;
        } else if (rawSrc.startsWith('karina_site/images/')) {
            altSrc = rawSrc.replace(/^karina_site\//, '');
        }
        if (altSrc) {
            img.dataset.fallbackApplied = '1';
            img.setAttribute('src', altSrc);
        }
    }

    document.querySelectorAll('img').forEach(img => {
        if (img.id === 'lightboxImg') return;
        img.addEventListener('error', () => applyImageFallback(img));
        if (img.complete && img.naturalWidth === 0 && img.getAttribute('src')) {
            applyImageFallback(img);
        }
    });

    // --- ДАННЫЕ УСЛУГ И ЦЕН ---
    const PRICING = {
        halfface: {
            name: 'Ч/Б половинки лиц (Модульная галерея)',
            pricePerUnit: 300,
            defaultCount: 5,
            unitLabel: 'чел./питомец',
            counterTitle: 'Количество человек (или питомцев):',
            counterSubtitle: 'Готовые цифровые файлы высокого разрешения для самостоятельной печати',
            hasCounter: true
        },
        family: {
            name: 'Портрет поколений',
            pricePerUnit: 300,
            defaultCount: 3,
            unitLabel: 'чел.',
            counterTitle: 'Количество человек на общем фото:',
            counterSubtitle: 'Объединение родных с разных фотографий на тёмном фоне',
            hasCounter: true
        },
        hero: {
            name: 'Портрет героя (полевой или парадный образ)',
            fixedPrice: 700,
            hasCounter: false
        },
        mourning: {
            name: 'Траурный портрет (портрет памяти)',
            fixedPrice: 700,
            hasCounter: false
        },
        calendar: {
            name: 'Календарь на 2027 год',
            pricePerUnit: 400,
            defaultCount: 1,
            unitLabel: 'шт.',
            counterTitle: 'Количество цифровых макетов календаря (шт.):',
            counterSubtitle: 'Цифровой файл с вашим фото и сеткой на 12 месяцев для печати',
            hasCounter: true
        },
        docs: {
            name: 'Фото на документы / Деловой портрет',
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

    function selectService(serviceKey) {
        const targetOption = document.querySelector(`.service-option[data-service="${serviceKey}"]`);
        if (!targetOption) return;

        serviceOptions.forEach(opt => opt.classList.remove('active'));
        targetOption.classList.add('active');

        currentService = serviceKey;
        const config = PRICING[currentService];

        if (config && config.hasCounter) {
            peopleCounterBox.style.display = 'flex';
            if (counterTitle) counterTitle.textContent = config.counterTitle;
            if (counterSubtitle) counterSubtitle.textContent = config.counterSubtitle;
            currentCount = config.defaultCount;
            if (personCountVal) personCountVal.textContent = currentCount;
        } else if (peopleCounterBox) {
            peopleCounterBox.style.display = 'none';
        }

        calculatePrice();
    }

    serviceOptions.forEach(option => {
        option.addEventListener('click', () => {
            selectService(option.dataset.service);
        });
    });

    // Ссылки быстрого перехода к конкретной услуге в калькуляторе
    document.querySelectorAll('[data-select-service]').forEach(trigger => {
        trigger.addEventListener('click', () => {
            selectService(trigger.dataset.selectService);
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

    // Расчёт стоимости
    function calculatePrice() {
        let total = 0;
        let detailsText = '';
        const config = PRICING[currentService];

        if (!config) return;

        if (config.hasCounter) {
            total = currentCount * config.pricePerUnit;
            if (receiptServiceName) receiptServiceName.textContent = config.name;
            detailsText = `${currentCount} ${config.unitLabel} × ${config.pricePerUnit} ₽`;
        } else {
            total = config.fixedPrice;
            if (receiptServiceName) receiptServiceName.textContent = config.name;
            if (currentService === 'hero') {
                detailsText = 'Фиксированная стоимость (всё включено)';
            } else if (currentService === 'mourning') {
                detailsText = 'Неограниченное число правок';
            } else if (currentService === 'docs') {
                detailsText = 'Студийный свет и замена одежды';
            }
        }

        if (receiptDetails) receiptDetails.textContent = detailsText;
        if (receiptTotalPrice) receiptTotalPrice.textContent = `${total.toLocaleString('ru-RU')} ₽`;

        updateMessengerLinks(total);
    }

    // Формирование ссылок для Telegram и WhatsApp
    function updateMessengerLinks(total) {
        let orderDesc = '';
        if (currentService === 'halfface') {
            orderDesc = `Ч/Б половинки лиц на ${currentCount} участник(ов)`;
        } else if (currentService === 'calendar') {
            orderDesc = `Календарь на 2027 год (${currentCount} шт.)`;
        } else if (currentService === 'family') {
            orderDesc = `Портрет поколений на ${currentCount} человек(а)`;
        } else if (currentService === 'hero') {
            orderDesc = 'Портрет героя (полевой или парадный образ)';
        } else if (currentService === 'mourning') {
            orderDesc = 'Траурный портрет памяти';
        } else if (currentService === 'docs') {
            orderDesc = 'Фото на документы / Деловой портрет';
        }

        const message = `Здравствуйте, Карина! Хочу заказать: ${orderDesc}. Расчётная стоимость: ${total} ₽. Оплата строго после согласования эскиза с водяным знаком. Прикрепляю фотографии.`;
        const encodedMsg = encodeURIComponent(message);

        if (btnOrderTelegram) {
            btnOrderTelegram.href = 'https://t.me/sakar1na';
            btnOrderTelegram.onclick = () => {
                if (navigator.clipboard) {
                    navigator.clipboard.writeText(message).catch(() => {});
                    const labelSpan = btnOrderTelegram.querySelector('span');
                    if (labelSpan) {
                        const originalText = labelSpan.textContent;
                        labelSpan.textContent = 'ТЕКСТ СКОПИРОВАН! ОТКРЫВАЮ ЧАТ...';
                        setTimeout(() => {
                            labelSpan.textContent = originalText;
                        }, 2500);
                    }
                }
            };
        }

        if (btnOrderWhatsapp) {
            btnOrderWhatsapp.href = `https://api.whatsapp.com/send?phone=79373642783&text=${encodedMsg}`;
        }
    }

    // --- ФИЛЬТРАЦИЯ ГАЛЕРЕИ ---
    const filterTabs = document.querySelectorAll('.tab-btn');
    const galleryCards = document.querySelectorAll('.gallery-card');

    filterTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            filterTabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');

            const filterValue = tab.dataset.filter;

            galleryCards.forEach(card => {
                if (filterValue === 'all' || card.dataset.category === filterValue) {
                    card.style.display = 'flex';
                } else {
                    card.style.display = 'none';
                }
            });
        });
    });

    // --- КАРУСЕЛЬ Ч/Б ПОЛОВИНОК (4 ЧЕЛОВЕКА И КОТ) ---
    const carouselTrack = document.getElementById('halffaceCarouselTrack');
    const carouselTiles = document.querySelectorAll('.halfface-strip .halfface-tile[data-slide-index]');
    const btnCarouselPrev = document.getElementById('btnCarouselPrev');
    const btnCarouselNext = document.getElementById('btnCarouselNext');
    let activeSlideIndex = 0;

    function updateCarouselActiveTile(index) {
        activeSlideIndex = index;
        carouselTiles.forEach(tile => {
            tile.classList.toggle('active', Number(tile.dataset.slideIndex) === index);
        });
    }

    function goToCarouselSlide(index) {
        if (!carouselTrack || !carouselTiles.length) return;
        const total = carouselTiles.length;
        const targetIndex = (index + total) % total;
        const slideWidth = carouselTrack.clientWidth;
        carouselTrack.scrollTo({ left: targetIndex * slideWidth, behavior: 'smooth' });
        updateCarouselActiveTile(targetIndex);
    }

    if (carouselTrack && carouselTiles.length) {
        carouselTiles.forEach(tile => {
            tile.addEventListener('click', () => {
                goToCarouselSlide(Number(tile.dataset.slideIndex));
            });
        });

        if (btnCarouselPrev) {
            btnCarouselPrev.addEventListener('click', () => goToCarouselSlide(activeSlideIndex - 1));
        }

        if (btnCarouselNext) {
            btnCarouselNext.addEventListener('click', () => goToCarouselSlide(activeSlideIndex + 1));
        }

        let scrollDebounce;
        carouselTrack.addEventListener('scroll', () => {
            clearTimeout(scrollDebounce);
            scrollDebounce = setTimeout(() => {
                const width = carouselTrack.clientWidth;
                if (width > 0) {
                    const idx = Math.round(carouselTrack.scrollLeft / width);
                    updateCarouselActiveTile(Math.max(0, Math.min(carouselTiles.length - 1, idx)));
                }
            }, 60);
        }, { passive: true });
    }

    // --- ЛАЙТБОКС ---
    const lightbox = document.getElementById('lightboxModal');
    const lightboxImg = document.getElementById('lightboxImg');
    const lightboxCaption = document.getElementById('lightboxCaption');
    const lightboxClose = document.getElementById('lightboxClose');

    function openLightbox(src, caption) {
        if (!lightbox || !lightboxImg) return;
        lightboxImg.src = src;
        if (lightboxCaption) lightboxCaption.textContent = caption;
        lightbox.classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    function closeLightbox() {
        if (!lightbox) return;
        lightbox.classList.remove('active');
        document.body.style.overflow = '';
    }

    if (lightbox) {
        galleryCards.forEach(card => {
            card.addEventListener('click', () => {
                const img = card.querySelector('.gallery-img');
                const title = card.querySelector('.gallery-info h4')?.textContent || '';
                const desc = card.querySelector('.gallery-info p')?.textContent || '';

                if (img) {
                    openLightbox(img.src, desc ? `${title} — ${desc}` : title);
                }
            });
        });

        document.querySelectorAll('.lightbox-trigger').forEach(trigger => {
            trigger.addEventListener('click', () => {
                const thumb = trigger.querySelector('img');
                const src = thumb?.currentSrc || thumb?.src || trigger.dataset.src;
                const caption = trigger.dataset.caption || '';
                if (src) {
                    openLightbox(src, caption);
                }
            });
        });

        if (lightboxClose) {
            lightboxClose.addEventListener('click', closeLightbox);
        }

        lightbox.addEventListener('click', e => {
            if (e.target === lightbox) {
                closeLightbox();
            }
        });

        document.addEventListener('keydown', e => {
            if (e.key === 'Escape' && lightbox.classList.contains('active')) {
                closeLightbox();
            }
        });
    }

    // --- МОБИЛЬНОЕ МЕНЮ ---
    const menuToggle = document.getElementById('menuToggle');
    const navMenu = document.getElementById('navMenu');

    if (menuToggle && navMenu) {
        menuToggle.addEventListener('click', () => {
            const isOpen = navMenu.classList.toggle('open');
            menuToggle.classList.toggle('open', isOpen);
            menuToggle.setAttribute('aria-expanded', String(isOpen));
        });

        navMenu.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', () => {
                navMenu.classList.remove('open');
                menuToggle.classList.remove('open');
                menuToggle.setAttribute('aria-expanded', 'false');
            });
        });
    }

    // --- ИНДИКАТОР АКТИВНОГО РАЗДЕЛА (HERO И НИЖНЕЕ МОБИЛЬНОЕ МЕНЮ) ---
    const sectionTargets = document.querySelectorAll('.hero-index .index-item, .mobile-app-nav .mobile-tab[data-index-target]');
    const mobileTabs = document.querySelectorAll('.mobile-app-nav .mobile-tab[data-index-target]');
    const observedSections = document.querySelectorAll('section[data-section-index]');

    function setActiveSectionNav(targetId) {
        sectionTargets.forEach(item => {
            item.classList.toggle('active', item.dataset.indexTarget === targetId);
        });
    }

    mobileTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            setActiveSectionNav(tab.dataset.indexTarget);
        });
    });

    if (sectionTargets.length && observedSections.length && 'IntersectionObserver' in window) {
        const observer = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    setActiveSectionNav(entry.target.id);
                }
            });
        }, { rootMargin: '-35% 0px -55% 0px', threshold: 0 });

        observedSections.forEach(sec => observer.observe(sec));
    }

    // Инициализация стартовой цены
    calculatePrice();

});
