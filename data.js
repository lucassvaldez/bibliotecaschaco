/* ==========================================================================
   Bibliotecas del Chaco — Datos de catálogo, socios y préstamos iniciales
   ========================================================================== */

window.CHACO_DATA = {
  user: {
    firstName: 'Lucas',
    fullName: 'Lucas Valdez',
    initials: 'LV',
    status: 'Socio activo · Resistencia',
    memberId: 'CH-20489',
    branch: 'Biblioteca Central Prof. Leopoldo Herrera',
    maxLoans: 5,
    since: 'Marzo 2022',
    email: 'lucas.valdez@chacolectura.gob.ar',
    favoriteGenres: ['Literatura Chaqueña', 'Literatura Argentina', 'Historia Regional']
  },

  branches: [
    { name: 'Biblioteca Central Prof. L. Herrera', city: 'Resistencia', status: 'Abierta hasta 20:00' },
    { name: 'Biblioteca Popular Sarmiento', city: 'Resistencia', status: 'Abierta hasta 19:30' },
    { name: 'Biblioteca Regional Centro', city: 'P. R. Sáenz Peña', status: 'Abierta hasta 19:00' },
    { name: 'Biblioteca Campus UNNE', city: 'Resistencia', status: 'Abierta hasta 21:00' }
  ],

  featuredBooks: [
    { bookId: 'luna-caliente', badge: '142 pedidos este mes' },
    { bookId: 'la-tierra-sin-mal', badge: '118 pedidos este mes' },
    { bookId: 'ficciones', badge: '109 pedidos este mes' },
    { bookId: 'el-impenetrable', badge: '96 pedidos este mes' },
    { bookId: 'humedales-de-la-memoria', badge: '84 pedidos este mes' }
  ],

  featuredAuthors: [
    {
      name: 'Mempo Giardinelli',
      origin: 'Resistencia · Narrativa',
      initials: 'MG',
      color: '#1B4332'
    },
    {
      name: 'Mariano Quirós',
      origin: 'Resistencia · Novela y cuento',
      initials: 'MQ',
      color: '#184254'
    },
    {
      name: 'Claudia Masin',
      origin: 'Resistencia · Poesía',
      initials: 'CM',
      color: '#6B2531'
    },
    {
      name: 'Aledo Luis Meloni',
      origin: 'El Impenetrable · Coplas y relatos',
      initials: 'AM',
      color: '#43563B'
    },
    {
      name: 'María Silvia Leoni',
      origin: 'Resistencia · Historia Regional',
      initials: 'ML',
      color: '#98482B'
    },
    {
      name: 'Miguel Ángel Molfino',
      origin: 'Resistencia · Crónica y ficción',
      initials: 'MM',
      color: '#1E3256'
    }
  ],

  books: [
    {
      id: 'la-tierra-sin-mal',
      title: 'La tierra sin mal',
      author: 'Mempo Giardinelli',
      category: 'Literatura Chaqueña',
      editorial: 'Ediciones B / Librería de la Paz',
      year: 1998,
      isbn: '978-950-895-214-1',
      pages: 288,
      cover: null,
      coverTheme: 'terracota',
      totalStock: 3,
      availableStock: 2,
      branch: 'Biblioteca Central (Resistencia)',
      shelf: 'Estantería CH-04',
      digitalAvailable: true,
      isNew: true,
      isChacoAuthor: true,
      synopsis:
        'Un relato épico e íntimo que recorre los ríos, quebrachales y memorias del Nordeste argentino. A través de generaciones marcadas por el desarraigo y la búsqueda de una tierra prometida guaraní, Giardinelli retrata con pulso poético la identidad del Chaco profundo.'
    },
    {
      id: 'luna-caliente',
      title: 'Luna caliente',
      author: 'Mempo Giardinelli',
      category: 'Literatura Chaqueña',
      editorial: 'Seix Barral',
      year: 1983,
      isbn: '978-950-731-602-9',
      pages: 164,
      cover: 'assets/covers/luna-caliente.jpg',
      coverTheme: 'azul-noche',
      totalStock: 3,
      availableStock: 1,
      branch: 'Biblioteca Popular Sarmiento',
      shelf: 'Estantería CH-02',
      digitalAvailable: true,
      isNew: false,
      isChacoAuthor: true,
      synopsis:
        'Ambientada en el Chaco tórrido de los años setenta, esta novela negra sigue a Ramiro Bernárdez tras una noche sofocante que desencadena una fuga febril por rutas polvorientas y montes cerrados. Premio Nacional de Novela en México y clásico indiscutido de la narrativa argentina.'
    },
    {
      id: 'el-impenetrable',
      title: 'El Impenetrable',
      author: 'Mariano Quirós',
      category: 'Literatura Chaqueña',
      editorial: 'Tusquets Editores',
      year: 2019,
      isbn: '978-987-670-559-2',
      pages: 256,
      cover: 'assets/covers/impenetrable.jpg',
      coverTheme: 'verde-oliva',
      totalStock: 4,
      availableStock: 2,
      branch: 'Biblioteca Central (Resistencia)',
      shelf: 'Estantería CH-09',
      digitalAvailable: true,
      isNew: true,
      isChacoAuthor: true,
      synopsis:
        'Una inmersión literaria en la frontera verde del monte chaqueño donde la violencia latente, el calor implacable y la belleza del paisaje conviven en tensión permanente. Quirós construye personajes inolvidables atravesados por la naturaleza y el misterio.'
    },
    {
      id: 'cuentos-del-monte',
      title: 'Cuentos del monte y del río',
      author: 'Aledo Luis Meloni',
      category: 'Literatura Chaqueña',
      editorial: 'Contexto Editorial (Resistencia)',
      year: 2012,
      isbn: '978-987-1884-31-5',
      pages: 192,
      cover: null,
      coverTheme: 'verde-oliva',
      totalStock: 4,
      availableStock: 3,
      branch: 'Sede P. R. Sáenz Peña',
      shelf: 'Estantería CH-11',
      digitalAvailable: true,
      isNew: false,
      isChacoAuthor: true,
      synopsis:
        'Antología esencial de relatos breves y estampas rurales escritas por el maestro y poeta que dedicó su vida a las escuelas del interior chaqueño. Obra indispensable para comprender la vida cotidiana de hacheros, algodoneros y pobladores de la llanura.'
    },
    {
      id: 'cronicas-del-bermejo',
      title: 'Crónicas del Bermejo',
      author: 'Miguel Ángel Molfino',
      category: 'Literatura Chaqueña',
      editorial: 'Colección Norte Grande',
      year: 2021,
      isbn: '978-987-8410-19-7',
      pages: 214,
      cover: null,
      coverTheme: 'azul-noche',
      totalStock: 2,
      availableStock: 0,
      branch: 'Biblioteca Central (Resistencia)',
      shelf: 'Estantería CH-07',
      digitalAvailable: true,
      isNew: true,
      isChacoAuthor: true,
      synopsis:
        'Textos fronterizos que combinan crónica periodística, memoria urbana de Resistencia y relatos al borde del río Bermejo. Con prosa ágil e irónica, Molfino rescata personajes olvidados, mitos fluviales y tensiones del nordeste contemporáneo.'
    },
    {
      id: 'humedales-de-la-memoria',
      title: 'Humedales de la memoria',
      author: 'Claudia Masin',
      category: 'Poesía',
      editorial: 'Hilos Editora',
      year: 2020,
      isbn: '978-987-3761-48-5',
      pages: 112,
      cover: null,
      coverTheme: 'bordo',
      totalStock: 2,
      availableStock: 2,
      branch: 'Biblioteca Popular Sarmiento',
      shelf: 'Estantería PO-03',
      digitalAvailable: true,
      isNew: true,
      isChacoAuthor: true,
      synopsis:
        'Poemario luminoso donde el paisaje del Paraná, la infancia en el Chaco y la reconstrucción afectiva se funden en una voz diáfana y contundente. Una invitación a leer el agua como archivo vivo de la experiencia humana.'
    },
    {
      id: 'ficciones',
      title: 'Ficciones',
      author: 'Jorge Luis Borges',
      category: 'Literatura Argentina',
      editorial: 'Sudamericana',
      year: 1944,
      isbn: '978-950-07-3579-7',
      pages: 224,
      cover: 'assets/covers/ficciones.jpg',
      coverTheme: 'azul-noche',
      totalStock: 5,
      availableStock: 3,
      branch: 'Biblioteca Central (Resistencia)',
      shelf: 'Estantería AR-01',
      digitalAvailable: true,
      isNew: false,
      isChacoAuthor: false,
      synopsis:
        'Reúne "El jardín de senderos que se bifurcan" y "Artificios", dos cumbres absolutas de la narrativa del siglo XX. Laberintos infinitos, bibliotecas totales, espejos y paradojas filosóficas trazadas con precisión matemática y asombrosa economía verbal.'
    },
    {
      id: 'rayuela',
      title: 'Rayuela',
      author: 'Julio Cortázar',
      category: 'Literatura Argentina',
      editorial: 'Alfaguara',
      year: 1963,
      isbn: '978-987-04-3221-0',
      pages: 632,
      cover: 'assets/covers/rayuela.jpg',
      coverTheme: 'petroleo',
      totalStock: 4,
      availableStock: 1,
      branch: 'Biblioteca Central (Resistencia)',
      shelf: 'Estantería AR-05',
      digitalAvailable: true,
      isNew: false,
      isChacoAuthor: false,
      synopsis:
        'Novela emblema del boom latinoamericano que desafía el orden lineal de lectura entre el París bohemio de la Maga y el Buenos Aires de Horacio Oliveira. Una obra lúdica, melancólica y radical sobre la búsqueda existencial y el lenguaje.'
    },
    {
      id: 'el-tunel',
      title: 'El túnel',
      author: 'Ernesto Sabato',
      category: 'Literatura Argentina',
      editorial: 'Planeta / Seix Barral',
      year: 1948,
      isbn: '978-950-731-512-1',
      pages: 160,
      cover: null,
      coverTheme: 'azul-noche',
      totalStock: 3,
      availableStock: 2,
      branch: 'Sede P. R. Sáenz Peña',
      shelf: 'Estantería AR-12',
      digitalAvailable: true,
      isNew: false,
      isChacoAuthor: false,
      synopsis:
        'Desde la celda de un presidio, el pintor Juan Pablo Castel confiesa la obsesión que lo llevó a cometer un crimen irreparable. Un thriller psicológico intenso y claustrofóbico sobre la incomunicación y la soledad moderna.'
    },
    {
      id: 'zama',
      title: 'Zama',
      author: 'Antonio Di Benedetto',
      category: 'Literatura Argentina',
      editorial: 'Adriana Hidalgo Editora',
      year: 1956,
      isbn: '978-987-1156-98-6',
      pages: 272,
      cover: null,
      coverTheme: 'terracota',
      totalStock: 3,
      availableStock: 0,
      branch: 'Biblioteca Central (Resistencia)',
      shelf: 'Estantería AR-14',
      digitalAvailable: true,
      isNew: false,
      isChacoAuthor: false,
      synopsis:
        'A fines del siglo XVIII, el funcionario americano Diego de Zama aguarda en una remota Asunción colonial un traslado que nunca llega. Considerada una de las obras maestras de la literatura en español por su prosa austera y alucinada.'
    },
    {
      id: 'martin-fierro',
      title: 'El gaucho Martín Fierro',
      author: 'José Hernández',
      category: 'Clásicos',
      editorial: 'Losada / Edición Anotada',
      year: 1872,
      isbn: '978-950-03-9651-8',
      pages: 310,
      cover: 'assets/covers/martin-fierro.jpg',
      coverTheme: 'verde-oliva',
      totalStock: 5,
      availableStock: 4,
      branch: 'Biblioteca Popular Sarmiento',
      shelf: 'Estantería CL-02',
      digitalAvailable: true,
      isNew: false,
      isChacoAuthor: false,
      synopsis:
        'Edición crítica completa que incluye La Ida y La Vuelta del poema nacional argentino por excelencia. Cantado en sextinas inolvidables, narra la injusticia, la frontera, la amistad con Cruz y el destino del hombre de campo.'
    },
    {
      id: 'pedro-paramo',
      title: 'Pedro Páramo',
      author: 'Juan Rulfo',
      category: 'Clásicos',
      editorial: 'RM / Fundación Juan Rulfo',
      year: 1955,
      isbn: '978-84-15118-92-3',
      pages: 144,
      cover: null,
      coverTheme: 'bordo',
      totalStock: 3,
      availableStock: 2,
      branch: 'Biblioteca Central (Resistencia)',
      shelf: 'Estantería CL-08',
      digitalAvailable: true,
      isNew: false,
      isChacoAuthor: false,
      synopsis:
        'Juan Preciado llega al pueblo fantasmal de Comala buscando a su padre, un cacique llamado Pedro Páramo. Entre murmullos de ánimas y saltos temporales, Rulfo condensa todo un universo mítico en apenas ciento cuarenta páginas.'
    },
    {
      id: 'cien-anos-de-soledad',
      title: 'Cien años de soledad',
      author: 'Gabriel García Márquez',
      category: 'Clásicos',
      editorial: 'Penguin Random House',
      year: 1967,
      isbn: '978-987-735-189-7',
      pages: 496,
      cover: 'assets/covers/cien-anos.jpg',
      coverTheme: 'terracota',
      totalStock: 4,
      availableStock: 1,
      branch: 'Biblioteca Central (Resistencia)',
      shelf: 'Estantería CL-10',
      digitalAvailable: true,
      isNew: true,
      isChacoAuthor: false,
      synopsis:
        'La saga de siete generaciones de la familia Buendía en el pueblo mítico de Macondo. Entre lluvias interminables, guerras civiles, inventos prodigiosos y amores imposibles, se despliega la gran epopeya del realismo mágico latinoamericano.'
    },
    {
      id: 'historia-del-chaco',
      title: 'Historia del Chaco: Territorio y Cultura',
      author: 'María Silvia Leoni',
      category: 'Historia Regional',
      editorial: 'Editorial ConTexto',
      year: 2022,
      isbn: '978-987-730-611-8',
      pages: 348,
      cover: null,
      coverTheme: 'petroleo',
      totalStock: 4,
      availableStock: 3,
      branch: 'Biblioteca Central (Resistencia)',
      shelf: 'Estantería HR-01',
      digitalAvailable: true,
      isNew: true,
      isChacoAuthor: true,
      synopsis:
        'Síntesis rigurosa y accesible sobre los procesos sociales, económicos y culturales que forjaron la provincia del Chaco: desde los pueblos originarios y el Territorio Nacional hasta la provincialización y el desarrollo contemporáneo.'
    },
    {
      id: 'flora-fauna-chaco',
      title: 'Flora y Fauna del Parque Nacional Chaco',
      author: 'IBONE - UNNE',
      category: 'Material de Estudio',
      editorial: 'EUDENE / Parques Nacionales',
      year: 2023,
      isbn: '978-950-656-204-5',
      pages: 240,
      cover: 'assets/covers/flora-chaco.jpg',
      coverTheme: 'verde-oliva',
      totalStock: 3,
      availableStock: 2,
      branch: 'Biblioteca Campus UNNE',
      shelf: 'Estantería ME-15',
      digitalAvailable: true,
      isNew: true,
      isChacoAuthor: false,
      synopsis:
        'Guía científica e ilustrada de campo sobre la biodiversidad del Chaco Húmedo: quebrachos colorados, lapachos rosados, esteros, aguará guazú y aves ribereñas. Recurso fundamental para estudiantes de biología, agronomía y turismo regional.'
    },
    {
      id: 'analisis-matematico',
      title: 'Análisis Matemático y Álgebra Lineal',
      author: 'Cátedra Ingeniería UNNE',
      category: 'Material de Estudio',
      editorial: 'Editorial Universitaria UNNE',
      year: 2021,
      isbn: '978-950-656-188-8',
      pages: 412,
      cover: null,
      coverTheme: 'verde-oliva',
      totalStock: 6,
      availableStock: 5,
      branch: 'Biblioteca Campus UNNE',
      shelf: 'Estantería ME-03',
      digitalAvailable: true,
      isNew: false,
      isChacoAuthor: false,
      synopsis:
        'Manual universitario completo con teoría rigurosa, demostraciones paso a paso y más de 400 ejercicios resueltos sobre límites, derivadas, integrales, matrices y espacios vectoriales para primeros años de ingeniería y exactas.'
    },
    {
      id: 'derecho-publico-chaco',
      title: 'Derecho Público Provincial del Chaco',
      author: 'Editorial Universitaria UNNE',
      category: 'Material de Estudio',
      editorial: 'EUDENE',
      year: 2020,
      isbn: '978-950-656-175-8',
      pages: 368,
      cover: null,
      coverTheme: 'azul-noche',
      totalStock: 2,
      availableStock: 0,
      branch: 'Biblioteca Campus UNNE',
      shelf: 'Estantería ME-22',
      digitalAvailable: true,
      isNew: false,
      isChacoAuthor: false,
      synopsis:
        'Estudio doctrinario y normativo sobre la Constitución de la Provincia del Chaco, autonomía municipal, régimen de coparticipación, poderes del Estado provincial y garantías constitucionales vigentes.'
    },
    {
      id: 'lengua-qom',
      title: 'Lengua Qom y Patrimonio del Gran Chaco',
      author: 'Cristina Messineo',
      category: 'Historia Regional',
      editorial: 'Centro Cultural Nordeste',
      year: 2022,
      isbn: '978-987-4091-52-9',
      pages: 264,
      cover: null,
      coverTheme: 'terracota',
      totalStock: 2,
      availableStock: 2,
      branch: 'Biblioteca Central (Resistencia)',
      shelf: 'Estantería HR-08',
      digitalAvailable: true,
      isNew: true,
      isChacoAuthor: true,
      synopsis:
        'Investigación lingüística y antropológica sobre la estructura oral, los relatos tradicionales y la vitalidad cultural del pueblo qom en el Gran Chaco argentino. Material clave para docencia intercultural bilingüe.'
    }
  ],

  initialLoans: [
    {
      loanId: 'loan-seed-1',
      bookId: 'ficciones',
      modality: 'digital',
      modalityLabel: 'Digital',
      daysRemaining: 5,
      termDays: 14,
      renewed: false,
      theme: 'forest'
    },
    {
      loanId: 'loan-seed-2',
      bookId: 'pedro-paramo',
      modality: 'digital',
      modalityLabel: 'Digital',
      daysRemaining: 11,
      termDays: 14,
      renewed: false,
      theme: 'petroleum'
    },
    {
      loanId: 'loan-seed-3',
      bookId: 'historia-del-chaco',
      modality: 'presencial',
      modalityLabel: 'Retiro en Biblioteca Central',
      daysRemaining: 8,
      termDays: 21,
      renewed: false,
      theme: 'slate'
    }
  ],

  initialReservations: [
    {
      reservationId: 'res-seed-1',
      bookId: 'cronicas-del-bermejo',
      queuePosition: 1,
      createdAt: '07 dic 2026'
    }
  ],

  initialHistory: [
    {
      title: 'Boquitas pintadas',
      author: 'Manuel Puig',
      returnedAt: '24 nov 2026',
      modality: 'Digital'
    },
    {
      title: 'El mar que nos trajeron',
      author: 'Griselda Gambaro',
      returnedAt: '10 nov 2026',
      modality: 'Retiro en Biblioteca Central'
    }
  ],

  initialNotifications: [
    {
      id: 'notif-seed-1',
      bookId: 'la-tierra-sin-mal',
      reservationId: null,
      message: '¡Tu reserva ya tiene ejemplares disponibles para pedir en préstamo!',
      timeLabel: 'Hace 10 min',
      read: false
    }
  ],

  initialActivity: [
    {
      id: 'act-seed-1',
      type: 'loan',
      bookId: 'ficciones',
      title: 'Ficciones',
      author: 'Jorge Luis Borges',
      modality: 'Digital · 14 días',
      date: '04 dic 2026',
      pointsDelta: 15,
      coverTheme: 'azul-noche'
    },
    {
      id: 'act-seed-2',
      type: 'loan',
      bookId: 'pedro-paramo',
      title: 'Pedro Páramo',
      author: 'Juan Rulfo',
      modality: 'Digital · 14 días',
      date: '02 dic 2026',
      pointsDelta: 15,
      coverTheme: 'bordo'
    },
    {
      id: 'act-seed-3',
      type: 'reserve',
      bookId: 'cronicas-del-bermejo',
      title: 'Crónicas del Bermejo',
      author: 'Miguel Ángel Molfino',
      modality: 'Lista de espera · Puesto #1',
      date: '07 dic 2026',
      pointsDelta: 0,
      coverTheme: 'azul-noche'
    },
    {
      id: 'act-seed-4',
      type: 'loan',
      bookId: 'historia-del-chaco',
      title: 'Historia del Chaco: Territorio y Cultura',
      author: 'María Silvia Leoni',
      modality: 'Retiro en Biblioteca Central · 21 días',
      date: '29 nov 2026',
      pointsDelta: 15,
      coverTheme: 'verde-oliva'
    },
    {
      id: 'act-seed-5',
      type: 'return',
      bookId: null,
      title: 'Boquitas pintadas',
      author: 'Manuel Puig',
      modality: 'Digital',
      date: '24 nov 2026',
      pointsDelta: 35,
      coverTheme: 'bordo'
    },
    {
      id: 'act-seed-6',
      type: 'return',
      bookId: null,
      title: 'El mar que nos trajeron',
      author: 'Griselda Gambaro',
      modality: 'Retiro en Biblioteca Central',
      date: '10 nov 2026',
      pointsDelta: 35,
      coverTheme: 'terracota'
    },
    {
      id: 'act-seed-7',
      type: 'renew',
      bookId: 'la-tierra-sin-mal',
      title: 'La tierra sin mal',
      author: 'Mempo Giardinelli',
      modality: 'Digital · +7 días',
      date: '03 nov 2026',
      pointsDelta: 5,
      coverTheme: 'terracota'
    },
    {
      id: 'act-seed-8',
      type: 'return',
      bookId: 'luna-caliente',
      title: 'Luna caliente',
      author: 'Mempo Giardinelli',
      modality: 'Digital',
      date: '28 oct 2026',
      pointsDelta: 35,
      coverTheme: 'azul-noche'
    },
    {
      id: 'act-seed-9',
      type: 'return',
      bookId: 'el-tunel',
      title: 'El túnel',
      author: 'Ernesto Sabato',
      modality: 'Retiro en Biblioteca Central',
      date: '14 oct 2026',
      pointsDelta: 35,
      coverTheme: 'azul-noche'
    },
    {
      id: 'act-seed-10',
      type: 'loan',
      bookId: 'rayuela',
      title: 'Rayuela',
      author: 'Julio Cortázar',
      modality: 'Digital · 21 días',
      date: '02 oct 2026',
      pointsDelta: 15,
      coverTheme: 'petroleo'
    }
  ]
};
