/* ==========================================================================
   Bibliotecas del Chaco — Lógica interactiva y gestión de estado
   ========================================================================== */

(function () {
  'use strict';

  var STORAGE_KEY = 'bibliotecas_chaco_state_v2';
  var DATA = window.CHACO_DATA;

  var CATEGORIES = [
    'Todos',
    'Literatura Chaqueña',
    'Literatura Argentina',
    'Clásicos',
    'Poesía',
    'Historia Regional',
    'Material de Estudio'
  ];

  var LOAN_THEMES = ['forest', 'petroleum', 'slate'];

  var MAX_RESERVATIONS = 5;

  var TRUST_LEVELS = [
    {
      level: 1,
      name: 'Explorador Inicial',
      minPoints: 0,
      minReturned: 0,
      maxLoans: 3,
      accent: '#5B6770',
      bgTint: '#EEF0F2',
      cardGradient: 'linear-gradient(135deg, #334155 0%, #475569 100%)',
      benefit: 'Hasta 3 préstamos simultáneos y acceso a todas las sedes provinciales.'
    },
    {
      level: 2,
      name: 'Lector Frecuente',
      minPoints: 100,
      minReturned: 2,
      maxLoans: 5,
      accent: '#184E59',
      bgTint: '#E6F1F4',
      cardGradient: 'linear-gradient(135deg, #163E4A 0%, #1F5B6B 100%)',
      benefit: 'Cupo ampliado a 5 libros en simultáneo y plazo extendido de 21 días.'
    },
    {
      level: 3,
      name: 'Socio Confiable',
      minPoints: 210,
      minReturned: 4,
      maxLoans: 7,
      accent: '#1B4332',
      bgTint: '#E8F3EC',
      cardGradient: 'linear-gradient(135deg, #173B2C 0%, #245943 100%)',
      benefit: 'Hasta 7 libros activos y renovación express +7 días en un clic.'
    },
    {
      level: 4,
      name: 'Guardián del Acervo',
      minPoints: 350,
      minReturned: 7,
      maxLoans: 10,
      accent: '#9A4D2E',
      bgTint: '#F9EBE5',
      cardGradient: 'linear-gradient(135deg, #6B2D18 0%, #9A4D2E 100%)',
      benefit: 'Hasta 10 ejemplares en préstamo y prioridad en listas de reserva.'
    },
    {
      level: 5,
      name: 'Embajador Chaqueño',
      minPoints: 520,
      minReturned: 10,
      maxLoans: 12,
      accent: '#8C6A1D',
      bgTint: '#F8F1DE',
      cardGradient: 'linear-gradient(135deg, #4B3810 0%, #8C6A1D 100%)',
      benefit: 'Máxima distinción: 12 ejemplares simultáneos y acceso anticipado a novedades.'
    }
  ];

  var VIEW_TO_HASH = {
    dashboard: 'inicio',
    catalog: 'catalogo',
    loans: 'prestamos',
    reservations: 'reservas',
    history: 'historial',
    profile: 'perfil'
  };

  var HASH_TO_VIEW = {
    inicio: 'dashboard',
    catalogo: 'catalog',
    prestamos: 'loans',
    reservas: 'reservations',
    historial: 'history',
    perfil: 'profile'
  };

  var state = {
    currentView: 'dashboard',
    previousCatalogView: 'dashboard',
    selectedBookId: null,
    searchQuery: '',
    selectedCategory: 'Todos',
    selectedAuthor: null,
    onlyAvailable: false,
    onlyNew: false,
    catalogModality: 'all',
    catalogSort: 'featured',
    shelfSelectedBookId: null,
    shelfSearchQuery: '',
    shelfPage: 1,
    detailModality: 'digital',
    detailTerm: 14,
    detailNotice: null, // { type: 'loan'|'reserve', message: string }
    bagTerm: 14,
    bagModality: 'digital',
    bagConfirmation: null,
    bagNotice: null,
    previewTrustLevel: null,
    historyFilter: 'all',
    historyPage: 1,
    dashboardPage: 1,
    catalogPage: 1,
    books: [],
    loans: [],
    reservations: [],
    history: [],
    bag: [],
    notifications: [],
    activityLog: []
  };

  var pendingConfirmCallback = null;

  /* ------------------------------------------------------------------------
     Utilidades
     ------------------------------------------------------------------------ */

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function normalizeText(text) {
    return String(text || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
  }

  function formatDueDate(daysToAdd) {
    var base = new Date();
    base.setDate(base.getDate() + Number(daysToAdd || 14));
    var months = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
    return base.getDate() + ' ' + months[base.getMonth()] + ' ' + base.getFullYear();
  }

  function formatTodayShort() {
    return formatDueDate(0);
  }

  var HISTORY_EXTRA_BOOKS = {
    'boquitas-pintadas': {
      id: 'boquitas-pintadas',
      title: 'Boquitas pintadas',
      author: 'Manuel Puig',
      category: 'Literatura Argentina',
      publisher: 'Editorial Seix Barral',
      year: 1969,
      isbn: '978-950-731-512-4',
      available: 2,
      total: 3,
      location: 'Préstamo Digital · Red Provincial',
      isNew: false,
      featured: false,
      monthlyLoans: 54,
      coverUrl: null,
      synopsis: 'Novela epistolar y folletinesca ambientada en un pueblo de la provincia de Buenos Aires, donde los amores, secretos y frustraciones de sus protagonistas se revelan a través de cartas, diarios y recortes.'
    },
    'el-mar-que-nos-trajeron': {
      id: 'el-mar-que-nos-trajeron',
      title: 'El mar que nos trajeron',
      author: 'Griselda Gambaro',
      category: 'Literatura Argentina',
      publisher: 'Editorial Norma',
      year: 2001,
      isbn: '978-987-545-042-1',
      available: 1,
      total: 2,
      location: 'Biblioteca Central · Resistencia',
      isNew: false,
      featured: false,
      monthlyLoans: 38,
      coverUrl: null,
      synopsis: 'Historia íntima sobre la inmigración italiana en la Argentina de comienzos del siglo XX, tejida a partir de la memoria familiar, el desarraigo y los afectos que cruzan el océano.'
    }
  };

  function getBookById(bookId) {
    for (var i = 0; i < state.books.length; i++) {
      if (state.books[i].id === bookId) return state.books[i];
    }
    return HISTORY_EXTRA_BOOKS[bookId] || null;
  }

  function getTargetHashForState() {
    if (state.currentView === 'detail' && state.selectedBookId) {
      return '#libro/' + state.selectedBookId;
    }
    return '#' + (VIEW_TO_HASH[state.currentView] || 'inicio');
  }

  function syncHashFromState() {
    var nextHash = getTargetHashForState();
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    }
  }

  function parseRouteFromHash() {
    var raw = String(window.location.hash || '').replace(/^#\/?/, '').trim();
    if (!raw) return null;
    if (raw.indexOf('libro/') === 0) {
      var bookId = raw.slice(6);
      if (getBookById(bookId)) {
        return { view: 'detail', bookId: bookId };
      }
      return null;
    }
    if (HASH_TO_VIEW[raw]) {
      return { view: HASH_TO_VIEW[raw], bookId: null };
    }
    return null;
  }

  function findBagItem(bookId) {
    for (var i = 0; i < state.bag.length; i++) {
      if (state.bag[i].bookId === bookId) return state.bag[i];
    }
    return null;
  }

  function getBagTotalUnits() {
    var total = 0;
    for (var i = 0; i < state.bag.length; i++) {
      total += Number(state.bag[i].qty || 0);
    }
    return total;
  }

  function getUserQuotaInfo() {
    var trust = computeTrustProfile();
    var maxLoans = trust.level.maxLoans;
    var maxReservations = MAX_RESERVATIONS;
    var activeLoans = state.loans.length;
    var activeReservations = state.reservations.length;
    var bagLoanUnits = 0;
    var bagReserveUnits = 0;
    for (var i = 0; i < state.bag.length; i++) {
      if (state.bag[i].type === 'reserve') {
        bagReserveUnits += 1;
      } else {
        bagLoanUnits += Number(state.bag[i].qty || 1);
      }
    }
    return {
      trust: trust,
      level: trust.level,
      nextLevel: trust.nextLevel,
      maxLoans: maxLoans,
      maxReservations: maxReservations,
      activeLoans: activeLoans,
      activeReservations: activeReservations,
      bagLoanUnits: bagLoanUnits,
      bagReserveUnits: bagReserveUnits
    };
  }

  function normalizeBag(rawBag) {
    if (!Array.isArray(rawBag)) return [];
    var merged = [];
    rawBag.forEach(function (entry) {
      var bookId = typeof entry === 'string' ? entry : entry && entry.bookId;
      var qty = typeof entry === 'string' ? 1 : Number(entry && entry.qty || 1);
      var book = getBookById(bookId);
      if (!book) return;

      if (book.availableStock > 0) {
        var clamped = Math.max(1, Math.min(book.availableStock, qty));
        var existingLoan = null;
        for (var i = 0; i < merged.length; i++) {
          if (merged[i].bookId === bookId) { existingLoan = merged[i]; break; }
        }
        if (existingLoan) {
          existingLoan.qty = Math.min(book.availableStock, existingLoan.qty + clamped);
        } else {
          merged.push({ bookId: bookId, type: 'loan', qty: clamped });
        }
      } else {
        var alreadyRes = state.reservations.some(function (r) { return r.bookId === book.id; });
        var inMerged = merged.some(function (m) { return m.bookId === book.id; });
        if (!alreadyRes && !inMerged) {
          merged.push({ bookId: bookId, type: 'reserve', qty: 1 });
        }
      }
    });
    return merged;
  }

  function saveState() {
    try {
      var payload = {
        currentView: state.currentView,
        previousCatalogView: state.previousCatalogView,
        selectedBookId: state.selectedBookId,
        booksStock: state.books.map(function (b) {
          return { id: b.id, availableStock: b.availableStock };
        }),
        loans: state.loans,
        reservations: state.reservations,
        history: state.history,
        bag: state.bag,
        notifications: state.notifications,
        activityLog: state.activityLog
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch (e) {
      // Ignorar si localStorage no está disponible en file:// restringido
    }
  }

  function loadInitialState() {
    state.books = clone(DATA.books);
    state.loans = clone(DATA.initialLoans);
    state.reservations = clone(DATA.initialReservations);
    state.history = clone(DATA.initialHistory);
    state.bag = [];
    state.notifications = clone(DATA.initialNotifications || []);
    state.activityLog = clone(DATA.initialActivity || []);

    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      var saved = JSON.parse(raw);
      if (saved && Array.isArray(saved.booksStock)) {
        saved.booksStock.forEach(function (entry) {
          var book = getBookById(entry.id);
          if (book && typeof entry.availableStock === 'number') {
            book.availableStock = Math.max(0, Math.min(book.totalStock, entry.availableStock));
          }
        });
      }
      if (saved && Array.isArray(saved.loans)) state.loans = saved.loans;
      if (saved && Array.isArray(saved.reservations)) state.reservations = saved.reservations;
      if (saved && Array.isArray(saved.history)) state.history = saved.history;
      if (saved && Array.isArray(saved.bag)) state.bag = normalizeBag(saved.bag);
      if (saved && Array.isArray(saved.notifications)) state.notifications = saved.notifications;
      if (saved && Array.isArray(saved.activityLog)) state.activityLog = saved.activityLog;
      if (saved && (saved.previousCatalogView === 'catalog' || saved.previousCatalogView === 'dashboard')) {
        state.previousCatalogView = saved.previousCatalogView;
      }
      if (saved && typeof saved.selectedBookId === 'string' && getBookById(saved.selectedBookId)) {
        state.selectedBookId = saved.selectedBookId;
      }
      if (saved && typeof saved.currentView === 'string') {
        if (saved.currentView === 'detail' && !state.selectedBookId) {
          state.currentView = 'dashboard';
        } else if (VIEW_TO_HASH[saved.currentView] || saved.currentView === 'detail') {
          state.currentView = saved.currentView;
        }
      }
    } catch (e) {
      // Continuar con datos semilla
    }
  }

  function resetDemoData() {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch (e) {}
    state.searchQuery = '';
    state.selectedCategory = 'Todos';
    state.selectedAuthor = null;
    state.onlyAvailable = false;
    state.onlyNew = false;
    state.detailNotice = null;
    state.bagConfirmation = null;
    state.bagNotice = null;
    state.selectedBookId = null;
    state.previewTrustLevel = null;
    state.historyFilter = 'all';
    state.dashboardPage = 1;
    state.catalogPage = 1;
    loadInitialState();
    syncHeaderControls();
    setView('dashboard');
    showToast('Datos de demostración restaurados.');
  }

  /* ------------------------------------------------------------------------
     Renderizado de portadas (Imagen real + Fallback tipográfico editorial)
     ------------------------------------------------------------------------ */

  function renderTypoCover(book, size) {
    var sizeClass = size === 'sm' ? 'typo-cover--sm' : size === 'lg' ? 'typo-cover--lg' : 'typo-cover--md';
    var theme = book.coverTheme || 'azul-noche';
    return (
      '<div class="typo-cover typo-cover--' + escapeHtml(theme) + ' ' + sizeClass + '">' +
        '<div class="typo-cover__header">BIBLIOTECAS DEL CHACO</div>' +
        '<div class="typo-cover__center">' +
          '<span class="typo-cover__rule" aria-hidden="true"></span>' +
          '<h4 class="typo-cover__title">' + escapeHtml(book.title) + '</h4>' +
          '<span class="typo-cover__rule" aria-hidden="true"></span>' +
        '</div>' +
        '<div class="typo-cover__author">' + escapeHtml(book.author) + '</div>' +
      '</div>'
    );
  }

  function renderBookCover(book, size) {
    if (book.cover) {
      return (
        '<img src="' + escapeHtml(book.cover) + '" alt="Portada de ' + escapeHtml(book.title) + '" ' +
        'loading="lazy" data-fallback-book="' + escapeHtml(book.id) + '" data-fallback-size="' + escapeHtml(size || 'md') + '" ' +
        'onerror="window.__chacoCoverFallback(this)">'
      );
    }
    return renderTypoCover(book, size || 'md');
  }

  window.__chacoCoverFallback = function (imgEl) {
    var bookId = imgEl.getAttribute('data-fallback-book');
    var size = imgEl.getAttribute('data-fallback-size') || 'md';
    var book = getBookById(bookId);
    if (!book || !imgEl.parentElement) return;
    imgEl.parentElement.innerHTML = renderTypoCover(book, size);
  };

  /* ------------------------------------------------------------------------
     Filtrado y ordenamiento del catálogo
     ------------------------------------------------------------------------ */

  function getFilteredBooks(options) {
    var opts = options || {};
    var query = normalizeText(state.searchQuery.trim());

    var list = state.books.filter(function (book) {
      if (state.selectedCategory !== 'Todos' && book.category !== state.selectedCategory) {
        return false;
      }
      if (state.selectedAuthor && book.author !== state.selectedAuthor) {
        return false;
      }
      if (state.onlyAvailable && book.availableStock <= 0) {
        return false;
      }
      if (state.onlyNew && !book.isNew) {
        return false;
      }
      if (opts.modalityFilter === 'available' && book.availableStock <= 0) {
        return false;
      }
      if (opts.modalityFilter === 'reserve' && book.availableStock > 0) {
        return false;
      }
      if (query) {
        var haystack = normalizeText(
          book.title + ' ' + book.author + ' ' + book.isbn + ' ' + book.category + ' ' + book.editorial
        );
        if (haystack.indexOf(query) === -1) return false;
      }
      return true;
    });

    if (opts.sort === 'title') {
      list.sort(function (a, b) { return a.title.localeCompare(b.title, 'es'); });
    } else if (opts.sort === 'author') {
      list.sort(function (a, b) { return a.author.localeCompare(b.author, 'es'); });
    } else if (opts.sort === 'year') {
      list.sort(function (a, b) { return b.year - a.year; });
    } else if (opts.sort === 'stock') {
      list.sort(function (a, b) { return b.availableStock - a.availableStock; });
    }

    return list;
  }

  /* ------------------------------------------------------------------------
     Renderizado: Destacados (Portada sobresaliente + fondo desenfocado)
     ------------------------------------------------------------------------ */

  function renderFeaturedCard(entry) {
    var book = getBookById(entry.bookId);
    if (!book) return '';

    var hasStock = book.availableStock > 0;
    var alreadyReserved = state.reservations.some(function (r) { return r.bookId === book.id; });
    var inBag = Boolean(findBagItem(book.id));

    var bgLayer = book.cover
      ? '<img class="featured-card__bg-img" src="' + escapeHtml(book.cover) + '" alt="" aria-hidden="true">'
      : '<div class="featured-card__bg-typo featured-card__bg-typo--' + escapeHtml(book.coverTheme || 'azul-noche') + '" aria-hidden="true"></div>';

    var statusHtml = hasStock
      ? '<span class="featured-card__status">' +
          '<span class="stock-dot stock-dot--available"></span>' +
          'Disponible · ' + book.availableStock + (book.availableStock === 1 ? ' ej.' : ' ejs.') +
        '</span>'
      : '<span class="featured-card__status featured-card__status--reserve">' +
          '<span class="stock-dot stock-dot--reserve"></span>' +
          'Solo lista de reserva' +
        '</span>';

    var actionBtnLabel = inBag
      ? 'En bolsa'
      : hasStock
        ? 'Pedir préstamo'
        : alreadyReserved
          ? 'Reservado'
          : 'Reservar';

    return (
      '<article class="featured-card">' +
        '<div class="featured-card__bg">' + bgLayer + '</div>' +
        '<button type="button" class="featured-card__quick-bag ' + (inBag ? 'is-in-bag' : '') + '" ' +
          'data-toggle-bag="' + escapeHtml(book.id) + '" ' +
          'title="' + (inBag ? 'Quitar de la bolsa' : 'Agregar a la bolsa') + '" ' +
          'aria-label="' + (inBag ? 'Quitar de la bolsa' : 'Agregar a la bolsa') + '">' +
          (inBag
            ? '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>'
            : '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>'
          ) +
        '</button>' +
        '<div class="featured-card__cover" data-open-book="' + escapeHtml(book.id) + '" title="Ver ficha de ' + escapeHtml(book.title) + '">' +
          renderBookCover(book, 'md') +
        '</div>' +
        '<div class="featured-card__body">' +
          statusHtml +
          '<h3 class="featured-card__title" data-open-book="' + escapeHtml(book.id) + '">' + escapeHtml(book.title) + '</h3>' +
          '<p class="featured-card__author">' + escapeHtml(book.author) + ' · ' + escapeHtml(entry.badge) + '</p>' +
          '<div class="loan-card__actions">' +
            '<button type="button" class="loan-action-btn" data-quick-borrow="' + escapeHtml(book.id) + '" ' +
              (!hasStock && alreadyReserved && !inBag ? 'disabled' : '') + '>' +
              escapeHtml(actionBtnLabel) +
            '</button>' +
            '<button type="button" class="loan-action-btn loan-action-btn--ghost" data-open-book="' + escapeHtml(book.id) + '">' +
              'Ver ficha' +
            '</button>' +
          '</div>' +
        '</div>' +
      '</article>'
    );
  }

  function updateCarouselArrows() {
    var track = document.getElementById('featured-books-grid');
    var prevBtn = document.getElementById('featured-prev-btn');
    var nextBtn = document.getElementById('featured-next-btn');
    if (!track || !prevBtn || !nextBtn) return;

    var maxScroll = track.scrollWidth - track.clientWidth;
    prevBtn.classList.toggle('is-hidden', track.scrollLeft <= 24);
    nextBtn.classList.toggle('is-hidden', maxScroll <= 24 || track.scrollLeft >= maxScroll - 24);
  }

  function renderFeaturedSection(resetScroll) {
    var grid = document.getElementById('featured-books-grid');
    if (!grid || !Array.isArray(DATA.featuredBooks)) return;
    var savedScroll = resetScroll ? 0 : grid.scrollLeft;
    var prevBehavior = grid.style.scrollBehavior;
    grid.style.scrollBehavior = 'auto';
    grid.innerHTML = DATA.featuredBooks.map(renderFeaturedCard).join('');
    grid.scrollLeft = savedScroll;
    grid.style.scrollBehavior = prevBehavior;
    window.requestAnimationFrame(updateCarouselArrows);
  }

  /* ------------------------------------------------------------------------
     Renderizado: Préstamos activos (Vista Mis Préstamos)
     ------------------------------------------------------------------------ */

  function renderLoanCard(loan) {
    var book = getBookById(loan.bookId);
    if (!book) return '';

    var isPending = loan.status === 'pending';
    var isUrgent = !isPending && loan.daysRemaining <= 5;
    var dueText = isPending
      ? 'Solicitud en curso · ' + loan.modalityLabel
      : loan.modality === 'digital'
        ? 'Vence en ' + loan.daysRemaining + ' días · Digital'
        : 'Vence en ' + loan.daysRemaining + ' días · ' + loan.modalityLabel;

    var bgLayer = book.cover
      ? '<img class="featured-card__bg-img" src="' + escapeHtml(book.cover) + '" alt="" aria-hidden="true">'
      : '<div class="featured-card__bg-typo featured-card__bg-typo--' + escapeHtml(book.coverTheme || 'azul-noche') + '" aria-hidden="true"></div>';

    var actionsHtml = isPending
      ? '<button type="button" class="loan-action-btn loan-action-btn--cancel" data-cancel-loan="' + escapeHtml(loan.loanId) + '">' +
          'Cancelar solicitud' +
        '</button>'
      : '<button type="button" class="loan-action-btn" data-renew-loan="' + escapeHtml(loan.loanId) + '" ' +
          (loan.renewed ? 'disabled' : '') + '>' +
          (loan.renewed ? 'Renovado' : 'Renovar +7d') +
        '</button>' +
        '<button type="button" class="loan-action-btn loan-action-btn--ghost" data-return-loan="' + escapeHtml(loan.loanId) + '">' +
          'Devolver' +
        '</button>';

    return (
      '<article class="loan-card">' +
        '<div class="featured-card__bg">' + bgLayer + '</div>' +
        '<div class="loan-card__cover" data-open-book="' + escapeHtml(book.id) + '" title="Ver ficha de ' + escapeHtml(book.title) + '">' +
          renderBookCover(book, 'md') +
        '</div>' +
        '<div class="loan-card__body">' +
          '<span class="loan-card__due ' + (isPending ? 'loan-card__due--pending' : isUrgent ? 'loan-card__due--urgent' : '') + '">' +
            escapeHtml(dueText) +
          '</span>' +
          '<h3 class="loan-card__title" data-open-book="' + escapeHtml(book.id) + '">' + escapeHtml(book.title) + '</h3>' +
          '<p class="loan-card__author">' + escapeHtml(book.author) + '</p>' +
          '<div class="loan-card__actions">' +
            actionsHtml +
          '</div>' +
        '</div>' +
      '</article>'
    );
  }

  /* ------------------------------------------------------------------------
     Renderizado: Tarjeta de libro en grilla
     ------------------------------------------------------------------------ */

  function renderBookCard(book) {
    var hasStock = book.availableStock > 0;
    var alreadyReserved = state.reservations.some(function (r) { return r.bookId === book.id; });
    var inBag = Boolean(findBagItem(book.id));
    var isReserved = !hasStock && alreadyReserved && !inBag;
    var stockLabel = hasStock
      ? book.availableStock + (book.availableStock === 1 ? ' disponible' : ' disponibles')
      : (alreadyReserved ? 'Reservado' : 'Solo reserva');
    var quickBtnTitle = isReserved
      ? 'Reservado'
      : (inBag ? 'Quitar de la bolsa' : 'Agregar a la bolsa');
    var quickBtnCls = 'book-card__quick-bag' + (inBag ? ' is-in-bag' : '') + (isReserved ? ' is-reserved' : '');

    return (
      '<article class="book-card" data-open-book="' + escapeHtml(book.id) + '" tabindex="0" role="button" aria-label="Ver ficha de ' + escapeHtml(book.title) + '">' +
        '<div class="book-card__stage">' +
          (book.isNew ? '<span class="book-card__new-pill">Novedad</span>' : '') +
          '<button type="button" class="' + quickBtnCls + '" ' +
            (isReserved ? 'disabled ' : 'data-toggle-bag="' + escapeHtml(book.id) + '" ') +
            'title="' + quickBtnTitle + '" ' +
            'aria-label="' + quickBtnTitle + '">' +
            (inBag || isReserved
              ? '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>'
              : '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>'
            ) +
          '</button>' +
          '<div class="book-card__cover-wrap">' +
            renderBookCover(book, 'md') +
          '</div>' +
        '</div>' +
        '<div class="book-card__meta">' +
          '<span class="book-card__genre">' + escapeHtml(book.category) + '</span>' +
          '<h3 class="book-card__title">' + escapeHtml(book.title) + '</h3>' +
          '<p class="book-card__author">' + escapeHtml(book.author) + '</p>' +
          '<div class="book-card__stock">' +
            '<span class="stock-dot ' + (hasStock ? 'stock-dot--available' : 'stock-dot--reserve') + '"></span>' +
            '<span class="' + (hasStock ? 'stock-text--available' : 'stock-text--reserve') + '">' + escapeHtml(stockLabel) + '</span>' +
          '</div>' +
        '</div>' +
      '</article>'
    );
  }

  function renderCategoryChips(containerId) {
    var container = document.getElementById(containerId);
    if (!container) return;

    container.innerHTML = CATEGORIES.map(function (cat) {
      var active = state.selectedCategory === cat;
      return (
        '<button type="button" class="category-chip ' + (active ? 'is-active' : '') + '" ' +
          'data-select-category="' + escapeHtml(cat) + '">' +
          escapeHtml(cat) +
        '</button>'
      );
    }).join('');
  }

  function renderActiveFiltersBar() {
    var bar = document.getElementById('active-filters-bar');
    if (!bar) return;

    var closeIconSvg =
      '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        '<line x1="18" y1="6" x2="6" y2="18"></line>' +
        '<line x1="6" y1="6" x2="18" y2="18"></line>' +
      '</svg>';

    var tags = [];
    if (state.searchQuery.trim()) {
      tags.push(
        '<span class="filter-tag">Búsqueda: "' + escapeHtml(state.searchQuery.trim()) + '" ' +
        '<button type="button" data-clear-filter="search" aria-label="Quitar búsqueda">' + closeIconSvg + '</button></span>'
      );
    }
    if (state.selectedAuthor) {
      tags.push(
        '<span class="filter-tag">Autor: ' + escapeHtml(state.selectedAuthor) + ' ' +
        '<button type="button" data-clear-filter="author" aria-label="Quitar filtro de autor">' + closeIconSvg + '</button></span>'
      );
    }
    if (state.onlyAvailable) {
      tags.push(
        '<span class="filter-tag">Disponibles ahora ' +
        '<button type="button" data-clear-filter="available" aria-label="Quitar filtro disponibles">' + closeIconSvg + '</button></span>'
      );
    }
    if (state.onlyNew) {
      tags.push(
        '<span class="filter-tag">Novedades ' +
        '<button type="button" data-clear-filter="new" aria-label="Quitar filtro novedades">' + closeIconSvg + '</button></span>'
      );
    }

    if (tags.length === 0) {
      bar.classList.remove('is-visible');
      bar.innerHTML = '';
      return;
    }

    bar.classList.add('is-visible');
    bar.innerHTML =
      '<span>Filtros activos:</span>' +
      tags.join('') +
      '<button type="button" class="link-btn" style="margin-left:auto;font-size:12.5px;" data-clear-filter="all">Limpiar todo</button>';
  }

  function getDashboardPageSize() {
    return window.innerWidth >= 1580 ? 15 : 12;
  }

  var lastDashboardPageSize = getDashboardPageSize();

  function getHistoryPageSize() {
    return window.innerWidth >= 1680 ? 9 : 6;
  }

  var lastHistoryPageSize = getHistoryPageSize();

  function renderPaginationBar(el, currentPage, totalPages, startIdx, endIdx, totalItems, dataAttr) {
    if (!el) return;
    if (totalItems === 0 || totalPages <= 1) {
      el.hidden = true;
      el.innerHTML = '';
      return;
    }

    var pagesHtml = '';
    for (var p = 1; p <= totalPages; p++) {
      pagesHtml +=
        '<button type="button" class="pagination-btn ' + (p === currentPage ? 'is-active' : '') + '" ' +
          dataAttr + '="' + p + '" aria-label="Página ' + p + '" ' +
          (p === currentPage ? 'aria-current="page"' : '') + '>' +
          p +
        '</button>';
    }

    el.hidden = false;
    el.innerHTML =
      '<span class="pagination-bar__info">' +
        'Mostrando <strong>' + (startIdx + 1) + '–' + endIdx + '</strong> de <strong>' + totalItems + '</strong> ejemplares' +
      '</span>' +
      '<div class="pagination-bar__controls">' +
        '<button type="button" class="pagination-btn pagination-btn--nav" ' + dataAttr + '="' + (currentPage - 1) + '" ' +
          (currentPage <= 1 ? 'disabled' : '') + '>' +
          '← Anterior' +
        '</button>' +
        pagesHtml +
        '<button type="button" class="pagination-btn pagination-btn--nav" ' + dataAttr + '="' + (currentPage + 1) + '" ' +
          (currentPage >= totalPages ? 'disabled' : '') + '>' +
          'Siguiente →' +
        '</button>' +
      '</div>';
  }

  function renderDashboardCatalog() {
    renderCategoryChips('dashboard-categories');
    renderActiveFiltersBar();

    var grid = document.getElementById('dashboard-books-grid');
    var paginationEl = document.getElementById('dashboard-pagination');
    if (!grid) return;

    var filtered = getFilteredBooks();
    if (filtered.length === 0) {
      grid.innerHTML =
        '<div class="empty-state" style="grid-column: 1 / -1;">' +
          '<h3>No encontramos ejemplares con esos filtros</h3>' +
          '<p>Probá limpiando la búsqueda o explorando otra categoría del acervo provincial.</p>' +
          '<button type="button" class="btn-secondary" data-clear-filter="all">Restablecer filtros</button>' +
        '</div>';
      renderPaginationBar(paginationEl, 1, 1, 0, 0, 0, 'data-dashboard-page');
      return;
    }

    var pageSize = getDashboardPageSize();
    lastDashboardPageSize = pageSize;
    var totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
    if (state.dashboardPage < 1) state.dashboardPage = 1;
    if (state.dashboardPage > totalPages) state.dashboardPage = totalPages;

    var startIdx = (state.dashboardPage - 1) * pageSize;
    var endIdx = Math.min(filtered.length, startIdx + pageSize);
    var pageBooks = filtered.slice(startIdx, endIdx);

    grid.innerHTML = pageBooks.map(renderBookCard).join('');
    renderPaginationBar(paginationEl, state.dashboardPage, totalPages, startIdx, endIdx, filtered.length, 'data-dashboard-page');
  }

  function renderWidgets() {
    var authorsEl = document.getElementById('featured-authors-list');
    if (authorsEl) {
      authorsEl.innerHTML = DATA.featuredAuthors.map(function (author) {
        var count = state.books.filter(function (b) { return b.author === author.name; }).length;
        var isActive = state.selectedAuthor === author.name;
        return (
          '<button type="button" class="author-row ' + (isActive ? 'is-active' : '') + '" data-filter-author="' + escapeHtml(author.name) + '">' +
            '<div class="author-row__avatar" style="background:' + escapeHtml(author.color) + ';" aria-hidden="true">' +
              escapeHtml(author.initials) +
            '</div>' +
            '<div class="author-row__info">' +
              '<span class="author-row__name">' + escapeHtml(author.name) + '</span>' +
              '<span class="author-row__meta">' + escapeHtml(author.origin) + '</span>' +
            '</div>' +
            '<span class="author-row__count">' + count + (count === 1 ? ' ej.' : ' ejs.') + '</span>' +
          '</button>'
        );
      }).join('');
    }

    var branchesEl = document.getElementById('branches-mini-list');
    if (branchesEl) {
      branchesEl.innerHTML = DATA.branches.map(function (br) {
        return (
          '<div class="branch-mini-item">' +
            '<div class="branch-mini-item__head">' +
              '<span class="branch-dot" aria-hidden="true"></span>' +
              '<strong>' + escapeHtml(br.name) + '</strong>' +
            '</div>' +
            '<span class="branch-mini-item__meta">' + escapeHtml(br.city) + ' · ' + escapeHtml(br.status) + '</span>' +
          '</div>'
        );
      }).join('');
    }
  }

  /* ------------------------------------------------------------------------
     Renderizado: Vista Catálogo Completo
     ------------------------------------------------------------------------ */

  var SHELF_SPINE_STYLES = {
    'la-tierra-sin-mal': { bg: '#98482B', fg: '#FBF7F0', accent: 'rgba(251,247,240,0.34)', font: 'serif', height: 356 },
    'luna-caliente': { bg: '#15233D', fg: '#F6E8CC', accent: 'rgba(246,232,204,0.35)', font: 'serif', height: 326 },
    'el-impenetrable': { bg: '#2F4631', fg: '#F4F1E8', accent: 'rgba(244,241,232,0.32)', font: 'sans', height: 364 },
    'cuentos-del-monte': { bg: '#EDE7DA', fg: '#1D2320', accent: 'rgba(29,35,32,0.22)', font: 'serif', height: 332 },
    'cronicas-del-bermejo': { bg: '#1E3256', fg: '#F5F2EB', accent: 'rgba(245,242,235,0.3)', font: 'sans', height: 344 },
    'humedales-de-la-memoria': { bg: '#6B2531', fg: '#FAF5EE', accent: 'rgba(250,245,238,0.34)', font: 'serif', height: 328 },
    'ficciones': { bg: '#F4EFE6', fg: '#232825', accent: 'rgba(35,40,37,0.24)', font: 'serif', height: 342 },
    'rayuela': { bg: '#184254', fg: '#F4F6F7', accent: 'rgba(244,246,247,0.3)', font: 'sans', height: 380 },
    'el-tunel': { bg: '#1D2320', fg: '#F3EFE6', accent: 'rgba(243,239,230,0.28)', font: 'sans', height: 332 },
    'zama': { bg: '#B9833C', fg: '#1D1812', accent: 'rgba(29,24,18,0.26)', font: 'serif', height: 354 },
    'martin-fierro': { bg: '#4E6348', fg: '#FBF8F1', accent: 'rgba(251,248,241,0.32)', font: 'serif', height: 364 },
    'pedro-paramo': { bg: '#571E28', fg: '#FAF4EC', accent: 'rgba(250,244,236,0.32)', font: 'serif', height: 330 },
    'cien-anos-de-soledad': { bg: '#C66B3D', fg: '#FFFDF8', accent: 'rgba(255,253,248,0.34)', font: 'serif', height: 374 },
    'historia-del-chaco': { bg: '#11303E', fg: '#F1F5F6', accent: 'rgba(241,245,246,0.3)', font: 'sans', height: 360 },
    'flora-fauna-chaco': { bg: '#E3EBDF', fg: '#1B4332', accent: 'rgba(27,67,50,0.25)', font: 'sans', height: 340 },
    'analisis-matematico': { bg: '#3E4C43', fg: '#F6F7F4', accent: 'rgba(246,247,244,0.28)', font: 'sans', height: 368 },
    'derecho-publico-chaco': { bg: '#222F44', fg: '#F2F4F7', accent: 'rgba(242,244,247,0.28)', font: 'sans', height: 354 },
    'lengua-qom': { bg: '#844128', fg: '#FCF8F2', accent: 'rgba(252,248,242,0.32)', font: 'serif', height: 346 }
  };

  var SHELF_THEME_FALLBACK = {
    bordo: { bg: '#6B2531', fg: '#FAF5EE', accent: 'rgba(250,245,238,0.34)', font: 'serif' },
    'azul-noche': { bg: '#1E3256', fg: '#F5F2EB', accent: 'rgba(245,242,235,0.3)', font: 'sans' },
    'verde-oliva': { bg: '#43563B', fg: '#F7F5EE', accent: 'rgba(247,245,238,0.3)', font: 'serif' },
    terracota: { bg: '#98482B', fg: '#FBF7F0', accent: 'rgba(251,247,240,0.34)', font: 'serif' },
    petroleo: { bg: '#184254', fg: '#F4F6F7', accent: 'rgba(244,246,247,0.3)', font: 'sans' }
  };

  function getShelfBookStyle(book, index) {
    var preset = SHELF_SPINE_STYLES[book.id] || SHELF_THEME_FALLBACK[book.coverTheme] || SHELF_THEME_FALLBACK['azul-noche'];
    var pages = Number(book.pages || 220);
    var spineWidth = Math.max(44, Math.min(66, Math.round(38 + pages / 24)));
    var baseHeights = [356, 326, 364, 332, 344, 314, 338, 376, 320, 350];
    var height = preset.height || baseHeights[index % baseHeights.length];
    return {
      bg: preset.bg,
      fg: preset.fg,
      accent: preset.accent,
      font: preset.font || (index % 2 === 0 ? 'serif' : 'sans'),
      width: spineWidth,
      height: height
    };
  }

  function getAuthorSurname(author) {
    var parts = String(author || '').trim().split(/\s+/);
    return parts.length ? parts[parts.length - 1] : '';
  }

  function renderShelfBook(book, isOpen, index) {
    var style = getShelfBookStyle(book, index);
    var hasStock = book.availableStock > 0;
    var alreadyReserved = state.reservations.some(function (r) { return r.bookId === book.id; });
    var inBag = !!findBagItem(book.id);
    var isReserved = !hasStock && alreadyReserved && !inBag;
    var dotClass = hasStock ? 'shelf-book__dot--green' : 'shelf-book__dot--amber';
    var stockText = hasStock
      ? book.availableStock + ' de ' + book.totalStock + ' disp.'
      : (alreadyReserved ? 'Reservado · En lista de espera' : 'Solo lista de reserva');
    var actionLabel = inBag
      ? 'En bolsa ✓'
      : hasStock
        ? 'Préstamo'
        : alreadyReserved
          ? 'Reservado'
          : 'Reservar';
    var fontCls = style.font === 'sans' ? ' shelf-book__spine--sans' : '';
    var inlineVars =
      '--spine-w:' + style.width + 'px;' +
      '--book-h:' + style.height + 'px;' +
      '--spine-bg:' + style.bg + ';' +
      '--spine-fg:' + style.fg + ';' +
      '--spine-accent:' + style.accent + ';';

    return (
      '<article class="shelf-book' + (isOpen ? ' is-open' : '') + '" ' +
        'data-shelf-book="' + escapeHtml(book.id) + '" style="' + inlineVars + '">' +
        '<button type="button" class="shelf-book__spine' + fontCls + '" ' +
          'data-shelf-toggle="' + escapeHtml(book.id) + '" ' +
          'aria-expanded="' + (isOpen ? 'true' : 'false') + '" ' +
          'title="' + escapeHtml(book.title + ' — ' + book.author) + '">' +
          '<span class="shelf-book__spine-top">' +
            '<span class="shelf-book__dot ' + dotClass + '" aria-hidden="true"></span>' +
            '<span class="shelf-book__spine-year">' + escapeHtml(book.year) + '</span>' +
          '</span>' +
          '<span class="shelf-book__spine-title">' + escapeHtml(book.title) + '</span>' +
          '<span class="shelf-book__spine-author">' + escapeHtml(getAuthorSurname(book.author)) + '</span>' +
        '</button>' +
        '<div class="shelf-book__spread">' +
          '<button type="button" class="shelf-book__cover-btn" data-open-book="' + escapeHtml(book.id) + '" ' +
            'aria-label="Abrir ficha de ' + escapeHtml(book.title) + '">' +
            '<div class="shelf-book__cover">' +
              renderBookCover(book, 'md') +
            '</div>' +
          '</button>' +
          '<div class="shelf-book__info">' +
            '<div>' +
              '<div class="shelf-book__head">' +
                '<span class="shelf-book__kicker">' + escapeHtml(book.category) + '</span>' +
                '<button type="button" class="shelf-book__close" data-shelf-close aria-label="Cerrar libro en estantería" title="Guardar en estantería">' +
                  '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">' +
                    '<line x1="18" y1="6" x2="6" y2="18"></line>' +
                    '<line x1="6" y1="6" x2="18" y2="18"></line>' +
                  '</svg>' +
                '</button>' +
              '</div>' +
              '<h3 class="shelf-book__title" data-open-book="' + escapeHtml(book.id) + '">' + escapeHtml(book.title) + '</h3>' +
              '<p class="shelf-book__author">' + escapeHtml(book.author) + '</p>' +
            '</div>' +
            '<p class="shelf-book__synopsis">' + escapeHtml(book.synopsis) + '</p>' +
            '<div class="shelf-book__specs">' +
              '<div>' +
                '<span class="shelf-book__spec-label">Publicado</span>' +
                '<span class="shelf-book__spec-val">' + escapeHtml(book.year) + '</span>' +
              '</div>' +
              '<div>' +
                '<span class="shelf-book__spec-label">Editorial</span>' +
                '<span class="shelf-book__spec-val">' + escapeHtml(book.editorial) + '</span>' +
              '</div>' +
              '<div>' +
                '<span class="shelf-book__spec-label">Extensión</span>' +
                '<span class="shelf-book__spec-val">' + escapeHtml(book.pages) + ' págs.</span>' +
              '</div>' +
              '<div>' +
                '<span class="shelf-book__spec-label">Stock</span>' +
                '<span class="shelf-book__spec-val">' +
                  '<span class="stock-dot ' + (hasStock ? 'stock-dot--available' : 'stock-dot--reserve') + '"></span>' +
                  escapeHtml(stockText) +
                '</span>' +
              '</div>' +
            '</div>' +
            '<div class="shelf-book__actions">' +
              '<button type="button" class="btn-primary' + (inBag ? ' is-in-bag' : '') + (isReserved ? ' is-reserved' : '') + '" ' +
                (isReserved ? 'disabled' : 'data-toggle-bag="' + escapeHtml(book.id) + '"') + '>' +
                actionLabel +
              '</button>' +
              '<button type="button" class="btn-secondary" data-open-book="' + escapeHtml(book.id) + '">' +
                'Ver ficha' +
              '</button>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</article>'
    );
  }

  function updateBookshelfArrows() {
    var viewport = document.getElementById('bookshelf-viewport');
    var prevBtn = document.getElementById('bookshelf-prev-btn');
    var nextBtn = document.getElementById('bookshelf-next-btn');
    if (!viewport || !prevBtn || !nextBtn) return;

    var maxScroll = viewport.scrollWidth - viewport.clientWidth;
    prevBtn.classList.toggle('is-hidden', viewport.scrollLeft <= 18);
    nextBtn.classList.toggle('is-hidden', maxScroll <= 18 || viewport.scrollLeft >= maxScroll - 18);
  }

  function centerShelfBook(bookId, instant) {
    var viewport = document.getElementById('bookshelf-viewport');
    if (!viewport || !bookId) return;
    var item = viewport.querySelector('.shelf-book[data-shelf-book="' + bookId + '"]');
    if (!item) return;

    var maxScroll = Math.max(0, viewport.scrollWidth - viewport.clientWidth);
    if (maxScroll <= 0) {
      updateBookshelfArrows();
      return;
    }

    var targetLeft = item.offsetLeft - (viewport.clientWidth - item.offsetWidth) / 2;
    targetLeft = Math.max(0, Math.min(maxScroll, targetLeft));

    if (instant) {
      var prevBehavior = viewport.style.scrollBehavior;
      viewport.style.scrollBehavior = 'auto';
      viewport.scrollLeft = targetLeft;
      viewport.style.scrollBehavior = prevBehavior;
      updateBookshelfArrows();
    } else {
      viewport.scrollTo({ left: targetLeft, behavior: 'smooth' });
    }
  }

  function bindBookshelfInteractions() {
    var viewport = document.getElementById('bookshelf-viewport');
    var prevBtn = document.getElementById('bookshelf-prev-btn');
    var nextBtn = document.getElementById('bookshelf-next-btn');
    if (!viewport || viewport.getAttribute('data-shelf-bound') === '1') return;
    viewport.setAttribute('data-shelf-bound', '1');

    var shelfWheelTarget = 0;
    var shelfWheelRaf = null;

    var stepShelfWheel = function () {
      var maxScroll = Math.max(0, viewport.scrollWidth - viewport.clientWidth);
      shelfWheelTarget = Math.max(0, Math.min(maxScroll, shelfWheelTarget));
      var diff = shelfWheelTarget - viewport.scrollLeft;

      if (Math.abs(diff) <= 0.8) {
        viewport.scrollLeft = shelfWheelTarget;
        viewport.style.scrollBehavior = '';
        shelfWheelRaf = null;
        return;
      }

      viewport.scrollLeft += diff * 0.22;
      shelfWheelRaf = window.requestAnimationFrame(stepShelfWheel);
    };

    var cancelShelfWheel = function () {
      if (shelfWheelRaf) {
        window.cancelAnimationFrame(shelfWheelRaf);
        shelfWheelRaf = null;
        viewport.style.scrollBehavior = '';
      }
    };

    viewport.addEventListener('wheel', function (e) {
      var maxScroll = Math.max(0, viewport.scrollWidth - viewport.clientWidth);
      if (maxScroll <= 0) return;

      var rawDelta = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      if (!rawDelta) return;

      var mult = 1;
      if (e.deltaMode === 1) mult = 32;
      else if (e.deltaMode === 2) mult = viewport.clientWidth;
      var delta = rawDelta * mult;

      var currentRef = shelfWheelRaf ? shelfWheelTarget : viewport.scrollLeft;
      e.preventDefault();
      if (!((delta > 0 && currentRef < maxScroll - 0.5) || (delta < 0 && currentRef > 0.5))) {
        return;
      }

      if (!shelfWheelRaf) {
        shelfWheelTarget = viewport.scrollLeft;
      }
      shelfWheelTarget = Math.max(0, Math.min(maxScroll, shelfWheelTarget + delta * 1.15));
      viewport.style.scrollBehavior = 'auto';
      if (!shelfWheelRaf) {
        shelfWheelRaf = window.requestAnimationFrame(stepShelfWheel);
      }
    }, { passive: false });

    viewport.addEventListener('scroll', updateBookshelfArrows, { passive: true });

    if (prevBtn) {
      prevBtn.addEventListener('click', function () {
        cancelShelfWheel();
        viewport.scrollBy({ left: -340, behavior: 'smooth' });
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener('click', function () {
        cancelShelfWheel();
        viewport.scrollBy({ left: 340, behavior: 'smooth' });
      });
    }
  }

  var SHELF_PAGE_SIZE = 12;

  function getShelfBooks() {
    var q = normalizeText(state.shelfSearchQuery || '');
    if (!q) {
      return state.books;
    }
    return state.books.filter(function (book) {
      var haystack = normalizeText(
        book.title + ' ' + book.author + ' ' + book.isbn + ' ' + book.category + ' ' + (book.editorial || '')
      );
      return haystack.indexOf(q) !== -1;
    });
  }

  function renderDashboardShelf(preserveScroll, animateOpen) {
    var shelfEl = document.getElementById('dashboard-bookshelf');
    if (!shelfEl) return;

    var searchInput = document.getElementById('shelf-search-input');
    var clearBtn = document.getElementById('shelf-search-clear');
    if (clearBtn) {
      clearBtn.hidden = !state.shelfSearchQuery && !(searchInput && searchInput.value.trim());
    }

    var allBooks = getShelfBooks();
    if (allBooks.length === 0) {
      shelfEl.innerHTML =
        '<div class="bookshelf-empty">' +
          '<h3>Sin coincidencias en la estantería</h3>' +
          '<p>No encontramos ejemplares para "' + escapeHtml(state.shelfSearchQuery) + '".</p>' +
          '<button type="button" class="btn-secondary" data-clear-shelf-search>Ver todos en estantería</button>' +
        '</div>';
      return;
    }

    var totalPages = Math.max(1, Math.ceil(allBooks.length / SHELF_PAGE_SIZE));
    if (state.shelfPage < 1) state.shelfPage = 1;
    if (state.shelfPage > totalPages) state.shelfPage = totalPages;

    var startIdx = (state.shelfPage - 1) * SHELF_PAGE_SIZE;
    var endIdx = Math.min(allBooks.length, startIdx + SHELF_PAGE_SIZE);
    var books = allBooks.slice(startIdx, endIdx);

    var prevViewport = document.getElementById('bookshelf-viewport');
    var savedScroll = preserveScroll && prevViewport && prevViewport.clientWidth > 0 ? prevViewport.scrollLeft : null;

    if (state.shelfSelectedBookId === null) {
      var defaultIdx = state.shelfSearchQuery ? 0 : Math.min(3, books.length - 1);
      state.shelfSelectedBookId = books.length ? books[defaultIdx].id : '';
    } else if (state.shelfSelectedBookId !== '') {
      var stillExists = books.some(function (b) { return b.id === state.shelfSelectedBookId; });
      if (!stillExists) {
        state.shelfSelectedBookId = books.length ? books[0].id : '';
      }
    }

    var pendingOpenId = animateOpen ? state.shelfSelectedBookId : '';
    if (animateOpen) {
      state.shelfSelectedBookId = '';
    }

    var paginationHtml = '';
    if (totalPages > 1) {
      var pageButtons = '';
      for (var p = 1; p <= totalPages; p++) {
        pageButtons +=
          '<button type="button" class="bookshelf-page-btn' + (p === state.shelfPage ? ' is-active' : '') + '" ' +
            'data-shelf-page="' + p + '"' + (p === state.shelfPage ? ' aria-current="page"' : '') + '>' + p + '</button>';
      }
      paginationHtml =
        '<div class="bookshelf-pagination" role="navigation" aria-label="Páginas de la estantería">' +
          '<button type="button" class="bookshelf-page-btn" data-shelf-page="' + (state.shelfPage - 1) + '"' +
            (state.shelfPage <= 1 ? ' disabled' : '') + ' aria-label="Estante anterior">← Anterior</button>' +
          pageButtons +
          '<button type="button" class="bookshelf-page-btn" data-shelf-page="' + (state.shelfPage + 1) + '"' +
            (state.shelfPage >= totalPages ? ' disabled' : '') + ' aria-label="Siguiente estante">Siguiente →</button>' +
        '</div>';
    } else {
      paginationHtml = '<span>' + allBooks.length + (allBooks.length === 1 ? ' volumen en el estante' : ' volúmenes en el estante') + '</span>';
    }

    shelfEl.innerHTML =
      '<div id="bookshelf-viewport" class="bookshelf-viewport">' +
        '<div class="bookshelf-track">' +
          books.map(function (book, idx) {
            return renderShelfBook(book, book.id === state.shelfSelectedBookId, idx);
          }).join('') +
        '</div>' +
      '</div>' +
      '<button type="button" id="bookshelf-prev-btn" class="bookshelf-arrow bookshelf-arrow--prev is-hidden" aria-label="Desplazar estantería a la izquierda">' +
        '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">' +
          '<polyline points="15 18 9 12 15 6"></polyline>' +
        '</svg>' +
      '</button>' +
      '<button type="button" id="bookshelf-next-btn" class="bookshelf-arrow bookshelf-arrow--next is-hidden" aria-label="Desplazar estantería a la derecha">' +
        '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">' +
          '<polyline points="9 18 15 12 9 6"></polyline>' +
        '</svg>' +
      '</button>' +
      '<div class="bookshelf-hint">' +
        '<span>Estante <strong>' + state.shelfPage + '</strong> de <strong>' + totalPages + '</strong> · Mostrando <strong>' + (startIdx + 1) + '–' + endIdx + '</strong> de <strong>' + allBooks.length + '</strong> ejemplares</span>' +
        paginationHtml +
      '</div>';

    bindBookshelfInteractions();

    var viewport = document.getElementById('bookshelf-viewport');
    if (viewport) {
      if (pendingOpenId) {
        window.requestAnimationFrame(function () {
          window.requestAnimationFrame(function () {
            toggleShelfBook(pendingOpenId);
          });
        });
      } else if (savedScroll !== null) {
        var prevBeh = viewport.style.scrollBehavior;
        viewport.style.scrollBehavior = 'auto';
        viewport.scrollLeft = savedScroll;
        viewport.style.scrollBehavior = prevBeh;
        window.requestAnimationFrame(updateBookshelfArrows);
      } else if (state.shelfSelectedBookId) {
        window.requestAnimationFrame(function () {
          centerShelfBook(state.shelfSelectedBookId, true);
        });
      } else {
        window.requestAnimationFrame(updateBookshelfArrows);
      }
    }
  }

  function toggleShelfBook(bookId) {
    var shelfEl = document.getElementById('dashboard-bookshelf');
    if (!shelfEl) return;

    var nextId = (!bookId || state.shelfSelectedBookId === bookId) ? '' : bookId;
    state.shelfSelectedBookId = nextId;

    var nodes = shelfEl.querySelectorAll('.shelf-book');
    for (var i = 0; i < nodes.length; i++) {
      var node = nodes[i];
      var id = node.getAttribute('data-shelf-book');
      var isOpen = id === nextId;
      node.classList.toggle('is-open', isOpen);
      var spineBtn = node.querySelector('.shelf-book__spine');
      if (spineBtn) {
        spineBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      }
    }

    if (nextId) {
      window.setTimeout(function () {
        centerShelfBook(nextId, false);
      }, 120);
    }
    window.setTimeout(updateBookshelfArrows, 560);
  }

  function renderCatalogView() {
    renderCategoryChips('catalog-categories');
    var grid = document.getElementById('catalog-books-grid');
    var countEl = document.getElementById('catalog-results-count');
    var paginationEl = document.getElementById('catalog-pagination');
    if (!grid) return;

    var books = getFilteredBooks({
      modalityFilter: state.catalogModality,
      sort: state.catalogSort
    });

    if (books.length === 0) {
      if (countEl) countEl.innerHTML = 'Sin resultados';
      grid.innerHTML =
        '<div class="empty-state" style="grid-column: 1 / -1;">' +
          '<h3>Sin coincidencias en el catálogo</h3>' +
          '<p>Modificá los criterios de búsqueda o disponibilidad para ver más títulos.</p>' +
          '<button type="button" class="btn-secondary" data-clear-filter="all">Ver catálogo completo</button>' +
        '</div>';
      renderPaginationBar(paginationEl, 1, 1, 0, 0, 0, 'data-catalog-page');
      return;
    }

    var pageSize = 15;
    var totalPages = Math.max(1, Math.ceil(books.length / pageSize));
    if (state.catalogPage < 1) state.catalogPage = 1;
    if (state.catalogPage > totalPages) state.catalogPage = totalPages;

    var startIdx = (state.catalogPage - 1) * pageSize;
    var endIdx = Math.min(books.length, startIdx + pageSize);
    var pageBooks = books.slice(startIdx, endIdx);

    if (countEl) {
      countEl.innerHTML =
        'Mostrando <strong>' + (startIdx + 1) + '–' + endIdx + '</strong> de <strong>' + books.length + '</strong> ' +
        (books.length === 1 ? 'ejemplar' : 'ejemplares');
    }

    grid.innerHTML = pageBooks.map(renderBookCard).join('');
    renderPaginationBar(paginationEl, state.catalogPage, totalPages, startIdx, endIdx, books.length, 'data-catalog-page');
  }

  /* ------------------------------------------------------------------------
     Renderizado: Vista 2 — Ficha / Detalle del Libro
     ------------------------------------------------------------------------ */

  function getRecommendedBooks(currentBook, limit) {
    var sameCat = state.books.filter(function (b) {
      return b.id !== currentBook.id && b.category === currentBook.category;
    });
    var others = state.books.filter(function (b) {
      return b.id !== currentBook.id && b.category !== currentBook.category;
    });
    return sameCat.concat(others).slice(0, limit || 4);
  }

  function renderDetailView(pulseStock) {
    var container = document.getElementById('book-detail-content');
    if (!container) return;

    var book = getBookById(state.selectedBookId);
    if (!book) return;

    var hasStock = book.availableStock > 0;
    var stockPct = Math.round((book.availableStock / book.totalStock) * 100);
    var alreadyReserved = state.reservations.some(function (r) { return r.bookId === book.id; });
    var inBag = Boolean(findBagItem(book.id));

    var stockCountText =
      book.availableStock +
      (book.availableStock === 1 ? ' ejemplar disponible' : ' ejemplares disponibles') +
      ' de ' + book.totalStock + ' totales';

    var ctaLabel = inBag
      ? 'Ver en bolsa'
      : hasStock
        ? 'Préstamo'
        : alreadyReserved
          ? 'Reservado'
          : 'Reservar';

    var duePreview = formatDueDate(state.detailTerm);
    var editorialTagline =
      book.category +
      (book.isChacoAuthor ? ' · Autor chaqueño' : '') +
      '. Disponible para gestión digital y retiro en ' + book.branch + '.';

    var confirmationHtml = '';
    if (state.detailNotice) {
      var isReserveNotice = state.detailNotice.type === 'reserve';
      confirmationHtml =
        '<div class="detail-confirmation ' + (isReserveNotice ? 'detail-confirmation--reserve' : '') + '">' +
          '<div><strong>' + (isReserveNotice ? 'Reserva registrada' : 'Préstamo confirmado') + ':</strong> ' +
            escapeHtml(state.detailNotice.message) +
          '</div>' +
          '<button type="button" class="btn-secondary" style="height:36px;padding:0 12px;font-size:12.5px;" data-nav-go="loans">' +
            'Ver en Mis Préstamos' +
          '</button>' +
        '</div>';
    }

    var recommended = getRecommendedBooks(book, 3);

    var bookshelfHtml =
      '<aside class="detail-bookshelf-pane" aria-label="Recomendados por categoría">' +
        '<div class="detail-bookshelf__top">' +
          '<span class="detail-bookshelf__label">Más en ' + escapeHtml(book.category) + '</span>' +
          '<button type="button" class="detail-bookshelf__expand" data-expand-category="' + escapeHtml(book.category) + '">' +
            'Expandir estantería →' +
          '</button>' +
        '</div>' +
        '<div class="detail-bookshelf__body">' +
          '<div class="detail-bookshelf__list">' +
            recommended.map(function (rec) {
              return (
                '<button type="button" class="detail-bookshelf__item" data-open-book="' + escapeHtml(rec.id) + '" title="' + escapeHtml(rec.title) + ' — ' + escapeHtml(rec.author) + '">' +
                  '<div class="cover-halo-stage cover-halo-stage--shelf">' +
                    '<div class="detail-bookshelf__cover">' + renderBookCover(rec, 'sm') + '</div>' +
                  '</div>' +
                  '<span class="detail-bookshelf__item-title">' + escapeHtml(rec.title) + '</span>' +
                '</button>'
              );
            }).join('') +
          '</div>' +
        '</div>' +
      '</aside>';

    container.innerHTML =
      '<div class="detail-stage">' +
        '<!-- Panel izquierdo fijo: portada centrada + flechas libro anterior/siguiente -->' +
        '<div class="detail-book-pane">' +
          '<div class="detail-book-stage">' +
            '<div class="detail-cover">' +
              renderBookCover(book, 'lg') +
            '</div>' +
          '</div>' +
          '<div class="detail-book-nav">' +
            '<button type="button" class="detail-arrow-btn" data-step-book="-1" title="Libro anterior" aria-label="Libro anterior">' +
              '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
                '<polyline points="15 18 9 12 15 6"></polyline>' +
              '</svg>' +
            '</button>' +
            '<span class="detail-book-nav__caption">' +
              (hasStock ? book.availableStock + ' de ' + book.totalStock + ' disp.' : 'Solo reserva') +
            '</span>' +
            '<button type="button" class="detail-arrow-btn" data-step-book="1" title="Libro siguiente" aria-label="Libro siguiente">' +
              '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
                '<polyline points="9 18 15 12 9 6"></polyline>' +
              '</svg>' +
            '</button>' +
          '</div>' +
        '</div>' +

        '<!-- Panel central scrolleable: toda la información del libro -->' +
        '<div class="detail-scroll-pane">' +
          '<div class="detail-scroll-inner">' +
            '<div class="detail-center-header">' +
              '<div class="detail-center-header__copy">' +
                '<h1 class="detail-title">' + escapeHtml(book.title) + '</h1>' +
                '<p class="detail-author-byline">por <button type="button" data-filter-author-go="' + escapeHtml(book.author) + '">' + escapeHtml(book.author) + '</button></p>' +
                '<p class="detail-tagline">' + escapeHtml(editorialTagline) + '</p>' +
              '</div>' +
              '<div class="detail-header-actions">' +
                '<button type="button" class="circle-icon-btn" data-copy-isbn="' + escapeHtml(book.isbn) + '" title="Compartir / Copiar ISBN" aria-label="Compartir libro">' +
                  '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
                    '<circle cx="18" cy="5" r="3"></circle><circle cx="6" cy="12" r="3"></circle><circle cx="18" cy="19" r="3"></circle>' +
                    '<line x1="8.59" y1="13.51" x2="15.42" y2="17.49"></line><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"></line>' +
                  '</svg>' +
                '</button>' +
                (hasStock || !alreadyReserved
                  ? '<button type="button" class="circle-icon-btn ' + (inBag ? 'is-active' : '') + '" data-toggle-bag="' + escapeHtml(book.id) + '" ' +
                      'title="' + (inBag ? 'Quitar de la bolsa' : 'Agregar a la bolsa') + '" aria-label="' + (inBag ? 'Quitar de la bolsa' : 'Agregar a la bolsa') + '">' +
                      '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
                        '<path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path>' +
                      '</svg>' +
                    '</button>'
                  : ''
                ) +
              '</div>' +
            '</div>' +

            '<div class="detail-action-bar">' +
              '<div class="detail-toolbar">' +
                '<div class="action-field">' +
                  '<span class="action-field__label">Modalidad</span>' +
                  '<div class="inline-seg" role="radiogroup" aria-label="Modalidad de préstamo">' +
                    '<button type="button" class="inline-seg__btn ' + (state.detailModality === 'digital' ? 'is-selected' : '') + '" data-detail-modality="digital">Digital</button>' +
                    '<button type="button" class="inline-seg__btn ' + (state.detailModality === 'presencial' ? 'is-selected' : '') + '" data-detail-modality="presencial">Presencial</button>' +
                  '</div>' +
                '</div>' +

                '<div class="action-field">' +
                  '<span class="action-field__label">Plazo · <em>' + escapeHtml(duePreview.replace(/\s+\d{4}$/, '')) + '</em></span>' +
                  '<div class="inline-seg" role="group" aria-label="Plazo del préstamo">' +
                    [7, 14, 21].map(function (days) {
                      return (
                        '<button type="button" class="inline-seg__btn ' + (state.detailTerm === days ? 'is-selected' : '') + '" data-detail-term="' + days + '">' +
                          days + 'd' +
                        '</button>'
                      );
                    }).join('') +
                  '</div>' +
                '</div>' +

                '<div class="detail-toolbar__cta">' +
                  '<button type="button" id="btn-confirm-borrow" class="btn-pill-primary ' + (hasStock ? '' : 'btn-pill-primary--reserve') + '" ' +
                    (!hasStock && alreadyReserved && !inBag ? 'disabled' : '') +
                    ' data-borrow-action="' + (hasStock ? 'loan' : 'reserve') + '" data-book-id="' + escapeHtml(book.id) + '">' +
                    '<span>' + escapeHtml(ctaLabel) + '</span>' +
                    '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">' +
                      '<line x1="7" y1="17" x2="17" y2="7"></line><polyline points="7 7 17 7 17 17"></polyline>' +
                    '</svg>' +
                  '</button>' +
                '</div>' +
              '</div>' +

              confirmationHtml +
            '</div>' +

            '<div class="detail-synopsis-block">' +
              '<span class="detail-section-kicker">Sinopsis</span>' +
              '<p class="detail-synopsis-text">' + escapeHtml(book.synopsis) + '</p>' +
            '</div>' +

            '<dl class="detail-meta-table">' +
              '<div class="detail-meta-pair"><dt>Editorial</dt><dd>' + escapeHtml(book.editorial) + '</dd></div>' +
              '<div class="detail-meta-pair"><dt>Extensión</dt><dd>' + escapeHtml(book.pages) + ' páginas</dd></div>' +
              '<div class="detail-meta-pair"><dt>Año</dt><dd>' + escapeHtml(book.year) + '</dd></div>' +
              '<div class="detail-meta-pair"><dt>Idioma</dt><dd>Español</dd></div>' +
              '<div class="detail-meta-pair"><dt>Categoría</dt><dd>' + escapeHtml(book.category) + '</dd></div>' +
              '<div class="detail-meta-pair"><dt>ISBN</dt><dd class="spec-mono">' + escapeHtml(book.isbn) + '</dd></div>' +
            '</dl>' +

            '<section class="availability-section ' + (pulseStock ? 'is-updated' : '') + '" aria-label="Disponibilidad en Red Provincial">' +
              '<div class="availability-head">' +
                '<div>' +
                  '<span class="detail-section-kicker" style="margin-bottom:5px;">Disponibilidad en Red Provincial</span>' +
                  '<div class="availability-status ' + (hasStock ? 'is-available' : 'is-reserve') + '">' +
                    '<span class="stock-dot ' + (hasStock ? 'stock-dot--available' : 'stock-dot--reserve') + '"></span>' +
                    '<strong>' + escapeHtml(hasStock ? stockCountText : 'Sin ejemplares libres · Solo lista de reserva') + '</strong>' +
                  '</div>' +
                '</div>' +
                '<div class="availability-meter" aria-label="' + escapeHtml(stockCountText) + '">' +
                  '<div class="availability-meter__bar">' +
                    '<div class="availability-meter__fill ' + (hasStock ? '' : 'is-empty') + '" style="width:' + stockPct + '%;"></div>' +
                  '</div>' +
                  '<span class="availability-meter__ratio">' + book.availableStock + ' / ' + book.totalStock + '</span>' +
                '</div>' +
              '</div>' +

              '<div class="availability-modes">' +
                '<button type="button" class="availability-mode ' + (state.detailModality === 'digital' ? 'is-selected' : '') + '" data-detail-modality="digital">' +
                  '<div class="availability-mode__top">' +
                    '<span class="availability-mode__icon" aria-hidden="true">' +
                      '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
                        '<rect x="4" y="3" width="16" height="18" rx="2"></rect><line x1="8" y1="8" x2="16" y2="8"></line><line x1="8" y1="12" x2="14" y2="12"></line>' +
                      '</svg>' +
                    '</span>' +
                    '<span class="availability-mode__tag ' + (hasStock ? 'availability-mode__tag--green' : 'availability-mode__tag--amber') + '">' +
                      (hasStock ? 'Inmediato' : 'En espera') +
                    '</span>' +
                  '</div>' +
                  '<div class="availability-mode__copy">' +
                    '<strong class="availability-mode__title">Préstamo Digital</strong>' +
                    '<span class="availability-mode__sub">Formato EPUB / PDF · Acceso en cuenta</span>' +
                  '</div>' +
                '</button>' +

                '<button type="button" class="availability-mode ' + (state.detailModality === 'presencial' ? 'is-selected' : '') + '" data-detail-modality="presencial">' +
                  '<div class="availability-mode__top">' +
                    '<span class="availability-mode__icon" aria-hidden="true">' +
                      '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
                        '<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle>' +
                      '</svg>' +
                    '</span>' +
                    '<span class="availability-mode__tag availability-mode__tag--neutral">' +
                      book.availableStock + ' / ' + book.totalStock + ' libres' +
                    '</span>' +
                  '</div>' +
                  '<div class="availability-mode__copy">' +
                    '<strong class="availability-mode__title">Retiro Presencial</strong>' +
                    '<span class="availability-mode__sub">' + escapeHtml(book.branch) + ' · ' + escapeHtml(book.shelf) + '</span>' +
                  '</div>' +
                '</button>' +
              '</div>' +
            '</section>' +
          '</div>' +
        '</div>' +

        '<!-- Panel derecho fijo: estantería de recomendados -->' +
        bookshelfHtml +
      '</div>';
  }

  /* ------------------------------------------------------------------------
     Renderizado: Mis Préstamos, Reservas y Mi Perfil
     ------------------------------------------------------------------------ */

  function renderLoansView() {
    var list = document.getElementById('loans-full-list');
    var historyEl = document.getElementById('loans-history-list');

    if (list) {
      if (state.loans.length === 0) {
        list.innerHTML =
          '<div class="empty-state" style="grid-column: 1 / -1;">' +
            '<h3>No tenés préstamos activos</h3>' +
            '<p>Explorá el catálogo para solicitar libros en préstamo digital o retiro presencial.</p>' +
            '<button type="button" class="btn-primary" data-nav-go="catalog">Ir al catálogo</button>' +
          '</div>';
      } else {
        list.innerHTML = state.loans.map(renderLoanCard).join('');
      }
    }

    if (historyEl) {
      historyEl.innerHTML = state.history.map(function (item) {
        var book = item.bookId ? getBookById(item.bookId) : state.books.find(function (b) { return b.title === item.title; });
        if (!book) {
          var extraKeys = Object.keys(HISTORY_EXTRA_BOOKS);
          for (var k = 0; k < extraKeys.length; k++) {
            if (HISTORY_EXTRA_BOOKS[extraKeys[k]].title === item.title) {
              book = HISTORY_EXTRA_BOOKS[extraKeys[k]];
              break;
            }
          }
        }
        var coverHtml = book
          ? renderBookCover(book, 'sm')
          : renderBookCover({ title: item.title, author: item.author, category: 'Clásicos', coverUrl: null }, 'sm');
        var canReborrow = book && book.available > 0;

        return (
          '<article class="history-card">' +
            '<div class="history-card__left">' +
              '<div class="cover-halo-stage cover-halo-stage--list" ' + (book ? 'data-open-book="' + escapeHtml(book.id) + '" style="cursor:pointer;"' : '') + '>' +
                '<div class="list-item-card__thumb" style="' + (book ? 'cursor:pointer;' : 'cursor:default;') + '">' +
                  coverHtml +
                '</div>' +
              '</div>' +
              '<div class="history-card__info">' +
                '<div class="history-card__top">' +
                  '<span class="history-type-pill history-type-pill--return">Devuelto</span>' +
                  '<span class="history-card__date">' + escapeHtml(item.returnedAt) + '</span>' +
                  '<span class="history-points-pill">+35 pts</span>' +
                '</div>' +
                '<h3 class="history-card__title" ' + (book ? 'data-open-book="' + escapeHtml(book.id) + '"' : 'style="cursor:default;"') + '>' +
                  escapeHtml(item.title) +
                '</h3>' +
                '<p class="history-card__sub">' + escapeHtml(item.author) + ' · ' + escapeHtml(item.modality) + '</p>' +
              '</div>' +
            '</div>' +
            '<div class="history-card__actions">' +
              (book
                ? '<button type="button" class="btn-secondary" style="height:36px;padding:0 12px;font-size:12.5px;" data-open-book="' + escapeHtml(book.id) + '">Ver ficha</button>'
                : ''
              ) +
              (canReborrow
                ? '<button type="button" class="btn-primary" style="height:36px;padding:0 14px;font-size:12.5px;" data-toggle-bag="' + escapeHtml(book.id) + '">Volver a pedir</button>'
                : ''
              ) +
            '</div>' +
          '</article>'
        );
      }).join('');
    }
  }

  function renderReservationsView() {
    var list = document.getElementById('reservations-full-list');
    if (!list) return;

    if (state.reservations.length === 0) {
      list.innerHTML =
        '<div class="empty-state" style="grid-column: 1 / -1;">' +
          '<h3>No tenés reservas pendientes</h3>' +
          '<p>Cuando un libro tenga stock en 0 ("Solo reserva"), podés anotarte en la lista de espera desde su ficha.</p>' +
          '<button type="button" class="btn-primary" data-nav-go="catalog">Ir al catálogo</button>' +
        '</div>';
      return;
    }

    list.innerHTML = state.reservations.map(function (res) {
      var book = getBookById(res.bookId);
      if (!book) return '';
      var isPending = res.status === 'pending';
      var statusLabel = isPending
        ? 'Solicitud en curso · Puesto #' + res.queuePosition
        : 'Puesto #' + res.queuePosition + ' en espera';
      return (
        '<div class="list-item-card">' +
          '<div class="list-item-card__left">' +
            '<div class="cover-halo-stage cover-halo-stage--list" data-open-book="' + escapeHtml(book.id) + '" style="cursor:pointer;">' +
              '<div class="list-item-card__thumb">' +
                renderBookCover(book, 'sm') +
              '</div>' +
            '</div>' +
            '<div>' +
              '<h3 class="list-item-card__title" data-open-book="' + escapeHtml(book.id) + '">' + escapeHtml(book.title) + '</h3>' +
              '<p class="list-item-card__sub">' + escapeHtml(book.author) + ' · Solicitada el ' + escapeHtml(res.createdAt) + '</p>' +
            '</div>' +
          '</div>' +
          '<div class="list-item-card__actions">' +
            '<span class="pill-status pill-status--amber">' + escapeHtml(statusLabel) + '</span>' +
            '<button type="button" class="btn-cancel-request" data-cancel-reservation="' + escapeHtml(res.reservationId) + '">' +
              'Cancelar solicitud' +
            '</button>' +
          '</div>' +
        '</div>'
      );
    }).join('');
  }

  function getTrustLevelIcon(levelNum) {
    if (levelNum === 1) {
      return '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"></polygon></svg>';
    }
    if (levelNum === 2) {
      return '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"></path><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"></path></svg>';
    }
    if (levelNum === 3) {
      return '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path><polyline points="9 12 11 14 15 10"></polyline></svg>';
    }
    if (levelNum === 4) {
      return '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10z"></path><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"></path></svg>';
    }
    return '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>';
  }

  function getStampIcon(key) {
    if (key === 'first-loan') {
      return '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>';
    }
    if (key === 'return-pro') {
      return '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 11 12 14 22 4"></polyline><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"></path></svg>';
    }
    if (key === 'reader-5') {
      return '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"></path><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"></path></svg>';
    }
    if (key === 'clean-4') {
      return '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="7"></circle><polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88"></polyline></svg>';
    }
    if (key === 'queue-user') {
      return '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>';
    }
    return '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>';
  }

  function computeTrustProfile() {
    var activeCount = state.loans.length;
    var returnedCount = state.history.length;
    var acquiredCount = activeCount + returnedCount;
    var reservationsCount = state.reservations.length;
    var points = (acquiredCount * 15) + (returnedCount * 35);
    var returnRate = acquiredCount > 0 ? Math.round((returnedCount / acquiredCount) * 100) : 100;

    var level = TRUST_LEVELS[0];
    for (var i = 0; i < TRUST_LEVELS.length; i++) {
      if (points >= TRUST_LEVELS[i].minPoints && returnedCount >= TRUST_LEVELS[i].minReturned) {
        level = TRUST_LEVELS[i];
      }
    }

    var nextLevel = level.level < TRUST_LEVELS.length ? TRUST_LEVELS[level.level] : null;
    var pointsNeeded = nextLevel ? Math.max(0, nextLevel.minPoints - points) : 0;
    var returnsNeeded = nextLevel ? Math.max(0, nextLevel.minReturned - returnedCount) : 0;

    var progressPct = 100;
    if (nextLevel) {
      var ptsSpan = Math.max(1, nextLevel.minPoints - level.minPoints);
      var retSpan = Math.max(1, nextLevel.minReturned - level.minReturned);
      var ptsRatio = Math.max(0, Math.min(1, (points - level.minPoints) / ptsSpan));
      var retRatio = Math.max(0, Math.min(1, (returnedCount - level.minReturned) / retSpan));
      progressPct = Math.round(((ptsRatio * 0.55) + (retRatio * 0.45)) * 100);
    }

    var stamps = [
      {
        key: 'first-loan',
        title: 'Primer Préstamo',
        subtitle: acquiredCount >= 1 ? acquiredCount + ' libros adquiridos' : 'Pedí tu primer libro',
        unlocked: acquiredCount >= 1
      },
      {
        key: 'return-pro',
        title: 'Devolución Ejemplar',
        subtitle: returnedCount >= 2 ? returnedCount + ' libros devueltos' : returnedCount + '/2 devoluciones',
        unlocked: returnedCount >= 2
      },
      {
        key: 'reader-5',
        title: 'Lector Constante',
        subtitle: acquiredCount >= 5 ? 'Meta de 5 cumplida' : acquiredCount + '/5 adquiridos',
        unlocked: acquiredCount >= 5
      },
      {
        key: 'clean-4',
        title: 'Historial Impecable',
        subtitle: returnedCount >= 4 ? '4+ retornos cumplidos' : returnedCount + '/4 devueltos',
        unlocked: returnedCount >= 4
      },
      {
        key: 'queue-user',
        title: 'En Lista de Espera',
        subtitle: (reservationsCount >= 1 || returnedCount >= 3) ? 'Pasaporte activo' : 'Reservá o devolvé 3',
        unlocked: reservationsCount >= 1 || returnedCount >= 3
      },
      {
        key: 'mount-guardian',
        title: 'Guardián del Monte',
        subtitle: returnedCount >= 7 ? 'Sello mayor ganado' : returnedCount + '/7 devueltos',
        unlocked: returnedCount >= 7
      }
    ];

    return {
      activeCount: activeCount,
      returnedCount: returnedCount,
      acquiredCount: acquiredCount,
      reservationsCount: reservationsCount,
      points: points,
      returnRate: returnRate,
      level: level,
      nextLevel: nextLevel,
      pointsNeeded: pointsNeeded,
      returnsNeeded: returnsNeeded,
      progressPct: progressPct,
      stamps: stamps
    };
  }

  function logActivity(entry) {
    if (!entry) return;
    state.activityLog.unshift({
      id: 'act-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
      type: entry.type || 'loan',
      bookId: entry.bookId || null,
      title: entry.title || 'Ejemplar',
      author: entry.author || '',
      modality: entry.modality || 'Digital',
      date: entry.date || formatTodayShort(),
      pointsDelta: Number(entry.pointsDelta || 0),
      coverTheme: entry.coverTheme || 'azul-noche',
      status: entry.status || null,
      refId: entry.refId || null
    });
  }

  function renderHistoryView() {
    var container = document.getElementById('history-view-content');
    if (!container) return;

    var trust = computeTrustProfile();
    var allEntries = state.activityLog;
    var counts = {
      all: allEntries.length,
      loan: 0,
      return: 0,
      renew: 0,
      reserve: 0
    };

    allEntries.forEach(function (item) {
      if (counts[item.type] !== undefined) {
        counts[item.type] += 1;
      }
    });

    var filtered = allEntries.filter(function (item) {
      return state.historyFilter === 'all' || item.type === state.historyFilter;
    });

    var filterButtons = [
      { key: 'all', label: 'Todos', count: counts.all },
      { key: 'loan', label: 'Préstamos', count: counts.loan },
      { key: 'return', label: 'Devoluciones', count: counts.return },
      { key: 'renew', label: 'Renovaciones', count: counts.renew },
      { key: 'reserve', label: 'Reservas', count: counts.reserve }
    ];

    var typeMeta = {
      loan: { label: 'Préstamo', cls: 'history-type-pill--loan' },
      return: { label: 'Devuelto', cls: 'history-type-pill--return' },
      renew: { label: 'Renovado', cls: 'history-type-pill--renew' },
      reserve: { label: 'Reserva', cls: 'history-type-pill--reserve' },
      cancel: { label: 'Cancelada', cls: 'history-type-pill--cancel' }
    };

    var pageSize = getHistoryPageSize();
    lastHistoryPageSize = pageSize;
    var totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
    if (state.historyPage < 1) state.historyPage = 1;
    if (state.historyPage > totalPages) state.historyPage = totalPages;

    var startIdx = (state.historyPage - 1) * pageSize;
    var endIdx = Math.min(filtered.length, startIdx + pageSize);
    var pageEntries = filtered.slice(startIdx, endIdx);

    var listHtml = filtered.length === 0
      ? '<div class="empty-state">' +
          '<h3>Sin movimientos en esta categoría</h3>' +
          '<p>Probá con otro filtro o realizá un préstamo o devolución para verlo registrado acá.</p>' +
        '</div>'
      : '<div class="history-list">' +
          pageEntries.map(function (item) {
            var book = item.bookId ? getBookById(item.bookId) : null;
            var meta = typeMeta[item.type] || typeMeta.loan;
            var coverHtml = book
              ? renderBookCover(book, 'sm')
              : renderTypoCover({ title: item.title, author: item.author, coverTheme: item.coverTheme || 'azul-noche' }, 'sm');
            var canReborrow = book && book.availableStock > 0 && !findBagItem(book.id);
            var isPendingLoan = item.status === 'pending' && item.type === 'loan' && item.refId &&
              state.loans.some(function (l) { return l.loanId === item.refId; });
            var isPendingReserve = item.status === 'pending' && item.type === 'reserve' && item.refId &&
              state.reservations.some(function (r) { return r.reservationId === item.refId; });
            var isPendingRequest = isPendingLoan || isPendingReserve;
            var actionExtraHtml = isPendingLoan
              ? '<button type="button" class="btn-cancel-request" data-cancel-loan="' + escapeHtml(item.refId) + '">Cancelar solicitud</button>'
              : isPendingReserve
                ? '<button type="button" class="btn-cancel-request" data-cancel-reservation="' + escapeHtml(item.refId) + '">Cancelar solicitud</button>'
                : (canReborrow
                    ? '<button type="button" class="btn-primary" style="height:36px;padding:0 14px;font-size:12.5px;" data-toggle-bag="' + escapeHtml(book.id) + '">Volver a pedir</button>'
                    : '');

            return (
              '<article class="history-card">' +
                '<div class="history-card__left">' +
                  '<div class="cover-halo-stage cover-halo-stage--list" ' + (book ? 'data-open-book="' + escapeHtml(book.id) + '" style="cursor:pointer;"' : '') + '>' +
                    '<div class="list-item-card__thumb" style="' + (book ? 'cursor:pointer;' : 'cursor:default;') + '">' +
                      coverHtml +
                    '</div>' +
                  '</div>' +
                  '<div class="history-card__info">' +
                    '<div class="history-card__top">' +
                      '<span class="history-type-pill ' + meta.cls + '">' + escapeHtml(meta.label) + '</span>' +
                      (isPendingRequest ? '<span class="history-status-pill history-status-pill--pending">Solicitud en curso</span>' : '') +
                      '<span class="history-card__date">' + escapeHtml(item.date) + '</span>' +
                      (item.pointsDelta > 0 ? '<span class="history-points-pill">+' + item.pointsDelta + ' pts</span>' : '') +
                    '</div>' +
                    '<h3 class="history-card__title" ' + (book ? 'data-open-book="' + escapeHtml(book.id) + '"' : 'style="cursor:default;"') + '>' +
                      escapeHtml(item.title) +
                    '</h3>' +
                    '<p class="history-card__sub">' + escapeHtml(item.author) + ' · ' + escapeHtml(item.modality) + '</p>' +
                  '</div>' +
                '</div>' +
                '<div class="history-card__actions">' +
                  (book
                    ? '<button type="button" class="btn-secondary" style="height:36px;padding:0 12px;font-size:12.5px;" data-open-book="' + escapeHtml(book.id) + '">Ver ficha</button>'
                    : ''
                  ) +
                  actionExtraHtml +
                '</div>' +
              '</article>'
            );
          }).join('') +
        '</div>';

    container.innerHTML =
      '<div class="history-filters" role="group" aria-label="Filtrar movimientos del historial">' +
        filterButtons.map(function (btn) {
          var isActive = state.historyFilter === btn.key;
          return (
            '<button type="button" class="category-chip ' + (isActive ? 'is-active' : '') + '" data-history-filter="' + btn.key + '">' +
              escapeHtml(btn.label) + ' (' + btn.count + ')' +
            '</button>'
          );
        }).join('') +
      '</div>' +
      listHtml +
      '<nav id="history-pagination" class="pagination-bar" aria-label="Paginación del historial" hidden></nav>';

    renderPaginationBar(
      document.getElementById('history-pagination'),
      state.historyPage,
      totalPages,
      startIdx,
      endIdx,
      filtered.length,
      'data-history-page'
    );
  }

  function renderProfileView() {
    var container = document.getElementById('profile-view-content');
    if (!container) return;
    var u = DATA.user;
    var trust = computeTrustProfile();
    var unlockedCount = trust.stamps.filter(function (s) { return s.unlocked; }).length;

    var previewLevel = null;
    if (state.previewTrustLevel) {
      for (var pi = 0; pi < TRUST_LEVELS.length; pi++) {
        if (TRUST_LEVELS[pi].level === state.previewTrustLevel) {
          previewLevel = TRUST_LEVELS[pi];
          break;
        }
      }
    }

    var trackFillPct = Math.round(((trust.level.level - 1) / (TRUST_LEVELS.length - 1)) * 100);

    var nextNeedsParts = [];
    if (trust.nextLevel) {
      if (trust.pointsNeeded > 0) {
        nextNeedsParts.push(trust.pointsNeeded + ' pts');
      }
      if (trust.returnsNeeded > 0) {
        nextNeedsParts.push(trust.returnsNeeded + (trust.returnsNeeded === 1 ? ' devolución' : ' devoluciones'));
      }
    }

    var nextBarHtml = '';
    if (previewLevel) {
      var isUnlockedPreview = previewLevel.level <= trust.level.level;
      var previewMissing = [];
      if (trust.points < previewLevel.minPoints) {
        previewMissing.push((previewLevel.minPoints - trust.points) + ' pts');
      }
      if (trust.returnedCount < previewLevel.minReturned) {
        var rDiff = previewLevel.minReturned - trust.returnedCount;
        previewMissing.push(rDiff + (rDiff === 1 ? ' devolución' : ' devoluciones'));
      }
      nextBarHtml =
        '<div class="trust-next-bar">' +
          '<div class="trust-next-bar__head">' +
            '<span style="display:inline-flex;align-items:center;gap:8px;">' +
              '<span class="trust-level-dot" style="background:' + escapeHtml(previewLevel.accent) + ';"></span>' +
              '<strong>Vista previa · Nivel ' + previewLevel.level + ' (' + escapeHtml(previewLevel.name) + ')</strong>' +
            '</span>' +
            '<button type="button" class="trust-preview-close" data-preview-trust-level="' + previewLevel.level + '">Volver a mi progreso</button>' +
          '</div>' +
          '<p class="trust-next-bar__desc">' + escapeHtml(previewLevel.benefit) + '</p>' +
          '<div class="trust-next-bar__foot">' +
            '<span>Requisito: <strong>' + previewLevel.minPoints + ' pts</strong> y <strong>' + previewLevel.minReturned + ' devoluciones</strong> · Cupo: <strong>' + previewLevel.maxLoans + ' libros</strong></span>' +
            '<span class="trust-rule-tag">' +
              (isUnlockedPreview ? 'Ya alcanzado' : 'Te faltan ' + previewMissing.join(' y ')) +
            '</span>' +
          '</div>' +
        '</div>';
    } else if (trust.nextLevel) {
      nextBarHtml =
        '<div class="trust-next-bar">' +
          '<div class="trust-next-bar__head">' +
            '<span>Próximo rango: <strong>Nivel ' + trust.nextLevel.level + ' · ' + escapeHtml(trust.nextLevel.name) + '</strong></span>' +
            '<span class="trust-next-bar__pct">' + trust.progressPct + '% completado</span>' +
          '</div>' +
          '<div class="trust-progress-meter">' +
            '<div class="trust-progress-meter__fill" style="width:' + trust.progressPct + '%;background:' + escapeHtml(trust.level.accent) + ';"></div>' +
          '</div>' +
          '<div class="trust-next-bar__foot">' +
            '<span>' +
              (nextNeedsParts.length > 0
                ? 'Te faltan <strong>' + escapeHtml(nextNeedsParts.join(' y ')) + '</strong> para subir de nivel.'
                : '¡Requisitos cumplidos!') +
            '</span>' +
            '<span class="trust-rule-tag">+15 pts por libro adquirido · +35 pts al devolverlo</span>' +
          '</div>' +
        '</div>';
    } else {
      nextBarHtml =
        '<div class="trust-next-bar">' +
          '<div class="trust-next-bar__head">' +
            '<span><strong>¡Alcanzaste el máximo rango de confianza provincial!</strong></span>' +
            '<span class="trust-next-bar__pct">100%</span>' +
          '</div>' +
          '<div class="trust-progress-meter">' +
            '<div class="trust-progress-meter__fill" style="width:100%;background:' + escapeHtml(trust.level.accent) + ';"></div>' +
          '</div>' +
          '<div class="trust-next-bar__foot">' +
            '<span>Seguís sumando prestigio lector con cada libro adquirido y devuelto.</span>' +
            '<span class="trust-rule-tag">+15 pts por libro adquirido · +35 pts al devolverlo</span>' +
          '</div>' +
        '</div>';
    }

    container.innerHTML =
      '<div class="profile-layout">' +
        '<div class="profile-top-grid">' +
          '<section class="trust-hero-card" aria-label="Nivel de confianza lectora">' +
            '<div class="trust-hero-head">' +
              '<div class="trust-hero-user">' +
                '<div class="trust-avatar-wrap">' +
                  '<div class="trust-avatar-circle" style="background:' + escapeHtml(trust.level.cardGradient) + ';box-shadow:0 0 0 3px #FFFFFF, 0 0 0 5px ' + escapeHtml(trust.level.accent) + ';">' +
                    escapeHtml(u.initials) +
                  '</div>' +
                  '<span class="trust-avatar-badge" style="background:' + escapeHtml(trust.level.accent) + ';">N' + trust.level.level + '</span>' +
                '</div>' +
                '<div>' +
                  '<span class="trust-level-pill" style="background:' + escapeHtml(trust.level.bgTint) + ';color:' + escapeHtml(trust.level.accent) + ';">' +
                    getTrustLevelIcon(trust.level.level) +
                    '<span>Nivel ' + trust.level.level + ' · ' + escapeHtml(trust.level.name) + '</span>' +
                  '</span>' +
                  '<h2 class="trust-hero-name">' + escapeHtml(u.fullName) + '</h2>' +
                  '<p class="trust-hero-sub">' + escapeHtml(u.status) + ' · Socio desde ' + escapeHtml(u.since) + '</p>' +
                '</div>' +
              '</div>' +
              '<div class="trust-score-box">' +
                '<span class="trust-score-box__num" style="color:' + escapeHtml(trust.level.accent) + ';">' + trust.points + ' <small>pts</small></span>' +
                '<span class="trust-score-box__label">Índice de confianza</span>' +
              '</div>' +
            '</div>' +

            '<div class="trust-track" role="group" aria-label="Camino de niveles de confianza">' +
              '<div class="trust-track__line"><div class="trust-track__fill" style="width:' + trackFillPct + '%;background:' + escapeHtml(trust.level.accent) + ';"></div></div>' +
              TRUST_LEVELS.map(function (lvl) {
                var isReached = lvl.level <= trust.level.level;
                var isCurrent = lvl.level === trust.level.level;
                var isPreviewing = previewLevel && previewLevel.level === lvl.level;
                var cls = 'trust-node' +
                  (isReached ? ' is-reached' : '') +
                  (isCurrent ? ' is-current' : '') +
                  (isPreviewing ? ' is-previewing' : '');
                return (
                  '<button type="button" class="' + cls + '" data-preview-trust-level="' + lvl.level + '" ' +
                    'title="Ver detalles de Nivel ' + lvl.level + ': ' + escapeHtml(lvl.name) + '">' +
                    '<span class="trust-node__dot" style="' + (isReached ? 'background:' + escapeHtml(lvl.accent) + ';border-color:' + escapeHtml(lvl.accent) + ';color:#FFFFFF;' : '') + '">' +
                      getTrustLevelIcon(lvl.level) +
                    '</span>' +
                    '<span class="trust-node__title">N' + lvl.level + '</span>' +
                    '<span class="trust-node__sub">' + escapeHtml(lvl.name.split(' ')[0]) + '</span>' +
                  '</button>'
                );
              }).join('') +
            '</div>' +

            nextBarHtml +

            '<div class="trust-metrics-grid">' +
              '<div class="trust-metric-box">' +
                '<span class="trust-metric-box__num">' + trust.acquiredCount + '</span>' +
                '<span class="trust-metric-box__label">Libros adquiridos</span>' +
              '</div>' +
              '<div class="trust-metric-box">' +
                '<span class="trust-metric-box__num" style="color:var(--accent-forest);">' + trust.returnedCount + '</span>' +
                '<span class="trust-metric-box__label">Libros devueltos</span>' +
              '</div>' +
              '<div class="trust-metric-box">' +
                '<span class="trust-metric-box__num">' + trust.activeCount + '</span>' +
                '<span class="trust-metric-box__label">En préstamo</span>' +
              '</div>' +
              '<div class="trust-metric-box">' +
                '<span class="trust-metric-box__num">' + trust.returnRate + '%</span>' +
                '<span class="trust-metric-box__label">Cumplimiento</span>' +
              '</div>' +
            '</div>' +
          '</section>' +

          '<div class="profile-side-col">' +
            '<div class="credential-card" style="background:' + escapeHtml(trust.level.cardGradient) + ';">' +
              '<div class="credential-card__top">' +
                '<div>' +
                  '<span class="credential-card__kicker">Red Provincial de Lectura</span>' +
                  '<h3 class="credential-card__brand">Bibliotecas del Chaco</h3>' +
                '</div>' +
                '<span class="credential-level-badge" style="color:' + escapeHtml(trust.level.accent) + ';">Nivel ' + trust.level.level + '</span>' +
              '</div>' +
              '<div class="credential-card__mid">' +
                '<span class="credential-card__benefit-label">Cupo habilitado: ' + trust.level.maxLoans + ' libros en simultáneo</span>' +
              '</div>' +
              '<div class="credential-card__bottom">' +
                '<div class="credential-card__id-label">Credencial Única Provincial</div>' +
                '<div class="credential-card__id">' + escapeHtml(u.memberId) + '</div>' +
                '<div class="credential-card__holder">' + escapeHtml(u.fullName) + ' · ' + escapeHtml(trust.level.name) + '</div>' +
              '</div>' +
            '</div>' +

            '<div class="profile-account-card">' +
              '<h3 class="profile-account-card__title">Datos de cuenta</h3>' +
              '<p class="profile-account-card__row"><strong>Sede principal:</strong> ' + escapeHtml(u.branch) + '</p>' +
              '<p class="profile-account-card__row"><strong>Correo institucional:</strong> ' + escapeHtml(u.email) + '</p>' +
              '<div class="profile-account-card__actions">' +
                '<button type="button" class="btn-primary" data-nav-go="loans" style="height:38px;font-size:13px;">Gestionar devoluciones</button>' +
                '<button type="button" class="btn-secondary" data-nav-go="history" style="height:38px;font-size:13px;">Ver historial</button>' +
                '<button type="button" id="btn-reset-demo" class="btn-secondary" style="height:38px;font-size:13px;">Restaurar demo</button>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</div>' +

        '<div class="profile-bottom-grid">' +
          '<section class="stamps-card" aria-label="Pasaporte de sellos">' +
            '<div class="stamps-card__head">' +
              '<div>' +
                '<span class="section-kicker">Colección Provincial</span>' +
                '<h3 class="stamps-card__title">Pasaporte de Sellos</h3>' +
              '</div>' +
              '<span class="stamps-card__count">' + unlockedCount + ' de ' + trust.stamps.length + ' desbloqueados</span>' +
            '</div>' +
            '<div class="stamps-grid">' +
              trust.stamps.map(function (st) {
                return (
                  '<div class="stamp-item ' + (st.unlocked ? 'is-unlocked' : '') + '">' +
                    '<div class="stamp-seal">' +
                      getStampIcon(st.key) +
                    '</div>' +
                    '<strong class="stamp-item__title">' + escapeHtml(st.title) + '</strong>' +
                    '<span class="stamp-item__sub">' + escapeHtml(st.subtitle) + '</span>' +
                  '</div>'
                );
              }).join('') +
            '</div>' +
          '</section>' +

          '<section class="levels-ladder-card" aria-label="Niveles de confianza y beneficios">' +
            '<div class="stamps-card__head">' +
              '<div>' +
                '<span class="section-kicker">Progresión Lectora</span>' +
                '<h3 class="stamps-card__title">Niveles y Beneficios</h3>' +
              '</div>' +
              '<span class="stamps-card__count">Tocá un nivel para explorar</span>' +
            '</div>' +
            '<div class="levels-ladder-list">' +
              TRUST_LEVELS.map(function (lvl) {
                var isCurrent = lvl.level === trust.level.level;
                var isUnlocked = lvl.level <= trust.level.level;
                var isSelected = previewLevel && previewLevel.level === lvl.level;
                var rowCls = 'level-row' +
                  (isCurrent ? ' is-current' : isUnlocked ? ' is-unlocked' : '') +
                  (isSelected ? ' is-selected' : '');
                var lockOpenSvg =
                  '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
                    '<rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>' +
                    '<path d="M7 11V7a5 5 0 0 1 9.9-1"></path>' +
                  '</svg>';
                var lockClosedSvg =
                  '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
                    '<rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>' +
                    '<path d="M7 11V7a5 5 0 0 1 10 0v4"></path>' +
                  '</svg>';
                var statusTitle = isCurrent ? 'Nivel actual' : isUnlocked ? 'Desbloqueado' : 'Bloqueado';
                var statusContent = isCurrent ? 'Nivel actual' : isUnlocked ? lockOpenSvg : lockClosedSvg;
                return (
                  '<button type="button" class="' + rowCls + '" data-preview-trust-level="' + lvl.level + '">' +
                    '<span class="level-row__badge" style="' + (isUnlocked ? 'background:' + escapeHtml(lvl.bgTint) + ';color:' + escapeHtml(lvl.accent) + ';' : '') + '">' +
                      getTrustLevelIcon(lvl.level) +
                    '</span>' +
                    '<div class="level-row__info">' +
                      '<div class="level-row__top">' +
                        '<strong>Nivel ' + lvl.level + ' · ' + escapeHtml(lvl.name) + '</strong>' +
                      '</div>' +
                      '<p class="level-row__benefit">' + escapeHtml(lvl.benefit) + '</p>' +
                    '</div>' +
                    '<div class="level-row__meta">' +
                      '<span class="level-row__req">' + lvl.minPoints + ' pts · ' + lvl.minReturned + ' dev.</span>' +
                      '<span class="level-row__status" title="' + statusTitle + '" aria-label="' + statusTitle + '">' + statusContent + '</span>' +
                    '</div>' +
                  '</button>'
                );
              }).join('') +
            '</div>' +
          '</section>' +
        '</div>' +
      '</div>';
  }

  /* ------------------------------------------------------------------------
     Renderizado: Bolsa de Préstamo (Drawer) & Badges
     ------------------------------------------------------------------------ */

  function renderBagDrawer() {
    var listEl = document.getElementById('bag-items-list');
    var footerEl = document.getElementById('bag-drawer-footer');
    if (!listEl || !footerEl) return;

    if (state.bagNotice && state.bagNotice.kind === 'limit-reserve') {
      var rq = getUserQuotaInfo();
      var resUsedTotal = rq.activeReservations + rq.bagReserveUnits;
      var resUsedLabel = rq.bagReserveUnits > 0
        ? rq.activeReservations + ' en curso · ' + rq.bagReserveUnits + ' en bolsa (máx. ' + rq.maxReservations + ')'
        : resUsedTotal + ' de ' + rq.maxReservations + ' reservas';

      listEl.innerHTML =
        '<div class="bag-confirm">' +
          '<div class="bag-confirm__icon bag-confirm__icon--limit" aria-hidden="true">' +
            '<svg class="bag-confirm__svg" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">' +
              '<rect class="bag-confirm__lock-body" x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>' +
              '<path class="bag-confirm__lock-shackle" d="M7 11V7a5 5 0 0 1 10 0v4"></path>' +
            '</svg>' +
          '</div>' +
          '<h4 class="bag-confirm__title">Cupo de reservas alcanzado</h4>' +
          '<p class="bag-confirm__subtitle">Cada socio puede tener hasta <strong>' + rq.maxReservations + ' reservas</strong> en lista de espera en simultáneo y ya alcanzaste el máximo permitido.</p>' +
          '<div class="bag-confirm__list">' +
            '<div class="bag-confirm__item">' +
              '<span class="bag-confirm__item-label">Límite por socio</span>' +
              '<span class="bag-confirm__item-val">Hasta ' + rq.maxReservations + ' reservas</span>' +
            '</div>' +
            '<div class="bag-confirm__item">' +
              '<span class="bag-confirm__item-label">Reservas utilizadas</span>' +
              '<span class="bag-confirm__item-val">' + escapeHtml(resUsedLabel) + '</span>' +
            '</div>' +
          '</div>' +
          '<p class="bag-confirm__hint">' +
            'Cancelá alguna reserva en curso o quitala de tu bolsa para anotarte en otra lista de espera.' +
          '</p>' +
        '</div>';

      footerEl.innerHTML = state.bag.length > 0
        ? '<button type="button" class="btn-primary" style="width:100%;" data-dismiss-bag-notice="1">Ver mi bolsa</button>' +
          '<button type="button" class="btn-secondary" style="width:100%;" data-bag-go="reservations">Ver mis reservas</button>'
        : '<button type="button" class="btn-primary" style="width:100%;" data-bag-go="reservations">Ver mis reservas</button>' +
          '<button type="button" class="btn-secondary" style="width:100%;" data-close-bag="1">Seguir explorando</button>';
      return;
    }

    if (state.bagNotice && state.bagNotice.kind === 'limit-loan') {
      var q = getUserQuotaInfo();
      var lvl = q.level;
      var nextLvl = q.nextLevel;
      var usedTotal = q.activeLoans + q.bagLoanUnits;
      var usedLabel = q.bagLoanUnits > 0
        ? q.activeLoans + ' en curso · ' + q.bagLoanUnits + ' en bolsa'
        : usedTotal + ' de ' + q.maxLoans + ' libros';

      listEl.innerHTML =
        '<div class="bag-confirm">' +
          '<div class="bag-confirm__icon bag-confirm__icon--limit" aria-hidden="true">' +
            '<svg class="bag-confirm__svg" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">' +
              '<rect class="bag-confirm__lock-body" x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>' +
              '<path class="bag-confirm__lock-shackle" d="M7 11V7a5 5 0 0 1 10 0v4"></path>' +
            '</svg>' +
          '</div>' +
          '<h4 class="bag-confirm__title">Cupo de préstamos alcanzado</h4>' +
          '<p class="bag-confirm__subtitle">Tu <strong>Nivel ' + lvl.level + ' (' + escapeHtml(lvl.name) + ')</strong> permite hasta <strong>' + q.maxLoans + ' libros</strong> en simultáneo y no podés pedir más ejemplares por ahora.</p>' +
          '<div class="bag-confirm__list">' +
            '<div class="bag-confirm__item">' +
              '<span class="bag-confirm__item-label">Tu nivel actual</span>' +
              '<span class="bag-confirm__item-val">Nivel ' + lvl.level + ' · ' + escapeHtml(lvl.name) + '</span>' +
            '</div>' +
            '<div class="bag-confirm__item">' +
              '<span class="bag-confirm__item-label">Cupo utilizado</span>' +
              '<span class="bag-confirm__item-val">' + escapeHtml(usedLabel) + ' (máx. ' + q.maxLoans + ')</span>' +
            '</div>' +
            (nextLvl
              ? '<div class="bag-confirm__item">' +
                  '<span class="bag-confirm__item-label">Nivel ' + nextLvl.level + ' (' + escapeHtml(nextLvl.name) + ')</span>' +
                  '<span class="bag-confirm__item-val">Hasta ' + nextLvl.maxLoans + ' libros</span>' +
                '</div>'
              : '') +
          '</div>' +
          '<p class="bag-confirm__hint">' +
            'Quitá un libro de tu bolsa o devolvé/cancelá un préstamo en curso para liberar cupo' +
            (nextLvl
              ? ', o subí al <strong>Nivel ' + nextLvl.level + '</strong> para ampliar tu límite a <strong>' + nextLvl.maxLoans + ' libros</strong>.'
              : '.') +
          '</p>' +
        '</div>';

      footerEl.innerHTML = state.bag.length > 0
        ? '<button type="button" class="btn-primary" style="width:100%;" data-dismiss-bag-notice="1">Ver mi bolsa</button>' +
          '<button type="button" class="btn-secondary" style="width:100%;" data-bag-go="profile">Ver mi nivel y beneficios</button>'
        : '<button type="button" class="btn-primary" style="width:100%;" data-bag-go="profile">Ver mi nivel y beneficios</button>' +
          '<button type="button" class="btn-secondary" style="width:100%;" data-close-bag="1">Seguir explorando</button>';
      return;
    }

    if (state.bag.length === 0 && state.bagConfirmation) {
      var conf = state.bagConfirmation;
      var confParts = [];
      if (conf.loanCount > 0) confParts.push(conf.loanCount + (conf.loanCount === 1 ? ' préstamo' : ' préstamos'));
      if (conf.reserveCount > 0) confParts.push(conf.reserveCount + (conf.reserveCount === 1 ? ' reserva' : ' reservas'));

      var primaryGoView = conf.loanCount > 0 && conf.reserveCount === 0
        ? 'loans'
        : conf.reserveCount > 0 && conf.loanCount === 0
          ? 'reservations'
          : 'history';
      var primaryGoLabel = primaryGoView === 'loans'
        ? 'Ver Mis Préstamos'
        : primaryGoView === 'reservations'
          ? 'Ver Mis Reservas'
          : 'Ver Mi Historial';

      listEl.innerHTML =
        '<div class="bag-confirm">' +
          '<div class="bag-confirm__icon" aria-hidden="true">' +
            '<svg class="bag-confirm__svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">' +
              '<polyline class="bag-confirm__check" points="4 12 9 17 20 6"></polyline>' +
            '</svg>' +
          '</div>' +
          '<h4 class="bag-confirm__title">¡Solicitud confirmada!</h4>' +
          '<p class="bag-confirm__subtitle">Tu solicitud quedó registrada en curso (<strong>' + escapeHtml(confParts.join(' y ')) + '</strong>).</p>' +
          '<div class="bag-confirm__list">' +
            conf.items.map(function (cItem) {
              var isRes = cItem.type === 'reserve';
              return (
                '<div class="bag-confirm__item">' +
                  '<span class="bag-confirm__item-title">' + escapeHtml(cItem.title) + (cItem.qty > 1 ? ' ×' + cItem.qty : '') + '</span>' +
                  '<span class="bag-type-pill ' + (isRes ? 'bag-type-pill--reserve' : 'bag-type-pill--loan') + '">' +
                    (isRes ? 'Reserva' : 'Préstamo') +
                  '</span>' +
                '</div>'
              );
            }).join('') +
          '</div>' +
          '<p class="bag-confirm__hint">Podés verla como <strong>Solicitud en curso</strong> o cancelarla desde Mis Préstamos, Mis Reservas o Mi Historial.</p>' +
        '</div>';

      footerEl.innerHTML =
        '<button type="button" class="btn-primary" style="width:100%;" data-bag-go="' + primaryGoView + '">' + primaryGoLabel + '</button>' +
        '<button type="button" class="btn-secondary" style="width:100%;" data-close-bag="1">Seguir explorando</button>';
      return;
    }

    if (state.bag.length === 0) {
      listEl.innerHTML =
        '<div class="empty-state" style="border:none;padding:36px 12px;">' +
          '<h3>Tu bolsa está vacía</h3>' +
          '<p>Usá el botón <strong>+</strong> o <strong>Pedir préstamo / Reservar</strong> en cualquier libro para agregarlo y confirmarlo desde aquí.</p>' +
        '</div>';
      footerEl.innerHTML = '';
      return;
    }

    var loanUnits = 0;
    var reserveUnits = 0;

    listEl.innerHTML = state.bag.map(function (item) {
      var book = getBookById(item.bookId);
      if (!book) return '';
      var isReserve = item.type === 'reserve' || book.availableStock <= 0;
      if (isReserve) {
        reserveUnits += 1;
      } else {
        loanUnits += Number(item.qty || 1);
      }
      var atMax = isReserve || item.qty >= book.availableStock;
      var metaText = isReserve ? 'Lista de espera' : book.availableStock + ' disp.';

      return (
        '<div class="bag-item">' +
          '<div class="cover-halo-stage cover-halo-stage--bag" data-open-book="' + escapeHtml(book.id) + '" style="cursor:pointer;">' +
            '<div class="bag-item__thumb">' +
              renderBookCover(book, 'sm') +
            '</div>' +
          '</div>' +
          '<div class="bag-item__info">' +
            '<div class="bag-item__head">' +
              '<p class="bag-item__title" data-open-book="' + escapeHtml(book.id) + '" style="cursor:pointer;">' + escapeHtml(book.title) + '</p>' +
              '<span class="bag-type-pill ' + (isReserve ? 'bag-type-pill--reserve' : 'bag-type-pill--loan') + '">' +
                (isReserve ? 'Reserva' : 'Préstamo') +
              '</span>' +
            '</div>' +
            '<p class="bag-item__author">' + escapeHtml(book.author) + ' · ' + escapeHtml(metaText) + '</p>' +
            '<div class="bag-item__controls">' +
              '<div class="qty-stepper" role="group" aria-label="Cantidad de ejemplares">' +
                '<button type="button" class="qty-stepper__btn" data-bag-dec="' + escapeHtml(book.id) + '" aria-label="Quitar una unidad">' +
                  '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><line x1="5" y1="12" x2="19" y2="12"></line></svg>' +
                '</button>' +
                '<span class="qty-stepper__val">' + item.qty + '</span>' +
                '<button type="button" class="qty-stepper__btn" data-bag-inc="' + escapeHtml(book.id) + '" ' + (atMax ? 'disabled' : '') + ' aria-label="Agregar una unidad">' +
                  '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>' +
                '</button>' +
              '</div>' +
              '<button type="button" class="bag-item__remove" data-bag-remove="' + escapeHtml(book.id) + '">Quitar</button>' +
            '</div>' +
          '</div>' +
        '</div>'
      );
    }).join('');

    var totalUnits = getBagTotalUnits();
    var dueLabel = formatDueDate(state.bagTerm);
    var summaryParts = [];
    if (loanUnits > 0) summaryParts.push(loanUnits + (loanUnits === 1 ? ' préstamo' : ' préstamos'));
    if (reserveUnits > 0) summaryParts.push(reserveUnits + (reserveUnits === 1 ? ' reserva' : ' reservas'));

    footerEl.innerHTML =
      '<div class="bag-summary-row">' +
        '<span>Total: <strong>' + escapeHtml(summaryParts.join(' · ') || '0') + '</strong></span>' +
        '<button type="button" id="btn-clear-bag" class="link-btn" style="font-size:12px;color:var(--text-muted);">Vaciar</button>' +
      '</div>' +
      (loanUnits > 0
        ? '<div style="display:flex;gap:8px;">' +
            '<select id="bag-modality-select" class="select-control" style="flex:1;">' +
              '<option value="digital" ' + (state.bagModality === 'digital' ? 'selected' : '') + '>Préstamo Digital</option>' +
              '<option value="presencial" ' + (state.bagModality === 'presencial' ? 'selected' : '') + '>Retiro Presencial</option>' +
            '</select>' +
            '<select id="bag-term-select" class="select-control">' +
              '<option value="7" ' + (state.bagTerm === 7 ? 'selected' : '') + '>7 días</option>' +
              '<option value="14" ' + (state.bagTerm === 14 ? 'selected' : '') + '>14 días</option>' +
              '<option value="21" ' + (state.bagTerm === 21 ? 'selected' : '') + '>21 días</option>' +
            '</select>' +
          '</div>' +
          '<div style="font-size:12px;color:var(--text-muted);">Devolución estimada: <strong style="color:var(--text-secondary);">' + escapeHtml(dueLabel) + '</strong></div>'
        : ''
      ) +
      '<button type="button" id="btn-confirm-bag" class="btn-primary" style="width:100%;">' +
        'Confirmar solicitud (' + totalUnits + ')' +
      '</button>';
  }

  function getUnreadNotificationCount() {
    var count = 0;
    for (var i = 0; i < state.notifications.length; i++) {
      if (!state.notifications[i].read) count += 1;
    }
    return count;
  }

  function ringNotificationBell() {
    var btn = document.getElementById('btn-notifications');
    if (!btn) return;
    btn.classList.remove('is-ringing');
    void btn.offsetWidth;
    btn.classList.add('is-ringing');
    window.clearTimeout(window.__bellRingTimer);
    window.__bellRingTimer = window.setTimeout(function () {
      btn.classList.remove('is-ringing');
    }, 700);
  }

  function notifyReservationAvailable(book, reservationId) {
    if (!book) return;
    state.notifications.unshift({
      id: 'notif-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
      bookId: book.id,
      reservationId: reservationId || null,
      message: '¡Tu reserva ya tiene ejemplares disponibles para pedir en préstamo!',
      timeLabel: 'Ahora',
      read: false
    });
    saveState();
    updateBadges();
    renderNotificationsPopover();
    ringNotificationBell();
  }

  function renderNotificationsPopover() {
    var listEl = document.getElementById('notif-list');
    var footerEl = document.getElementById('notif-popover-footer');
    var markBtn = document.getElementById('btn-mark-notifs-read');
    if (!listEl || !footerEl) return;

    var unread = getUnreadNotificationCount();
    if (markBtn) {
      markBtn.hidden = unread === 0;
    }

    if (state.notifications.length === 0) {
      listEl.innerHTML =
        '<div class="notif-empty">' +
          '<strong>No tenés notificaciones</strong>' +
          '<span>Cuando un libro de tus reservas vuelva a tener stock disponible, te avisamos acá.</span>' +
        '</div>';
    } else {
      listEl.innerHTML = state.notifications.map(function (notif) {
        var book = getBookById(notif.bookId);
        if (!book) return '';
        var inBag = Boolean(findBagItem(book.id));
        var isAvail = book.availableStock > 0;
        return (
          '<div class="notif-item ' + (notif.read ? '' : 'is-unread') + '">' +
            '<div class="cover-halo-stage cover-halo-stage--bag" data-open-book="' + escapeHtml(book.id) + '" style="cursor:pointer;">' +
              '<div class="bag-item__thumb">' + renderBookCover(book, 'sm') + '</div>' +
            '</div>' +
            '<div class="notif-item__info">' +
              '<div class="notif-item__top">' +
                '<span class="notif-item__badge">Reserva disponible</span>' +
                '<span class="notif-item__time">' + escapeHtml(notif.timeLabel || 'Hoy') + '</span>' +
              '</div>' +
              '<p class="notif-item__book" data-open-book="' + escapeHtml(book.id) + '">' + escapeHtml(book.title) + '</p>' +
              '<p class="notif-item__msg">' + escapeHtml(notif.message) + '</p>' +
              '<div class="notif-item__actions">' +
                (isAvail
                  ? '<button type="button" class="notif-claim-btn" data-notif-claim="' + escapeHtml(notif.id) + '"' + (inBag ? ' disabled' : '') + '>' +
                      (inBag ? 'En tu bolsa' : 'Agregar a bolsa') +
                    '</button>'
                  : '<button type="button" class="notif-claim-btn" data-open-book="' + escapeHtml(book.id) + '">Ver ficha</button>'
                ) +
                '<button type="button" class="notif-dismiss-btn" data-dismiss-notif="' + escapeHtml(notif.id) + '" aria-label="Descartar notificación">Descartar</button>' +
              '</div>' +
            '</div>' +
          '</div>'
        );
      }).join('');
    }

    var pendingRes = null;
    for (var ri = 0; ri < state.reservations.length; ri++) {
      var resBook = getBookById(state.reservations[ri].bookId);
      if (resBook && resBook.availableStock === 0) {
        pendingRes = state.reservations[ri];
        break;
      }
    }

    if (pendingRes) {
      footerEl.hidden = false;
      footerEl.innerHTML =
        '<button type="button" class="notif-sim-btn" data-simulate-res-available>' +
          'Simular disponibilidad de reserva' +
        '</button>';
    } else {
      footerEl.hidden = true;
      footerEl.innerHTML = '';
    }
  }

  function closeNotificationsPopover() {
    var pop = document.getElementById('notif-popover');
    var btn = document.getElementById('btn-notifications');
    if (pop) pop.hidden = true;
    if (btn) btn.setAttribute('aria-expanded', 'false');
  }

  function toggleNotificationsPopover(forceOpen) {
    var pop = document.getElementById('notif-popover');
    var btn = document.getElementById('btn-notifications');
    if (!pop || !btn) return;
    var shouldOpen = typeof forceOpen === 'boolean' ? forceOpen : pop.hidden;
    if (shouldOpen) {
      renderNotificationsPopover();
      pop.hidden = false;
      btn.setAttribute('aria-expanded', 'true');
    } else {
      closeNotificationsPopover();
    }
  }

  function updateBadges() {
    var loansBadge = document.getElementById('sidebar-loans-badge');
    var resBadge = document.getElementById('sidebar-reservations-badge');
    var historyBadge = document.getElementById('sidebar-history-badge');
    var bagBadge = document.getElementById('bag-count-badge');
    var notifBadge = document.getElementById('notif-count-badge');
    var notifBtn = document.getElementById('btn-notifications');

    if (loansBadge) loansBadge.textContent = String(state.loans.length);
    if (resBadge) resBadge.textContent = String(state.reservations.length);
    if (historyBadge) historyBadge.textContent = String(state.activityLog.length);
    if (bagBadge) bagBadge.textContent = String(getBagTotalUnits());

    var unreadCount = getUnreadNotificationCount();
    if (notifBadge) {
      notifBadge.textContent = String(unreadCount);
      notifBadge.hidden = unreadCount === 0;
    }
    if (notifBtn) {
      notifBtn.classList.toggle('has-unread', unreadCount > 0);
    }

    var levelBadge = document.getElementById('sidebar-user-level');
    if (levelBadge) {
      var trust = computeTrustProfile();
      levelBadge.innerHTML = getTrustLevelIcon(trust.level.level) + '<span>Nivel ' + trust.level.level + '</span>';
      levelBadge.style.background = trust.level.accent;
      levelBadge.style.color = '#FFFFFF';
      levelBadge.title = 'Nivel ' + trust.level.level + ' · ' + trust.level.name;
    }
  }

  function syncHeaderControls() {
    var searchInput = document.getElementById('global-search');
    var clearBtn = document.getElementById('clear-search');
    var availBtn = document.getElementById('filter-available');
    var newBtn = document.getElementById('filter-new');

    if (searchInput && searchInput.value !== state.searchQuery) {
      searchInput.value = state.searchQuery;
    }
    if (clearBtn) {
      clearBtn.classList.toggle('is-visible', state.searchQuery.length > 0);
    }
    if (availBtn) {
      availBtn.classList.toggle('is-active', state.onlyAvailable);
      availBtn.setAttribute('aria-pressed', String(state.onlyAvailable));
    }
    if (newBtn) {
      newBtn.classList.toggle('is-active', state.onlyNew);
      newBtn.setAttribute('aria-pressed', String(state.onlyNew));
    }
  }

  /* ------------------------------------------------------------------------
     Navegación de vistas
     ------------------------------------------------------------------------ */

  function setView(viewName, options) {
    var opts = options || {};
    closeNotificationsPopover();
    if (viewName !== 'detail') {
      state.previousCatalogView = viewName === 'catalog' ? 'catalog' : 'dashboard';
      state.detailNotice = null;
    }
    state.currentView = viewName;

    var isDetail = viewName === 'detail';
    if (isDetail) {
      window.scrollTo(0, 0);
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
    }

    var panels = document.querySelectorAll('.view-panel');
    for (var i = 0; i < panels.length; i++) {
      panels[i].classList.remove('is-active');
    }
    var target = document.getElementById('view-' + viewName);
    if (target) target.classList.add('is-active');

    var navHighlight = viewName === 'detail' ? state.previousCatalogView : viewName;
    var navItems = document.querySelectorAll('.nav-item[data-view]');
    for (var j = 0; j < navItems.length; j++) {
      navItems[j].classList.toggle('is-active', navItems[j].getAttribute('data-view') === navHighlight);
    }

    // Cerrar sidebar móvil
    var sidebar = document.getElementById('sidebar');
    if (sidebar) sidebar.classList.remove('is-open');

    saveState();
    if (!opts.skipHash) {
      syncHashFromState();
    }

    renderCurrentView(opts.pulseStock);
    if (isDetail) {
      window.scrollTo(0, 0);
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
    } else if (!opts.preserveScroll) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  function openBookDetail(bookId) {
    var book = getBookById(bookId);
    if (!book) return;
    if (state.currentView === 'catalog' || state.currentView === 'dashboard') {
      state.previousCatalogView = state.currentView;
    }
    state.selectedBookId = bookId;
    state.detailNotice = null;
    setView('detail');
    var scrollPane = document.querySelector('#view-detail .detail-scroll-pane');
    if (scrollPane) scrollPane.scrollTop = 0;
  }

  function renderCurrentView(pulseStock) {
    updateBadges();
    if (state.currentView === 'dashboard') {
      renderDashboardShelf(true);
      renderFeaturedSection();
      renderDashboardCatalog();
      renderWidgets();
    } else if (state.currentView === 'catalog') {
      renderCatalogView();
    } else if (state.currentView === 'loans') {
      renderLoansView();
    } else if (state.currentView === 'reservations') {
      renderReservationsView();
    } else if (state.currentView === 'history') {
      renderHistoryView();
    } else if (state.currentView === 'profile') {
      renderProfileView();
    } else if (state.currentView === 'detail') {
      renderDetailView(pulseStock);
    }
    renderBagDrawer();
  }

  function renderAll() {
    updateBadges();
    renderDashboardShelf(true);
    renderFeaturedSection();
    renderDashboardCatalog();
    renderWidgets();
    renderCatalogView();
    renderLoansView();
    renderReservationsView();
    renderHistoryView();
    renderProfileView();
    if (state.selectedBookId) renderDetailView(false);
    renderBagDrawer();
    renderNotificationsPopover();
  }

  /* ------------------------------------------------------------------------
     Acciones de negocio: Préstamos, Reservas, Renovación y Devolución
     ------------------------------------------------------------------------ */

  function createLoanForBook(book, modality, termDays, keepInBag, options) {
    if (!book || book.availableStock <= 0) return null;

    book.availableStock -= 1;

    if (!keepInBag) {
      for (var bi = state.bag.length - 1; bi >= 0; bi--) {
        if (state.bag[bi].bookId === book.id) {
          if (book.availableStock <= 0) {
            state.bag.splice(bi, 1);
          } else if (state.bag[bi].qty > book.availableStock) {
            state.bag[bi].qty = book.availableStock;
          }
        }
      }
    }

    var shortBranch = book.branch.split('(')[0].trim();
    var loan = {
      loanId: 'loan-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
      bookId: book.id,
      modality: modality,
      modalityLabel: modality === 'digital' ? 'Digital' : 'Retiro en ' + shortBranch,
      daysRemaining: Number(termDays),
      termDays: Number(termDays),
      renewed: false,
      status: (options && options.status) || 'active',
      createdAt: formatTodayShort(),
      theme: LOAN_THEMES[state.loans.length % LOAN_THEMES.length]
    };

    state.loans.unshift(loan);
    return loan;
  }

  function handleBorrowAction(bookId, fromDetail) {
    if (fromDetail) {
      state.bagModality = state.detailModality;
      state.bagTerm = state.detailTerm;
    }
    addBookToBag(bookId, { openDrawer: true });
  }

  function handleRenewLoan(loanId) {
    for (var i = 0; i < state.loans.length; i++) {
      if (state.loans[i].loanId === loanId) {
        if (state.loans[i].renewed) return;
        state.loans[i].daysRemaining += 7;
        state.loans[i].renewed = true;
        var book = getBookById(state.loans[i].bookId);
        if (book) {
          logActivity({
            type: 'renew',
            bookId: book.id,
            title: book.title,
            author: book.author,
            modality: state.loans[i].modalityLabel + ' · +7 días',
            pointsDelta: 0,
            coverTheme: book.coverTheme
          });
        }
        saveState();
        renderAll();
        showToast('Plazo extendido +7 días para "' + (book ? book.title : 'el libro') + '".');
        return;
      }
    }
  }

  function handleReturnLoan(loanId) {
    for (var i = 0; i < state.loans.length; i++) {
      if (state.loans[i].loanId === loanId) {
        var prevLevel = computeTrustProfile().level;
        var loan = state.loans.splice(i, 1)[0];
        var book = getBookById(loan.bookId);
        if (book) {
          book.availableStock = Math.min(book.totalStock, book.availableStock + 1);
          state.history.unshift({
            title: book.title,
            author: book.author,
            returnedAt: formatTodayShort(),
            modality: loan.modalityLabel
          });
          logActivity({
            type: 'return',
            bookId: book.id,
            title: book.title,
            author: book.author,
            modality: loan.modalityLabel,
            pointsDelta: 35,
            coverTheme: book.coverTheme
          });
          showToast('Devolución registrada (+35 pts de confianza): "' + book.title + '" volvió al stock.');
          if (book.availableStock > 0) {
            for (var ri = 0; ri < state.reservations.length; ri++) {
              if (state.reservations[ri].bookId === book.id) {
                notifyReservationAvailable(book, state.reservations[ri].reservationId);
                break;
              }
            }
          }
        }
        saveState();
        renderAll();
        var newLevel = computeTrustProfile().level;
        if (newLevel.level > prevLevel.level) {
          showToast('¡Subiste a Nivel ' + newLevel.level + ' · ' + newLevel.name + '!');
        }
        return;
      }
    }
  }

  function handleCancelLoan(loanId) {
    for (var i = 0; i < state.loans.length; i++) {
      if (state.loans[i].loanId === loanId) {
        var loan = state.loans.splice(i, 1)[0];
        var book = getBookById(loan.bookId);
        if (book) {
          book.availableStock = Math.min(book.totalStock, book.availableStock + 1);
        }

        var updatedLog = false;
        for (var ai = 0; ai < state.activityLog.length; ai++) {
          var entry = state.activityLog[ai];
          if (entry.refId === loanId && entry.status === 'pending') {
            entry.status = 'cancelled';
            entry.type = 'cancel';
            entry.pointsDelta = 0;
            entry.modality = loan.modalityLabel + ' · Solicitud cancelada';
            updatedLog = true;
            break;
          }
        }
        if (!updatedLog && book) {
          logActivity({
            type: 'cancel',
            bookId: book.id,
            title: book.title,
            author: book.author,
            modality: loan.modalityLabel + ' · Solicitud cancelada',
            pointsDelta: 0,
            coverTheme: book.coverTheme
          });
        }

        if (book && book.availableStock > 0) {
          for (var ri = 0; ri < state.reservations.length; ri++) {
            if (state.reservations[ri].bookId === book.id) {
              notifyReservationAvailable(book, state.reservations[ri].reservationId);
              break;
            }
          }
        }

        saveState();
        renderAll();
        showToast('Solicitud de préstamo cancelada.');
        return;
      }
    }
  }

  function handleCancelReservation(resId) {
    var removedRes = null;
    for (var i = 0; i < state.reservations.length; i++) {
      if (state.reservations[i].reservationId === resId) {
        removedRes = state.reservations[i];
        break;
      }
    }
    state.reservations = state.reservations.filter(function (r) {
      return r.reservationId !== resId;
    });
    if (removedRes) {
      var updatedLog = false;
      for (var ai = 0; ai < state.activityLog.length; ai++) {
        var entry = state.activityLog[ai];
        if (entry.refId === resId && entry.status === 'pending') {
          entry.status = 'cancelled';
          entry.type = 'cancel';
          entry.pointsDelta = 0;
          entry.modality = 'Solicitud de reserva cancelada';
          updatedLog = true;
          break;
        }
      }
      if (!updatedLog) {
        var resBook = getBookById(removedRes.bookId);
        if (resBook) {
          logActivity({
            type: 'cancel',
            bookId: resBook.id,
            title: resBook.title,
            author: resBook.author,
            modality: 'Lista de espera cancelada',
            pointsDelta: 0,
            coverTheme: resBook.coverTheme
          });
        }
      }
    }
    saveState();
    renderAll();
    showToast('Solicitud de reserva cancelada.');
  }

  function addBookToBag(bookId, options) {
    var opts = options || {};
    var book = getBookById(bookId);
    if (!book) return;

    var type = book.availableStock > 0 ? 'loan' : 'reserve';
    if (type === 'reserve') {
      var alreadyReserved = state.reservations.some(function (r) { return r.bookId === book.id; });
      if (alreadyReserved) {
        showToast('Ya estás en la lista de reserva para "' + book.title + '".', 'amber');
        return;
      }
    }

    var existing = findBagItem(bookId);
    if (existing) {
      if (opts.openDrawer) {
        openBagDrawer();
      } else {
        removeBagBook(bookId);
      }
      return;
    }

    var quota = getUserQuotaInfo();
    if (type === 'reserve') {
      if (quota.activeReservations + quota.bagReserveUnits + 1 > quota.maxReservations) {
        state.bagConfirmation = null;
        state.bagNotice = {
          kind: 'limit-reserve',
          bookTitle: book.title
        };
        openBagDrawer();
        return;
      }
    } else if (quota.activeLoans + quota.bagLoanUnits + 1 > quota.maxLoans) {
      state.bagConfirmation = null;
      state.bagNotice = {
        kind: 'limit-loan',
        bookTitle: book.title
      };
      openBagDrawer();
      return;
    }

    state.bagConfirmation = null;
    state.bagNotice = null;
    state.bag.push({ bookId: bookId, type: type, qty: 1 });
    saveState();
    updateBadges();
    triggerBagAttention('+1');
    renderCurrentView();
    renderBagDrawer();

    if (type === 'reserve') {
      showToast('Agregaste "' + book.title + '" a la bolsa (Lista de reserva).', 'amber');
    } else {
      showToast('Agregaste "' + book.title + '" a la bolsa (Préstamo).');
    }

    if (opts.openDrawer) {
      openBagDrawer();
    }
  }

  function toggleBagBook(bookId) {
    addBookToBag(bookId, { openDrawer: false });
  }

  function changeBagQty(bookId, delta) {
    var book = getBookById(bookId);
    var item = findBagItem(bookId);
    if (!book || !item) return;

    if (delta > 0) {
      if (item.type === 'reserve' || book.availableStock <= 0) {
        showToast('Las reservas en lista de espera admiten 1 cupo por socio.', 'amber');
        return;
      }
      if (item.qty >= book.availableStock) {
        showToast('Alcanzaste el máximo de ejemplares disponibles para "' + book.title + '".', 'amber');
        return;
      }
      var quota = getUserQuotaInfo();
      if (quota.activeLoans + quota.bagLoanUnits + 1 > quota.maxLoans) {
        state.bagConfirmation = null;
        state.bagNotice = {
          kind: 'limit-loan',
          bookTitle: book.title
        };
        renderBagDrawer();
        return;
      }
      item.qty += 1;
    } else if (delta < 0) {
      state.bagNotice = null;
      item.qty -= 1;
      if (item.qty <= 0) {
        removeBagBook(bookId);
        return;
      }
    }

    saveState();
    updateBadges();
    if (delta > 0) {
      triggerBagAttention('+1');
    }
    renderBagDrawer();
    renderCurrentView();
  }

  function removeBagBook(bookId) {
    var book = getBookById(bookId);
    state.bagNotice = null;
    state.bag = state.bag.filter(function (entry) { return entry.bookId !== bookId; });
    saveState();
    updateBadges();
    renderBagDrawer();
    renderCurrentView();
    if (book) {
      showToast('Quitaste "' + book.title + '" de tu bolsa.');
    }
  }

  function clearBag() {
    if (state.bag.length === 0) return;
    state.bagNotice = null;
    state.bag = [];
    saveState();
    updateBadges();
    renderBagDrawer();
    renderCurrentView();
    showToast('Vaciaste tu bolsa.');
  }

  function confirmBagLoans() {
    if (state.bag.length === 0) return;
    var quota = getUserQuotaInfo();
    if (quota.activeLoans + quota.bagLoanUnits > quota.maxLoans) {
      state.bagConfirmation = null;
      state.bagNotice = {
        kind: 'limit-loan',
        bookTitle: null
      };
      renderBagDrawer();
      return;
    }
    if (quota.activeReservations + quota.bagReserveUnits > quota.maxReservations) {
      state.bagConfirmation = null;
      state.bagNotice = {
        kind: 'limit-reserve',
        bookTitle: null
      };
      renderBagDrawer();
      return;
    }
    var prevLevel = computeTrustProfile().level;
    var loanCount = 0;
    var reserveCount = 0;
    var lastBookId = null;
    var confirmedItems = [];
    var items = state.bag.slice();

    items.forEach(function (entry) {
      var book = getBookById(entry.bookId);
      if (!book) return;
      lastBookId = book.id;

      if (entry.type === 'loan' && book.availableStock > 0) {
        var units = Math.min(Number(entry.qty || 1), book.availableStock);
        var createdCountForEntry = 0;
        for (var u = 0; u < units; u++) {
          var createdLoan = createLoanForBook(book, state.bagModality, state.bagTerm, true, { status: 'pending' });
          if (createdLoan) {
            loanCount += 1;
            createdCountForEntry += 1;
            logActivity({
              type: 'loan',
              bookId: book.id,
              title: book.title,
              author: book.author,
              modality: createdLoan.modalityLabel + ' · ' + state.bagTerm + ' días',
              pointsDelta: 15,
              coverTheme: book.coverTheme,
              status: 'pending',
              refId: createdLoan.loanId
            });
          }
        }
        if (createdCountForEntry > 0) {
          confirmedItems.push({
            title: book.title,
            author: book.author,
            type: 'loan',
            qty: createdCountForEntry
          });
        }
      } else {
        var already = state.reservations.some(function (r) { return r.bookId === book.id; });
        if (!already) {
          var resId = 'res-' + Date.now() + '-' + Math.floor(Math.random() * 1000);
          state.reservations.unshift({
            reservationId: resId,
            bookId: book.id,
            queuePosition: 1,
            createdAt: formatTodayShort(),
            status: 'pending'
          });
          reserveCount += 1;
          logActivity({
            type: 'reserve',
            bookId: book.id,
            title: book.title,
            author: book.author,
            modality: 'Lista de espera · Puesto #1',
            pointsDelta: 0,
            coverTheme: book.coverTheme,
            status: 'pending',
            refId: resId
          });
          confirmedItems.push({
            title: book.title,
            author: book.author,
            type: 'reserve',
            qty: 1
          });
        }
      }
    });

    state.bag = [];
    if (loanCount + reserveCount > 0) {
      state.bagConfirmation = {
        loanCount: loanCount,
        reserveCount: reserveCount,
        items: confirmedItems
      };
    }

    if (state.currentView === 'detail' && state.selectedBookId === lastBookId) {
      var selBook = getBookById(state.selectedBookId);
      if (selBook) {
        state.detailNotice = loanCount > 0
          ? { type: 'loan', message: 'Préstamo confirmado desde tu bolsa. Stock actualizado en tiempo real.' }
          : { type: 'reserve', message: 'Reserva confirmada en lista de espera desde tu bolsa.' };
      }
    }

    saveState();
    renderAll();
    if (state.currentView === 'detail' && loanCount > 0) {
      renderDetailView(true);
    }

    var msgs = [];
    if (loanCount > 0) msgs.push(loanCount + (loanCount === 1 ? ' préstamo' : ' préstamos'));
    if (reserveCount > 0) msgs.push(reserveCount + (reserveCount === 1 ? ' reserva' : ' reservas'));
    if (msgs.length > 0) {
      showToast('Confirmaste ' + msgs.join(' y ') + '.', reserveCount > 0 && loanCount === 0 ? 'amber' : undefined);
    }
    var newLevel = computeTrustProfile().level;
    if (loanCount > 0 && newLevel.level > prevLevel.level) {
      showToast('¡Subiste a Nivel ' + newLevel.level + ' · ' + newLevel.name + '!');
    }
  }

  /* ------------------------------------------------------------------------
     Drawer, Modals y Toasts
     ------------------------------------------------------------------------ */

  function openBagDrawer() {
    closeNotificationsPopover();
    renderBagDrawer();
    document.getElementById('bag-drawer').classList.add('is-open');
    document.getElementById('bag-drawer').setAttribute('aria-hidden', 'false');
    document.getElementById('drawer-backdrop').classList.add('is-open');
  }

  function closeBagDrawer() {
    state.bagConfirmation = null;
    state.bagNotice = null;
    document.getElementById('bag-drawer').classList.remove('is-open');
    document.getElementById('bag-drawer').setAttribute('aria-hidden', 'true');
    document.getElementById('drawer-backdrop').classList.remove('is-open');
  }

  function openConfirmModal(opts) {
    var modal = document.getElementById('confirm-modal');
    if (!modal) return;
    var kickerEl = document.getElementById('confirm-modal-kicker');
    var titleEl = document.getElementById('confirm-modal-title');
    var msgEl = document.getElementById('confirm-modal-message');
    var cancelBtn = document.getElementById('btn-cancel-confirm-modal');
    var acceptBtn = document.getElementById('btn-accept-confirm-modal');

    if (kickerEl) kickerEl.textContent = (opts && opts.kicker) || 'Confirmar acción';
    if (titleEl) titleEl.textContent = (opts && opts.title) || '¿Deseás continuar?';
    if (msgEl) msgEl.textContent = (opts && opts.message) || '';
    if (cancelBtn) cancelBtn.textContent = (opts && opts.cancelLabel) || 'Volver';
    if (acceptBtn) {
      acceptBtn.textContent = (opts && opts.confirmLabel) || 'Confirmar';
      acceptBtn.className = (opts && opts.tone === 'danger') ? 'btn-danger' : 'btn-primary';
    }

    pendingConfirmCallback = (opts && typeof opts.onConfirm === 'function') ? opts.onConfirm : null;
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
  }

  function closeConfirmModal() {
    pendingConfirmCallback = null;
    var modal = document.getElementById('confirm-modal');
    if (!modal) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
  }

  function requestReturnLoan(loanId, fromLimitDrawer) {
    var bookTitle = 'este ejemplar';
    for (var i = 0; i < state.loans.length; i++) {
      if (state.loans[i].loanId === loanId) {
        var book = getBookById(state.loans[i].bookId);
        if (book) bookTitle = '"' + book.title + '"';
        break;
      }
    }
    openConfirmModal({
      kicker: 'Devolución de préstamo',
      title: '¿Deseás devolver este ejemplar?',
      message: 'Vas a registrar la devolución de ' + bookTitle + '. El libro volverá al stock disponible y sumarás +35 pts de confianza.',
      cancelLabel: 'Cancelar',
      confirmLabel: 'Sí, devolver',
      tone: 'primary',
      onConfirm: function () {
        if (fromLimitDrawer && state.bagNotice) state.bagNotice.animate = false;
        handleReturnLoan(loanId);
      }
    });
  }

  function requestCancelLoan(loanId, fromLimitDrawer) {
    var bookTitle = 'este ejemplar';
    for (var i = 0; i < state.loans.length; i++) {
      if (state.loans[i].loanId === loanId) {
        var book = getBookById(state.loans[i].bookId);
        if (book) bookTitle = '"' + book.title + '"';
        break;
      }
    }
    openConfirmModal({
      kicker: 'Solicitud en curso',
      title: '¿Deseás cancelar esta solicitud?',
      message: 'Se anulará tu solicitud de préstamo para ' + bookTitle + ' y el ejemplar volverá a quedar disponible en el catálogo.',
      cancelLabel: 'Volver',
      confirmLabel: 'Sí, cancelar solicitud',
      tone: 'danger',
      onConfirm: function () {
        if (fromLimitDrawer && state.bagNotice) state.bagNotice.animate = false;
        handleCancelLoan(loanId);
      }
    });
  }

  function requestCancelReservation(resId, fromLimitDrawer) {
    var bookTitle = 'este ejemplar';
    for (var i = 0; i < state.reservations.length; i++) {
      if (state.reservations[i].reservationId === resId) {
        var book = getBookById(state.reservations[i].bookId);
        if (book) bookTitle = '"' + book.title + '"';
        break;
      }
    }
    openConfirmModal({
      kicker: 'Lista de espera',
      title: '¿Deseás cancelar esta reserva?',
      message: 'Vas a salir de la lista de espera para ' + bookTitle + ' y perderás tu puesto actual.',
      cancelLabel: 'Volver',
      confirmLabel: 'Sí, cancelar reserva',
      tone: 'danger',
      onConfirm: function () {
        if (fromLimitDrawer && state.bagNotice) state.bagNotice.animate = false;
        handleCancelReservation(resId);
      }
    });
  }

  function requestClearBag() {
    if (state.bag.length === 0) return;
    var totalUnits = getBagTotalUnits();
    openConfirmModal({
      kicker: 'Bolsa de préstamo',
      title: '¿Deseás vaciar tu bolsa?',
      message: 'Se quitarán los ' + totalUnits + (totalUnits === 1 ? ' ejemplar' : ' ejemplares') + ' que tenés seleccionados para confirmar.',
      cancelLabel: 'Volver',
      confirmLabel: 'Sí, vaciar bolsa',
      tone: 'danger',
      onConfirm: function () {
        clearBag();
      }
    });
  }

  function requestResetDemoData() {
    openConfirmModal({
      kicker: 'Restauración del sistema',
      title: '¿Deseás restaurar los datos de demostración?',
      message: 'Se restablecerán los préstamos, reservas, historial y puntos al estado inicial de prueba. Esta acción no se puede deshacer.',
      cancelLabel: 'Cancelar',
      confirmLabel: 'Sí, restaurar',
      tone: 'danger',
      onConfirm: function () {
        resetDemoData();
      }
    });
  }

  function triggerBagAttention(label) {
    var btn = document.getElementById('btn-open-bag');
    if (!btn) return;

    var oldFloat = btn.querySelector('.bag-btn__float');
    if (oldFloat && oldFloat.parentElement) {
      oldFloat.parentElement.removeChild(oldFloat);
    }

    var floatChip = document.createElement('span');
    floatChip.className = 'bag-btn__float';
    floatChip.setAttribute('aria-hidden', 'true');
    floatChip.textContent = label || '+1';
    btn.appendChild(floatChip);

    window.setTimeout(function () {
      if (floatChip.parentElement) {
        floatChip.parentElement.removeChild(floatChip);
      }
    }, 1300);
  }

  function showToast() {}

  /* ------------------------------------------------------------------------
     Eventos
     ------------------------------------------------------------------------ */

  function bindEvents() {
    // Buscador principal del header (solo al enviar con Enter o botón lupa)
    var headerSearchForm = document.getElementById('header-search-form');
    var searchInput = document.getElementById('global-search');
    var clearSearchBtn = document.getElementById('clear-search');

    if (headerSearchForm && searchInput) {
      headerSearchForm.addEventListener('submit', function (e) {
        e.preventDefault();
        state.searchQuery = searchInput.value.trim();
        state.dashboardPage = 1;
        state.catalogPage = 1;
        syncHeaderControls();
        if (state.searchQuery.length > 0 && state.currentView !== 'catalog') {
          setView('catalog', { preserveScroll: true });
          window.scrollTo(0, 0);
        } else {
          renderCurrentView();
        }
      });

      searchInput.addEventListener('input', function () {
        if (clearSearchBtn) {
          clearSearchBtn.classList.toggle('is-visible', searchInput.value.length > 0 || state.searchQuery.length > 0);
        }
      });
    }

    if (clearSearchBtn) {
      clearSearchBtn.addEventListener('click', function () {
        if (searchInput) searchInput.value = '';
        state.searchQuery = '';
        state.dashboardPage = 1;
        state.catalogPage = 1;
        syncHeaderControls();
        renderCurrentView();
        if (searchInput) searchInput.focus();
      });
    }

    // Filtros rápidos del header
    var availPill = document.getElementById('filter-available');
    var newPill = document.getElementById('filter-new');

    if (availPill) {
      availPill.addEventListener('click', function () {
        state.onlyAvailable = !state.onlyAvailable;
        state.dashboardPage = 1;
        state.catalogPage = 1;
        syncHeaderControls();
        if (state.currentView !== 'dashboard' && state.currentView !== 'catalog') {
          setView('dashboard');
        } else {
          renderCurrentView();
        }
      });
    }

    if (newPill) {
      newPill.addEventListener('click', function () {
        state.onlyNew = !state.onlyNew;
        state.dashboardPage = 1;
        state.catalogPage = 1;
        syncHeaderControls();
        if (state.currentView !== 'dashboard' && state.currentView !== 'catalog') {
          setView('dashboard');
        } else {
          renderCurrentView();
        }
      });
    }

    // Botón marca -> Inicio
    var brandBtn = document.getElementById('btn-brand-home');
    if (brandBtn) {
      brandBtn.addEventListener('click', function () {
        setView('dashboard');
      });
    }

    // Ver todos los préstamos
    var seeAllLoans = document.getElementById('btn-see-all-loans');
    if (seeAllLoans) {
      seeAllLoans.addEventListener('click', function () {
        setView('loans');
      });
    }

    // Controles de catálogo completo
    var modSelect = document.getElementById('catalog-modality-filter');
    var sortSelect = document.getElementById('catalog-sort');
    if (modSelect) {
      modSelect.addEventListener('change', function (e) {
        state.catalogModality = e.target.value;
        state.catalogPage = 1;
        renderCatalogView();
      });
    }
    if (sortSelect) {
      sortSelect.addEventListener('change', function (e) {
        state.catalogSort = e.target.value;
        state.catalogPage = 1;
        renderCatalogView();
      });
    }

    // Buscador dedicado de la Estantería (solo con botón lupa o Enter)
    var shelfSearchForm = document.getElementById('shelf-search-form');
    var shelfSearchInput = document.getElementById('shelf-search-input');
    var shelfSearchClear = document.getElementById('shelf-search-clear');

    if (shelfSearchForm && shelfSearchInput) {
      shelfSearchForm.addEventListener('submit', function (e) {
        e.preventDefault();
        state.shelfSearchQuery = shelfSearchInput.value.trim();
        state.shelfPage = 1;
        state.shelfSelectedBookId = null;
        renderDashboardShelf(false, true);
      });

      shelfSearchInput.addEventListener('input', function () {
        if (shelfSearchClear) {
          shelfSearchClear.hidden = !shelfSearchInput.value.trim() && !state.shelfSearchQuery;
        }
      });
    }

    if (shelfSearchClear && shelfSearchInput) {
      shelfSearchClear.addEventListener('click', function () {
        shelfSearchInput.value = '';
        state.shelfSearchQuery = '';
        state.shelfPage = 1;
        state.shelfSelectedBookId = null;
        renderDashboardShelf(false);
      });
    }

    // Carrusel de Destacados
    var featuredTrack = document.getElementById('featured-books-grid');
    var featuredCarousel = featuredTrack ? featuredTrack.closest('.featured-carousel') : null;
    var featuredPrev = document.getElementById('featured-prev-btn');
    var featuredNext = document.getElementById('featured-next-btn');

    if (featuredTrack) {
      var wheelTarget = 0;
      var wheelRaf = null;

      var stepWheelScroll = function () {
        var maxScroll = Math.max(0, featuredTrack.scrollWidth - featuredTrack.clientWidth);
        wheelTarget = Math.max(0, Math.min(maxScroll, wheelTarget));
        var diff = wheelTarget - featuredTrack.scrollLeft;

        if (Math.abs(diff) <= 0.8) {
          featuredTrack.scrollLeft = wheelTarget;
          featuredTrack.style.scrollBehavior = '';
          wheelRaf = null;
          return;
        }

        featuredTrack.scrollLeft += diff * 0.22;
        wheelRaf = window.requestAnimationFrame(stepWheelScroll);
      };

      var cancelWheelScroll = function () {
        if (wheelRaf) {
          window.cancelAnimationFrame(wheelRaf);
          wheelRaf = null;
          featuredTrack.style.scrollBehavior = '';
        }
      };

      if (featuredCarousel) {
        featuredCarousel.addEventListener('wheel', function (e) {
          var maxScroll = Math.max(0, featuredTrack.scrollWidth - featuredTrack.clientWidth);
          if (maxScroll <= 0) return;

          var rawDelta = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
          if (!rawDelta) return;

          var multiplier = 1;
          if (e.deltaMode === 1) multiplier = 32;
          else if (e.deltaMode === 2) multiplier = featuredTrack.clientWidth;
          var delta = rawDelta * multiplier;

          var currentRef = wheelRaf ? wheelTarget : featuredTrack.scrollLeft;
          var canScrollRight = delta > 0 && currentRef < maxScroll - 0.5;
          var canScrollLeft = delta < 0 && currentRef > 0.5;
          e.preventDefault();
          if (!canScrollRight && !canScrollLeft) return;

          if (!wheelRaf) {
            wheelTarget = featuredTrack.scrollLeft;
          }
          wheelTarget = Math.max(0, Math.min(maxScroll, wheelTarget + delta * 1.15));
          featuredTrack.style.scrollBehavior = 'auto';
          if (!wheelRaf) {
            wheelRaf = window.requestAnimationFrame(stepWheelScroll);
          }
        }, { passive: false });
      }

      featuredTrack.addEventListener('scroll', updateCarouselArrows, { passive: true });
      window.addEventListener('resize', updateCarouselArrows);
    }

    window.addEventListener('resize', function () {
      updateBookshelfArrows();
      if (state.currentView === 'dashboard' && getDashboardPageSize() !== lastDashboardPageSize) {
        renderDashboardCatalog();
      } else if (state.currentView === 'history' && getHistoryPageSize() !== lastHistoryPageSize) {
        renderHistoryView();
      }
    });
    if (featuredPrev && featuredTrack) {
      featuredPrev.addEventListener('click', function () {
        if (typeof cancelWheelScroll === 'function') cancelWheelScroll();
        var card = featuredTrack.querySelector('.featured-card');
        var step = card ? card.offsetWidth + 24 : 440;
        featuredTrack.scrollBy({ left: -step, behavior: 'smooth' });
      });
    }
    if (featuredNext && featuredTrack) {
      featuredNext.addEventListener('click', function () {
        if (typeof cancelWheelScroll === 'function') cancelWheelScroll();
        var card = featuredTrack.querySelector('.featured-card');
        var step = card ? card.offsetWidth + 24 : 440;
        featuredTrack.scrollBy({ left: step, behavior: 'smooth' });
      });
    }

    // Notificaciones de reservas disponibles
    var notifBtn = document.getElementById('btn-notifications');
    if (notifBtn) {
      notifBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        toggleNotificationsPopover();
      });
    }
    var markReadBtn = document.getElementById('btn-mark-notifs-read');
    if (markReadBtn) {
      markReadBtn.addEventListener('click', function () {
        state.notifications.forEach(function (n) { n.read = true; });
        saveState();
        updateBadges();
        renderNotificationsPopover();
      });
    }

    // Bolsa de préstamo drawer
    document.getElementById('btn-open-bag').addEventListener('click', openBagDrawer);
    document.getElementById('btn-close-bag').addEventListener('click', closeBagDrawer);
    document.getElementById('drawer-backdrop').addEventListener('click', closeBagDrawer);

    // Menú móvil
    var mobileMenuBtn = document.getElementById('btn-mobile-menu');
    if (mobileMenuBtn) {
      mobileMenuBtn.addEventListener('click', function () {
        document.getElementById('sidebar').classList.toggle('is-open');
      });
    }

    // Modal de cierre de sesión
    var logoutModal = document.getElementById('logout-modal');
    function closeLogoutModal() {
      logoutModal.classList.remove('is-open');
      logoutModal.setAttribute('aria-hidden', 'true');
    }
    document.getElementById('btn-logout').addEventListener('click', function () {
      logoutModal.classList.add('is-open');
      logoutModal.setAttribute('aria-hidden', 'false');
    });
    document.getElementById('btn-close-logout').addEventListener('click', closeLogoutModal);
    document.getElementById('btn-cancel-logout').addEventListener('click', closeLogoutModal);
    document.getElementById('btn-confirm-logout').addEventListener('click', function () {
      closeLogoutModal();
      showToast('Sesión cerrada en modo demostración. ¡Hasta pronto, Lucas!');
    });
    logoutModal.addEventListener('click', function (e) {
      if (e.target === logoutModal) closeLogoutModal();
    });

    // Modal de confirmación de acciones
    var confirmModal = document.getElementById('confirm-modal');
    if (confirmModal) {
      document.getElementById('btn-close-confirm-modal').addEventListener('click', closeConfirmModal);
      document.getElementById('btn-cancel-confirm-modal').addEventListener('click', closeConfirmModal);
      document.getElementById('btn-accept-confirm-modal').addEventListener('click', function () {
        var cb = pendingConfirmCallback;
        closeConfirmModal();
        if (cb) cb();
      });
      confirmModal.addEventListener('click', function (e) {
        if (e.target === confirmModal) closeConfirmModal();
      });
    }

    // Delegación global de clics
    document.addEventListener('click', function (e) {
      var target = e.target;

      // 1. Navegación lateral o botones data-nav-go
      var navBtn = target.closest('.nav-item[data-view]');
      if (navBtn) {
        setView(navBtn.getAttribute('data-view'));
        return;
      }

      var navGo = target.closest('[data-nav-go]');
      if (navGo) {
        setView(navGo.getAttribute('data-nav-go'));
        return;
      }

      // 2. Toggle y controles - / + de bolsa
      var bagToggle = target.closest('[data-toggle-bag]');
      if (bagToggle) {
        e.stopPropagation();
        toggleBagBook(bagToggle.getAttribute('data-toggle-bag'));
        return;
      }

      var bagInc = target.closest('[data-bag-inc]');
      if (bagInc) {
        changeBagQty(bagInc.getAttribute('data-bag-inc'), 1);
        return;
      }

      var bagDec = target.closest('[data-bag-dec]');
      if (bagDec) {
        changeBagQty(bagDec.getAttribute('data-bag-dec'), -1);
        return;
      }

      var bagRemove = target.closest('[data-bag-remove]');
      if (bagRemove) {
        removeBagBook(bagRemove.getAttribute('data-bag-remove'));
        return;
      }

      if (target.closest('#btn-clear-bag')) {
        requestClearBag();
        return;
      }

      // 2b. Estantería interactiva en Inicio
      var shelfToggleBtn = target.closest('[data-shelf-toggle]');
      if (shelfToggleBtn) {
        toggleShelfBook(shelfToggleBtn.getAttribute('data-shelf-toggle'));
        return;
      }

      if (target.closest('[data-shelf-close]')) {
        toggleShelfBook(null);
        return;
      }

      if (target.closest('[data-clear-shelf-search]')) {
        var sInput = document.getElementById('shelf-search-input');
        if (sInput) sInput.value = '';
        state.shelfSearchQuery = '';
        state.shelfPage = 1;
        state.shelfSelectedBookId = null;
        renderDashboardShelf(false);
        return;
      }

      var shelfPageBtn = target.closest('[data-shelf-page]');
      if (shelfPageBtn && !shelfPageBtn.disabled) {
        var nextShelfPage = Number(shelfPageBtn.getAttribute('data-shelf-page'));
        if (nextShelfPage && nextShelfPage !== state.shelfPage) {
          state.shelfPage = nextShelfPage;
          state.shelfSelectedBookId = null;
          renderDashboardShelf(false);
        }
        return;
      }

      // 3. Abrir ficha del libro (Vista 2)
      var openBookEl = target.closest('[data-open-book]');
      if (openBookEl) {
        if (openBookEl.closest('#bag-drawer')) {
          closeBagDrawer();
        }
        openBookDetail(openBookEl.getAttribute('data-open-book'));
        return;
      }

      // 4. Categorías y paginación en Inicio
      var pageBtn = target.closest('[data-dashboard-page]');
      if (pageBtn && !pageBtn.disabled) {
        var nextPage = Number(pageBtn.getAttribute('data-dashboard-page'));
        if (nextPage && nextPage !== state.dashboardPage) {
          state.dashboardPage = nextPage;
          renderDashboardCatalog();
          var catSec = document.querySelector('#view-dashboard .catalog-section');
          if (catSec) {
            var headerEl = document.querySelector('.top-header');
            var headerOffset = headerEl ? headerEl.offsetHeight + 16 : 88;
            var sectionTop = catSec.getBoundingClientRect().top + window.pageYOffset - headerOffset;
            window.scrollTo({ top: Math.max(0, sectionTop), behavior: 'smooth' });
          }
        }
        return;
      }

      var catPageBtn = target.closest('[data-catalog-page]');
      if (catPageBtn && !catPageBtn.disabled) {
        var nextCatPage = Number(catPageBtn.getAttribute('data-catalog-page'));
        if (nextCatPage && nextCatPage !== state.catalogPage) {
          state.catalogPage = nextCatPage;
          renderCatalogView();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
        return;
      }

      var catBtn = target.closest('[data-select-category]');
      if (catBtn) {
        state.selectedCategory = catBtn.getAttribute('data-select-category');
        state.dashboardPage = 1;
        state.catalogPage = 1;
        renderCurrentView();
        return;
      }

      // 5. Filtrar por autor desde widget lateral
      var authorBtn = target.closest('[data-filter-author]');
      if (authorBtn) {
        var authorName = authorBtn.getAttribute('data-filter-author');
        state.selectedAuthor = state.selectedAuthor === authorName ? null : authorName;
        state.dashboardPage = 1;
        state.catalogPage = 1;
        renderCurrentView();
        return;
      }

      // 6. Filtrar por autor desde ficha de detalle -> volver a inicio filtrado
      var authorGo = target.closest('[data-filter-author-go]');
      if (authorGo) {
        state.selectedAuthor = authorGo.getAttribute('data-filter-author-go');
        state.selectedCategory = 'Todos';
        state.dashboardPage = 1;
        state.catalogPage = 1;
        setView('dashboard');
        return;
      }

      // 7. Limpiar filtros
      var clearFilter = target.closest('[data-clear-filter]');
      if (clearFilter) {
        var which = clearFilter.getAttribute('data-clear-filter');
        if (which === 'search') state.searchQuery = '';
        if (which === 'author') state.selectedAuthor = null;
        if (which === 'available') state.onlyAvailable = false;
        if (which === 'new') state.onlyNew = false;
        if (which === 'all') {
          state.searchQuery = '';
          state.selectedAuthor = null;
          state.selectedCategory = 'Todos';
          state.onlyAvailable = false;
          state.onlyNew = false;
          state.catalogModality = 'all';
          var mSel = document.getElementById('catalog-modality-filter');
          if (mSel) mSel.value = 'all';
        }
        state.dashboardPage = 1;
        state.catalogPage = 1;
        syncHeaderControls();
        renderCurrentView();
        return;
      }

      // 8. Opciones en Vista 2 (Modalidad y Plazo)
      var modBtn = target.closest('[data-detail-modality]');
      if (modBtn) {
        state.detailModality = modBtn.getAttribute('data-detail-modality');
        renderDetailView(false);
        return;
      }

      var termBtn = target.closest('[data-detail-term]');
      if (termBtn) {
        state.detailTerm = Number(termBtn.getAttribute('data-detail-term'));
        renderDetailView(false);
        return;
      }

      // 9. Enviar préstamo o reserva a la bolsa para confirmar
      var borrowBtn = target.closest('[data-borrow-action]');
      if (borrowBtn) {
        handleBorrowAction(borrowBtn.getAttribute('data-book-id'), true);
        return;
      }

      var quickBorrowBtn = target.closest('[data-quick-borrow]');
      if (quickBorrowBtn) {
        handleBorrowAction(quickBorrowBtn.getAttribute('data-quick-borrow'), false);
        return;
      }

      // 10. Renovar / Devolver préstamo
      var renewBtn = target.closest('[data-renew-loan]');
      if (renewBtn) {
        handleRenewLoan(renewBtn.getAttribute('data-renew-loan'));
        return;
      }

      var returnBtn = target.closest('[data-return-loan]');
      if (returnBtn) {
        requestReturnLoan(returnBtn.getAttribute('data-return-loan'), false);
        return;
      }

      // 11. Cancelar solicitud de préstamo o reserva
      var cancelLoanBtn = target.closest('[data-cancel-loan]');
      if (cancelLoanBtn) {
        requestCancelLoan(cancelLoanBtn.getAttribute('data-cancel-loan'), false);
        return;
      }

      var cancelResBtn = target.closest('[data-cancel-reservation]');
      if (cancelResBtn) {
        requestCancelReservation(cancelResBtn.getAttribute('data-cancel-reservation'), false);
        return;
      }

      // 12. Confirmar bolsa y acciones post-confirmación
      if (target.closest('#btn-confirm-bag')) {
        confirmBagLoans();
        return;
      }

      var bagGoBtn = target.closest('[data-bag-go]');
      if (bagGoBtn) {
        var goView = bagGoBtn.getAttribute('data-bag-go');
        closeBagDrawer();
        setView(goView);
        return;
      }

      if (target.closest('[data-dismiss-bag-notice]')) {
        state.bagNotice = null;
        renderBagDrawer();
        return;
      }

      if (target.closest('[data-close-bag]')) {
        closeBagDrawer();
        return;
      }

      // 13. Navegar ↑ / ↓ entre libros en Vista 2 y copiar ISBN
      var stepBtn = target.closest('[data-step-book]');
      if (stepBtn && state.selectedBookId) {
        var delta = Number(stepBtn.getAttribute('data-step-book'));
        var idx = -1;
        for (var k = 0; k < state.books.length; k++) {
          if (state.books[k].id === state.selectedBookId) { idx = k; break; }
        }
        if (idx !== -1) {
          var nextIdx = (idx + delta + state.books.length) % state.books.length;
          openBookDetail(state.books[nextIdx].id);
        }
        return;
      }

      var copyIsbnBtn = target.closest('[data-copy-isbn]');
      if (copyIsbnBtn) {
        var isbn = copyIsbnBtn.getAttribute('data-copy-isbn');
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(isbn).catch(function () {});
        }
        showToast('ISBN copiado: ' + isbn);
        return;
      }

      if (target.closest('[data-open-bag-inline]')) {
        openBagDrawer();
        return;
      }

      var expandCatBtn = target.closest('[data-expand-category]');
      if (expandCatBtn) {
        state.selectedCategory = expandCatBtn.getAttribute('data-expand-category');
        state.selectedAuthor = null;
        state.catalogPage = 1;
        setView('catalog');
        return;
      }

      if (!target.closest('#notif-wrap')) {
        closeNotificationsPopover();
      }

      // 14. Acciones de notificaciones, nivel de confianza y reset demo
      var claimNotifBtn = target.closest('[data-notif-claim]');
      if (claimNotifBtn) {
        var notifId = claimNotifBtn.getAttribute('data-notif-claim');
        var claimedBookId = null;
        for (var ni = 0; ni < state.notifications.length; ni++) {
          if (state.notifications[ni].id === notifId) {
            state.notifications[ni].read = true;
            claimedBookId = state.notifications[ni].bookId;
            if (state.notifications[ni].reservationId) {
              state.reservations = state.reservations.filter(function (r) {
                return r.reservationId !== state.notifications[ni].reservationId;
              });
            }
            break;
          }
        }
        if (claimedBookId) {
          state.reservations = state.reservations.filter(function (r) {
            return r.bookId !== claimedBookId;
          });
          closeNotificationsPopover();
          addBookToBag(claimedBookId, { openDrawer: false });
          saveState();
          renderAll();
        }
        return;
      }

      var dismissNotifBtn = target.closest('[data-dismiss-notif]');
      if (dismissNotifBtn) {
        var dismissId = dismissNotifBtn.getAttribute('data-dismiss-notif');
        state.notifications = state.notifications.filter(function (n) { return n.id !== dismissId; });
        saveState();
        updateBadges();
        renderNotificationsPopover();
        return;
      }

      if (target.closest('[data-simulate-res-available]')) {
        for (var sr = 0; sr < state.reservations.length; sr++) {
          var sBook = getBookById(state.reservations[sr].bookId);
          if (sBook && sBook.availableStock === 0) {
            sBook.availableStock = 1;
            notifyReservationAvailable(sBook, state.reservations[sr].reservationId);
            renderAll();
            break;
          }
        }
        return;
      }

      // 15. Filtros de historial, nivel de confianza y reset demo
      var histFilterBtn = target.closest('[data-history-filter]');
      if (histFilterBtn) {
        state.historyFilter = histFilterBtn.getAttribute('data-history-filter') || 'all';
        state.historyPage = 1;
        renderHistoryView();
        return;
      }

      var histPageBtn = target.closest('[data-history-page]');
      if (histPageBtn && !histPageBtn.disabled) {
        var nextHistPage = Number(histPageBtn.getAttribute('data-history-page'));
        if (nextHistPage && nextHistPage !== state.historyPage) {
          state.historyPage = nextHistPage;
          renderHistoryView();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
        return;
      }

      var previewLvlBtn = target.closest('[data-preview-trust-level]');
      if (previewLvlBtn) {
        var lvlNum = Number(previewLvlBtn.getAttribute('data-preview-trust-level'));
        state.previewTrustLevel = state.previewTrustLevel === lvlNum ? null : lvlNum;
        renderProfileView();
        return;
      }

      if (target.closest('#btn-reset-demo')) {
        requestResetDemoData();
        return;
      }
    });

    // Cambios dentro del drawer de bolsa
    document.addEventListener('change', function (e) {
      if (e.target.id === 'bag-modality-select') {
        state.bagModality = e.target.value;
      } else if (e.target.id === 'bag-term-select') {
        state.bagTerm = Number(e.target.value);
        renderBagDrawer();
      }
    });

    // Accesibilidad teclado en book cards
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') {
        var card = e.target.closest('.book-card[data-open-book]');
        if (card) {
          openBookDetail(card.getAttribute('data-open-book'));
        }
      } else if (e.key === 'Escape') {
        var cm = document.getElementById('confirm-modal');
        if (cm && cm.classList.contains('is-open')) {
          closeConfirmModal();
          return;
        }
        var lm = document.getElementById('logout-modal');
        if (lm && lm.classList.contains('is-open')) {
          lm.classList.remove('is-open');
          lm.setAttribute('aria-hidden', 'true');
          return;
        }
        closeBagDrawer();
        closeNotificationsPopover();
      }
    });

    // Navegación con botones Atrás / Adelante del navegador
    window.addEventListener('hashchange', function () {
      var route = parseRouteFromHash();
      if (!route) return;
      if (route.view === state.currentView && route.bookId === state.selectedBookId) {
        return;
      }
      if (route.view === 'detail' && route.bookId) {
        state.selectedBookId = route.bookId;
        state.detailNotice = null;
      }
      setView(route.view, { skipHash: true, preserveScroll: true });
    });

    // Mostrar barras de desplazamiento únicamente mientras se scrollea
    function markScrolling(el) {
      if (!el) return;
      if (el === document || el === window || el === document.documentElement || el === document.body) {
        document.documentElement.classList.add('is-scrolling');
        document.body.classList.add('is-scrolling');
        clearTimeout(window.__rootScrollTimer);
        window.__rootScrollTimer = setTimeout(function () {
          document.documentElement.classList.remove('is-scrolling');
          document.body.classList.remove('is-scrolling');
        }, 900);
        return;
      }
      if (el instanceof Element) {
        if (el.classList.contains('featured-track')) return;
        el.classList.add('is-scrolling');
        clearTimeout(el.__scrollHideTimer);
        el.__scrollHideTimer = setTimeout(function () {
          el.classList.remove('is-scrolling');
        }, 900);
      }
    }

    document.addEventListener('scroll', function (e) {
      markScrolling(e.target);
    }, { capture: true, passive: true });

    window.addEventListener('scroll', function () {
      markScrolling(document.documentElement);
    }, { passive: true });
  }

  /* ------------------------------------------------------------------------
     Inicialización
     ------------------------------------------------------------------------ */

  document.addEventListener('DOMContentLoaded', function () {
    loadInitialState();
    var hashRoute = parseRouteFromHash();
    if (hashRoute) {
      state.currentView = hashRoute.view;
      if (hashRoute.bookId) {
        state.selectedBookId = hashRoute.bookId;
      }
    }
    syncHeaderControls();
    bindEvents();
    setView(state.currentView, { preserveScroll: true });
  });
})();
