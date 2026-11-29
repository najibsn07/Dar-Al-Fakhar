import { LanguageCode, LanguageOption } from '../types/pottery';

export const LANGUAGES: LanguageOption[] = [
  { code: 'fr', nativeName: 'Français', shortCode: 'FR', dir: 'ltr' },
  { code: 'ar', nativeName: 'العربية', shortCode: 'AR', dir: 'rtl' },
  { code: 'en', nativeName: 'English', shortCode: 'EN', dir: 'ltr' },
  { code: 'es', nativeName: 'Español', shortCode: 'ES', dir: 'ltr' },
  { code: 'it', nativeName: 'Italiano', shortCode: 'IT', dir: 'ltr' },
  { code: 'pt', nativeName: 'Português', shortCode: 'PT', dir: 'ltr' },
  { code: 'de', nativeName: 'Deutsch', shortCode: 'DE', dir: 'ltr' },
  { code: 'ru', nativeName: 'Русский', shortCode: 'RU', dir: 'ltr' },
  { code: 'zh', nativeName: '中文', shortCode: 'ZH', dir: 'ltr' },
];

export interface UIStrings {
  nav: {
    collection: string;
    gallery: string;
    origins: string;
    atelier: string;
    appointment: string;
    bag: string;
    language: string;
  };
  hero: {
    kicker: string;
    title: string;
    subtitle: string;
    primaryCta: string;
    secondaryCta: string;
    captionRegion: string;
    captionCraft: string;
    captionShipping: string;
  };
  filters: {
    all: string;
    fez: string;
    tamegroute: string;
    safi: string;
    terracotta: string;
    tableware: string;
    searchPlaceholder: string;
    sortFeatured: string;
    sortPriceAsc: string;
    sortPriceDesc: string;
    spotlightMode: string;
    gridMode: string;
    piecesCount: string;
    emptyTitle: string;
    emptyReset: string;
  };
  gallery: {
    sectionTitle: string;
    sectionSubtitle: string;
    spotlightHint: string;
    zoomEnable: string;
    zoomDisable: string;
    previousPiece: string;
    nextPiece: string;
    originLabel: string;
    clayLabel: string;
    techniqueLabel: string;
    motifLabel: string;
    dimensionsLabel: string;
    selectVariant: string;
    addToBag: string;
    addedFeedback: string;
    inspectPiece: string;
    inStock: string;
  };
  origins: {
    sectionTitle: string;
    sectionSubtitle: string;
    cards: {
      region: string;
      title: string;
      description: string;
      signature: string;
    }[];
  };
  atelier: {
    title: string;
    body: string;
    points: {
      label: string;
      detail: string;
    }[];
  };
  appointment: {
    kicker: string;
    title: string;
    subtitle: string;
    workingHoursTitle: string;
    formatsTitle: string;
    formatsDesc: string;
    hotlineTitle: string;
    languagesTitle: string;
    languagesDesc: string;
    callNow: string;
    whatsappNow: string;
    sendMessageNow: string;
    cardHeader: string;
    tabForm: string;
    tabBookings: string;
    fullNameLabel: string;
    fullNamePlaceholder: string;
    emailLabel: string;
    emailPlaceholder: string;
    phoneLabel: string;
    phonePlaceholder: string;
    serviceLabel: string;
    services: string[];
    dateLabel: string;
    timeLabel: string;
    channelLabel: string;
    channels: string[];
    notesLabel: string;
    notesPlaceholder: string;
    submitCta: string;
    confirmedBanner: string;
    sendViaWhatsapp: string;
    emptyBookings: string;
    cancelBooking: string;
    statusConfirmed: string;
  };
  cart: {
    title: string;
    emptyTitle: string;
    emptySubtitle: string;
    browseButton: string;
    subtotal: string;
    shipping: string;
    shippingFree: string;
    shippingFreeBanner: string;
    total: string;
    checkoutCta: string;
    remove: string;
    backToBag: string;
    checkoutTitle: string;
    fullName: string;
    email: string;
    phone: string;
    address: string;
    cityCountry: string;
    paymentMethod: string;
    paymentCard: string;
    paymentCod: string;
    placeOrder: string;
    orderConfirmedTitle: string;
    orderConfirmedSubtitle: string;
    orderRefLabel: string;
    continueShopping: string;
  };
  footer: {
    tagline: string;
    languagesLabel: string;
    followUs: string;
    newsletterTitle: string;
    newsletterSubtitle: string;
    newsletterPlaceholder: string;
    newsletterButton: string;
    newsletterSuccess: string;
    atelierAddress: string;
    guarantee: string;
    copyright: string;
  };
}

export const TRANSLATIONS: Record<LanguageCode, UIStrings> = {
  fr: {
    nav: {
      collection: 'Collection',
      gallery: 'Galerie',
      origins: 'Origines',
      atelier: 'Savoir-Faire',
      appointment: 'Rendez-vous',
      bag: 'Panier',
      language: 'Langue',
    },
    hero: {
      kicker: 'Poterie Marocaine Authentique · Fès · Tamegroute · Safi',
      title: 'La terre façonnée à la main, sublimée par des émaux séculaires.',
      subtitle:
        'Chaque pièce est tournée, gravée et cuite au Maroc par des maîtres artisans. Explorez notre galerie dynamique pour observer la richesse des glaçures et des motifs traditionnels.',
      primaryCta: 'Explorer la galerie',
      secondaryCta: 'Voir toutes les pièces',
      captionRegion: '5 régions potières historiques',
      captionCraft: 'Argile naturelle et pigments minéraux',
      captionShipping: 'Emballage sur mesure assuré',
    },
    filters: {
      all: 'Toutes les pièces',
      fez: 'Bleu de Fès',
      tamegroute: 'Émeraude Tamegroute',
      safi: 'Polychrome Safi',
      terracotta: 'Terre cuite & Rif',
      tableware: 'Art de la table',
      searchPlaceholder: 'Rechercher un motif, une ville, un vase...',
      sortFeatured: 'Sélection curatée',
      sortPriceAsc: 'Prix croissant',
      sortPriceDesc: 'Prix décroissant',
      spotlightMode: 'Galerie dynamique',
      gridMode: 'Vue grille',
      piecesCount: 'pièces',
      emptyTitle: 'Aucune pièce ne correspond à votre recherche.',
      emptyReset: 'Réinitialiser les filtres',
    },
    gallery: {
      sectionTitle: 'Galerie des pièces artisanales',
      sectionSubtitle:
        'Naviguez entre chaque création, zoomez sur les textures minérales et sélectionnez le format adapté à votre intérieur.',
      spotlightHint: 'Survolez ou cliquez sur la pièce pour inspecter la texture de l’émail',
      zoomEnable: 'Inspecter la texture',
      zoomDisable: 'Vue d’ensemble',
      previousPiece: 'Pièce précédente',
      nextPiece: 'Pièce suivante',
      originLabel: 'Origine',
      clayLabel: 'Terre',
      techniqueLabel: 'Technique',
      motifLabel: 'Motif traditionnel',
      dimensionsLabel: 'Dimensions',
      selectVariant: 'Format & finition',
      addToBag: 'Ajouter au panier',
      addedFeedback: 'Ajouté au panier',
      inspectPiece: 'Détails & formats',
      inStock: 'Disponible à l’atelier',
    },
    origins: {
      sectionTitle: 'Terroirs & Signatures Céramiques',
      sectionSubtitle:
        'Du bleu de cobalt royal aux coulées émeraude du désert, chaque région marocaine possède une argile et un feu uniques.',
      cards: [
        {
          region: 'Fès & Meknès',
          title: 'Cobalt & Arabesques',
          description:
            'Argile grise alluviale émaillée à l’étain blanc et peinte à main levée au pinceau fin avec de l’oxyde de cobalt pur.',
          signature: 'Finition brillante · Double cuisson',
        },
        {
          region: 'Tamegroute · Vallée du Drâa',
          title: 'Émail Émeraude au Feu de Bois',
          description:
            'Glaçure ancestrale mêlant silice, oxyde de cuivre et farine d’orge, produisant des coulures vert profond impossibles à reproduire à l’identique.',
          signature: 'Pièces uniques · Fours traditionnels',
        },
        {
          region: 'Safi, Marrakech & Montagnes du Rif',
          title: 'Étoiles Polychromes & Terre Brute',
          description:
            'Des géométries octogonales safran et turquoise de Safi aux pichets berbères modelés sans tour et peints au manganèse.',
          signature: 'Pigments naturels · Gravure manuelle',
        },
      ],
    },
    atelier: {
      title: 'De l’argile décantée jusqu’à votre table',
      body: 'Nos coopératives partenaires préparent la terre dans des bassins à ciel ouvert avant le tournage au pied, le séchage au soleil marocain et la cuisson lente.',
      points: [
        {
          label: 'Émaux sans plomb certifiés',
          detail: 'Adaptés aux usages culinaires et décoratifs contemporains.',
        },
        {
          label: 'Traçabilité par maître-potier',
          detail: 'Chaque création porte la marque de sa ville et de son atelier.',
        },
        {
          label: 'Expédition internationale protégée',
          detail: 'Double calage en fibre moulée avec livraison offerte dès 180 €.',
        },
      ],
    },
    appointment: {
      kicker: 'Consultation Directe · Maroc (GMT) · Session 1-à-1',
      title: 'Prendre Rendez-vous',
      subtitle:
        'Planifiez votre échange directement avec Najib Snaike. Remplissez le formulaire pour réserver votre date, votre créneau horaire ou nous contacter par appel et WhatsApp.',
      workingHoursTitle: 'Horaires d’ouverture',
      formatsTitle: 'Formats d’échange',
      formatsDesc: 'Appel WhatsApp audio/vidéo, téléphone direct, Google Meet ou visite atelier',
      hotlineTitle: 'Ligne directe & WhatsApp',
      languagesTitle: 'Langues disponibles',
      languagesDesc: 'Consultations en français, arabe, anglais et 6 autres langues',
      callNow: 'Appeler',
      whatsappNow: 'WhatsApp',
      sendMessageNow: 'Envoyer un message',
      cardHeader: 'Planifier votre rendez-vous',
      tabForm: 'Formulaire',
      tabBookings: 'Mes rendez-vous',
      fullNameLabel: 'Nom complet',
      fullNamePlaceholder: 'ex. Nadia Benali',
      emailLabel: 'Adresse e-mail',
      emailPlaceholder: 'vous@exemple.com',
      phoneLabel: 'Téléphone / WhatsApp',
      phonePlaceholder: '+212 600 00 00 00',
      serviceLabel: 'Objet de la demande',
      services: [
        'Commande sur mesure (Fès / Tamegroute / Safi)',
        'Visite privée de l’atelier & sélection',
        'Partenariat restaurant, riad & hôtellerie',
        'Expédition internationale & emballage export',
      ],
      dateLabel: 'Date souhaitée',
      timeLabel: 'Heure (GMT)',
      channelLabel: 'Canal préféré',
      channels: ['Appel WhatsApp', 'Appel téléphonique', 'Google Meet', 'Message WhatsApp'],
      notesLabel: 'Message / Précisions (Optionnel)',
      notesPlaceholder: 'Décrivez les pièces recherchées, dimensions ou vos questions...',
      submitCta: 'Confirmer le rendez-vous',
      confirmedBanner: 'Rendez-vous enregistré avec succès.',
      sendViaWhatsapp: 'Envoyer les détails sur WhatsApp',
      emptyBookings: 'Aucun rendez-vous planifié pour le moment.',
      cancelBooking: 'Annuler',
      statusConfirmed: 'Confirmé',
    },
    cart: {
      title: 'Votre sélection',
      emptyTitle: 'Votre panier est vide',
      emptySubtitle: 'Parcourez la galerie pour découvrir nos céramiques façonnées à la main.',
      browseButton: 'Découvrir les créations',
      subtotal: 'Sous-total',
      shipping: 'Expédition sécurisée',
      shippingFree: 'Offerte',
      shippingFreeBanner: 'Livraison internationale protégée offerte dès 180 € d’achat.',
      total: 'Total',
      checkoutCta: 'Finaliser la commande',
      remove: 'Retirer',
      backToBag: 'Retour au panier',
      checkoutTitle: 'Coordonnées de livraison',
      fullName: 'Nom complet',
      email: 'Adresse e-mail',
      phone: 'Téléphone',
      address: 'Adresse postale',
      cityCountry: 'Ville & Pays',
      paymentMethod: 'Mode de règlement',
      paymentCard: 'Carte bancaire sécurisée',
      paymentCod: 'Paiement à la livraison',
      placeOrder: 'Confirmer la commande',
      orderConfirmedTitle: 'Commande confirmée',
      orderConfirmedSubtitle:
        'Merci pour votre confiance. Votre pièce est en cours de préparation et de calage dans notre atelier.',
      orderRefLabel: 'Référence de commande',
      continueShopping: 'Continuer la visite',
    },
    footer: {
      tagline: 'Maison de poterie marocaine authentique. Fès, Tamegroute, Safi et Marrakech.',
      languagesLabel: 'Langues disponibles',
      followUs: 'Suivez-nous',
      newsletterTitle: 'Restez informé des nouvelles collections',
      newsletterSubtitle: 'Recevez nos éditions limitées de Fès, Tamegroute et Safi.',
      newsletterPlaceholder: 'Votre adresse e-mail',
      newsletterButton: 'S’abonner',
      newsletterSuccess: 'Merci ! Vous êtes inscrit(e) à nos actualités.',
      atelierAddress: 'Atelier central · Quartier Ain Nokbi, Fès, Maroc',
      guarantee: 'Authenticité artisanale garantie · Emballage anti-choc',
      copyright: '© 2026 Dar Al-Fakhar. Tous droits réservés.',
    },
  },
  ar: {
    nav: {
      collection: 'المجموعة',
      gallery: 'المعرض',
      origins: 'الأصول',
      atelier: 'الحرفة',
      appointment: 'حجز موعد',
      bag: 'السلة',
      language: 'اللغة',
    },
    hero: {
      kicker: 'فخار مغربي أصيل · فاس · تامكروت · آسفي',
      title: 'طينٌ مُشكّل باليد، تُتوّجه أملاح وألوان عريقة.',
      subtitle:
        'تُصنع كل قطعة وتُنقش وتُشوى في المغرب بأيدي معلمين حرفيين. استكشف معرضنا التفاعلي لتأمل دقة التزجيج والزخارف المغربية الأصيلة.',
      primaryCta: 'استكشاف المعرض',
      secondaryCta: 'عرض جميع القطع',
      captionRegion: '5 مناطق فخارية تاريخية',
      captionCraft: 'طين طبيعي وأصباغ معدنية',
      captionShipping: 'تغليف مخصص ومضمون',
    },
    filters: {
      all: 'جميع القطع',
      fez: 'أزرق فاس',
      tamegroute: 'أخضر تامكروت',
      safi: 'ملون آسفي',
      terracotta: 'فخار الريف ومراكش',
      tableware: 'أواني المائدة',
      searchPlaceholder: 'ابحث عن زخرفة أو مدينة أو إناء...',
      sortFeatured: 'اختيارات منسقة',
      sortPriceAsc: 'السعر: من الأقل إلى الأعلى',
      sortPriceDesc: 'السعر: من الأعلى إلى الأقل',
      spotlightMode: 'معرض ديناميكي',
      gridMode: 'عرض الشبكة',
      piecesCount: 'قطع',
      emptyTitle: 'لا توجد قطع مطابقة لبحثك.',
      emptyReset: 'إعادة ضبط البحث',
    },
    gallery: {
      sectionTitle: 'معرض التحف الفخارية',
      sectionSubtitle:
        'تنقل بين كل إبداع، قرّب الصورة لتأمل ملمس الطين والتزجيج، واختر المقاس المناسب لمساحتك.',
      spotlightHint: 'مرّر المؤشر أو انقر على القطعة لتكبير تفاصيل التزجيج',
      zoomEnable: 'فحص الملمس',
      zoomDisable: 'العرض الكامل',
      previousPiece: 'القطعة السابقة',
      nextPiece: 'القطعة التالية',
      originLabel: 'المصدر',
      clayLabel: 'الطين',
      techniqueLabel: 'التقنية',
      motifLabel: 'الزخرفة التقليدية',
      dimensionsLabel: 'الأبعاد',
      selectVariant: 'المقاس والتشطيب',
      addToBag: 'أضف إلى السلة',
      addedFeedback: 'تمت الإضافة إلى السلة',
      inspectPiece: 'التفاصيل والمقاسات',
      inStock: 'متوفر في الورشة',
    },
    origins: {
      sectionTitle: 'جغرافيا الطين وبصمة الأقاليم',
      sectionSubtitle:
        'من الأزرق الفاسي الملكي إلى التزجيج الزمردي في الجنوب، تمنح كل منطقة مغربية طينها ونارها طابعاً متفرداً.',
      cards: [
        {
          region: 'فاس ومكناس',
          title: 'الكوبالت والأرابيسك',
          description:
            'طين رمادي ناعم مطلي بالقصدير الأبيض ومرسوم يدوياً بفرشاة دقيقة بأكسيد الكوبالت الخالص.',
          signature: 'لمعان زجاجي · شَيّ مزدوج',
        },
        {
          region: 'تامكروت · وادي درعة',
          title: 'التزجيج الزمردي على نار الحطب',
          description:
            'تزجيج تقليدي يمزج السيليكا وأكسيد النحاس، ينتج انسيابات خضراء عميقة لا تتكرر بنفس الشكل مرتين.',
          signature: 'قطع فريدة · أفران تقليدية',
        },
        {
          region: 'آسفي، مراكش وجبال الريف',
          title: 'النجوم الملونة والطين البري',
          description:
            'من هندسة النجمة الثمانية في آسفي إلى أباريق الريف المصنوعة يدوياً والمزينة بأكسيد المنغنيز.',
          signature: 'أصباغ طبيعية · نقش يدوي',
        },
      ],
    },
    atelier: {
      title: 'من حوض الطين إلى مائدتكم',
      body: 'تقوم تعاونياتنا الشريكة بتصفية الطين في أحواض مفتوحة قبل التشكيل على الدولاب والتجفيف تحت شمس المغرب.',
      points: [
        {
          label: 'تزجيج خالٍ من الرصاص',
          detail: 'آمن للاستعمال الغذائي والديكور العصري.',
        },
        {
          label: 'توثيق المعلم الصانع',
          detail: 'تحمل كل قطعة توقيع مدينتها وورشتها الحرفية.',
        },
        {
          label: 'شحن دولي محمي',
          detail: 'تغليف مزدوج مضاد للصدمات مع شحن مجاني ابتداءً من 180 يورو.',
        },
      ],
    },
    appointment: {
      kicker: 'استشارة مباشرة · المغرب (GMT) · جلسة فردية',
      title: 'حجز موعد',
      subtitle:
        'حدد موعدك مباشرة مع نجيب سنايك. املأ النموذج لحجز التاريخ والتوقيت المناسب، أو تواصل معنا فوراً عبر الهاتف والواتساب.',
      workingHoursTitle: 'ساعات العمل',
      formatsTitle: 'وسائل التواصل',
      formatsDesc: 'مكالمة واتساب صوتية أو مرئية، اتصال هاتفي، أو اجتماع Google Meet',
      hotlineTitle: 'الخط المباشر وواتساب',
      languagesTitle: 'اللغات المدعومة',
      languagesDesc: 'الاستشارات متوفرة بالعربية والفرنسية والإنجليزية و6 لغات أخرى',
      callNow: 'اتصل الآن',
      whatsappNow: 'واتساب',
      sendMessageNow: 'إرسال رسالة',
      cardHeader: 'جدولة موعدك',
      tabForm: 'نموذج الحجز',
      tabBookings: 'مواعيدي',
      fullNameLabel: 'الاسم الكامل',
      fullNamePlaceholder: 'مثال: سارة بنعلي',
      emailLabel: 'البريد الإلكتروني',
      emailPlaceholder: 'you@example.com',
      phoneLabel: 'رقم الهاتف / واتساب',
      phonePlaceholder: '+212 600 00 00 00',
      serviceLabel: 'نوع الخدمة / الموضوع',
      services: [
        'طلب فخار مخصص (فاس / تامكروت / آسفي)',
        'زيارة خاصة للورشة واختيار القطع',
        'تجهيز المطاعم والرياضات والفنادق',
        'الشحن الدولي والتغليف الآمن',
      ],
      dateLabel: 'تاريخ الموعد',
      timeLabel: 'الوقت المفضل (GMT)',
      channelLabel: 'قناة التواصل',
      channels: ['مكالمة واتساب', 'اتصال هاتفي', 'Google Meet', 'رسالة واتساب'],
      notesLabel: 'رسالة أو ملاحظات (اختياري)',
      notesPlaceholder: 'صف القطع المطلوبة أو المقاسات أو أي استفسار...',
      submitCta: 'تأكيد الموعد',
      confirmedBanner: 'تم تسجيل موعدك بنجاح.',
      sendViaWhatsapp: 'إرسال التفاصيل عبر واتساب',
      emptyBookings: 'لا توجد مواعيد محجوزة حالياً.',
      cancelBooking: 'إلغاء',
      statusConfirmed: 'مؤكد',
    },
    cart: {
      title: 'اختياراتك',
      emptyTitle: 'سلة التسوق فارغة',
      emptySubtitle: 'تصفح المعرض لاكتشاف روائع الفخار المغربي اليدوي.',
      browseButton: 'استكشاف القطع',
      subtotal: 'المجموع الفرعي',
      shipping: 'الشحن المؤمن',
      shippingFree: 'مجاني',
      shippingFreeBanner: 'شحن دولي مجاني ومؤمن للطلبات التي تتجاوز 180 يورو.',
      total: 'الإجمالي',
      checkoutCta: 'إتمام الطلب',
      remove: 'إزالة',
      backToBag: 'العودة إلى السلة',
      checkoutTitle: 'بيانات التوصيل',
      fullName: 'الاسم الكامل',
      email: 'البريد الإلكتروني',
      phone: 'رقم الهاتف',
      address: 'العنوان الكامل',
      cityCountry: 'المدينة والبلد',
      paymentMethod: 'طريقة الدفع',
      paymentCard: 'بطاقة بنكية آمنة',
      paymentCod: 'الدفع عند الاستلام',
      placeOrder: 'تأكيد الطلب',
      orderConfirmedTitle: 'تم تأكيد طلبك',
      orderConfirmedSubtitle: 'شكراً لثقتك. يتم الآن تجهيز وتغليف تحفتك الفخارية بعناية في ورشتنا.',
      orderRefLabel: 'رقم المرجع',
      continueShopping: 'مواصلة التصفح',
    },
    footer: {
      tagline: 'دار الفخار المغربي الأصيل. فاس، تامكروت، آسفي ومراكش.',
      languagesLabel: 'اللغات المتوفرة',
      followUs: 'تابعونا',
      newsletterTitle: 'اشترك لتصلك أحدث مجموعات الفخار',
      newsletterSubtitle: 'إصدارات حصرية من فاس وتامكروت وآسفي فور خروجها من الفرن.',
      newsletterPlaceholder: 'أدخل بريدك الإلكتروني',
      newsletterButton: 'اشتراك',
      newsletterSuccess: 'شكراً لك! تم تسجيل اشتراكك بنجاح.',
      atelierAddress: 'الورشة المركزية · حي عين النقبي، فاس، المغرب',
      guarantee: 'أصالة حرفية مضمونة · تغليف مقاوم للصدمات',
      copyright: '© 2026 دار الفخار. جميع الحقوق محفوظة.',
    },
  },
  en: {
    nav: {
      collection: 'Collection',
      gallery: 'Gallery',
      origins: 'Origins',
      atelier: 'Craftsmanship',
      appointment: 'Appointment',
      bag: 'Bag',
      language: 'Language',
    },
    hero: {
      kicker: 'Authentic Moroccan Pottery · Fez · Tamegroute · Safi',
      title: 'Hand-thrown earth, elevated by centuries-old mineral glazes.',
      subtitle:
        'Each piece is shaped, carved, and kiln-fired in Morocco by master artisans. Explore our dynamic gallery to inspect rich clay textures and traditional geometric motifs.',
      primaryCta: 'Explore the Gallery',
      secondaryCta: 'Browse All Pieces',
      captionRegion: '5 historic pottery regions',
      captionCraft: 'Natural clay & mineral pigments',
      captionShipping: 'Insured custom crating',
    },
    filters: {
      all: 'All Pieces',
      fez: 'Fez Cobalt',
      tamegroute: 'Tamegroute Green',
      safi: 'Safi Polychrome',
      terracotta: 'Terracotta & Rif',
      tableware: 'Tableware',
      searchPlaceholder: 'Search motif, city, or vessel...',
      sortFeatured: 'Curated Order',
      sortPriceAsc: 'Price: Low to High',
      sortPriceDesc: 'Price: High to Low',
      spotlightMode: 'Dynamic Gallery',
      gridMode: 'Grid View',
      piecesCount: 'pieces',
      emptyTitle: 'No pottery pieces match your current filter.',
      emptyReset: 'Reset filters',
    },
    gallery: {
      sectionTitle: 'Artisanal Piece Gallery',
      sectionSubtitle:
        'Step through every vessel, zoom into mineral glaze drips and brush strokes, and select the ideal dimension for your space.',
      spotlightHint: 'Hover or click the piece to inspect glaze texture up close',
      zoomEnable: 'Inspect Texture',
      zoomDisable: 'Full Frame',
      previousPiece: 'Previous Piece',
      nextPiece: 'Next Piece',
      originLabel: 'Origin',
      clayLabel: 'Clay',
      techniqueLabel: 'Technique',
      motifLabel: 'Traditional Motif',
      dimensionsLabel: 'Dimensions',
      selectVariant: 'Size & Finish',
      addToBag: 'Add to Bag',
      addedFeedback: 'Added to Bag',
      inspectPiece: 'Details & Sizes',
      inStock: 'Available from Atelier',
    },
    origins: {
      sectionTitle: 'Regional Kilns & Ceramic Signatures',
      sectionSubtitle:
        'From royal Fez cobalt brushwork to wood-fired Saharan emerald glazes, each Moroccan region carries distinct clay and fire.',
      cards: [
        {
          region: 'Fez & Meknes',
          title: 'Cobalt & Arabesques',
          description:
            'Fine alluvial grey clay finished in tin-white enamel and hand-painted freehand with pure cobalt oxide.',
          signature: 'High-gloss glaze · Double fired',
        },
        {
          region: 'Tamegroute · Drâa Valley',
          title: 'Wood-Fired Emerald Glaze',
          description:
            'Ancestral silica and copper oxide glaze yielding deep organic emerald drips that never repeat identically.',
          signature: 'One-of-a-kind · Pit kilns',
        },
        {
          region: 'Safi, Marrakech & Rif Mountains',
          title: 'Polychrome Stars & Raw Clay',
          description:
            'From Safi saffron-and-turquoise eight-pointed stars to hand-built Rif Berber pitchers painted with manganese.',
          signature: 'Mineral pigments · Hand-carved',
        },
      ],
    },
    atelier: {
      title: 'From decanted clay to your table',
      body: 'Our partner workshops refine raw river clay in open-air basins before foot-wheel throwing, sun-drying, and slow kiln firing.',
      points: [
        {
          label: 'Certified lead-free glazes',
          detail: 'Crafted safely for both culinary service and architectural display.',
        },
        {
          label: 'Master potter provenance',
          detail: 'Every piece carries the authentic stamp of its regional guild.',
        },
        {
          label: 'Protected worldwide shipping',
          detail: 'Double-walled molded fiber crating, complimentary above €180.',
        },
      ],
    },
    appointment: {
      kicker: 'Direct Consultation · Morocco (GMT) · 1-on-1 Session',
      title: 'Book an Appointment',
      subtitle:
        'Schedule your consultation directly with Najib Snaike. Fill out the form to reserve your preferred date, time slot, and pottery topic, or reach us by phone and WhatsApp.',
      workingHoursTitle: 'Working Hours',
      formatsTitle: 'Meeting Formats',
      formatsDesc: 'HD Google Meet, Zoom video conference, or direct WhatsApp voice/video call',
      hotlineTitle: 'Direct Hotline',
      languagesTitle: 'Languages Supported',
      languagesDesc: 'English, French, Arabic & 6 more languages available',
      callNow: 'Call Now',
      whatsappNow: 'WhatsApp',
      sendMessageNow: 'Send Message',
      cardHeader: 'Schedule Your Appointment',
      tabForm: 'Book Form',
      tabBookings: 'My Bookings',
      fullNameLabel: 'Full Name',
      fullNamePlaceholder: 'e.g. Sarah Jenkins',
      emailLabel: 'Email Address',
      emailPlaceholder: 'you@company.com',
      phoneLabel: 'Phone / WhatsApp Number',
      phonePlaceholder: '+212 600 00 00 00',
      serviceLabel: 'Service / Topic',
      services: [
        'Bespoke Moroccan Pottery Order',
        'Private Showroom & Atelier Visit',
        'Hospitality, Riad & Restaurant Wholesale',
        'Worldwide Shipping & Custom Packaging',
      ],
      dateLabel: 'Appointment Date',
      timeLabel: 'Preferred Time (GMT)',
      channelLabel: 'Meeting Channel',
      channels: ['WhatsApp Call', 'Phone Call', 'Google Meet', 'WhatsApp Message'],
      notesLabel: 'Message / Project Notes (Optional)',
      notesPlaceholder: 'Briefly describe the pieces, sizes, or questions for the appointment...',
      submitCta: 'Book an Appointment',
      confirmedBanner: 'Your appointment has been booked.',
      sendViaWhatsapp: 'Send Details on WhatsApp',
      emptyBookings: 'No appointments scheduled yet.',
      cancelBooking: 'Cancel',
      statusConfirmed: 'Confirmed',
    },
    cart: {
      title: 'Your Selection',
      emptyTitle: 'Your bag is empty',
      emptySubtitle: 'Explore the gallery to discover hand-crafted Moroccan ceramics.',
      browseButton: 'Browse Collection',
      subtotal: 'Subtotal',
      shipping: 'Insured Shipping',
      shippingFree: 'Complimentary',
      shippingFreeBanner: 'Complimentary insured international shipping on orders over €180.',
      total: 'Total',
      checkoutCta: 'Proceed to Checkout',
      remove: 'Remove',
      backToBag: 'Back to Bag',
      checkoutTitle: 'Delivery Details',
      fullName: 'Full Name',
      email: 'Email Address',
      phone: 'Phone Number',
      address: 'Street Address',
      cityCountry: 'City & Country',
      paymentMethod: 'Payment Method',
      paymentCard: 'Secure Credit Card',
      paymentCod: 'Cash on Delivery',
      placeOrder: 'Confirm Order',
      orderConfirmedTitle: 'Order Confirmed',
      orderConfirmedSubtitle:
        'Thank you for your order. Your pottery is now being wrapped and custom-crated at our workshop.',
      orderRefLabel: 'Order Reference',
      continueShopping: 'Continue Browsing',
    },
    footer: {
      tagline: 'Authentic Moroccan pottery house. Fez, Tamegroute, Safi & Marrakech.',
      languagesLabel: 'Available Languages',
      followUs: 'Connect with us',
      newsletterTitle: 'Stay updated on new pottery collections',
      newsletterSubtitle: 'Receive quiet dispatches when fresh kiln batches leave Fez and Tamegroute.',
      newsletterPlaceholder: 'Enter your email address',
      newsletterButton: 'Subscribe',
      newsletterSuccess: 'Subscribed! Thank you for joining our collection list.',
      atelierAddress: 'Central Atelier · Ain Nokbi Quarter, Fez, Morocco',
      guarantee: 'Verified artisanal provenance · Shock-resistant crating',
      copyright: '© 2026 Dar Al-Fakhar. All rights reserved.',
    },
  },
  es: {
    nav: {
      collection: 'Colección',
      gallery: 'Galería',
      origins: 'Orígenes',
      atelier: 'Oficio',
      appointment: 'Cita',
      bag: 'Cesta',
      language: 'Idioma',
    },
    hero: {
      kicker: 'Cerámica Marroquí Auténtica · Fez · Tamegroute · Safi',
      title: 'Barro moldeado a mano, realzado por esmaltes minerales centenarios.',
      subtitle:
        'Cada pieza se tornea, talla y cuece en Marruecos por maestros artesanos. Recorra nuestra galería dinámica para apreciar cada textura y motivo geométrico.',
      primaryCta: 'Explorar la galería',
      secondaryCta: 'Ver todas las piezas',
      captionRegion: '5 regiones alfareras históricas',
      captionCraft: 'Arcilla natural y pigmentos minerales',
      captionShipping: 'Embalaje a medida asegurado',
    },
    filters: {
      all: 'Todas las piezas',
      fez: 'Azul de Fez',
      tamegroute: 'Verde Tamegroute',
      safi: 'Policromía de Safi',
      terracotta: 'Terracota y Rif',
      tableware: 'Arte de mesa',
      searchPlaceholder: 'Buscar motivo, ciudad o vasija...',
      sortFeatured: 'Selección curada',
      sortPriceAsc: 'Precio: menor a mayor',
      sortPriceDesc: 'Precio: mayor a menor',
      spotlightMode: 'Galería dinámica',
      gridMode: 'Vista cuadrícula',
      piecesCount: 'piezas',
      emptyTitle: 'Ninguna pieza coincide con su búsqueda.',
      emptyReset: 'Restablecer filtros',
    },
    gallery: {
      sectionTitle: 'Galería de piezas artesanales',
      sectionSubtitle:
        'Navegue entre cada creación, amplíe los esmaltes y pinceladas y elija el formato perfecto para su espacio.',
      spotlightHint: 'Pase el cursor o haga clic en la pieza para inspeccionar la textura',
      zoomEnable: 'Inspeccionar textura',
      zoomDisable: 'Vista completa',
      previousPiece: 'Pieza anterior',
      nextPiece: 'Pieza siguiente',
      originLabel: 'Origen',
      clayLabel: 'Arcilla',
      techniqueLabel: 'Técnica',
      motifLabel: 'Motivo tradicional',
      dimensionsLabel: 'Dimensiones',
      selectVariant: 'Formato y acabado',
      addToBag: 'Añadir a la cesta',
      addedFeedback: 'Añadido a la cesta',
      inspectPiece: 'Detalles y medidas',
      inStock: 'Disponible en el taller',
    },
    origins: {
      sectionTitle: 'Regiones Alfareras y Sellos Cerámicos',
      sectionSubtitle:
        'Desde el cobalto real de Fez hasta el esmalte esmeralda cocido a leña en el valle del Draa, cada región aporta un carácter único.',
      cards: [
        {
          region: 'Fez y Meknes',
          title: 'Cobalto y Arabescos',
          description:
            'Arcilla gris decantada con baño de estaño blanco y pinceladas libres con óxido de cobalto puro.',
          signature: 'Acabado brillante · Doble cocción',
        },
        {
          region: 'Tamegroute · Valle del Draa',
          title: 'Esmalte Esmeralda a Fuego de Leña',
          description:
            'Vidriado ancestral de sílice y cobre que crea gotas verde profundo irrepetibles en cada horneado.',
          signature: 'Piezas únicas · Hornos de tierra',
        },
        {
          region: 'Safi, Marrakech y Montañas del Rif',
          title: 'Estrellas Policromadas y Barro Vivo',
          description:
            'Desde estrellas octogonales de Safi hasta cántaros bereberes modelados sin torno y pintados con manganeso.',
          signature: 'Pigmentos naturales · Talla manual',
        },
      ],
    },
    atelier: {
      title: 'De la arcilla decantada a su mesa',
      body: 'Nuestros talleres asociados preparan la tierra en pilas al aire libre antes del torneado a pie, secado al sol y cocción lenta.',
      points: [
        {
          label: 'Esmaltes sin plomo certificados',
          detail: 'Aptos para uso gastronómico y decoración contemporánea.',
        },
        {
          label: 'Trazabilidad del maestro alfarero',
          detail: 'Cada creación lleva el sello de su ciudad y cooperativa.',
        },
        {
          label: 'Envío internacional protegido',
          detail: 'Doble protección en fibra moldeada, gratuito desde 180 €.',
        },
      ],
    },
    appointment: {
      kicker: 'Consulta Directa · Marruecos (GMT) · Sesión 1-a-1',
      title: 'Reservar una Cita',
      subtitle:
        'Programe su consulta directamente con Najib Snaike. Reserve fecha y hora o contáctenos por llamada o WhatsApp.',
      workingHoursTitle: 'Horario de Atención',
      formatsTitle: 'Modalidades',
      formatsDesc: 'Llamada de WhatsApp, teléfono directo, Google Meet o visita al taller',
      hotlineTitle: 'Teléfono Directo y WhatsApp',
      languagesTitle: 'Idiomas Disponibles',
      languagesDesc: 'Español, francés, árabe, inglés y 5 idiomas más',
      callNow: 'Llamar',
      whatsappNow: 'WhatsApp',
      sendMessageNow: 'Enviar mensaje',
      cardHeader: 'Programe su Cita',
      tabForm: 'Formulario',
      tabBookings: 'Mis Citas',
      fullNameLabel: 'Nombre completo',
      fullNamePlaceholder: 'ej. Lucía García',
      emailLabel: 'Correo electrónico',
      emailPlaceholder: 'usted@empresa.com',
      phoneLabel: 'Teléfono / WhatsApp',
      phonePlaceholder: '+212 600 00 00 00',
      serviceLabel: 'Servicio / Tema',
      services: [
        'Pedido de cerámica marroquí a medida',
        'Visita privada al taller y showroom',
        'Hostelería, riads y pedidos mayoristas',
        'Envío internacional y embalaje especial',
      ],
      dateLabel: 'Fecha deseada',
      timeLabel: 'Hora preferida (GMT)',
      channelLabel: 'Canal de reunión',
      channels: ['Llamada WhatsApp', 'Llamada telefónica', 'Google Meet', 'Mensaje WhatsApp'],
      notesLabel: 'Mensaje / Notas (Opcional)',
      notesPlaceholder: 'Describa brevemente las piezas o consultas...',
      submitCta: 'Confirmar Cita',
      confirmedBanner: 'Su cita ha sido registrada.',
      sendViaWhatsapp: 'Enviar por WhatsApp',
      emptyBookings: 'No tiene citas programadas todavía.',
      cancelBooking: 'Cancelar',
      statusConfirmed: 'Confirmada',
    },
    cart: {
      title: 'Su selección',
      emptyTitle: 'Su cesta está vacía',
      emptySubtitle: 'Explore la galería para descubrir nuestras cerámicas marroquíes.',
      browseButton: 'Ver colección',
      subtotal: 'Subtotal',
      shipping: 'Envío asegurado',
      shippingFree: 'Gratuito',
      shippingFreeBanner: 'Envío internacional asegurado gratuito en pedidos superiores a 180 €.',
      total: 'Total',
      checkoutCta: 'Finalizar pedido',
      remove: 'Eliminar',
      backToBag: 'Volver a la cesta',
      checkoutTitle: 'Datos de entrega',
      fullName: 'Nombre completo',
      email: 'Correo electrónico',
      phone: 'Teléfono',
      address: 'Dirección postal',
      cityCountry: 'Ciudad y País',
      paymentMethod: 'Método de pago',
      paymentCard: 'Tarjeta bancaria segura',
      paymentCod: 'Pago contra reembolso',
      placeOrder: 'Confirmar pedido',
      orderConfirmedTitle: 'Pedido confirmado',
      orderConfirmedSubtitle:
        'Gracias por su compra. Estamos preparando y protegiendo su pieza artesanal en el taller.',
      orderRefLabel: 'Referencia del pedido',
      continueShopping: 'Seguir explorando',
    },
    footer: {
      tagline: 'Casa de cerámica marroquí auténtica. Fez, Tamegroute, Safi y Marrakech.',
      languagesLabel: 'Idiomas disponibles',
      followUs: 'Síguenos',
      newsletterTitle: 'Novedades de nuestras colecciones',
      newsletterSubtitle: 'Reciba avisos de nuevas piezas recién salidas del horno.',
      newsletterPlaceholder: 'Su correo electrónico',
      newsletterButton: 'Suscribirse',
      newsletterSuccess: '¡Suscripción confirmada! Gracias por acompañarnos.',
      atelierAddress: 'Taller central · Barrio Ain Nokbi, Fez, Marruecos',
      guarantee: 'Autenticidad artesanal garantizada · Embalaje antigolpes',
      copyright: '© 2026 Dar Al-Fakhar. Todos los derechos reservados.',
    },
  },
  it: {
    nav: {
      collection: 'Collezione',
      gallery: 'Galleria',
      origins: 'Origini',
      atelier: 'Maestria',
      appointment: 'Appuntamento',
      bag: 'Carrello',
      language: 'Lingua',
    },
    hero: {
      kicker: 'Ceramica Marocchina Autentica · Fès · Tamegroute · Safi',
      title: 'Terra plasmata a mano, impreziosita da smalti minerali secolari.',
      subtitle:
        'Ogni opera è tornita, incisa e cotta in Marocco da maestri ceramisti. Esplorate la nostra galleria dinamica per ammirare le trame degli smalti e i motivi tradizionali.',
      primaryCta: 'Esplora la galleria',
      secondaryCta: 'Vedi tutte le opere',
      captionRegion: '5 regioni ceramiche storiche',
      captionCraft: 'Argilla naturale e pigmenti minerali',
      captionShipping: 'Imballaggio su misura assicurato',
    },
    filters: {
      all: 'Tutte le opere',
      fez: 'Blu di Fès',
      tamegroute: 'Verde Tamegroute',
      safi: 'Policromia di Safi',
      terracotta: 'Terracotta e Rif',
      tableware: 'Arte della tavola',
      searchPlaceholder: 'Cerca motivo, città o vaso...',
      sortFeatured: 'Selezione curata',
      sortPriceAsc: 'Prezzo crescente',
      sortPriceDesc: 'Prezzo decrescente',
      spotlightMode: 'Galleria dinamica',
      gridMode: 'Vista griglia',
      piecesCount: 'opere',
      emptyTitle: 'Nessuna opera corrisponde alla ricerca.',
      emptyReset: 'Ripristina filtri',
    },
    gallery: {
      sectionTitle: 'Galleria delle opere artigianali',
      sectionSubtitle:
        'Sfogliate ogni creazione, ingrandite i dettagli dello smalto e scegliete la dimensione ideale per i vostri ambienti.',
      spotlightHint: 'Passate il cursore o cliccate sull’opera per ispezionare lo smalto',
      zoomEnable: 'Ispeziona trama',
      zoomDisable: 'Vista intera',
      previousPiece: 'Opera precedente',
      nextPiece: 'Opera successiva',
      originLabel: 'Origine',
      clayLabel: 'Argilla',
      techniqueLabel: 'Tecnica',
      motifLabel: 'Motivo tradizionale',
      dimensionsLabel: 'Dimensioni',
      selectVariant: 'Formato e finitura',
      addToBag: 'Aggiungi al carrello',
      addedFeedback: 'Aggiunto al carrello',
      inspectPiece: 'Dettagli e formati',
      inStock: 'Disponibile in laboratorio',
    },
    origins: {
      sectionTitle: 'Territori e Firme Ceramiche',
      sectionSubtitle:
        'Dal cobalto reale di Fès alle colature smeraldo cotte a legna nella valle del Drâa, ogni regione custodisce un fuoco unico.',
      cards: [
        {
          region: 'Fès e Meknès',
          title: 'Cobalto e Arabeschi',
          description:
            'Argilla grigia alluvionale smaltata a stagno bianco e dipinta a mano libera con ossido di cobalto puro.',
          signature: 'Finitura lucida · Doppia cottura',
        },
        {
          region: 'Tamegroute · Valle del Drâa',
          title: 'Smalto Smeraldo a Fuoco di Legna',
          description:
            'Invetriatura ancestrale di silice e rame che produce colature verde intenso irripetibili.',
          signature: 'Pezzi unici · Forni tradizionali',
        },
        {
          region: 'Safi, Marrakech e Montagne del Rif',
          title: 'Stelle Policrome e Terra Cruda',
          description:
            'Dalle geometrie ottagonali di Safi alle brocche berbere modellate a mano e decorate al manganese.',
          signature: 'Pigmenti naturali · Incisione a mano',
        },
      ],
    },
    atelier: {
      title: 'Dall’argilla decantata alla vostra tavola',
      body: 'Le nostre cooperative partner purificano la terra in vasche all’aperto prima della tornitura a piede, essiccazione al sole e cottura lenta.',
      points: [
        {
          label: 'Smalti certificati senza piombo',
          detail: 'Sicuri per l’uso alimentare e l’arredo contemporaneo.',
        },
        {
          label: 'Tracciabilità del maestro vasaio',
          detail: 'Ogni pezzo reca il marchio autentico della propria città.',
        },
        {
          label: 'Spedizione internazionale protetta',
          detail: 'Imballo sagomato a doppia protezione, gratuito oltre 180 €.',
        },
      ],
    },
    appointment: {
      kicker: 'Consulenza Diretta · Marocco (GMT) · Sessione 1-a-1',
      title: 'Prenota un Appuntamento',
      subtitle:
        'Pianifica una consulenza diretta con Najib Snaike. Compila il modulo per scegliere data e orario oppure chiamaci o scrivici su WhatsApp.',
      workingHoursTitle: 'Orari di Apertura',
      formatsTitle: 'Modalità d’incontro',
      formatsDesc: 'Chiamata WhatsApp, telefono diretto, Google Meet o visita in atelier',
      hotlineTitle: 'Linea Diretta & WhatsApp',
      languagesTitle: 'Lingue Supportate',
      languagesDesc: 'Italiano, francese, arabo, inglese e altre 5 lingue',
      callNow: 'Chiama ora',
      whatsappNow: 'WhatsApp',
      sendMessageNow: 'Invia messaggio',
      cardHeader: 'Fissa il tuo Appuntamento',
      tabForm: 'Modulo',
      tabBookings: 'Prenotazioni',
      fullNameLabel: 'Nome e cognome',
      fullNamePlaceholder: 'es. Marco Rossi',
      emailLabel: 'Indirizzo e-mail',
      emailPlaceholder: 'tu@azienda.com',
      phoneLabel: 'Telefono / WhatsApp',
      phonePlaceholder: '+212 600 00 00 00',
      serviceLabel: 'Servizio / Argomento',
      services: [
        'Ordine ceramica marocchina su misura',
        'Visita privata in laboratorio e showroom',
        'Forniture per ristoranti, riad e hotel',
        'Spedizione internazionale e imballaggio',
      ],
      dateLabel: 'Data desiderata',
      timeLabel: 'Orario (GMT)',
      channelLabel: 'Canale preferito',
      channels: ['Chiamata WhatsApp', 'Chiamata telefonica', 'Google Meet', 'Messaggio WhatsApp'],
      notesLabel: 'Messaggio / Note (Opzionale)',
      notesPlaceholder: 'Descrivi i pezzi di tuo interesse o le tue domande...',
      submitCta: 'Conferma Appuntamento',
      confirmedBanner: 'Appuntamento registrato con successo.',
      sendViaWhatsapp: 'Invia dettagli su WhatsApp',
      emptyBookings: 'Nessun appuntamento programmato.',
      cancelBooking: 'Annulla',
      statusConfirmed: 'Confermato',
    },
    cart: {
      title: 'La vostra selezione',
      emptyTitle: 'Il carrello è vuoto',
      emptySubtitle: 'Esplorate la galleria per scoprire le ceramiche fatte a mano.',
      browseButton: 'Scopri la collezione',
      subtotal: 'Subtotale',
      shipping: 'Spedizione assicurata',
      shippingFree: 'Gratuita',
      shippingFreeBanner: 'Spedizione internazionale assicurata gratuita per ordini superiori a 180 €.',
      total: 'Totale',
      checkoutCta: 'Procedi all’ordine',
      remove: 'Rimuovi',
      backToBag: 'Torna al carrello',
      checkoutTitle: 'Dettagli di consegna',
      fullName: 'Nome e cognome',
      email: 'Indirizzo e-mail',
      phone: 'Telefono',
      address: 'Indirizzo',
      cityCountry: 'Città e Paese',
      paymentMethod: 'Metodo di pagamento',
      paymentCard: 'Carta di credito sicura',
      paymentCod: 'Pagamento alla consegna',
      placeOrder: 'Conferma ordine',
      orderConfirmedTitle: 'Ordine confermato',
      orderConfirmedSubtitle:
        'Grazie per la fiducia. La vostra opera è in fase di preparazione e imballaggio nel nostro laboratorio.',
      orderRefLabel: 'Riferimento ordine',
      continueShopping: 'Continua la visita',
    },
    footer: {
      tagline: 'Casa di ceramica marocchina autentica. Fès, Tamegroute, Safi e Marrakech.',
      languagesLabel: 'Lingue disponibili',
      followUs: 'Seguici',
      newsletterTitle: 'Aggiornamenti sulle nuove collezioni',
      newsletterSubtitle: 'Ricevi anteprime sulle nuove cotture artigianali da Fès e Tamegroute.',
      newsletterPlaceholder: 'Il tuo indirizzo e-mail',
      newsletterButton: 'Iscriviti',
      newsletterSuccess: 'Iscrizione confermata! Grazie.',
      atelierAddress: 'Laboratorio centrale · Quartiere Ain Nokbi, Fès, Marocco',
      guarantee: 'Autenticità artigianale garantita · Imballaggio antiurto',
      copyright: '© 2026 Dar Al-Fakhar. Tutti i diritti riservati.',
    },
  },
  pt: {
    nav: {
      collection: 'Coleção',
      gallery: 'Galeria',
      origins: 'Origens',
      atelier: 'Ofício',
      appointment: 'Agendamento',
      bag: 'Sacola',
      language: 'Idioma',
    },
    hero: {
      kicker: 'Cerâmica Marroquina Autêntica · Fez · Tamegroute · Safi',
      title: 'Barro moldado à mão, exaltado por esmaltes minerais seculares.',
      subtitle:
        'Cada peça é torneada, esculpida e cozida em Marrocos por mestres artesãos. Explore nossa galeria dinâmica para observar a riqueza das texturas e motivos tradicionais.',
      primaryCta: 'Explorar a galeria',
      secondaryCta: 'Ver todas as peças',
      captionRegion: '5 regiões oleiras históricas',
      captionCraft: 'Argila natural e pigmentos minerais',
      captionShipping: 'Embalagem sob medida segurada',
    },
    filters: {
      all: 'Todas as peças',
      fez: 'Azul de Fez',
      tamegroute: 'Verde Tamegroute',
      safi: 'Policromia de Safi',
      terracotta: 'Terracota e Rife',
      tableware: 'Mesa posta',
      searchPlaceholder: 'Pesquisar motivo, cidade ou vaso...',
      sortFeatured: 'Seleção curada',
      sortPriceAsc: 'Menor preço',
      sortPriceDesc: 'Maior preço',
      spotlightMode: 'Galeria dinâmica',
      gridMode: 'Vista em grade',
      piecesCount: 'peças',
      emptyTitle: 'Nenhuma peça corresponde à sua pesquisa.',
      emptyReset: 'Limpar filtros',
    },
    gallery: {
      sectionTitle: 'Galeria de peças artesanais',
      sectionSubtitle:
        'Navegue entre cada criação, amplie o brilho dos esmaltes e escolha o tamanho ideal para o seu ambiente.',
      spotlightHint: 'Passe o mouse ou clique na peça para inspecionar a textura do esmalte',
      zoomEnable: 'Inspecionar textura',
      zoomDisable: 'Visão completa',
      previousPiece: 'Peça anterior',
      nextPiece: 'Próxima peça',
      originLabel: 'Origem',
      clayLabel: 'Argila',
      techniqueLabel: 'Técnica',
      motifLabel: 'Motivo tradicional',
      dimensionsLabel: 'Dimensões',
      selectVariant: 'Tamanho e acabamento',
      addToBag: 'Adicionar à sacola',
      addedFeedback: 'Adicionado à sacola',
      inspectPiece: 'Detalhes e tamanhos',
      inStock: 'Disponível no ateliê',
    },
    origins: {
      sectionTitle: 'Regiões Oleiras e Assinaturas Cerâmicas',
      sectionSubtitle:
        'Do azul cobalto real de Fez ao verde esmeralda cozido a lenha no vale do Drâa, cada região possui uma identidade singular.',
      cards: [
        {
          region: 'Fez e Meknès',
          title: 'Cobalto e Arabescos',
          description:
            'Argila cinza aluvial esmaltada com estanho branco e pintada à mão livre com óxido de cobalto puro.',
          signature: 'Acabamento brilhante · Dupla queima',
        },
        {
          region: 'Tamegroute · Vale do Drâa',
          title: 'Esmalte Esmeralda a Fogo de Lenha',
          description:
            'Vidrado ancestral de sílica e cobre que cria escorrimentos verde-profundo irrepetíveis.',
          signature: 'Peças únicas · Fornos tradicionais',
        },
        {
          region: 'Safi, Marrakech e Montanhas do Rife',
          title: 'Estrelas Policromadas e Barro Vivo',
          description:
            'Das estrelas octogonais de Safi aos jarros berberes moldados à mão e pintados com manganês.',
          signature: 'Pigmentos naturais · Entalhe manual',
        },
      ],
    },
    atelier: {
      title: 'Da argila decantada até a sua mesa',
      body: 'Nossas cooperativas parceiras preparam o barro em tanques ao ar livre antes da modelagem no torno de pé e queima lenta.',
      points: [
        {
          label: 'Esmaltes livres de chumbo',
          detail: 'Seguros para uso culinário e decoração contemporânea.',
        },
        {
          label: 'Origem rastreada por artesão',
          detail: 'Cada peça traz a marca autêntica de sua cidade e oficina.',
        },
        {
          label: 'Envio internacional protegido',
          detail: 'Proteção dupla moldada, com frete grátis acima de € 180.',
        },
      ],
    },
    appointment: {
      kicker: 'Consulta Direta · Marrocos (GMT) · Sessão Individual',
      title: 'Agendar Atendimento',
      subtitle:
        'Agende diretamente com Najib Snaike. Reserve data e horário ou entre em contato por ligação ou WhatsApp.',
      workingHoursTitle: 'Horário de Atendimento',
      formatsTitle: 'Formatos',
      formatsDesc: 'Chamada WhatsApp, telefone direto, Google Meet ou visita ao ateliê',
      hotlineTitle: 'Linha Direta & WhatsApp',
      languagesTitle: 'Idiomas Disponíveis',
      languagesDesc: 'Português, francês, árabe, inglês e mais 5 idiomas',
      callNow: 'Ligar agora',
      whatsappNow: 'WhatsApp',
      sendMessageNow: 'Enviar mensagem',
      cardHeader: 'Agende seu Horário',
      tabForm: 'Formulário',
      tabBookings: 'Meus Agendamentos',
      fullNameLabel: 'Nome completo',
      fullNamePlaceholder: 'ex. Ana Silva',
      emailLabel: 'E-mail',
      emailPlaceholder: 'voce@empresa.com',
      phoneLabel: 'Telefone / WhatsApp',
      phonePlaceholder: '+212 600 00 00 00',
      serviceLabel: 'Serviço / Assunto',
      services: [
        'Encomenda de cerâmica sob medida',
        'Visita privada ao ateliê',
        'Restaurantes, riads e atacado',
        'Envio internacional e embalagem',
      ],
      dateLabel: 'Data',
      timeLabel: 'Horário (GMT)',
      channelLabel: 'Canal preferido',
      channels: ['Chamada WhatsApp', 'Ligação telefônica', 'Google Meet', 'Mensagem WhatsApp'],
      notesLabel: 'Mensagem / Observações (Opcional)',
      notesPlaceholder: 'Descreva as peças ou dúvidas...',
      submitCta: 'Confirmar Agendamento',
      confirmedBanner: 'Agendamento registrado com sucesso.',
      sendViaWhatsapp: 'Enviar detalhes no WhatsApp',
      emptyBookings: 'Nenhum agendamento realizado ainda.',
      cancelBooking: 'Cancelar',
      statusConfirmed: 'Confirmado',
    },
    cart: {
      title: 'Sua seleção',
      emptyTitle: 'Sua sacola está vazia',
      emptySubtitle: 'Explore a galeria para descobrir nossas cerâmicas feitas à mão.',
      browseButton: 'Ver coleção',
      subtotal: 'Subtotal',
      shipping: 'Frete segurado',
      shippingFree: 'Gratuito',
      shippingFreeBanner: 'Frete internacional segurado gratuito em pedidos acima de € 180.',
      total: 'Total',
      checkoutCta: 'Finalizar pedido',
      remove: 'Remover',
      backToBag: 'Voltar à sacola',
      checkoutTitle: 'Dados de entrega',
      fullName: 'Nome completo',
      email: 'E-mail',
      phone: 'Telefone',
      address: 'Endereço completo',
      cityCountry: 'Cidade e País',
      paymentMethod: 'Forma de pagamento',
      paymentCard: 'Cartão de crédito seguro',
      paymentCod: 'Pagamento na entrega',
      placeOrder: 'Confirmar pedido',
      orderConfirmedTitle: 'Pedido confirmado',
      orderConfirmedSubtitle:
        'Obrigado pela preferência. Sua peça está sendo cuidadosamente embalada em nosso ateliê.',
      orderRefLabel: 'Referência do pedido',
      continueShopping: 'Continuar explorando',
    },
    footer: {
      tagline: 'Casa de cerâmica marroquina autêntica. Fez, Tamegroute, Safi e Marrakech.',
      languagesLabel: 'Idiomas disponíveis',
      followUs: 'Siga-nos',
      newsletterTitle: 'Receba novidades das novas coleções',
      newsletterSubtitle: 'Saiba em primeira mão quando novas peças saírem do forno.',
      newsletterPlaceholder: 'Seu endereço de e-mail',
      newsletterButton: 'Inscrever-se',
      newsletterSuccess: 'Inscrição confirmada! Obrigado.',
      atelierAddress: 'Ateliê central · Bairro Ain Nokbi, Fez, Marrocos',
      guarantee: 'Autenticidade artesanal garantida · Embalagem anti-impacto',
      copyright: '© 2026 Dar Al-Fakhar. Todos os direitos reservados.',
    },
  },
  de: {
    nav: {
      collection: 'Kollektion',
      gallery: 'Galerie',
      origins: 'Herkunft',
      atelier: 'Handwerk',
      appointment: 'Termin',
      bag: 'Warenkorb',
      language: 'Sprache',
    },
    hero: {
      kicker: 'Authentische Marokkanische Keramik · Fès · Tamegroute · Safi',
      title: 'Handgeformter Ton, veredelt durch jahrhundertealte Mineralglasuren.',
      subtitle:
        'Jedes Stück wird in Marokko von Meisterhand gedreht, geschnitzt und gebrannt. Entdecken Sie unsere dynamische Galerie für feine Texturen und traditionelle Ornamente.',
      primaryCta: 'Galerie entdecken',
      secondaryCta: 'Alle Stücke ansehen',
      captionRegion: '5 historische Töpferregionen',
      captionCraft: 'Naturton und Mineralpigmente',
      captionShipping: 'Versicherter Spezialversand',
    },
    filters: {
      all: 'Alle Stücke',
      fez: 'Fès-Kobalt',
      tamegroute: 'Tamegroute-Grün',
      safi: 'Safi-Polychrom',
      terracotta: 'Terrakotta & Rif',
      tableware: 'Tafelkultur',
      searchPlaceholder: 'Nach Motiv, Stadt oder Gefäß suchen...',
      sortFeatured: 'Kuratierte Auswahl',
      sortPriceAsc: 'Preis aufsteigend',
      sortPriceDesc: 'Preis absteigend',
      spotlightMode: 'Dynamische Galerie',
      gridMode: 'Rasteransicht',
      piecesCount: 'Stücke',
      emptyTitle: 'Keine Keramik entspricht Ihrer Auswahl.',
      emptyReset: 'Filter zurücksetzen',
    },
    gallery: {
      sectionTitle: 'Galerie der Meisterstücke',
      sectionSubtitle:
        'Wechseln Sie zwischen den Objekten, zoomen Sie in Glasurverläufe hinein und wählen Sie das passende Format.',
      spotlightHint: 'Fahren Sie über das Objekt oder klicken Sie zur Nahansicht der Glasur',
      zoomEnable: 'Textur prüfen',
      zoomDisable: 'Gesamtansicht',
      previousPiece: 'Vorheriges Stück',
      nextPiece: 'Nächstes Stück',
      originLabel: 'Herkunft',
      clayLabel: 'Tonart',
      techniqueLabel: 'Technik',
      motifLabel: 'Traditionelles Motiv',
      dimensionsLabel: 'Maße',
      selectVariant: 'Größe & Ausführung',
      addToBag: 'In den Warenkorb',
      addedFeedback: 'Im Warenkorb',
      inspectPiece: 'Details & Maße',
      inStock: 'Im Atelier verfügbar',
    },
    origins: {
      sectionTitle: 'Regionale Brennöfen & Handschriften',
      sectionSubtitle:
        'Vom königlichen Fès-Kobalt bis zur holzgebrannten Smaragdglasur aus der Sahara prägen Erde und Feuer jede Region.',
      cards: [
        {
          region: 'Fès & Meknès',
          title: 'Kobalt & Arabesken',
          description:
            'Feiner Schwemmlandton mit weißer Zinnglasur und freihändiger Pinselmalerei aus reinem Kobaltoxid.',
          signature: 'Hochglanz · Zweifach gebrannt',
        },
        {
          region: 'Tamegroute · Drâa-Tal',
          title: 'Holzgebrannte Smaragdglasur',
          description:
            'Überlieferte Quarz-Kupfer-Glasur mit tiefgrünen Läufern, die jedes Gefäß zu einem Unikat macht.',
          signature: 'Einzelstücke · Erdöfen',
        },
        {
          region: 'Safi, Marrakech & Rif-Gebirge',
          title: 'Polychrome Sterne & Rohton',
          description:
            'Von achtzackigen Sternen aus Safi bis zu freihand aufgebauten Berber-Krügen mit Manganmalerei.',
          signature: 'Mineralpigmente · Handschnitzerei',
        },
      ],
    },
    atelier: {
      title: 'Vom geschlämmten Ton bis auf Ihren Tisch',
      body: 'Unsere Partnerwerkstätten reinigen den Flusston in offenen Becken vor dem Drehen auf der Fußscheibe, Trocknen in der Sonne und langsamen Brand.',
      points: [
        {
          label: 'Zertifizierte bleifreie Glasuren',
          detail: 'Sicher für den kulinarischen Alltag und zeitgenössisches Interieur.',
        },
        {
          label: 'Signatur des Töpfermeisters',
          detail: 'Jedes Stück trägt den Herkunftsnachweis seiner Gilde.',
        },
        {
          label: 'Geschützter Weltversand',
          detail: 'Doppelte Formfaser-Polsterung, versandkostenfrei ab 180 €.',
        },
      ],
    },
    appointment: {
      kicker: 'Direkte Beratung · Marokko (GMT) · Einzelgespräch',
      title: 'Termin vereinbaren',
      subtitle:
        'Vereinbaren Sie Ihren Beratungstermin direkt mit Najib Snaike. Reservieren Sie Datum und Uhrzeit oder kontaktieren Sie uns per Anruf und WhatsApp.',
      workingHoursTitle: 'Öffnungszeiten',
      formatsTitle: 'Gesprächsformate',
      formatsDesc: 'WhatsApp-Anruf, Telefon, Google Meet oder Atelierbesuch',
      hotlineTitle: 'Direkt-Hotline & WhatsApp',
      languagesTitle: 'Unterstützte Sprachen',
      languagesDesc: 'Deutsch, Französisch, Arabisch, Englisch & 5 weitere Sprachen',
      callNow: 'Anrufen',
      whatsappNow: 'WhatsApp',
      sendMessageNow: 'Nachricht senden',
      cardHeader: 'Termin buchen',
      tabForm: 'Formular',
      tabBookings: 'Meine Termine',
      fullNameLabel: 'Vollständiger Name',
      fullNamePlaceholder: 'z.B. Anna Weber',
      emailLabel: 'E-Mail-Adresse',
      emailPlaceholder: 'sie@firma.de',
      phoneLabel: 'Telefon / WhatsApp',
      phonePlaceholder: '+212 600 00 00 00',
      serviceLabel: 'Anliegen / Service',
      services: [
        'Maßgefertigte Keramikbestellung',
        'Privater Atelier- & Showroom-Besuch',
        'Gastronomie, Riads & Großhandel',
        'Weltweiter Versand & Spezialverpackung',
      ],
      dateLabel: 'Wunschdatum',
      timeLabel: 'Uhrzeit (GMT)',
      channelLabel: 'Kanal',
      channels: ['WhatsApp-Anruf', 'Telefonanruf', 'Google Meet', 'WhatsApp-Nachricht'],
      notesLabel: 'Nachricht / Hinweise (Optional)',
      notesPlaceholder: 'Beschreiben Sie gewünschte Gefäße oder Fragen...',
      submitCta: 'Termin bestätigen',
      confirmedBanner: 'Ihr Termin wurde gespeichert.',
      sendViaWhatsapp: 'Details per WhatsApp senden',
      emptyBookings: 'Noch keine Termine gebucht.',
      cancelBooking: 'Stornieren',
      statusConfirmed: 'Bestätigt',
    },
    cart: {
      title: 'Ihre Auswahl',
      emptyTitle: 'Ihr Warenkorb ist leer',
      emptySubtitle: 'Entdecken Sie unsere handgefertigten marokkanischen Keramiken in der Galerie.',
      browseButton: 'Kollektion ansehen',
      subtotal: 'Zwischensumme',
      shipping: 'Versicherter Versand',
      shippingFree: 'Kostenlos',
      shippingFreeBanner: 'Kostenloser versicherter internationaler Versand ab 180 €.',
      total: 'Gesamtbetrag',
      checkoutCta: 'Zur Kasse',
      remove: 'Entfernen',
      backToBag: 'Zurück zum Warenkorb',
      checkoutTitle: 'Lieferadresse',
      fullName: 'Vollständiger Name',
      email: 'E-Mail-Adresse',
      phone: 'Telefonnummer',
      address: 'Straße und Hausnummer',
      cityCountry: 'Stadt & Land',
      paymentMethod: 'Zahlungsart',
      paymentCard: 'Sichere Kreditkarte',
      paymentCod: 'Nachnahme bei Lieferung',
      placeOrder: 'Bestellung bestätigen',
      orderConfirmedTitle: 'Bestellung bestätigt',
      orderConfirmedSubtitle:
        'Vielen Dank für Ihr Vertrauen. Ihr Unikat wird in unserer Werkstatt sorgfältig verpackt.',
      orderRefLabel: 'Bestellnummer',
      continueShopping: 'Weiter stöbern',
    },
    footer: {
      tagline: 'Haus für authentische marokkanische Keramik. Fès, Tamegroute, Safi & Marrakech.',
      languagesLabel: 'Verfügbare Sprachen',
      followUs: 'Folgen Sie uns',
      newsletterTitle: 'Neuigkeiten zu neuen Kollektionen',
      newsletterSubtitle: 'Erhalten Sie Hinweise zu frisch gebrannten Unikaten aus Fès & Tamegroute.',
      newsletterPlaceholder: 'Ihre E-Mail-Adresse',
      newsletterButton: 'Abonnieren',
      newsletterSuccess: 'Erfolgreich angemeldet! Vielen Dank.',
      atelierAddress: 'Zentralatelier · Viertel Ain Nokbi, Fès, Marokko',
      guarantee: 'Geprüfte Handwerkskunst · Stoßsichere Verpackung',
      copyright: '© 2026 Dar Al-Fakhar. Alle Rechte vorbehalten.',
    },
  },
  ru: {
    nav: {
      collection: 'Коллекция',
      gallery: 'Галерея',
      origins: 'Истоки',
      atelier: 'Мастерство',
      appointment: 'Запись',
      bag: 'Корзина',
      language: 'Язык',
    },
    hero: {
      kicker: 'Подлинная марокканская керамика · Фес · Тамегрут · Сафи',
      title: 'Глина ручной работы, украшенная многовековыми минеральными глазурями.',
      subtitle:
        'Каждое изделие вылеплено, расписано и обожжено в Марокко мастерами-гончарами. Исследуйте нашу динамическую галерею, чтобы рассмотреть живую фактуру и традиционные орнаменты.',
      primaryCta: 'Открыть галерею',
      secondaryCta: 'Все изделия',
      captionRegion: '5 исторических центров керамики',
      captionCraft: 'Природная глина и минеральные пигменты',
      captionShipping: 'Надёжная индивидуальная упаковка',
    },
    filters: {
      all: 'Все изделия',
      fez: 'Кобальт Феса',
      tamegroute: 'Изумруд Тамегрута',
      safi: 'Полихромия Сафи',
      terracotta: 'Терракота и Риф',
      tableware: 'Сервировка',
      searchPlaceholder: 'Поиск по узору, городу или форме...',
      sortFeatured: 'Выбор куратора',
      sortPriceAsc: 'Сначала дешевле',
      sortPriceDesc: 'Сначала дороже',
      spotlightMode: 'Динамическая галерея',
      gridMode: 'Сетка',
      piecesCount: 'изделий',
      emptyTitle: 'По вашему запросу ничего не найдено.',
      emptyReset: 'Сбросить фильтры',
    },
    gallery: {
      sectionTitle: 'Галерея авторской керамики',
      sectionSubtitle:
        'Перелистывайте изделия, увеличивайте глазурь для детального осмотра и выбирайте подходящий размер.',
      spotlightHint: 'Наведите курсор или нажмите на изделие, чтобы рассмотреть фактуру глазури',
      zoomEnable: 'Увеличить фактуру',
      zoomDisable: 'Общий вид',
      previousPiece: 'Предыдущее изделие',
      nextPiece: 'Следующее изделие',
      originLabel: 'Происхождение',
      clayLabel: 'Глина',
      techniqueLabel: 'Техника',
      motifLabel: 'Традиционный узор',
      dimensionsLabel: 'Размеры',
      selectVariant: 'Размер и отделка',
      addToBag: 'В корзину',
      addedFeedback: 'Добавлено в корзину',
      inspectPiece: 'Подробнее и размеры',
      inStock: 'В наличии в мастерской',
    },
    origins: {
      sectionTitle: 'Региональные школы и печати мастеров',
      sectionSubtitle:
        'От королевского кобальта Феса до изумрудной глазури пустыни Драа — каждый регион Марокко хранит свой огонь и глину.',
      cards: [
        {
          region: 'Фес и Мекнес',
          title: 'Кобальт и арабески',
          description:
            'Тонкая серая глина с белой оловянной эмалью и ручной росписью чистым оксидом кобальта.',
          signature: 'Глянцевый блеск · Двойной обжиг',
        },
        {
          region: 'Тамегрут · Долина Драа',
          title: 'Изумрудная глазурь на дровах',
          description:
            'Древний состав из кремнезёма и меди даёт глубокие изумрудные потёки, неповторимые на каждом сосуде.',
          signature: 'Единственные экземпляры · Земляные печи',
        },
        {
          region: 'Сафи, Марракеш и горы Риф',
          title: 'Полихромные звёзды и живая глина',
          description:
            'От восьмиконечных звёзд Сафи до берберских кувшинов ручной лепки с росписью марганцем.',
          signature: 'Минеральные краски · Ручная резьба',
        },
      ],
    },
    atelier: {
      title: 'От очищенной глины к вашему столу',
      body: 'Мастерские-партнёры отстаивают речную глину в открытых бассейнах перед формовкой на ножном круге, солнечной сушкой и медленным обжигом.',
      points: [
        {
          label: 'Глазури без свинца',
          detail: 'Безопасны для подачи блюд и современного интерьера.',
        },
        {
          label: 'Клеймо мастера-гончара',
          detail: 'Каждое изделие отмечено подлинной печатью своей гильдии.',
        },
        {
          label: 'Защищённая доставка по миру',
          detail: 'Двойная формованная защита, бесплатно при заказе от 180 €.',
        },
      ],
    },
    appointment: {
      kicker: 'Прямая консультация · Марокко (GMT) · 1-на-1',
      title: 'Записаться на приём',
      subtitle:
        'Запланируйте консультацию с Наджибом Снайке. Выберите дату и время или свяжитесь с нами по телефону и WhatsApp.',
      workingHoursTitle: 'Часы работы',
      formatsTitle: 'Форматы встречи',
      formatsDesc: 'Звонок WhatsApp, телефон, Google Meet или визит в мастерскую',
      hotlineTitle: 'Прямая линия и WhatsApp',
      languagesTitle: 'Языки консультации',
      languagesDesc: 'Русский, французский, арабский, английский и ещё 5 языков',
      callNow: 'Позвонить',
      whatsappNow: 'WhatsApp',
      sendMessageNow: 'Написать',
      cardHeader: 'Назначить встречу',
      tabForm: 'Форма записи',
      tabBookings: 'Мои записи',
      fullNameLabel: 'Полное имя',
      fullNamePlaceholder: 'напр. Елена Иванова',
      emailLabel: 'Эл. почта',
      emailPlaceholder: 'you@company.com',
      phoneLabel: 'Телефон / WhatsApp',
      phonePlaceholder: '+212 600 00 00 00',
      serviceLabel: 'Тема обращения',
      services: [
        'Индивидуальный заказ керамики',
        'Частный визит в мастерскую и шоурум',
        'Оптовые заказы для ресторанов и отелей',
        'Международная доставка и упаковка',
      ],
      dateLabel: 'Дата',
      timeLabel: 'Время (GMT)',
      channelLabel: 'Канал связи',
      channels: ['Звонок WhatsApp', 'Телефонный звонок', 'Google Meet', 'Сообщение WhatsApp'],
      notesLabel: 'Сообщение / Пожелания (необязательно)',
      notesPlaceholder: 'Опишите интересующие изделия или вопросы...',
      submitCta: 'Подтвердить запись',
      confirmedBanner: 'Ваша заявка успешно сохранена.',
      sendViaWhatsapp: 'Отправить в WhatsApp',
      emptyBookings: 'Запланированных встреч пока нет.',
      cancelBooking: 'Отменить',
      statusConfirmed: 'Подтверждено',
    },
    cart: {
      title: 'Ваш выбор',
      emptyTitle: 'Корзина пуста',
      emptySubtitle: 'Откройте галерею, чтобы познакомиться с марокканской керамикой ручной работы.',
      browseButton: 'Перейти к коллекции',
      subtotal: 'Подытог',
      shipping: 'Застрахованная доставка',
      shippingFree: 'Бесплатно',
      shippingFreeBanner: 'Бесплатная международная доставка со страховкой при заказе от 180 €.',
      total: 'Итого',
      checkoutCta: 'Оформить заказ',
      remove: 'Удалить',
      backToBag: 'Вернуться в корзину',
      checkoutTitle: 'Данные доставки',
      fullName: 'Полное имя',
      email: 'Эл. почта',
      phone: 'Телефон',
      address: 'Адрес доставки',
      cityCountry: 'Город и страна',
      paymentMethod: 'Способ оплаты',
      paymentCard: 'Банковская карта',
      paymentCod: 'Оплата при получении',
      placeOrder: 'Подтвердить заказ',
      orderConfirmedTitle: 'Заказ подтверждён',
      orderConfirmedSubtitle:
        'Благодарим за доверие. Ваше изделие уже готовится к бережной упаковке в нашей мастерской.',
      orderRefLabel: 'Номер заказа',
      continueShopping: 'Продолжить просмотр',
    },
    footer: {
      tagline: 'Дом подлинной марокканской керамики. Фес, Тамегрут, Сафи и Марракеш.',
      languagesLabel: 'Доступные языки',
      followUs: 'Мы в соцсетях',
      newsletterTitle: 'Новости о новых коллекциях',
      newsletterSubtitle: 'Узнавайте первыми о свежих изделиях из Феса и Тамегрута.',
      newsletterPlaceholder: 'Ваш e-mail',
      newsletterButton: 'Подписаться',
      newsletterSuccess: 'Вы успешно подписались! Спасибо.',
      atelierAddress: 'Центральная мастерская · квартал Айн-Нокби, Фес, Марокко',
      guarantee: 'Гарантия ручной работы · Ударопрочная упаковка',
      copyright: '© 2026 Dar Al-Fakhar. Все права защищены.',
    },
  },
  zh: {
    nav: {
      collection: '精选系列',
      gallery: '动态画廊',
      origins: '产地风物',
      atelier: '匠心工艺',
      appointment: '预约咨询',
      bag: '购物袋',
      language: '语言',
    },
    hero: {
      kicker: '摩洛哥正宗手工陶器 · 非斯 · 塔梅格鲁特 · 萨菲',
      title: '手工揉塑泥土，承袭百年矿物釉彩之美。',
      subtitle:
        '每件器皿均由摩洛哥匠人手工拉坯、雕刻并入窑烧制。欢迎在动态画廊中细赏独特的矿物釉面纹理与传统几何纹样。',
      primaryCta: '探索动态画廊',
      secondaryCta: '浏览全部作品',
      captionRegion: '五大历史制陶重镇',
      captionCraft: '天然陶土与矿物颜料',
      captionShipping: '定制防震保险配送',
    },
    filters: {
      all: '全部作品',
      fez: '非斯钴蓝',
      tamegroute: '塔梅格鲁特翠绿',
      safi: '萨菲彩绘',
      terracotta: '红陶与里夫山器',
      tableware: '餐桌雅器',
      searchPlaceholder: '搜索纹样、城市或器型...',
      sortFeatured: '策展推荐',
      sortPriceAsc: '价格由低到高',
      sortPriceDesc: '价格由高到低',
      spotlightMode: '动态画廊',
      gridMode: '网格视图',
      piecesCount: '件作品',
      emptyTitle: '暂无符合当前筛选的作品。',
      emptyReset: '重置筛选',
    },
    gallery: {
      sectionTitle: '手工陶器艺廊',
      sectionSubtitle:
        '逐一欣赏每件器皿，放大细察流釉肌理与手绘笔触，为您的空间挑选理想尺寸。',
      spotlightHint: '悬停或点击器皿可近距离放大观察釉面质感',
      zoomEnable: '放大细节',
      zoomDisable: '恢复全景',
      previousPiece: '上一件作品',
      nextPiece: '下一件作品',
      originLabel: '产地',
      clayLabel: '陶土',
      techniqueLabel: '工艺',
      motifLabel: '传统纹样',
      dimensionsLabel: '尺寸',
      selectVariant: '尺寸与釉色',
      addToBag: '加入购物袋',
      addedFeedback: '已加入购物袋',
      inspectPiece: '详情与规格',
      inStock: '工坊现货供应',
    },
    origins: {
      sectionTitle: '风土窑火与器物印记',
      sectionSubtitle:
        '从非斯皇家钴蓝手绘，到德拉河谷木柴烧制的祖母绿流釉，摩洛哥各地赋予陶土独一无二的灵魂。',
      cards: [
        {
          region: '非斯与梅克内斯',
          title: '钴蓝与阿拉伯藤蔓纹',
          description:
            '细腻冲积灰陶施以锡白釉，再由画师以纯氧化钴矿物颜料徒手细绘。',
          signature: '莹润亮釉 · 双重入窑',
        },
        {
          region: '塔梅格鲁特 · 德拉河谷',
          title: '柴窑祖母绿流釉',
          description:
            '古老的石英与铜矿釉料配方在土窑高温下自然流淌，造就无可复制的深翠纹理。',
          signature: '孤品孤韵 · 传统地窑',
        },
        {
          region: '萨菲、马拉喀什与里夫山区',
          title: '多彩八角星与原始红陶',
          description:
            '既有萨菲番红花黄与绿松石几何星纹，也有里夫山区无轮手捏、锰矿彩绘的柏柏尔水壶。',
          signature: '天然矿彩 · 手工刻纹',
        },
      ],
    },
    atelier: {
      title: '从露天澄泥池到您的餐桌',
      body: '合作工坊在露天池中沉淀河泥，经脚踏陶轮拉坯、阳光自然晾干后入窑慢烧。',
      points: [
        {
          label: '认证无铅安全釉料',
          detail: '兼顾日常饮食安全与当代空间陈设美学。',
        },
        {
          label: '制陶大师产地溯源',
          detail: '每件器皿均带有产地行会与工坊印记。',
        },
        {
          label: '全球防震保价直邮',
          detail: '双层模塑纤维保护，满 €180 享免费国际配送。',
        },
      ],
    },
    appointment: {
      kicker: '直接咨询 · 摩洛哥时间 (GMT) · 一对一服务',
      title: '预约咨询',
      subtitle:
        '直接与 Najib Snaike 预约交流。填写表单预订日期与时段，或直接致电及通过 WhatsApp 联系我们。',
      workingHoursTitle: '营业时间',
      formatsTitle: '沟通方式',
      formatsDesc: 'WhatsApp 语音/视频通话、直拨电话、Google Meet 或工坊实地参观',
      hotlineTitle: '热线电话与 WhatsApp',
      languagesTitle: '支持语言',
      languagesDesc: '支持中文、法语、阿拉伯语、英语等九种语言咨询',
      callNow: '立即致电',
      whatsappNow: 'WhatsApp',
      sendMessageNow: '发送消息',
      cardHeader: '预约您的时间',
      tabForm: '预约表单',
      tabBookings: '我的预约',
      fullNameLabel: '您的姓名',
      fullNamePlaceholder: '例如：王明',
      emailLabel: '电子邮箱',
      emailPlaceholder: 'you@company.com',
      phoneLabel: '电话 / WhatsApp 号码',
      phonePlaceholder: '+212 600 00 00 00',
      serviceLabel: '咨询主题',
      services: [
        '摩洛哥手工陶器定制采购',
        '私人展厅与制陶工坊参观',
        '餐厅、庭院民宿与酒店批量合作',
        '全球防震包装与物流方案咨询',
      ],
      dateLabel: '预约日期',
      timeLabel: '预约时间 (GMT)',
      channelLabel: '沟通渠道',
      channels: ['WhatsApp 通话', '电话直拨', 'Google Meet', 'WhatsApp 消息'],
      notesLabel: '留言或需求说明（选填）',
      notesPlaceholder: '请简述您关注的器型、尺寸或疑问...',
      submitCta: '确认预约',
      confirmedBanner: '您的预约已保存。',
      sendViaWhatsapp: '通过 WhatsApp 发送详情',
      emptyBookings: '暂无预约记录。',
      cancelBooking: '取消预约',
      statusConfirmed: '已确认',
    },
    cart: {
      title: '您的臻选',
      emptyTitle: '购物袋暂无商品',
      emptySubtitle: '欢迎浏览动态画廊，探索摩洛哥手工陶瓷艺术。',
      browseButton: '浏览精选系列',
      subtotal: '小计',
      shipping: '保价运费',
      shippingFree: '免运费',
      shippingFreeBanner: '订单满 €180 即可享免费全球保价配送。',
      total: '合计',
      checkoutCta: '前往结算',
      remove: '移除',
      backToBag: '返回购物袋',
      checkoutTitle: '收货信息',
      fullName: '收件人姓名',
      email: '电子邮箱',
      phone: '联系电话',
      address: '详细地址',
      cityCountry: '城市与国家',
      paymentMethod: '支付方式',
      paymentCard: '安全银行卡支付',
      paymentCod: '货到付款',
      placeOrder: '确认下单',
      orderConfirmedTitle: '订单已确认',
      orderConfirmedSubtitle: '感谢您的惠顾，工坊正为您精心包裹并定制防震木箱。',
      orderRefLabel: '订单编号',
      continueShopping: '继续浏览',
    },
    footer: {
      tagline: '摩洛哥正宗手工陶器工坊。非斯、塔梅格鲁特、萨菲与马拉喀什。',
      languagesLabel: '支持语言',
      followUs: '关注我们',
      newsletterTitle: '订阅新作与窑烧动态',
      newsletterSubtitle: '第一时间获知非斯与塔梅格鲁特最新出窑的手工陶器系列。',
      newsletterPlaceholder: '输入您的电子邮箱',
      newsletterButton: '订阅',
      newsletterSuccess: '订阅成功！感谢您的关注。',
      atelierAddress: '中心工坊 · 摩洛哥非斯 Ain Nokbi 手工业区',
      guarantee: '匠人手造正品保障 · 抗震安全包装',
      copyright: '© 2026 Dar Al-Fakhar. 保留所有权利。',
    },
  },
};
