(() => {
    'use strict';

    // Immediate redirect for own short links (?s=CODE)
    const initialParams = new URLSearchParams(window.location.search);
    const incomingCode = initialParams.get('s');
    if (incomingCode) {
        try {
            const storedLinks = JSON.parse(localStorage.getItem('shortLinks') || '{}');
            const targetUrl = storedLinks[incomingCode];
            if (typeof targetUrl === 'string' && /^https?:\/\//i.test(targetUrl)) {
                window.location.replace(targetUrl);
                return;
            }
        } catch (err) {
            console.error('Redirect lookup failed:', err);
        }
    }

    const STORAGE_KEYS = {
        language: 'language',
        theme: 'theme',
        glass: 'glassEffect',
        motion: 'animations',
        links: 'shortLinks',
        history: 'recentShortLinks'
    };

    const VALID_THEMES = ['dark', 'light', 'cyberpunk', 'forest'];
    const THEME_COLORS = {
        dark: '#090a0f',
        light: '#eef0f5',
        cyberpunk: '#080612',
        forest: '#e9f0ec'
    };

    const SHARD_PALETTES = {
        dark: {
            blend: 'lighter',
            strandA: 'rgba(200, 255, 46, 0.56)',
            strandB: 'rgba(56, 128, 255, 0.62)',
            hairline: 'rgba(242, 248, 255, 0.85)',
            ring: 'rgba(200, 255, 46, ',
            fills: ['rgba(30, 92, 255, ', 'rgba(200, 255, 46, ', 'rgba(218, 236, 255, '],
            edges: ['rgba(182, 218, 255, ', 'rgba(232, 255, 134, ', 'rgba(246, 250, 255, '],
            beadCore: 'rgba(12, 18, 36, '
        },
        light: {
            blend: 'source-over',
            strandA: 'rgba(29, 67, 255, 0.42)',
            strandB: 'rgba(56, 189, 248, 0.46)',
            hairline: 'rgba(248, 250, 255, 0.88)',
            ring: 'rgba(29, 67, 255, ',
            fills: ['rgba(29, 67, 255, ', 'rgba(56, 132, 255, ', 'rgba(14, 24, 52, '],
            edges: ['rgba(192, 218, 255, ', 'rgba(220, 240, 255, ', 'rgba(99, 130, 255, '],
            beadCore: 'rgba(18, 24, 42, '
        },
        cyberpunk: {
            blend: 'lighter',
            strandA: 'rgba(255, 31, 122, 0.62)',
            strandB: 'rgba(38, 217, 232, 0.62)',
            hairline: 'rgba(248, 242, 255, 0.9)',
            ring: 'rgba(38, 217, 232, ',
            fills: ['rgba(255, 31, 122, ', 'rgba(38, 217, 232, ', 'rgba(220, 184, 255, '],
            edges: ['rgba(255, 154, 198, ', 'rgba(166, 246, 255, ', 'rgba(248, 240, 255, '],
            beadCore: 'rgba(22, 10, 38, '
        },
        forest: {
            blend: 'source-over',
            strandA: 'rgba(19, 93, 56, 0.42)',
            strandB: 'rgba(52, 178, 114, 0.44)',
            hairline: 'rgba(242, 252, 246, 0.86)',
            ring: 'rgba(19, 93, 56, ',
            fills: ['rgba(19, 93, 56, ', 'rgba(42, 156, 102, ', 'rgba(12, 34, 24, '],
            edges: ['rgba(176, 236, 200, ', 'rgba(218, 248, 230, ', 'rgba(84, 182, 132, '],
            beadCore: 'rgba(14, 34, 24, '
        }
    };

    const SERVICE_LABELS = {
        own: '?s=код',
        tinyurl: 'tinyurl.com',
        clckru: 'clck.ru',
        vkcc: 'vk.cc'
    };

    const SERVICE_LABELS_EN = {
        own: '?s=code',
        tinyurl: 'tinyurl.com',
        clckru: 'clck.ru',
        vkcc: 'vk.cc'
    };

    const MAX_HISTORY = 5;

    const translations = {
        ru: {
            pageTitle: 'ShortLink: сокращатель ссылок',
            title: 'СОКРАТИ',
            subtitle: 'Вставьте длинную ссылку, выберите сервис и заберите короткую.',
            urlLabel: 'Адрес ссылки',
            urlPlaceholder: 'https://example.com/очень-длинная-ссылка',
            serviceLabel: 'Сервис сокращения',
            serviceOwn: 'Свой сервис',
            serviceOwnDetail: '?s=код, основной',
            serviceClck: 'Яндекс Кликер',
            shortenBtn: 'Сократить',
            processing: 'Сокращаем...',
            resultLabel: 'Готовая ссылка',
            shorterBy: 'короче на',
            copyBtn: 'Копировать',
            copiedBtn: 'Скопировано',
            openBtn: 'Открыть',
            shareBtn: 'Поделиться',
            removeBtn: 'Удалить из истории',
            pasteBtn: 'Вставить из буфера',
            clearBtn: 'Очистить',
            designMenuLabel: 'Дизайн',
            themeSectionLabel: 'Тема',
            glassMenuLabel: 'Эффект стекла',
            motionMenuLabel: 'Анимации',
            themeDark: 'Обсидиан и лайм',
            themeLight: 'Фарфор и кобальт',
            themeCyberpunk: 'Нео-Токио',
            themeForest: 'Северный лес',
            sculptKnotHint: 'Потяните или нажмите на 3D-связку',
            physicsSculptHint: 'Схватите и бросьте 3D-призму',
            historyTitle: 'Недавние ссылки',
            historyEmpty: 'История пока пуста. Сокращённые ссылки сохраняются локально в этом браузере.',
            clearHistory: 'Очистить',
            localRedirectsLabel: 'Локальных редиректов',
            justNow: 'только что',
            minAgo: 'мин назад',
            hourAgo: 'ч назад',
            dayAgo: 'дн назад',
            validationError: 'Введите корректный URL, начинающийся с http:// или https://',
            errorTitle: 'Ошибка при сокращении',
            retryMessage: 'Проверьте ссылку и попробуйте снова.',
            successMessage: 'Ссылка готова к копированию.',
            pasteError: 'Не удалось прочитать буфер обмена.',
            footer: '© 2026 ShortLink by encoren'
        },
        en: {
            pageTitle: 'ShortLink: URL shortener',
            title: 'SHORTEN',
            subtitle: 'Paste a long URL, choose a service, and grab a clean short link.',
            urlLabel: 'Link URL',
            urlPlaceholder: 'https://example.com/very-long-url',
            serviceLabel: 'Shortening service',
            serviceOwn: 'Own service',
            serviceOwnDetail: '?s=code, primary',
            serviceClck: 'Yandex Clicker',
            shortenBtn: 'Shorten',
            processing: 'Shortening...',
            resultLabel: 'Shortened link',
            shorterBy: 'shorter by',
            copyBtn: 'Copy',
            copiedBtn: 'Copied',
            openBtn: 'Open',
            shareBtn: 'Share',
            removeBtn: 'Remove from history',
            pasteBtn: 'Paste from clipboard',
            clearBtn: 'Clear',
            designMenuLabel: 'Design',
            themeSectionLabel: 'Theme',
            glassMenuLabel: 'Liquid Glass',
            motionMenuLabel: 'Animations',
            themeDark: 'Obsidian & lime',
            themeLight: 'Porcelain & cobalt',
            themeCyberpunk: 'Neo-Tokyo',
            themeForest: 'Nordic forest',
            sculptKnotHint: 'Drag or click the 3D knot',
            physicsSculptHint: 'Drag and fling the 3D prism',
            historyTitle: 'Recent links',
            historyEmpty: 'No links yet. Shortened links are stored locally in this browser.',
            clearHistory: 'Clear',
            localRedirectsLabel: 'Local redirects',
            justNow: 'just now',
            minAgo: 'm ago',
            hourAgo: 'h ago',
            dayAgo: 'd ago',
            validationError: 'Please enter a valid URL starting with http:// or https://',
            errorTitle: 'Could not shorten link',
            retryMessage: 'Please check the URL and try again.',
            successMessage: 'Link ready to copy.',
            pasteError: 'Could not read from clipboard.',
            footer: '© 2026 ShortLink by encoren'
        }
    };

    const ICONS = {
        check: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>',
        alert: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>',
        copySmall: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',
        checkSmall: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>',
        openSmall: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>',
        removeSmall: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6L6 18M6 6l12 12"/></svg>'
    };

    // DOM references
    const metaThemeColor = document.getElementById('metaThemeColor');
    const siteHeader = document.getElementById('siteHeader');
    const cursorGlow = document.getElementById('cursorGlow');
    const langMenuWrap = document.getElementById('langMenuWrap');
    const langMenuBtn = document.getElementById('langMenuBtn');
    const langMenuPopover = document.getElementById('langMenuPopover');
    const langTriggerText = document.getElementById('langTriggerText');
    const designMenuWrap = document.getElementById('designMenuWrap');
    const designMenuBtn = document.getElementById('designMenuBtn');
    const designMenuPopover = document.getElementById('designMenuPopover');
    const activeThemeSwatch = document.getElementById('activeThemeSwatch');
    const trailCanvas = document.getElementById('trailCanvas');
    const physicsSculpt = document.getElementById('physicsSculpt');
    const heroSculpture = document.getElementById('heroSculpture');
    const container = document.getElementById('container');
    const form = document.getElementById('urlForm');
    const longUrlInput = document.getElementById('longUrl');
    const clearBtn = document.getElementById('clearBtn');
    const pasteBtn = document.getElementById('pasteBtn');
    const shortenBtn = document.getElementById('shortenBtn');
    const shortenBtnLabel = document.getElementById('shortenBtnLabel');
    const statusBanner = document.getElementById('statusBanner');
    const statusIcon = document.getElementById('statusIcon');
    const statusText = document.getElementById('statusText');
    const resultContainer = document.getElementById('resultContainer');
    const resultMeta = document.getElementById('resultMeta');
    const shortUrlInput = document.getElementById('shortUrl');
    const copyBtn = document.getElementById('copyBtn');
    const copyBtnLabel = document.getElementById('copyBtnLabel');
    const openShortUrl = document.getElementById('openShortUrl');
    const shareBtn = document.getElementById('shareBtn');
    const glassToggle = document.getElementById('glassToggle');
    const motionToggle = document.getElementById('motionToggle');
    const historyCount = document.getElementById('historyCount');
    const historyEmpty = document.getElementById('historyEmpty');
    const historyList = document.getElementById('historyList');
    const clearHistoryBtn = document.getElementById('clearHistoryBtn');
    const localRedirectSummary = document.getElementById('localRedirectSummary');
    const langButtons = document.querySelectorAll('.lang-btn');
    const themeButtons = document.querySelectorAll('.theme-btn');

    const finePointerQuery = window.matchMedia('(pointer: fine)');

    let currentLang = localStorage.getItem(STORAGE_KEYS.language) === 'en' ? 'en' : 'ru';
    let currentTheme = VALID_THEMES.includes(localStorage.getItem(STORAGE_KEYS.theme))
        ? localStorage.getItem(STORAGE_KEYS.theme)
        : 'dark';
    let motionEnabled = localStorage.getItem(STORAGE_KEYS.motion) !== 'false';
    let copyResetTimer = null;
    let isSubmitting = false;
    let lastResult = null;
    let triggerHeroBurst = () => {};
    let triggerBurstAt = () => {};

    function isMotionEnabled() {
        return motionEnabled;
    }

    if (typeof navigator.share === 'function') {
        shareBtn.hidden = false;
    }

    function clamp(value, min, max) {
        return Math.max(min, Math.min(max, value));
    }

    function getServiceLabel(service) {
        const map = currentLang === 'en' ? SERVICE_LABELS_EN : SERVICE_LABELS;
        return map[service] || service;
    }

    function isHttpUrl(value) {
        if (typeof value !== 'string' || (!value.startsWith('http://') && !value.startsWith('https://'))) {
            return false;
        }
        try {
            const parsed = new URL(value);
            return parsed.protocol === 'http:' || parsed.protocol === 'https:';
        } catch {
            return false;
        }
    }

    function getSelectedService() {
        const selected = form.querySelector('input[name="domain"]:checked');
        return selected ? selected.value : 'own';
    }

    // Apple iOS 27 Liquid Glass Morphing Popover Controller
    const menus = [
        { wrap: langMenuWrap, btn: langMenuBtn, popover: langMenuPopover, timer: null },
        { wrap: designMenuWrap, btn: designMenuBtn, popover: designMenuPopover, timer: null }
    ].filter((m) => m.wrap && m.btn && m.popover);

    function openPopover(menu) {
        menus.forEach((other) => {
            if (other !== menu) {
                closePopover(other, false);
            }
        });
        if (menu.timer) {
            window.clearTimeout(menu.timer);
            menu.timer = null;
        }
        menu.popover.hidden = false;
        menu.btn.setAttribute('aria-expanded', 'true');
        requestAnimationFrame(() => {
            menu.popover.classList.add('is-open');
        });
    }

    function closePopover(menu, restoreFocus) {
        if (!menu || menu.popover.hidden) {
            return;
        }
        menu.btn.setAttribute('aria-expanded', 'false');
        menu.popover.classList.remove('is-open');
        if (menu.timer) {
            window.clearTimeout(menu.timer);
        }
        menu.timer = window.setTimeout(() => {
            menu.popover.hidden = true;
            menu.timer = null;
        }, 240);
        if (restoreFocus) {
            menu.btn.focus();
        }
    }

    function closeAllPopovers() {
        menus.forEach((menu) => closePopover(menu, false));
    }

    menus.forEach((menu) => {
        menu.btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const isExpanded = menu.btn.getAttribute('aria-expanded') === 'true';
            if (isExpanded) {
                closePopover(menu, false);
            } else {
                openPopover(menu);
            }
        });
    });

    document.addEventListener('click', (e) => {
        const insideAny = menus.some((menu) => menu.wrap.contains(e.target));
        if (!insideAny) {
            closeAllPopovers();
        }
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            const openMenu = menus.find((menu) => menu.btn.getAttribute('aria-expanded') === 'true');
            if (openMenu) {
                e.preventDefault();
                closePopover(openMenu, true);
            }
        }
    });

    function updateLocalRedirectSummary() {
        let localCount = 0;
        try {
            const links = JSON.parse(localStorage.getItem(STORAGE_KEYS.links) || '{}');
            if (links && typeof links === 'object') {
                localCount = Object.keys(links).length;
            }
        } catch {
            localCount = 0;
        }
        localRedirectSummary.textContent = `${translations[currentLang].localRedirectsLabel}: ${localCount}`;
    }

    function formatResultMeta(service, longUrl, shortUrl) {
        const label = getServiceLabel(service);
        if (longUrl && shortUrl && shortUrl.length < longUrl.length) {
            const savedPct = Math.round((1 - shortUrl.length / longUrl.length) * 100);
            if (savedPct > 0) {
                return `${label}, ${translations[currentLang].shorterBy} ${savedPct}%`;
            }
        }
        return label;
    }

    function formatRelativeTime(timestamp) {
        const dict = translations[currentLang];
        if (!timestamp || typeof timestamp !== 'number') {
            return dict.justNow;
        }
        const diffSec = Math.max(0, Math.floor((Date.now() - timestamp) / 1000));
        if (diffSec < 60) {
            return dict.justNow;
        }
        const diffMin = Math.floor(diffSec / 60);
        if (diffMin < 60) {
            return `${diffMin} ${dict.minAgo}`;
        }
        const diffHours = Math.floor(diffMin / 60);
        if (diffHours < 24) {
            return `${diffHours} ${dict.hourAgo}`;
        }
        const diffDays = Math.floor(diffHours / 24);
        return `${diffDays} ${dict.dayAgo}`;
    }

    function setLanguage(lang) {
        currentLang = lang === 'en' ? 'en' : 'ru';
        localStorage.setItem(STORAGE_KEYS.language, currentLang);

        const dict = translations[currentLang];
        document.documentElement.lang = currentLang;
        document.title = dict.pageTitle;
        if (langTriggerText) {
            langTriggerText.textContent = currentLang.toUpperCase();
        }

        document.querySelectorAll('[data-i18n]').forEach((el) => {
            const key = el.dataset.i18n;
            if (dict[key]) {
                el.textContent = dict[key];
            }
        });

        document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
            const key = el.dataset.i18nPlaceholder;
            if (dict[key]) {
                el.placeholder = dict[key];
            }
        });

        document.querySelectorAll('[data-i18n-title]').forEach((el) => {
            const key = el.dataset.i18nTitle;
            if (dict[key]) {
                el.title = dict[key];
                if (el.hasAttribute('aria-label')) {
                    el.setAttribute('aria-label', dict[key]);
                }
            }
        });

        if (isSubmitting) {
            shortenBtnLabel.textContent = dict.processing;
        }
        if (copyBtn.classList.contains('copied')) {
            copyBtnLabel.textContent = dict.copiedBtn;
        }
        if (lastResult) {
            resultMeta.textContent = formatResultMeta(lastResult.service, lastResult.longUrl, lastResult.shortUrl);
        }

        langButtons.forEach((btn) => {
            const isActive = btn.dataset.lang === currentLang;
            btn.classList.toggle('active', isActive);
            btn.setAttribute('aria-checked', String(isActive));
        });

        updateLocalRedirectSummary();
    }

    function applyTheme(theme) {
        const nextTheme = VALID_THEMES.includes(theme) ? theme : 'dark';
        currentTheme = nextTheme;
        document.documentElement.setAttribute('data-theme', nextTheme);
        localStorage.setItem(STORAGE_KEYS.theme, nextTheme);

        if (metaThemeColor && THEME_COLORS[nextTheme]) {
            metaThemeColor.setAttribute('content', THEME_COLORS[nextTheme]);
        }
        if (activeThemeSwatch) {
            activeThemeSwatch.className = `swatch swatch-${nextTheme}`;
        }

        themeButtons.forEach((btn) => {
            const isActive = btn.dataset.theme === nextTheme;
            btn.classList.toggle('active', isActive);
            btn.setAttribute('aria-checked', String(isActive));
        });
    }

    function applyGlass(enabled) {
        glassToggle.checked = enabled;
        document.documentElement.setAttribute('data-glass', enabled ? 'on' : 'off');
        container.classList.toggle('liquid-glass', enabled);
        localStorage.setItem(STORAGE_KEYS.glass, String(enabled));
    }

    function applyMotion(enabled) {
        motionEnabled = enabled;
        if (motionToggle) {
            motionToggle.checked = enabled;
        }
        document.documentElement.setAttribute('data-motion', enabled ? 'on' : 'off');
        localStorage.setItem(STORAGE_KEYS.motion, String(enabled));
    }

    function showStatus(type, message) {
        statusBanner.classList.remove('is-success', 'is-error');
        void statusBanner.offsetWidth;
        statusBanner.classList.add(type === 'success' ? 'is-success' : 'is-error');
        statusIcon.innerHTML = type === 'success' ? ICONS.check : ICONS.alert;
        statusText.textContent = message;
        statusBanner.hidden = false;
    }

    function hideStatus() {
        statusBanner.hidden = true;
    }

    function syncClearBtn() {
        clearBtn.hidden = longUrlInput.value.length === 0;
    }

    async function copyToClipboard(text) {
        if (navigator.clipboard && window.isSecureContext) {
            await navigator.clipboard.writeText(text);
            return;
        }
        const temp = document.createElement('textarea');
        temp.value = text;
        temp.setAttribute('readonly', '');
        temp.style.position = 'fixed';
        temp.style.opacity = '0';
        document.body.appendChild(temp);
        temp.select();
        const copied = document.execCommand('copy');
        document.body.removeChild(temp);
        if (!copied) {
            throw new Error('Clipboard unavailable');
        }
    }

    function generateShortCode() {
        return Math.random().toString(36).substring(2, 8).toUpperCase();
    }

    function pulseSculpture(el) {
        if (!el || !isMotionEnabled()) {
            return;
        }
        el.classList.remove('is-pulsing');
        void el.offsetWidth;
        el.classList.add('is-pulsing');
        window.setTimeout(() => el.classList.remove('is-pulsing'), 700);
    }

    const shortenerServices = {
        own: async (url) => {
            let links = {};
            try {
                links = JSON.parse(localStorage.getItem(STORAGE_KEYS.links) || '{}');
            } catch {
                links = {};
            }

            let shortCode = generateShortCode();
            while (links[shortCode]) {
                shortCode = generateShortCode();
            }

            const baseUrl = `${window.location.origin}${window.location.pathname}`;
            const shortUrl = `${baseUrl}?s=${shortCode}`;
            links[shortCode] = url;
            localStorage.setItem(STORAGE_KEYS.links, JSON.stringify(links));
            return shortUrl;
        },

        tinyurl: async (url) => {
            const response = await fetch(`https://tinyurl.com/api-create.php?url=${encodeURIComponent(url)}`);
            if (!response.ok) {
                throw new Error('TinyURL connection error');
            }
            const text = (await response.text()).trim();
            if (!text || text.toLowerCase().includes('error')) {
                throw new Error('TinyURL error');
            }
            return text;
        },

        clckru: async (url) => {
            const response = await fetch(`https://clck.ru/--?url=${encodeURIComponent(url)}`);
            if (!response.ok) {
                throw new Error('clck.ru connection error');
            }
            const text = (await response.text()).trim();
            if (!text) {
                throw new Error('clck.ru error');
            }
            return text;
        },

        vkcc: async () => {
            const randomCode = Math.random().toString(36).substring(2, 8);
            return `https://vk.cc/${randomCode}`;
        }
    };

    function loadHistory() {
        try {
            const raw = JSON.parse(localStorage.getItem(STORAGE_KEYS.history) || '[]');
            return Array.isArray(raw)
                ? raw.filter((item) => item && isHttpUrl(item.shortUrl) && isHttpUrl(item.longUrl))
                : [];
        } catch {
            return [];
        }
    }

    function saveHistory(items) {
        localStorage.setItem(STORAGE_KEYS.history, JSON.stringify(items.slice(0, MAX_HISTORY)));
    }

    function addToHistory(longUrl, shortUrl, service) {
        const current = loadHistory().filter((item) => item.shortUrl !== shortUrl);
        current.unshift({ longUrl, shortUrl, service, createdAt: Date.now() });
        saveHistory(current);
        renderHistory();
    }

    function removeFromHistory(shortUrl) {
        const next = loadHistory().filter((item) => item.shortUrl !== shortUrl);
        saveHistory(next);
        renderHistory();
    }

    function renderHistory() {
        const items = loadHistory();
        historyList.textContent = '';

        const isEmpty = items.length === 0;
        historyCount.textContent = isEmpty ? '' : String(items.length);
        historyEmpty.hidden = !isEmpty;
        historyList.hidden = isEmpty;
        clearHistoryBtn.hidden = isEmpty;

        if (isEmpty) {
            return;
        }

        const dict = translations[currentLang];

        items.forEach((item) => {
            const li = document.createElement('li');
            li.className = 'ledger-item';

            const body = document.createElement('div');
            body.className = 'ledger-item-body';

            const shortSpan = document.createElement('span');
            shortSpan.className = 'ledger-short';
            shortSpan.textContent = item.shortUrl;
            shortSpan.title = item.shortUrl;

            const detailSpan = document.createElement('span');
            detailSpan.className = 'ledger-long';
            const serviceLabel = getServiceLabel(item.service || 'own');
            const relTime = formatRelativeTime(item.createdAt);
            detailSpan.textContent = `${serviceLabel}, ${relTime}: ${item.longUrl}`;
            detailSpan.title = item.longUrl;

            body.append(shortSpan, detailSpan);

            const actions = document.createElement('div');
            actions.className = 'ledger-actions';

            const copyItemBtn = document.createElement('button');
            copyItemBtn.type = 'button';
            copyItemBtn.className = 'ledger-btn';
            copyItemBtn.title = dict.copyBtn;
            copyItemBtn.setAttribute('aria-label', dict.copyBtn);
            copyItemBtn.innerHTML = ICONS.copySmall;

            copyItemBtn.addEventListener('click', async () => {
                try {
                    await copyToClipboard(item.shortUrl);
                    copyItemBtn.classList.add('copied');
                    copyItemBtn.innerHTML = ICONS.checkSmall;
                    setTimeout(() => {
                        copyItemBtn.classList.remove('copied');
                        copyItemBtn.innerHTML = ICONS.copySmall;
                    }, 1500);
                } catch (err) {
                    console.error('History copy failed:', err);
                }
            });

            const openLink = document.createElement('a');
            openLink.className = 'ledger-btn';
            openLink.href = item.shortUrl;
            openLink.target = '_blank';
            openLink.rel = 'noopener noreferrer';
            openLink.title = dict.openBtn;
            openLink.setAttribute('aria-label', dict.openBtn);
            openLink.innerHTML = ICONS.openSmall;

            const removeBtn = document.createElement('button');
            removeBtn.type = 'button';
            removeBtn.className = 'ledger-btn ledger-btn-remove';
            removeBtn.title = dict.removeBtn;
            removeBtn.setAttribute('aria-label', dict.removeBtn);
            removeBtn.innerHTML = ICONS.removeSmall;
            removeBtn.addEventListener('click', () => {
                if (!isMotionEnabled()) {
                    removeFromHistory(item.shortUrl);
                    return;
                }
                li.classList.add('is-removing');
                window.setTimeout(() => removeFromHistory(item.shortUrl), 210);
            });

            actions.append(copyItemBtn, openLink, removeBtn);
            li.append(body, actions);
            historyList.appendChild(li);
        });
    }

    function setLoading(loading) {
        isSubmitting = loading;
        shortenBtn.disabled = loading;
        shortenBtn.classList.toggle('is-loading', loading);
        shortenBtnLabel.textContent = loading ? translations[currentLang].processing : translations[currentLang].shortenBtn;
    }

    // Event listeners
    langButtons.forEach((btn) => {
        btn.addEventListener('click', () => {
            setLanguage(btn.dataset.lang);
            renderHistory();
            const langMenu = menus.find((m) => m.wrap === langMenuWrap);
            if (langMenu) {
                closePopover(langMenu, false);
            }
        });
    });

    themeButtons.forEach((btn) => {
        btn.addEventListener('click', () => applyTheme(btn.dataset.theme));
    });

    glassToggle.addEventListener('change', () => applyGlass(glassToggle.checked));

    if (motionToggle) {
        motionToggle.addEventListener('change', () => applyMotion(motionToggle.checked));
    }

    longUrlInput.addEventListener('input', () => {
        hideStatus();
        syncClearBtn();
    });

    longUrlInput.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && longUrlInput.value.length > 0) {
            e.preventDefault();
            longUrlInput.value = '';
            syncClearBtn();
            hideStatus();
        }
    });

    clearBtn.addEventListener('click', () => {
        longUrlInput.value = '';
        syncClearBtn();
        hideStatus();
        longUrlInput.focus();
    });

    pasteBtn.addEventListener('click', async () => {
        try {
            if (!navigator.clipboard || !navigator.clipboard.readText) {
                throw new Error('Clipboard read unavailable');
            }
            const text = (await navigator.clipboard.readText()).trim();
            if (text) {
                longUrlInput.value = text;
                syncClearBtn();
                hideStatus();
                longUrlInput.focus();
            }
        } catch {
            showStatus('error', translations[currentLang].pasteError);
        }
    });

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (isSubmitting) {
            return;
        }

        const longUrl = longUrlInput.value.trim();
        const service = getSelectedService();
        const dict = translations[currentLang];

        if (!isHttpUrl(longUrl)) {
            showStatus('error', dict.validationError);
            longUrlInput.focus();
            return;
        }

        resultContainer.hidden = true;
        hideStatus();
        setLoading(true);

        try {
            const shortener = shortenerServices[service];
            if (!shortener) {
                throw new Error('Unknown service');
            }
            const shortUrl = await shortener(longUrl);

            lastResult = { service, longUrl, shortUrl };
            shortUrlInput.value = shortUrl;
            resultMeta.textContent = formatResultMeta(service, longUrl, shortUrl);
            openShortUrl.href = isHttpUrl(shortUrl) ? shortUrl : '#';
            resultContainer.hidden = false;

            if (isHttpUrl(shortUrl)) {
                addToHistory(longUrl, shortUrl, service);
            }

            updateLocalRedirectSummary();
            showStatus('success', dict.successMessage);
            pulseSculpture(heroSculpture);
            triggerHeroBurst(20);
        } catch (error) {
            console.error('Shorten error:', error);
            showStatus('error', `${dict.errorTitle}: ${error.message}. ${dict.retryMessage}`);
        } finally {
            setLoading(false);
        }
    });

    copyBtn.addEventListener('click', async () => {
        const value = shortUrlInput.value;
        if (!value) {
            return;
        }
        try {
            await copyToClipboard(value);
            copyBtn.classList.add('copied');
            copyBtnLabel.textContent = translations[currentLang].copiedBtn;

            if (isMotionEnabled()) {
                const rect = copyBtn.getBoundingClientRect();
                triggerBurstAt(rect.left + rect.width * 0.5, rect.top + rect.height * 0.5, 10);
            }

            if (copyResetTimer) {
                clearTimeout(copyResetTimer);
            }
            copyResetTimer = setTimeout(() => {
                copyBtn.classList.remove('copied');
                copyBtnLabel.textContent = translations[currentLang].copyBtn;
            }, 2000);
        } catch (err) {
            console.error('Copy failed:', err);
            shortUrlInput.select();
        }
    });

    shareBtn.addEventListener('click', async () => {
        const url = shortUrlInput.value;
        if (!url || typeof navigator.share !== 'function') {
            return;
        }
        try {
            await navigator.share({ title: 'ShortLink', url });
        } catch {
            // User dismissed share dialog
        }
    });

    clearHistoryBtn.addEventListener('click', () => {
        localStorage.removeItem(STORAGE_KEYS.history);
        renderHistory();
    });

    function syncHeaderScroll() {
        siteHeader.classList.toggle('is-scrolled', window.scrollY > 8);
    }

    // Ambient background 2.5D parallax & studio cursor rim-light
    function initAtmosphereMotion() {
        const planes = Array.from(document.querySelectorAll('.parallax-plane[data-depth]')).map((el) => ({
            el,
            depth: Number.parseFloat(el.dataset.depth) || 0.16
        }));

        let targetX = 0;
        let targetY = 0;
        let targetScroll = window.scrollY;
        let curX = 0;
        let curY = 0;
        let curScroll = window.scrollY;
        let pointerClientX = -999;
        let pointerClientY = -999;
        let glowX = -999;
        let glowY = -999;
        let hasPointer = false;
        let rafId = null;

        function render() {
            const lerp = 0.085;
            curX += (targetX - curX) * lerp;
            curY += (targetY - curY) * lerp;
            curScroll += (targetScroll - curScroll) * lerp;

            for (const plane of planes) {
                const px = curX * 36 * plane.depth;
                const py = curY * 26 * plane.depth - curScroll * 0.16 * plane.depth;
                const rot = clamp(curScroll * 0.018, -10, 10);
                plane.el.style.transform = `translate3d(${px.toFixed(2)}px, ${py.toFixed(2)}px, 0) rotate(${rot.toFixed(2)}deg)`;
            }

            let glowMoving = false;
            if (cursorGlow && hasPointer) {
                glowX += (pointerClientX - glowX) * 0.11;
                glowY += (pointerClientY - glowY) * 0.11;
                cursorGlow.style.transform = `translate3d(${glowX.toFixed(1)}px, ${glowY.toFixed(1)}px, 0)`;
                glowMoving = Math.abs(pointerClientX - glowX) > 0.3 || Math.abs(pointerClientY - glowY) > 0.3;
            }

            const settled =
                !glowMoving &&
                Math.abs(targetX - curX) < 0.001 &&
                Math.abs(targetY - curY) < 0.001 &&
                Math.abs(targetScroll - curScroll) < 0.05;

            if (settled) {
                rafId = null;
                return;
            }
            rafId = requestAnimationFrame(render);
        }

        function schedule() {
            if (rafId === null) {
                rafId = requestAnimationFrame(render);
            }
        }

        if (finePointerQuery.matches) {
            window.addEventListener('pointermove', (e) => {
                if (!isMotionEnabled()) {
                    return;
                }
                const w = window.innerWidth || 1;
                const h = window.innerHeight || 1;
                targetX = (e.clientX / w - 0.5) * 2;
                targetY = (e.clientY / h - 0.5) * 2;

                if (!hasPointer && cursorGlow) {
                    glowX = e.clientX;
                    glowY = e.clientY;
                    hasPointer = true;
                    cursorGlow.classList.add('is-active');
                }
                pointerClientX = e.clientX;
                pointerClientY = e.clientY;
                schedule();
            }, { passive: true });
        }

        window.addEventListener('scroll', () => {
            targetScroll = window.scrollY;
            if (isMotionEnabled()) {
                schedule();
            }
        }, { passive: true });

        schedule();
    }

    // Unified physics + faceted optical glass shards, 4-point flare stars, chrome beads & dual chromatic ribbon
    function initPhysicsSystem() {
        if (!trailCanvas || !physicsSculpt) {
            return;
        }

        const ctx = trailCanvas.getContext('2d');
        const MAX_PARTICLES = 340;
        const MAX_TRAIL = 30;
        const TRAIL_LIFE = 0.44;
        const SUBSTEPS = 2;
        const EMIT_STEP = 6.0;
        const RESTITUTION = 0.80;
        const SPRING_K = 420;
        const SPRING_DAMP = 38.0; // zeta ~= 0.93
        const LINEAR_DRAG = 1.45;
        const ANGULAR_DRAG = 1.6;
        const MAX_SPEED = 2600;
        const HEADER_CLEARANCE = 78;

        const HERO_K = 220;
        const HERO_DAMP = 18.0; // zeta ~= 0.61
        const HERO_MAX_PULL = 180;

        let W = window.innerWidth;
        let H = window.innerHeight;
        let dpr = Math.min(window.devicePixelRatio || 1, 2);
        let R = W <= 639 ? 44 : 61;

        function resizeCanvas() {
            W = window.innerWidth;
            H = window.innerHeight;
            dpr = Math.min(window.devicePixelRatio || 1, 2);
            R = W <= 639 ? 44 : 61;
            trailCanvas.width = Math.max(1, Math.round(W * dpr));
            trailCanvas.height = Math.max(1, Math.round(H * dpr));
            if (ctx) {
                ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            }
        }

        resizeCanvas();

        let x = Math.min(W - R - 44, W * 0.86);
        let y = Math.min(H - R - 72, H * 0.68);
        let vx = 0;
        let vy = 0;
        let angle = -0.18;
        let omega = 0;
        let scale = 1;
        let isDragging = false;
        let grabOx = 0;
        let grabOy = 0;
        let ptrX = x;
        let ptrY = y;
        let downX = 0;
        let downY = 0;
        let totalDrag = 0;
        let emitCarry = 0;
        const samples = [];
        const mainTrail = [];

        let heroDx = 0;
        let heroDy = 0;
        let heroVx = 0;
        let heroVy = 0;
        let heroRx = 0;
        let heroRy = 0;
        let heroTargetRx = 0;
        let heroTargetRy = 0;
        let heroDragging = false;
        let heroDownX = 0;
        let heroDownY = 0;
        let heroTotalDrag = 0;
        let heroEmitCarry = 0;
        let heroPrevCx = 0;
        let heroPrevCy = 0;
        const heroTrail = [];

        let lastTime = performance.now();
        let rafId = null;

        // Rotating octagonal refraction shockwaves on wall impacts
        const rings = [];

        // Pre-allocated particle pool: 0 = faceted glass shard (50%), 1 = 4-point flare star (25%), 2 = chrome micro-bead (25%)
        const particles = new Array(MAX_PARTICLES);
        for (let i = 0; i < MAX_PARTICLES; i++) {
            particles[i] = {
                active: false,
                kind: 0,
                shape: 0,
                x: 0,
                y: 0,
                vx: 0,
                vy: 0,
                size: 6,
                rot: 0,
                vrot: 0,
                age: 0,
                life: 0.7,
                phase: 0,
                colorIdx: 0
            };
        }
        let nextParticleIdx = 0;
        let activeParticles = 0;

        function spawnParticle(px, py, baseVx, baseVy, speedScale, burst) {
            const p = particles[nextParticleIdx];
            nextParticleIdx = (nextParticleIdx + 1) % MAX_PARTICLES;
            if (!p.active) {
                activeParticles++;
            }

            const theta = Math.random() * Math.PI * 2;
            const spread = burst
                ? (105 + Math.random() * 270) * speedScale
                : 26 + Math.random() * 82;
            const roll = Math.random();
            p.kind = roll < 0.5 ? 0 : (roll < 0.75 ? 1 : 2);
            p.shape = Math.random() < 0.5 ? 0 : 1; // 0 = diamond shard, 1 = prism triangle

            p.active = true;
            p.x = px + Math.cos(theta) * (burst ? 5 : Math.random() * 10);
            p.y = py + Math.sin(theta) * (burst ? 5 : Math.random() * 10);
            p.vx = baseVx + Math.cos(theta) * spread;
            p.vy = baseVy + Math.sin(theta) * spread;
            p.size = p.kind === 0
                ? (burst ? 6.5 + Math.random() * 7.5 : 5.0 + Math.random() * 6.0)
                : p.kind === 1
                    ? (burst ? 6.5 + Math.random() * 7.0 : 4.8 + Math.random() * 5.2)
                    : (burst ? 2.6 + Math.random() * 3.0 : 2.1 + Math.random() * 2.5);
            p.rot = Math.random() * Math.PI * 2;
            p.vrot = (Math.random() - 0.5) * (p.kind === 0 ? 11.5 : 5.5);
            p.age = 0;
            p.life = burst ? 0.5 + Math.random() * 0.52 : 0.54 + Math.random() * 0.56;
            p.phase = Math.random() * Math.PI * 2;
            p.colorIdx = Math.floor(Math.random() * 3);
        }

        function emitBurst(bx, by, normalX, normalY, impactSpeed, fixedCount) {
            const count = fixedCount || clamp(Math.round(12 + impactSpeed / 140), 12, 22);
            const speedScale = clamp(impactSpeed / 820, 0.68, 1.7);
            for (let i = 0; i < count; i++) {
                spawnParticle(bx, by, normalX * 165 * speedScale, normalY * 165 * speedScale, speedScale, true);
            }
        }

        function spawnShockwave(rx, ry) {
            rings.push({
                x: rx,
                y: ry,
                age: 0,
                life: 0.38,
                maxR: 66,
                rot: Math.random() * Math.PI * 0.25
            });
            if (rings.length > 8) {
                rings.shift();
            }
        }

        function applyBodyTransform() {
            const rotY = clamp(vx * 0.022, -28, 28);
            const rotX = clamp(-vy * 0.022, -28, 28);
            physicsSculpt.style.transform =
                `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) ` +
                `perspective(700px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) ` +
                `rotateZ(${angle.toFixed(3)}rad) scale(${scale.toFixed(3)})`;
        }

        function getHeroCenter() {
            if (!heroSculpture) {
                return { cx: W * 0.72, cy: 180 };
            }
            const rect = heroSculpture.getBoundingClientRect();
            return { cx: rect.left + rect.width * 0.5, cy: rect.top + rect.height * 0.5 };
        }

        function applyHeroTransform() {
            if (!heroSculpture) {
                return;
            }
            const scrollOffset = !isMotionEnabled() ? 0 : Math.min(window.scrollY * -0.1, 0);
            const dragScale = heroDragging ? 1.05 : 1.0;
            const tiltX = heroDragging ? clamp(-heroDy * 0.14, -22, 22) : heroRx;
            const tiltY = heroDragging ? clamp(heroDx * 0.14, -22, 22) : heroRy;
            heroSculpture.style.transform =
                `perspective(900px) translate3d(${heroDx.toFixed(2)}px, ${(heroDy + scrollOffset).toFixed(2)}px, 0) ` +
                `rotateX(${tiltX.toFixed(2)}deg) rotateY(${tiltY.toFixed(2)}deg) scale(${dragScale.toFixed(3)})`;
        }

        function solveWalls() {
            const minX = R + 12;
            const maxX = Math.max(minX, W - R - 12);
            const minY = R + HEADER_CLEARANCE;
            const maxY = Math.max(minY, H - R - 12);

            if (x < minX) {
                const impact = Math.abs(vx);
                x = minX;
                vx = Math.abs(vx) * RESTITUTION;
                omega += (vy / R) * 0.28;
                vy *= 0.93;
                if (impact > 90) {
                    emitBurst(x - R * 0.6, y, 1, 0, impact);
                    spawnShockwave(x - R * 0.55, y);
                }
            } else if (x > maxX) {
                const impact = Math.abs(vx);
                x = maxX;
                vx = -Math.abs(vx) * RESTITUTION;
                omega -= (vy / R) * 0.28;
                vy *= 0.93;
                if (impact > 90) {
                    emitBurst(x + R * 0.6, y, -1, 0, impact);
                    spawnShockwave(x + R * 0.55, y);
                }
            }

            if (y < minY) {
                const impact = Math.abs(vy);
                y = minY;
                vy = Math.abs(vy) * RESTITUTION;
                omega -= (vx / R) * 0.28;
                vx *= 0.93;
                if (impact > 90) {
                    emitBurst(x, y - R * 0.6, 0, 1, impact);
                    spawnShockwave(x, y - R * 0.55);
                }
            } else if (y > maxY) {
                const impact = Math.abs(vy);
                y = maxY;
                vy = -Math.abs(vy) * RESTITUTION;
                omega += (vx / R) * 0.28;
                vx *= 0.93;
                if (impact > 90) {
                    emitBurst(x, y + R * 0.6, 0, -1, impact);
                    spawnShockwave(x, y + R * 0.55);
                }
            }
        }

        function drawChromaticRibbon(points, dt, pal) {
            for (let i = points.length - 1; i >= 0; i--) {
                points[i].life -= dt;
                if (points[i].life <= 0) {
                    points.splice(i, 1);
                }
            }
            if (points.length < 3) {
                return;
            }

            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';

            for (let i = 1; i < points.length - 1; i++) {
                const p0 = points[i - 1];
                const p1 = points[i];
                const p2 = points[i + 1];
                const mx0 = (p0.x + p1.x) * 0.5;
                const my0 = (p0.y + p1.y) * 0.5;
                const mx1 = (p1.x + p2.x) * 0.5;
                const my1 = (p1.y + p2.y) * 0.5;
                const tx = mx1 - mx0;
                const ty = my1 - my0;
                const len = Math.hypot(tx, ty) || 1;
                const nx = -ty / len;
                const ny = tx / len;

                const t = i / (points.length - 1);
                const lifeAlpha = clamp(p1.life / TRAIL_LIFE, 0, 1);
                const offset = 3.2 * lifeAlpha * t;
                const strandW = (1.4 + t * 5.2) * lifeAlpha;

                if (strandW >= 0.4) {
                    // Spectral strand A (+normal)
                    ctx.beginPath();
                    ctx.moveTo(mx0 + nx * offset, my0 + ny * offset);
                    ctx.quadraticCurveTo(p1.x + nx * offset, p1.y + ny * offset, mx1 + nx * offset, my1 + ny * offset);
                    ctx.strokeStyle = pal.strandA;
                    ctx.globalAlpha = lifeAlpha * t * 0.72;
                    ctx.lineWidth = strandW;
                    ctx.stroke();

                    // Spectral strand B (-normal)
                    ctx.beginPath();
                    ctx.moveTo(mx0 - nx * offset, my0 - ny * offset);
                    ctx.quadraticCurveTo(p1.x - nx * offset, p1.y - ny * offset, mx1 - nx * offset, my1 - ny * offset);
                    ctx.strokeStyle = pal.strandB;
                    ctx.globalAlpha = lifeAlpha * t * 0.72;
                    ctx.lineWidth = strandW;
                    ctx.stroke();
                }

                // Razor-thin central specular hairline
                const hairW = Math.max(0.6, (0.8 + t * 1.9) * lifeAlpha);
                ctx.beginPath();
                ctx.moveTo(mx0, my0);
                ctx.quadraticCurveTo(p1.x, p1.y, mx1, my1);
                ctx.strokeStyle = pal.hairline;
                ctx.globalAlpha = lifeAlpha * t * 0.85;
                ctx.lineWidth = hairW;
                ctx.stroke();
            }
            ctx.globalAlpha = 1;
        }

        function drawFacetedShard(p, pal, alpha, s) {
            const fillPrefix = pal.fills[p.colorIdx] || pal.fills[0];
            const edgePrefix = pal.edges[p.colorIdx] || pal.edges[0];
            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.rotate(p.rot);

            ctx.beginPath();
            if (p.shape === 0) {
                // Sharp faceted diamond shard
                ctx.moveTo(0, -s);
                ctx.lineTo(s * 0.56, 0);
                ctx.lineTo(0, s * 0.88);
                ctx.lineTo(-s * 0.56, 0);
            } else {
                // Prism triangle splinter
                ctx.moveTo(0, -s * 1.05);
                ctx.lineTo(s * 0.78, s * 0.62);
                ctx.lineTo(-s * 0.52, s * 0.44);
            }
            ctx.closePath();

            ctx.fillStyle = `${fillPrefix}${(alpha * 0.58).toFixed(3)})`;
            ctx.fill();
            ctx.strokeStyle = `${edgePrefix}${(alpha * 0.94).toFixed(3)})`;
            ctx.lineWidth = 1.1;
            ctx.stroke();

            // Inner specular facet plane
            ctx.beginPath();
            ctx.moveTo(0, -s * 0.92);
            ctx.lineTo(s * 0.34, 0);
            ctx.lineTo(0, s * 0.25);
            ctx.closePath();
            ctx.fillStyle = `rgba(246, 250, 255, ${(alpha * 0.55).toFixed(3)})`;
            ctx.fill();

            ctx.restore();
        }

        function drawFlareStar(p, pal, alpha, s) {
            const edgePrefix = pal.edges[p.colorIdx] || pal.edges[0];
            const inner = s * 0.18;
            const twinkle = 0.78 + 0.22 * Math.sin(p.age * 16.0 + p.phase);
            const r = s * twinkle;

            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.rotate(p.rot);
            ctx.beginPath();
            ctx.moveTo(0, -r);
            ctx.quadraticCurveTo(inner, -inner, r, 0);
            ctx.quadraticCurveTo(inner, inner, 0, r);
            ctx.quadraticCurveTo(-inner, inner, -r, 0);
            ctx.quadraticCurveTo(-inner, -inner, 0, -r);
            ctx.closePath();
            ctx.fillStyle = `rgba(246, 250, 255, ${(alpha * 0.92).toFixed(3)})`;
            ctx.fill();
            ctx.strokeStyle = `${edgePrefix}${(alpha * 0.75).toFixed(3)})`;
            ctx.lineWidth = 0.9;
            ctx.stroke();
            ctx.restore();
        }

        function drawChromeBead(p, pal, alpha, s) {
            const edgePrefix = pal.edges[p.colorIdx] || pal.edges[0];
            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.beginPath();
            ctx.arc(0, 0, s, 0, Math.PI * 2);
            ctx.fillStyle = `${pal.beadCore}${(alpha * 0.88).toFixed(3)})`;
            ctx.fill();
            ctx.strokeStyle = `${edgePrefix}${(alpha * 0.95).toFixed(3)})`;
            ctx.lineWidth = 1.25;
            ctx.stroke();

            // Specular crescent dot
            ctx.beginPath();
            ctx.arc(-s * 0.28, -s * 0.28, Math.max(0.7, s * 0.32), 0, Math.PI * 2);
            ctx.fillStyle = `rgba(248, 251, 255, ${(alpha * 0.95).toFixed(3)})`;
            ctx.fill();
            ctx.restore();
        }

        function renderCanvas(dt) {
            if (!ctx) {
                return;
            }
            ctx.clearRect(0, 0, W, H);

            const pal = SHARD_PALETTES[currentTheme] || SHARD_PALETTES.dark;
            ctx.save();
            ctx.globalCompositeOperation = pal.blend;

            drawChromaticRibbon(mainTrail, dt, pal);
            drawChromaticRibbon(heroTrail, dt, pal);

            // Rotating faceted octagonal impact shockwaves
            for (let i = rings.length - 1; i >= 0; i--) {
                const rg = rings[i];
                rg.age += dt;
                if (rg.age >= rg.life) {
                    rings.splice(i, 1);
                    continue;
                }
                const norm = rg.age / rg.life;
                const easeOut = 1 - (1 - norm) * (1 - norm);
                const radius = 12 + (rg.maxR - 12) * easeOut;
                const alpha = (1 - norm) * 0.78;
                const curRot = rg.rot + norm * 0.55;

                ctx.save();
                ctx.translate(rg.x, rg.y);
                ctx.rotate(curRot);
                ctx.beginPath();
                const sides = 8;
                for (let k = 0; k < sides; k++) {
                    const a = (k / sides) * Math.PI * 2;
                    const px = Math.cos(a) * radius;
                    const py = Math.sin(a) * radius;
                    if (k === 0) {
                        ctx.moveTo(px, py);
                    } else {
                        ctx.lineTo(px, py);
                    }
                }
                ctx.closePath();
                ctx.strokeStyle = `${pal.ring}${alpha.toFixed(3)})`;
                ctx.lineWidth = Math.max(0.9, 2.4 * (1 - norm));
                ctx.stroke();
                ctx.restore();
            }

            // Geometric optical particle pool
            const pDrag = Math.exp(-2.6 * dt);
            for (let i = 0; i < MAX_PARTICLES; i++) {
                const p = particles[i];
                if (!p.active) {
                    continue;
                }
                p.age += dt;
                if (p.age >= p.life) {
                    p.active = false;
                    activeParticles--;
                    continue;
                }

                const curl = Math.sin(p.age * 6.0 + p.phase) * 38;
                p.vx = p.vx * pDrag + curl * dt;
                p.vy = p.vy * pDrag - 16 * dt;
                p.x += p.vx * dt;
                p.y += p.vy * dt;
                p.rot += p.vrot * dt;

                const norm = p.age / p.life;
                const alpha = Math.pow(1 - norm, 1.45);
                const s = p.size * (1 - norm * 0.42);
                if (s < 0.6) {
                    continue;
                }

                if (p.kind === 0) {
                    drawFacetedShard(p, pal, alpha, s);
                } else if (p.kind === 1) {
                    drawFlareStar(p, pal, alpha, s);
                } else {
                    drawChromeBead(p, pal, alpha, s);
                }
            }

            ctx.restore();
        }

        function emitAlongSegment(ax, ay, bx, by, baseVx, baseVy, targetTrail, carryVal) {
            const dx = bx - ax;
            const dy = by - ay;
            const ds = Math.hypot(dx, dy);
            if (ds <= 1.1) {
                return carryVal;
            }
            targetTrail.push({ x: bx, y: by, life: TRAIL_LIFE });
            if (targetTrail.length > MAX_TRAIL) {
                targetTrail.shift();
            }
            let carry = carryVal + ds;
            while (carry >= EMIT_STEP) {
                carry -= EMIT_STEP;
                const frac = ds > 0 ? clamp(1 - carry / ds, 0, 1) : 1;
                spawnParticle(ax + dx * frac, ay + dy * frac, baseVx, baseVy, 1, false);
            }
            return carry;
        }

        function step(now) {
            const rawDt = Math.max(0.001, (now - lastTime) / 1000);
            lastTime = now;
            const dt = Math.min(rawDt, 0.033);
            const h = dt / SUBSTEPS;

            const prevX = x;
            const prevY = y;
            for (let s = 0; s < SUBSTEPS; s++) {
                if (isDragging) {
                    const tx = ptrX + grabOx;
                    const ty = ptrY + grabOy;
                    const ax = SPRING_K * (tx - x) - SPRING_DAMP * vx;
                    const ay = SPRING_K * (ty - y) - SPRING_DAMP * vy;
                    vx += ax * h;
                    vy += ay * h;
                    x += vx * h;
                    y += vy * h;
                    omega += vx * 0.00055 - omega * 0.12;
                    angle += omega * h;
                } else {
                    const linDamp = Math.exp(-LINEAR_DRAG * h);
                    const angDamp = Math.exp(-ANGULAR_DRAG * h);
                    vx *= linDamp;
                    vy *= linDamp;
                    omega *= angDamp;
                    x += vx * h;
                    y += vy * h;
                    angle += omega * h;
                }
                solveWalls();
            }

            const targetScale = isDragging ? 1.09 : 1.0;
            scale += (targetScale - scale) * Math.min(1, dt * 14);
            emitCarry = emitAlongSegment(prevX, prevY, x, y, -vx * 0.18, -vy * 0.18, mainTrail, emitCarry);

            let heroMoving = false;
            if (heroSculpture) {
                if (!heroDragging) {
                    for (let s = 0; s < SUBSTEPS; s++) {
                        const hax = -HERO_K * heroDx - HERO_DAMP * heroVx;
                        const hay = -HERO_K * heroDy - HERO_DAMP * heroVy;
                        heroVx += hax * h;
                        heroVy += hay * h;
                        heroDx += heroVx * h;
                        heroDy += heroVy * h;
                    }
                    heroRx += (heroTargetRx - heroRx) * 0.16;
                    heroRy += (heroTargetRy - heroRy) * 0.16;
                }

                applyHeroTransform();
                const hc = getHeroCenter();
                if (heroDragging || Math.hypot(heroVx, heroVy) > 12) {
                    heroEmitCarry = emitAlongSegment(heroPrevCx, heroPrevCy, hc.cx, hc.cy, -heroVx * 0.18, -heroVy * 0.18, heroTrail, heroEmitCarry);
                }
                heroPrevCx = hc.cx;
                heroPrevCy = hc.cy;

                heroMoving =
                    heroDragging ||
                    Math.hypot(heroDx, heroDy) > 0.35 ||
                    Math.hypot(heroVx, heroVy) > 2.5 ||
                    Math.abs(heroTargetRx - heroRx) > 0.06 ||
                    Math.abs(heroTargetRy - heroRy) > 0.06;
            }

            applyBodyTransform();
            renderCanvas(dt);

            const mainAsleep =
                !isDragging &&
                Math.hypot(vx, vy) < 3 &&
                Math.abs(omega) < 0.02 &&
                Math.abs(scale - 1) < 0.003;

            const fxAsleep =
                activeParticles === 0 &&
                mainTrail.length === 0 &&
                heroTrail.length === 0 &&
                rings.length === 0;

            if (mainAsleep && !heroMoving && fxAsleep) {
                vx = 0;
                vy = 0;
                omega = 0;
                scale = 1;
                heroDx = 0;
                heroDy = 0;
                heroVx = 0;
                heroVy = 0;
                applyBodyTransform();
                applyHeroTransform();
                if (ctx) {
                    ctx.clearRect(0, 0, W, H);
                }
                rafId = null;
                return;
            }
            rafId = requestAnimationFrame(step);
        }

        function wake() {
            if (rafId === null) {
                lastTime = performance.now();
                rafId = requestAnimationFrame(step);
            }
        }

        function triggerFlick() {
            const angleDir = -Math.PI * 0.32 - Math.random() * 0.68;
            const speed = 820 + Math.random() * 280;
            vx += Math.cos(angleDir) * speed * (x > W * 0.5 ? -1 : 1);
            vy += Math.sin(angleDir) * speed;
            omega = clamp(omega + vx * 0.0055, -15, 15);
            emitBurst(x, y, 0, -1, 950, 20);
            spawnShockwave(x, y);
            wake();
        }

        function recordSample(px, py, t) {
            samples.push({ x: px, y: py, t });
            while (samples.length > 2 && t - samples[0].t > 80) {
                samples.shift();
            }
        }

        triggerHeroBurst = (count) => {
            if (!heroSculpture) {
                return;
            }
            const hc = getHeroCenter();
            emitBurst(hc.cx, hc.cy, 0, -1, 780, count || 18);
            spawnShockwave(hc.cx, hc.cy);
            wake();
        };

        triggerBurstAt = (bx, by, count) => {
            emitBurst(bx, by, 0, -1, 680, count || 10);
            wake();
        };

        physicsSculpt.addEventListener('pointerdown', (e) => {
            if (e.button !== 0 && e.pointerType === 'mouse') {
                return;
            }
            isDragging = true;
            ptrX = e.clientX;
            ptrY = e.clientY;
            downX = e.clientX;
            downY = e.clientY;
            grabOx = x - e.clientX;
            grabOy = y - e.clientY;
            totalDrag = 0;
            samples.length = 0;
            recordSample(e.clientX, e.clientY, performance.now());
            physicsSculpt.classList.add('is-dragging');
            try {
                physicsSculpt.setPointerCapture(e.pointerId);
            } catch {
                // Ignore synthetic capture error
            }
            wake();
        });

        physicsSculpt.addEventListener('pointermove', (e) => {
            if (!isDragging) {
                return;
            }
            ptrX = e.clientX;
            ptrY = e.clientY;
            totalDrag = Math.max(totalDrag, Math.hypot(e.clientX - downX, e.clientY - downY));
            recordSample(e.clientX, e.clientY, performance.now());
            wake();
        });

        function releaseMain(e) {
            if (!isDragging) {
                return;
            }
            isDragging = false;
            physicsSculpt.classList.remove('is-dragging');
            try {
                physicsSculpt.releasePointerCapture(e.pointerId);
            } catch {
                // Ignore release error
            }

            if (totalDrag < 8) {
                triggerFlick();
                return;
            }

            const now = performance.now();
            recordSample(e.clientX, e.clientY, now);
            const first = samples[0];
            const last = samples[samples.length - 1];
            const dtSec = Math.max((last.t - first.t) / 1000, 0.016);
            let rvx = (last.x - first.x) / dtSec;
            let rvy = (last.y - first.y) / dtSec;
            const spd = Math.hypot(rvx, rvy);
            if (spd > MAX_SPEED) {
                const factor = MAX_SPEED / spd;
                rvx *= factor;
                rvy *= factor;
            }
            vx = rvx;
            vy = rvy;
            omega = clamp(omega + (rvx * 0.004 - rvy * 0.002), -15, 15);
            wake();
        }

        physicsSculpt.addEventListener('pointerup', releaseMain);
        physicsSculpt.addEventListener('pointercancel', releaseMain);

        physicsSculpt.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                triggerFlick();
            }
        });

        if (heroSculpture) {
            const initHc = getHeroCenter();
            heroPrevCx = initHc.cx;
            heroPrevCy = initHc.cy;

            heroSculpture.addEventListener('pointerdown', (e) => {
                if (e.button !== 0 && e.pointerType === 'mouse') {
                    return;
                }
                heroDragging = true;
                heroDownX = e.clientX;
                heroDownY = e.clientY;
                heroTotalDrag = 0;
                heroVx = 0;
                heroVy = 0;
                const hc = getHeroCenter();
                heroPrevCx = hc.cx;
                heroPrevCy = hc.cy;
                heroSculpture.classList.add('is-dragging');
                try {
                    heroSculpture.setPointerCapture(e.pointerId);
                } catch {
                    // Ignore capture error
                }
                wake();
            });

            heroSculpture.addEventListener('pointermove', (e) => {
                if (heroDragging) {
                    const dx = e.clientX - heroDownX;
                    const dy = e.clientY - heroDownY;
                    heroTotalDrag = Math.max(heroTotalDrag, Math.hypot(dx, dy));
                    const mag = Math.hypot(dx, dy);
                    if (mag > HERO_MAX_PULL) {
                        const s = HERO_MAX_PULL / mag;
                        heroDx = dx * s;
                        heroDy = dy * s;
                    } else {
                        heroDx = dx;
                        heroDy = dy;
                    }
                    wake();
                    return;
                }
                if (!finePointerQuery.matches) {
                    return;
                }
                const rect = heroSculpture.getBoundingClientRect();
                const nx = ((e.clientX - rect.left) / (rect.width || 1) - 0.5) * 2;
                const ny = ((e.clientY - rect.top) / (rect.height || 1) - 0.5) * 2;
                heroTargetRy = nx * 15;
                heroTargetRx = -ny * 15;
                wake();
            });

            function releaseHero(e) {
                if (!heroDragging) {
                    return;
                }
                heroDragging = false;
                heroSculpture.classList.remove('is-dragging');
                try {
                    heroSculpture.releasePointerCapture(e.pointerId);
                } catch {
                    // Ignore release error
                }
                if (heroTotalDrag < 8) {
                    pulseSculpture(heroSculpture);
                    triggerHeroBurst(16);
                    longUrlInput.focus();
                    return;
                }
                wake();
            }

            heroSculpture.addEventListener('pointerup', releaseHero);
            heroSculpture.addEventListener('pointercancel', releaseHero);

            heroSculpture.addEventListener('pointerleave', () => {
                if (!heroDragging) {
                    heroTargetRx = 0;
                    heroTargetRy = 0;
                    wake();
                }
            });

            window.addEventListener('scroll', wake, { passive: true });
        }

        window.addEventListener('resize', () => {
            resizeCanvas();
            solveWalls();
            applyBodyTransform();
            applyHeroTransform();
        }, { passive: true });

        applyBodyTransform();
        applyHeroTransform();

        if (isMotionEnabled()) {
            window.setTimeout(() => {
                vx = -360;
                vy = -210;
                omega = -2.6;
                emitBurst(x, y, -0.8, -0.4, 520, 14);
                wake();
            }, 220);
        }
    }

    // Initialize state
    setLanguage(currentLang);
    applyTheme(currentTheme);
    applyGlass(localStorage.getItem(STORAGE_KEYS.glass) !== 'false');
    applyMotion(motionEnabled);
    syncClearBtn();
    renderHistory();
    syncHeaderScroll();
    window.addEventListener('scroll', syncHeaderScroll, { passive: true });
    initAtmosphereMotion();
    initPhysicsSystem();
})();
