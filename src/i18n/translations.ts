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
    paypalTitle: string;
    paypalDesc: string;
    cardTitle: string;
    cardDesc: string;
    bankTitle: string;
    bankDesc: string;
    bankNameLabel: string;
    accountHolderLabel: string;
    accountNumberLabel: string;
    ribLabel: string;
    ibanLabel: string;
    swiftLabel: string;
    bankAddressLabel: string;
    acceptedCurrenciesLabel: string;
    bankNotConfigured: string;
    selectTransferCurrency: string;
    amountToTransferLabel: string;
    beneficiaryLabel: string;
    transferInstructions: string;
    copyBankDetails: string;
    copiedBankDetails: string;
    intlTransferTitle: string;
    intlTransferDesc: string;
    paymentRefLabel: string;
    paymentRefPlaceholder: string;
    uploadReceiptLabel: string;
    uploadReceiptHint: string;
    receiptAttached: string;
    removeReceipt: string;
    completedTransferBtn: string;
    saveAwaitingPaymentBtn: string;
    securityNote: string;
    placeOrder: string;
    orderConfirmedTitle: string;
    orderConfirmedSubtitle: string;
    awaitingVerificationTitle: string;
    awaitingVerificationSubtitle: string;
    awaitingPaymentTitle: string;
    awaitingPaymentSubtitle: string;
    orderRefLabel: string;
    orderStatusLabel: string;
    continueShopping: string;
    paypalPayNowBtn: string;
    paypalEmailLabel: string;
    paypalInstructions: string;
    paypalUnconfigured: string;
    cardPayNowBtn: string;
    cardInstructions: string;
    cardUnconfigured: string;
    txRefLabel: string;
    txRefPlaceholder: string;
    statusLabels: {
      'Awaiting Payment': string;
      'Awaiting Bank Transfer Verification': string;
      'Payment Confirmed': string;
      'Payment Rejected': string;
      'Order Processing': string;
      Shipped: string;
      Completed: string;
      Cancelled: string;
    };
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
      kicker: 'Poterie Marocaine Authentique · Safi · Marrakech',
      title: 'La terre façonnée à la main, sublimée par des émaux séculaires.',
      subtitle:
        'Chaque pièce est tournée, gravée et cuite au Maroc par des maîtres artisans. Explorez notre galerie dynamique pour observer la richesse des glaçures et des motifs traditionnels.',
      primaryCta: 'Explorer la galerie',
      secondaryCta: 'Voir toutes les pièces',
      captionRegion: 'Ateliers de Safi (Bab Chaaba) & Marrakech',
      captionCraft: 'Argile naturelle et pigments minéraux',
      captionShipping: 'Emballage sur mesure assuré',
    },
    filters: {
      all: 'Toutes les pièces',
      safi: 'Céramique de Safi',
      terracotta: 'Terre cuite · Marrakech',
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
        'De la Colline des Potiers de Safi aux ateliers de terre cuite de Marrakech, chaque création perpétue un savoir-faire millénaire.',
      cards: [
        {
          region: 'Safi · Bab Chaaba',
          title: 'Émaux de Cobalt & Étoiles Polychromes',
          description:
            'Argile calcaire atlantique façonnée sur la Colline des Potiers, ornée d’étoiles octogonales, de bleu de cobalt profond et de glaçures émeraude.',
          signature: 'Double cuisson · Peinture à main levée',
        },
        {
          region: 'Marrakech',
          title: 'Terre Cuite Sculptée & Arts de la Table',
          description:
            'Terre rouge ocre modelée et gravée à la main, sublimée par des chevrons géométriques et des émaux culinaires sans plomb.',
          signature: 'Pigments minéraux · Finition artisanale',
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
        'Commande sur mesure (Safi / Marrakech)',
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
      checkoutTitle: 'Coordonnées & Règlement',
      fullName: 'Nom complet',
      email: 'Adresse e-mail',
      phone: 'Téléphone',
      address: 'Adresse postale',
      cityCountry: 'Ville & Pays',
      paymentMethod: 'Mode de paiement',
      paypalTitle: 'PayPal',
      paypalDesc: 'Payer en ligne en toute sécurité',
      cardTitle: 'Carte bancaire / Débit',
      cardDesc: 'Visa, Mastercard et cartes acceptées',
      bankTitle: 'Virement Bancaire Direct',
      bankDesc: 'Régler directement sur notre compte bancaire',
      bankNameLabel: 'Nom de la banque',
      accountHolderLabel: 'Titulaire du compte',
      accountNumberLabel: 'Numéro de compte',
      ribLabel: 'RIB (Maroc)',
      ibanLabel: 'IBAN (international)',
      swiftLabel: 'Code SWIFT / BIC',
      bankAddressLabel: 'Adresse de la banque',
      acceptedCurrenciesLabel: 'Devises acceptées',
      bankNotConfigured:
        'Les coordonnées bancaires n’ont pas encore été configurées par l’administrateur.',
      selectTransferCurrency: 'Devise du virement',
      amountToTransferLabel: 'Montant exact à virer',
      beneficiaryLabel: 'Bénéficiaire',
      transferInstructions:
        'Veuillez virer le montant exact de la commande sur le compte bancaire ci-dessous. Indiquez votre référence de commande dans le libellé du virement afin que nous puissions identifier votre paiement.',
      copyBankDetails: 'Copier les coordonnées bancaires',
      copiedBankDetails: 'Coordonnées copiées',
      intlTransferTitle: 'Virements bancaires internationaux',
      intlTransferDesc:
        'Les virements internationaux (IBAN / SWIFT, EUR, USD, GBP, MAD) peuvent entraîner des frais bancaires, une conversion de devise et des délais de traitement. La confirmation n’est jamais instantanée.',
      paymentRefLabel: 'Référence du virement (optionnel)',
      paymentRefPlaceholder: 'Ex. VIR-8472910',
      uploadReceiptLabel: 'Joindre un justificatif de virement (optionnel)',
      uploadReceiptHint: 'PNG, JPG, WEBP ou PDF (max 450 Ko)',
      receiptAttached: 'Justificatif joint',
      removeReceipt: 'Retirer le justificatif',
      completedTransferBtn: 'J’ai effectué le virement bancaire',
      saveAwaitingPaymentBtn: 'Enregistrer la commande (en attente de virement)',
      securityNote: 'Aucun mot de passe bancaire, code PIN ou code OTP n’est jamais demandé.',
      placeOrder: 'Confirmer la commande',
      orderConfirmedTitle: 'Commande enregistrée',
      orderConfirmedSubtitle:
        'Merci pour votre commande. Finalisez votre règlement en ligne pour lancer la préparation de votre pièce.',
      awaitingVerificationTitle: 'Virement en attente de vérification',
      awaitingVerificationSubtitle:
        'Votre justificatif a bien été transmis. Notre équipe vérifiera la réception des fonds avant de valider votre commande et vous enverra un e-mail de confirmation.',
      awaitingPaymentTitle: 'En attente de virement bancaire',
      awaitingPaymentSubtitle:
        'Votre commande est réservée. Effectuez le virement avec votre référence pour permettre la vérification.',
      orderRefLabel: 'Référence de commande',
      orderStatusLabel: 'Statut de la commande',
      continueShopping: 'Continuer la visite',
      paypalPayNowBtn: 'Payer via PayPal',
      paypalEmailLabel: 'Compte PayPal du vendeur',
      paypalInstructions:
        'Réglez votre commande via PayPal en mentionnant votre référence, puis confirmez la commande ci-dessous.',
      paypalUnconfigured:
        'Confirmez votre commande ci-dessous : notre atelier vous enverra votre lien de paiement PayPal par e-mail (ou choisissez le Virement Bancaire).',
      cardPayNowBtn: 'Payer par carte bancaire',
      cardInstructions:
        'Ouvrez le lien de paiement sécurisé par carte (Visa / Mastercard) avec votre référence de commande, puis validez ci-dessous.',
      cardUnconfigured:
        'Confirmez votre commande ci-dessous : notre atelier vous transmettra votre lien de paiement sécurisé par carte par e-mail (ou optez pour le Virement Bancaire).',
      txRefLabel: 'Référence / ID de transaction (optionnel)',
      txRefPlaceholder: 'Ex. ID PayPal ou code d’autorisation carte',
      statusLabels: {
        'Awaiting Payment': 'En attente de paiement',
        'Awaiting Bank Transfer Verification': 'En attente de vérification du virement',
        'Payment Confirmed': 'Paiement confirmé',
        'Payment Rejected': 'Paiement refusé',
        'Order Processing': 'En cours de préparation',
        Shipped: 'Expédiée',
        Completed: 'Terminée',
        Cancelled: 'Annulée',
      },
    },
    footer: {
      tagline: 'Maison de poterie marocaine authentique. Safi & Marrakech.',
      languagesLabel: 'Langues disponibles',
      followUs: 'Suivez-nous',
      newsletterTitle: 'Restez informé des nouvelles collections',
      newsletterSubtitle: 'Recevez nos éditions limitées de Safi et Marrakech.',
      newsletterPlaceholder: 'Votre adresse e-mail',
      newsletterButton: 'S’abonner',
      newsletterSuccess: 'Merci ! Vous êtes inscrit(e) à nos actualités.',
      atelierAddress: 'Atelier, Bab Chaaba, Safi, Maroc',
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
      kicker: 'فخار مغربي أصيل · آسفي · مراكش',
      title: 'طينٌ مُشكّل باليد، تُتوّجه أملاح وألوان عريقة.',
      subtitle:
        'تُصنع كل قطعة وتُنقش وتُشوى في المغرب بأيدي معلمين حرفيين. استكشف معرضنا التفاعلي لتأمل دقة التزجيج والزخارف المغربية الأصيلة.',
      primaryCta: 'استكشاف المعرض',
      secondaryCta: 'عرض جميع القطع',
      captionRegion: 'ورشات آسفي (باب الشعبة) ومراكش',
      captionCraft: 'طين طبيعي وأصباغ معدنية',
      captionShipping: 'تغليف مخصص ومضمون',
    },
    filters: {
      all: 'جميع القطع',
      safi: 'خزف آسفي',
      terracotta: 'فخار مراكش',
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
      sectionTitle: 'جغرافيا الطين وبصمة المعلمين',
      sectionSubtitle:
        'من تل الفخارين في آسفي إلى ورشات الطين الأحمر في مراكش، تحمل كل قطعة إرثاً حرفياً متفرداً.',
      cards: [
        {
          region: 'آسفي · باب الشعبة',
          title: 'التزجيج الكوبالتي والنجوم الملونة',
          description:
            'طين أطلسي نقي يُشكّل في باب الشعبة ويُزيّن بالنجوم الثمانية، والأزرق الكوبالتي العميق، والزجاج الزمردي المصقول يدوياً.',
          signature: 'شَيّ مزدوج · رسم حر بالفرشاة',
        },
        {
          region: 'مراكش',
          title: 'الطين الأحمر المنقوش وأواني المائدة',
          description:
            'فخار مراكش الدافئ المنحوت يدوياً بزخارف هندسية وتزجيج خالٍ من الرصاص مخصص للمائدة والطبخ التقليدي.',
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
        'طلب فخار مخصص (آسفي / مراكش)',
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
      checkoutTitle: 'بيانات التوصيل والدفع',
      fullName: 'الاسم الكامل',
      email: 'البريد الإلكتروني',
      phone: 'رقم الهاتف',
      address: 'العنوان الكامل',
      cityCountry: 'المدينة والبلد',
      paymentMethod: 'طريقة الدفع',
      paypalTitle: 'باي بال (PayPal)',
      paypalDesc: 'ادفع بأمان عبر الإنترنت',
      cardTitle: 'بطاقة ائتمان / خصم',
      cardDesc: 'فيزا، ماستركارد والبطاقات المدعومة',
      bankTitle: 'تحويل بنكي مباشر',
      bankDesc: 'الدفع مباشرة إلى حسابنا البنكي',
      bankNameLabel: 'اسم البنك',
      accountHolderLabel: 'اسم صاحب الحساب',
      accountNumberLabel: 'رقم الحساب البنكي',
      ribLabel: 'رقم الحساب المغربي (RIB)',
      ibanLabel: 'رقم الحساب الدولي (IBAN)',
      swiftLabel: 'رمز السويفت (SWIFT/BIC)',
      bankAddressLabel: 'عنوان البنك',
      acceptedCurrenciesLabel: 'العملات المقبولة',
      bankNotConfigured: 'لم يقم مدير المتجر بإعداد البيانات البنكية بعد.',
      selectTransferCurrency: 'عملة التحويل',
      amountToTransferLabel: 'المبلغ المطلوب تحويله',
      beneficiaryLabel: 'المستفيد',
      transferInstructions:
        'يرجى تحويل المبلغ الدقيق للطلب إلى الحساب البنكي أدناه، وإدراج مرجع الطلب في وصف التحويل لمساعدتنا في مطابقة الدفع.',
      copyBankDetails: 'نسخ البيانات البنكية',
      copiedBankDetails: 'تم نسخ البيانات',
      intlTransferTitle: 'التحويلات البنكية الدولية',
      intlTransferDesc:
        'قد تنطوي التحويلات الدولية (IBAN / SWIFT بعملات EUR أو USD أو GBP أو MAD) على رسوم بنكية وفروق صرف وتأخير في المعالجة. التأكيد ليس فورياً.',
      paymentRefLabel: 'مرجع التحويل (اختياري)',
      paymentRefPlaceholder: 'مثال: TRF-8472910',
      uploadReceiptLabel: 'إرفاق إيصال التحويل (اختياري)',
      uploadReceiptHint: 'PNG أو JPG أو WEBP أو PDF (الحد الأقصى 450 كيلوبايت)',
      receiptAttached: 'تم إرفاق الإيصال',
      removeReceipt: 'إزالة الإيصال',
      completedTransferBtn: 'لقد أتممت التحويل البنكي',
      saveAwaitingPaymentBtn: 'حفظ الطلب (في انتظار التحويل)',
      securityNote: 'لن نطلب أبداً كلمات مرور بنكية أو رمز PIN أو رموز تحقق.',
      placeOrder: 'تأكيد الطلب',
      orderConfirmedTitle: 'تم تسجيل الطلب',
      orderConfirmedSubtitle: 'شكراً لثقتك. يمكنك إكمال الدفع الإلكتروني لبدء تجهيز طلبك.',
      awaitingVerificationTitle: 'في انتظار التحقق من التحويل البنكي',
      awaitingVerificationSubtitle:
        'تم تسجيل طلبك وإشعار التحويل. سيقوم المسؤول بالتحقق من وصول المبلغ وإرسال إشعار عبر البريد الإلكتروني عند التأكيد.',
      awaitingPaymentTitle: 'في انتظار الدفع عبر التحويل البنكي',
      awaitingPaymentSubtitle:
        'تم حجز طلبك. يرجى إجراء التحويل مع تضمين مرجع الطلب ليتم التحقق منه.',
      orderRefLabel: 'رقم المرجع',
      orderStatusLabel: 'حالة الطلب',
      continueShopping: 'مواصلة التصفح',
      paypalPayNowBtn: 'الدفع عبر PayPal',
      paypalEmailLabel: 'حساب PayPal للبائع',
      paypalInstructions:
        'ادفع قيمة الطلب عبر PayPal مع ذكر رقم المرجع، ثم أكّد طلبك أدناه.',
      paypalUnconfigured:
        'أكّد طلبك أدناه وسيتم إرسال رابط الدفع عبر PayPal إلى بريدك الإلكتروني (أو اختر التحويل البنكي المباشر).',
      cardPayNowBtn: 'الدفع بالبطاقة البنكية',
      cardInstructions:
        'افتح رابط الدفع الآمن بالبطاقة (Visa / Mastercard) مع ذكر رقم المرجع، ثم أكّد طلبك أدناه.',
      cardUnconfigured:
        'أكّد طلبك أدناه وسيتم إرسال رابط الدفع بالبطاقة إلى بريدك الإلكتروني (أو اختر التحويل البنكي).',
      txRefLabel: 'مرجع المعاملة / الدفع (اختياري)',
      txRefPlaceholder: 'مثال: رقم معاملة PayPal أو البطاقة',
      statusLabels: {
        'Awaiting Payment': 'في انتظار الدفع',
        'Awaiting Bank Transfer Verification': 'في انتظار التحقق من التحويل البنكي',
        'Payment Confirmed': 'تم تأكيد الدفع',
        'Payment Rejected': 'تم رفض الدفع',
        'Order Processing': 'قيد التجهيز',
        Shipped: 'تم الشحن',
        Completed: 'مكتمل',
        Cancelled: 'ملغي',
      },
    },
    footer: {
      tagline: 'دار الفخار المغربي الأصيل. آسفي ومراكش.',
      languagesLabel: 'اللغات المتوفرة',
      followUs: 'تابعونا',
      newsletterTitle: 'اشترك لتصلك أحدث مجموعات الفخار',
      newsletterSubtitle: 'إصدارات حصرية من آسفي ومراكش فور خروجها من الفرن.',
      newsletterPlaceholder: 'أدخل بريدك الإلكتروني',
      newsletterButton: 'اشتراك',
      newsletterSuccess: 'شكراً لك! تم تسجيل اشتراكك بنجاح.',
      atelierAddress: 'ورشة، باب الشعبة، آسفي، المغرب',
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
      kicker: 'Authentic Moroccan Pottery · Safi · Marrakech',
      title: 'Hand-thrown earth, elevated by centuries-old mineral glazes.',
      subtitle:
        'Each piece is shaped, carved, and kiln-fired in Morocco by master artisans. Explore our dynamic gallery to inspect rich clay textures and traditional geometric motifs.',
      primaryCta: 'Explore the Gallery',
      secondaryCta: 'Browse All Pieces',
      captionRegion: 'Safi (Bab Chaaba) & Marrakech ateliers',
      captionCraft: 'Natural clay & mineral pigments',
      captionShipping: 'Insured custom crating',
    },
    filters: {
      all: 'All Pieces',
      safi: 'Safi Ceramics',
      terracotta: 'Marrakech Terracotta',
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
        'From the Potters’ Hill of Safi to Marrakech terracotta workshops, every piece unites natural clay, mineral glazes, and living heritage.',
      cards: [
        {
          region: 'Safi · Bab Chaaba',
          title: 'Cobalt Glazes & Polychrome Stars',
          description:
            'Atlantic calcareous clay shaped in Bab Chaaba, hand-painted with eight-pointed geometric stars, deep cobalt oxide, and radiant emerald glazes.',
          signature: 'Double-fired · Freehand brushwork',
        },
        {
          region: 'Marrakech',
          title: 'Carved Terracotta & Culinary Craft',
          description:
            'Warm ochre-red earthenware hand-incised with geometric chevrons and finished in certified lead-free culinary glazes.',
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
      checkoutTitle: 'Delivery & Payment',
      fullName: 'Full Name',
      email: 'Email Address',
      phone: 'Phone Number',
      address: 'Street Address',
      cityCountry: 'City & Country',
      paymentMethod: 'Payment Method',
      paypalTitle: 'PayPal',
      paypalDesc: 'Pay securely online',
      cardTitle: 'Credit / Debit Card',
      cardDesc: 'Visa, Mastercard, and supported cards',
      bankTitle: 'Direct Bank Transfer',
      bankDesc: 'Pay directly to our bank account',
      bankNameLabel: 'Bank Name',
      accountHolderLabel: 'Account Holder Name',
      accountNumberLabel: 'Bank Account Number',
      ribLabel: 'RIB (Morocco)',
      ibanLabel: 'IBAN (International)',
      swiftLabel: 'SWIFT / BIC Code',
      bankAddressLabel: 'Bank Address',
      acceptedCurrenciesLabel: 'Accepted Currencies',
      bankNotConfigured:
        'Bank transfer account details have not been configured by the administrator yet.',
      selectTransferCurrency: 'Transfer Currency',
      amountToTransferLabel: 'Amount to Transfer',
      beneficiaryLabel: 'Beneficiary Information',
      transferInstructions:
        'Please transfer the exact order amount to the bank account below. Include your order reference in the transfer description to help us identify your payment.',
      copyBankDetails: 'Copy Bank Details',
      copiedBankDetails: 'Bank Details Copied',
      intlTransferTitle: 'International Bank Transfers',
      intlTransferDesc:
        'International transfers (IBAN / SWIFT in EUR, USD, GBP, or MAD) may involve bank fees, currency conversion, and processing delays. Confirmation is verified manually and is never instant.',
      paymentRefLabel: 'Transfer Payment Reference (Optional)',
      paymentRefPlaceholder: 'e.g. TRF-8472910',
      uploadReceiptLabel: 'Upload Transfer Receipt (Optional)',
      uploadReceiptHint: 'PNG, JPG, WEBP, or PDF (max 450 KB)',
      receiptAttached: 'Receipt attached',
      removeReceipt: 'Remove receipt',
      completedTransferBtn: 'I Have Completed the Bank Transfer',
      saveAwaitingPaymentBtn: 'Reserve Order (Awaiting Payment)',
      securityNote: 'We never ask for banking passwords, PINs, or one-time codes.',
      placeOrder: 'Confirm Order',
      orderConfirmedTitle: 'Order Recorded',
      orderConfirmedSubtitle:
        'Thank you for your order. Please complete online payment to begin workshop preparation.',
      awaitingVerificationTitle: 'Awaiting Bank Transfer Verification',
      awaitingVerificationSubtitle:
        'Thank you. Your order is recorded as Awaiting Bank Transfer Verification. Our administrator will confirm receipt of funds and send you an email notification.',
      awaitingPaymentTitle: 'Awaiting Payment',
      awaitingPaymentSubtitle:
        'Your order is reserved. Complete the bank transfer using your order reference so we can verify your payment.',
      orderRefLabel: 'Order Reference',
      orderStatusLabel: 'Order Status',
      continueShopping: 'Continue Browsing',
      paypalPayNowBtn: 'Pay with PayPal',
      paypalEmailLabel: 'Merchant PayPal Account',
      paypalInstructions:
        'Complete your payment via PayPal quoting your order reference, then confirm your order below.',
      paypalUnconfigured:
        'Confirm your order below and our workshop will email your PayPal payment request (or switch to Direct Bank Transfer).',
      cardPayNowBtn: 'Pay by Credit / Debit Card',
      cardInstructions:
        'Open our secure Visa / Mastercard payment link using your order reference, then confirm your order below.',
      cardUnconfigured:
        'Confirm your order below and our workshop will email you a secure Visa / Mastercard payment link (or choose Direct Bank Transfer).',
      txRefLabel: 'Transaction / Payment ID (optional)',
      txRefPlaceholder: 'e.g. PayPal transaction ID or card auth code',
      statusLabels: {
        'Awaiting Payment': 'Awaiting Payment',
        'Awaiting Bank Transfer Verification': 'Awaiting Bank Transfer Verification',
        'Payment Confirmed': 'Payment Confirmed',
        'Payment Rejected': 'Payment Rejected',
        'Order Processing': 'Order Processing',
        Shipped: 'Shipped',
        Completed: 'Completed',
        Cancelled: 'Cancelled',
      },
    },
    footer: {
      tagline: 'Authentic Moroccan pottery house. Safi & Marrakech.',
      languagesLabel: 'Available Languages',
      followUs: 'Connect with us',
      newsletterTitle: 'Stay updated on new pottery collections',
      newsletterSubtitle: 'Receive quiet dispatches when fresh kiln batches leave Safi and Marrakech.',
      newsletterPlaceholder: 'Enter your email address',
      newsletterButton: 'Subscribe',
      newsletterSuccess: 'Subscribed! Thank you for joining our collection list.',
      atelierAddress: 'Atelier, Bab Chaaba, Safi, Morocco',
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
      kicker: 'Cerámica Marroquí Auténtica · Safi · Marrakech',
      title: 'Barro moldeado a mano, realzado por esmaltes minerales centenarios.',
      subtitle:
        'Cada pieza se tornea, talla y cuece en Marruecos por maestros artesanos. Recorra nuestra galería dinámica para apreciar cada textura y motivo geométrico.',
      primaryCta: 'Explorar la galería',
      secondaryCta: 'Ver todas las piezas',
      captionRegion: 'Talleres de Safi (Bab Chaaba) y Marrakech',
      captionCraft: 'Arcilla natural y pigmentos minerales',
      captionShipping: 'Embalaje a medida asegurado',
    },
    filters: {
      all: 'Todas las piezas',
      safi: 'Cerámica de Safi',
      terracotta: 'Terracota de Marrakech',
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
        'Desde la Colina de los Alfareros en Safi hasta los talleres de terracota de Marrakech, cada pieza conserva un fuego y oficio únicos.',
      cards: [
        {
          region: 'Safi · Bab Chaaba',
          title: 'Esmaltes Cobalto y Estrellas Policromadas',
          description:
            'Arcilla calcárea atlántica torneada en Bab Chaaba, pintada a mano con estrellas octogonales, cobalto intenso y vidriados esmeralda.',
          signature: 'Doble cocción · Pincelada libre',
        },
        {
          region: 'Marrakech',
          title: 'Terracota Tallada y Arte Culinario',
          description:
            'Barro rojo ocre grabado a mano con motivos geométricos y acabado con esmaltes culinarios certificados sin plomo.',
          signature: 'Pigmentos minerales · Talla manual',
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
      checkoutTitle: 'Datos de entrega y pago',
      fullName: 'Nombre completo',
      email: 'Correo electrónico',
      phone: 'Teléfono',
      address: 'Dirección postal',
      cityCountry: 'Ciudad y País',
      paymentMethod: 'Método de pago',
      paypalTitle: 'PayPal',
      paypalDesc: 'Pague en línea con seguridad',
      cardTitle: 'Tarjeta de crédito / débito',
      cardDesc: 'Visa, Mastercard y tarjetas compatibles',
      bankTitle: 'Transferencia Bancaria Directa',
      bankDesc: 'Pague directamente a nuestra cuenta bancaria',
      bankNameLabel: 'Banco',
      accountHolderLabel: 'Titular de la cuenta',
      accountNumberLabel: 'Número de cuenta',
      ribLabel: 'RIB (Marruecos)',
      ibanLabel: 'IBAN (internacional)',
      swiftLabel: 'Código SWIFT / BIC',
      bankAddressLabel: 'Dirección del banco',
      acceptedCurrenciesLabel: 'Divisas aceptadas',
      bankNotConfigured:
        'Los datos bancarios aún no han sido configurados por el administrador.',
      selectTransferCurrency: 'Divisa de transferencia',
      amountToTransferLabel: 'Importe a transferir',
      beneficiaryLabel: 'Beneficiario',
      transferInstructions:
        'Transfiera el importe exacto del pedido a la cuenta bancaria indicada abajo e incluya su referencia de pedido en el concepto para identificar su pago.',
      copyBankDetails: 'Copiar datos bancarios',
      copiedBankDetails: 'Datos copiados',
      intlTransferTitle: 'Transferencias internacionales',
      intlTransferDesc:
        'Las transferencias internacionales (IBAN / SWIFT en EUR, USD, GBP o MAD) pueden conllevar comisiones bancarias, conversión de divisa y demoras. La confirmación nunca es instantánea.',
      paymentRefLabel: 'Referencia del pago (opcional)',
      paymentRefPlaceholder: 'Ej. TRF-8472910',
      uploadReceiptLabel: 'Subir comprobante de transferencia (opcional)',
      uploadReceiptHint: 'PNG, JPG, WEBP o PDF (máx. 450 KB)',
      receiptAttached: 'Comprobante adjunto',
      removeReceipt: 'Eliminar comprobante',
      completedTransferBtn: 'He completado la transferencia bancaria',
      saveAwaitingPaymentBtn: 'Guardar pedido (pendiente de pago)',
      securityNote: 'Nunca solicitamos contraseñas bancarias, PIN ni códigos OTP.',
      placeOrder: 'Confirmar pedido',
      orderConfirmedTitle: 'Pedido registrado',
      orderConfirmedSubtitle:
        'Gracias por su compra. Complete el pago en línea para iniciar la preparación de su pieza.',
      awaitingVerificationTitle: 'En espera de verificación bancaria',
      awaitingVerificationSubtitle:
        'Gracias. El administrador verificará la recepción de los fondos y le enviará un correo electrónico cuando el pago sea confirmado.',
      awaitingPaymentTitle: 'Pendiente de pago',
      awaitingPaymentSubtitle:
        'Su pedido está reservado. Realice la transferencia con su referencia para verificar el pago.',
      orderRefLabel: 'Referencia del pedido',
      orderStatusLabel: 'Estado del pedido',
      continueShopping: 'Seguir explorando',
      paypalPayNowBtn: 'Pagar con PayPal',
      paypalEmailLabel: 'Cuenta PayPal del vendedor',
      paypalInstructions:
        'Realice su pago por PayPal indicando la referencia del pedido y confirme abajo.',
      paypalUnconfigured:
        'Confirme su pedido abajo y le enviaremos la solicitud de pago PayPal por correo (o elija transferencia bancaria).',
      cardPayNowBtn: 'Pagar con tarjeta',
      cardInstructions:
        'Abra el enlace seguro de pago con tarjeta (Visa / Mastercard) con su referencia y confirme abajo.',
      cardUnconfigured:
        'Confirme su pedido abajo y le enviaremos un enlace seguro de pago con tarjeta por correo (o elija transferencia bancaria).',
      txRefLabel: 'Referencia / ID de transacción (opcional)',
      txRefPlaceholder: 'Ej. ID de PayPal o autorización de tarjeta',
      statusLabels: {
        'Awaiting Payment': 'Pendiente de pago',
        'Awaiting Bank Transfer Verification': 'Pendiente de verificación bancaria',
        'Payment Confirmed': 'Pago confirmado',
        'Payment Rejected': 'Pago rechazado',
        'Order Processing': 'En preparación',
        Shipped: 'Enviado',
        Completed: 'Completado',
        Cancelled: 'Cancelado',
      },
    },
    footer: {
      tagline: 'Casa de cerámica marroquí auténtica. Safi y Marrakech.',
      languagesLabel: 'Idiomas disponibles',
      followUs: 'Síguenos',
      newsletterTitle: 'Novedades de nuestras colecciones',
      newsletterSubtitle: 'Reciba avisos de nuevas piezas de Safi y Marrakech recién salidas del horno.',
      newsletterPlaceholder: 'Su correo electrónico',
      newsletterButton: 'Suscribirse',
      newsletterSuccess: '¡Suscripción confirmada! Gracias por acompañarnos.',
      atelierAddress: 'Taller, Bab Chaaba, Safi, Marruecos',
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
      kicker: 'Ceramica Marocchina Autentica · Safi · Marrakech',
      title: 'Terra plasmata a mano, impreziosita da smalti minerali secolari.',
      subtitle:
        'Ogni opera è tornita, incisa e cotta in Marocco da maestri ceramisti. Esplorate la nostra galleria dinamica per ammirare le trame degli smalti e i motivi tradizionali.',
      primaryCta: 'Esplora la galleria',
      secondaryCta: 'Vedi tutte le opere',
      captionRegion: 'Laboratori di Safi (Bab Chaaba) e Marrakech',
      captionCraft: 'Argilla naturale e pigmenti minerali',
      captionShipping: 'Imballaggio su misura assicurato',
    },
    filters: {
      all: 'Tutte le opere',
      safi: 'Ceramica di Safi',
      terracotta: 'Terracotta di Marrakech',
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
        'Dalla Collina dei Vasai di Safi ai laboratori di terracotta di Marrakech, ogni creazione custodisce un fuoco unico.',
      cards: [
        {
          region: 'Safi · Bab Chaaba',
          title: 'Smalti Cobalto e Stelle Policrome',
          description:
            'Argilla calcarea atlantica tornita a Bab Chaaba e dipinta a mano libera con stelle ottagonali, cobalto intenso e smalti smeraldo.',
          signature: 'Doppia cottura · Pennellata a mano',
        },
        {
          region: 'Marrakech',
          title: 'Terracotta Incisa e Arte della Tavola',
          description:
            'Argilla rossa ocra incisa manualmente con motivi geometrici e rifinita con smalti alimentari certificati senza piombo.',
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
      checkoutTitle: 'Consegna e Pagamento',
      fullName: 'Nome e cognome',
      email: 'Indirizzo e-mail',
      phone: 'Telefono',
      address: 'Indirizzo',
      cityCountry: 'Città e Paese',
      paymentMethod: 'Metodo di pagamento',
      paypalTitle: 'PayPal',
      paypalDesc: 'Paga online in sicurezza',
      cardTitle: 'Carta di credito / debito',
      cardDesc: 'Visa, Mastercard e carte supportate',
      bankTitle: 'Bonifico Bancario Diretto',
      bankDesc: 'Paga direttamente sul nostro conto bancario',
      bankNameLabel: 'Banca',
      accountHolderLabel: 'Intestatario del conto',
      accountNumberLabel: 'Numero di conto',
      ribLabel: 'RIB (Marocco)',
      ibanLabel: 'IBAN (internazionale)',
      swiftLabel: 'Codice SWIFT / BIC',
      bankAddressLabel: 'Indirizzo della banca',
      acceptedCurrenciesLabel: 'Valute accettate',
      bankNotConfigured:
        'Le coordinate bancarie non sono ancora state configurate dall’amministratore.',
      selectTransferCurrency: 'Valuta del bonifico',
      amountToTransferLabel: 'Importo da trasferire',
      beneficiaryLabel: 'Beneficiario',
      transferInstructions:
        'Trasferite l’importo esatto dell’ordine sul conto bancario indicato di seguito e inserite il riferimento dell’ordine nella causale per aiutarci a identificare il pagamento.',
      copyBankDetails: 'Copia coordinate bancarie',
      copiedBankDetails: 'Coordinate copiate',
      intlTransferTitle: 'Bonifici bancari internazionali',
      intlTransferDesc:
        'I bonifici internazionali (IBAN / SWIFT in EUR, USD, GBP o MAD) possono comportare spese bancarie, conversione di valuta e tempi di elaborazione. La conferma non è istantanea.',
      paymentRefLabel: 'Riferimento bonifico (opzionale)',
      paymentRefPlaceholder: 'Es. TRF-8472910',
      uploadReceiptLabel: 'Carica ricevuta del bonifico (opzionale)',
      uploadReceiptHint: 'PNG, JPG, WEBP o PDF (max 450 KB)',
      receiptAttached: 'Ricevuta allegata',
      removeReceipt: 'Rimuovi ricevuta',
      completedTransferBtn: 'Ho completato il bonifico bancario',
      saveAwaitingPaymentBtn: 'Salva ordine (in attesa di pagamento)',
      securityNote: 'Non richiediamo mai password bancarie, PIN o codici OTP.',
      placeOrder: 'Conferma ordine',
      orderConfirmedTitle: 'Ordine registrato',
      orderConfirmedSubtitle:
        'Grazie per la fiducia. Completate il pagamento online per avviare la preparazione.',
      awaitingVerificationTitle: 'In attesa di verifica del bonifico',
      awaitingVerificationSubtitle:
        'Grazie. L’amministratore verificherà la ricezione dei fondi e invierà un’e-mail di conferma.',
      awaitingPaymentTitle: 'In attesa di pagamento',
      awaitingPaymentSubtitle:
        'Il vostro ordine è riservato. Effettuate il bonifico indicando il riferimento ordine.',
      orderRefLabel: 'Riferimento ordine',
      orderStatusLabel: 'Stato dell’ordine',
      continueShopping: 'Continua la visita',
      paypalPayNowBtn: 'Paga con PayPal',
      paypalEmailLabel: 'Account PayPal del venditore',
      paypalInstructions:
        'Effettua il pagamento tramite PayPal indicando il riferimento ordine, quindi conferma qui sotto.',
      paypalUnconfigured:
        'Conferma l’ordine qui sotto: ti invieremo via e-mail la richiesta di pagamento PayPal (oppure scegli Bonifico Bancario).',
      cardPayNowBtn: 'Paga con carta',
      cardInstructions:
        'Apri il link sicuro per carta (Visa / Mastercard) inserendo il riferimento ordine, quindi conferma qui sotto.',
      cardUnconfigured:
        'Conferma l’ordine qui sotto: ti invieremo via e-mail il link sicuro per carta (oppure scegli Bonifico Bancario).',
      txRefLabel: 'Riferimento / ID transazione (opzionale)',
      txRefPlaceholder: 'Es. ID PayPal o codice autorizzazione carta',
      statusLabels: {
        'Awaiting Payment': 'In attesa di pagamento',
        'Awaiting Bank Transfer Verification': 'In attesa di verifica bonifico',
        'Payment Confirmed': 'Pagamento confermato',
        'Payment Rejected': 'Pagamento rifiutato',
        'Order Processing': 'In lavorazione',
        Shipped: 'Spedito',
        Completed: 'Completato',
        Cancelled: 'Annullato',
      },
    },
    footer: {
      tagline: 'Casa di ceramica marocchina autentica. Safi e Marrakech.',
      languagesLabel: 'Lingue disponibili',
      followUs: 'Seguici',
      newsletterTitle: 'Aggiornamenti sulle nuove collezioni',
      newsletterSubtitle: 'Ricevi anteprime sulle nuove cotture artigianali da Safi e Marrakech.',
      newsletterPlaceholder: 'Il tuo indirizzo e-mail',
      newsletterButton: 'Iscriviti',
      newsletterSuccess: 'Iscrizione confermata! Grazie.',
      atelierAddress: 'Atelier, Bab Chaaba, Safi, Marocco',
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
      kicker: 'Cerâmica Marroquina Autêntica · Safi · Marrakech',
      title: 'Barro moldado à mão, exaltado por esmaltes minerais seculares.',
      subtitle:
        'Cada peça é torneada, esculpida e cozida em Marrocos por mestres artesãos. Explore nossa galeria dinâmica para observar a riqueza das texturas e motivos tradicionais.',
      primaryCta: 'Explorar a galeria',
      secondaryCta: 'Ver todas as peças',
      captionRegion: 'Oficinas de Safi (Bab Chaaba) e Marrakech',
      captionCraft: 'Argila natural e pigmentos minerais',
      captionShipping: 'Embalagem sob medida segurada',
    },
    filters: {
      all: 'Todas as peças',
      safi: 'Cerâmica de Safi',
      terracotta: 'Terracota de Marrakech',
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
        'Da Colina dos Oleiros de Safi às oficinas de terracota de Marrakech, cada criação traz uma identidade singular.',
      cards: [
        {
          region: 'Safi · Bab Chaaba',
          title: 'Esmaltes Cobalto e Estrelas Policromadas',
          description:
            'Argila calcária atlântica moldada em Bab Chaaba e pintada à mão livre com estrelas octogonais, azul cobalto profundo e vidrados esmeralda.',
          signature: 'Dupla queima · Pintura à mão livre',
        },
        {
          region: 'Marrakech',
          title: 'Terracota Entalhada e Mesa Posta',
          description:
            'Barro vermelho-ocre entalhado manualmente com motivos geométricos e esmaltes culinários certificados livres de chumbo.',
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
      checkoutTitle: 'Entrega e Pagamento',
      fullName: 'Nome completo',
      email: 'E-mail',
      phone: 'Telefone',
      address: 'Endereço completo',
      cityCountry: 'Cidade e País',
      paymentMethod: 'Forma de pagamento',
      paypalTitle: 'PayPal',
      paypalDesc: 'Pague online com segurança',
      cardTitle: 'Cartão de Crédito / Débito',
      cardDesc: 'Visa, Mastercard e cartões aceitos',
      bankTitle: 'Transferência Bancária Direta',
      bankDesc: 'Pague diretamente para nossa conta bancária',
      bankNameLabel: 'Banco',
      accountHolderLabel: 'Titular da conta',
      accountNumberLabel: 'Número da conta',
      ribLabel: 'RIB (Marrocos)',
      ibanLabel: 'IBAN (internacional)',
      swiftLabel: 'Código SWIFT / BIC',
      bankAddressLabel: 'Endereço do banco',
      acceptedCurrenciesLabel: 'Moedas aceitas',
      bankNotConfigured:
        'Os dados bancários ainda não foram configurados pelo administrador.',
      selectTransferCurrency: 'Moeda da transferência',
      amountToTransferLabel: 'Valor a transferir',
      beneficiaryLabel: 'Beneficiário',
      transferInstructions:
        'Transfira o valor exato do pedido para a conta bancária abaixo e inclua a referência do pedido na descrição para identificarmos o pagamento.',
      copyBankDetails: 'Copiar dados bancários',
      copiedBankDetails: 'Dados copiados',
      intlTransferTitle: 'Transferências internacionais',
      intlTransferDesc:
        'Transferências internacionais (IBAN / SWIFT em EUR, USD, GBP ou MAD) podem envolver taxas bancárias, câmbio e prazos de compensação. A confirmação não é instantânea.',
      paymentRefLabel: 'Referência da transferência (opcional)',
      paymentRefPlaceholder: 'Ex. TRF-8472910',
      uploadReceiptLabel: 'Enviar comprovante (opcional)',
      uploadReceiptHint: 'PNG, JPG, WEBP ou PDF (máx. 450 KB)',
      receiptAttached: 'Comprovante anexado',
      removeReceipt: 'Remover comprovante',
      completedTransferBtn: 'Concluí a transferência bancária',
      saveAwaitingPaymentBtn: 'Reservar pedido (aguardando pagamento)',
      securityNote: 'Nunca solicitamos senhas bancárias, PIN ou códigos OTP.',
      placeOrder: 'Confirmar pedido',
      orderConfirmedTitle: 'Pedido registrado',
      orderConfirmedSubtitle:
        'Obrigado pela preferência. Conclua o pagamento online para iniciarmos o preparo.',
      awaitingVerificationTitle: 'Aguardando verificação bancária',
      awaitingVerificationSubtitle:
        'Obrigado. O administrador verificará o recebimento dos fundos e enviará um e-mail de confirmação.',
      awaitingPaymentTitle: 'Aguardando pagamento',
      awaitingPaymentSubtitle:
        'Seu pedido foi reservado. Conclua a transferência informando sua referência.',
      orderRefLabel: 'Referência do pedido',
      orderStatusLabel: 'Status do pedido',
      continueShopping: 'Continuar explorando',
      paypalPayNowBtn: 'Pagar com PayPal',
      paypalEmailLabel: 'Conta PayPal do vendedor',
      paypalInstructions:
        'Efetue o pagamento via PayPal informando a referência do pedido e confirme abaixo.',
      paypalUnconfigured:
        'Confirme o pedido abaixo e enviaremos a solicitação de pagamento PayPal por e-mail (ou escolha transferência bancária).',
      cardPayNowBtn: 'Pagar com cartão',
      cardInstructions:
        'Abra o link seguro de pagamento por cartão (Visa / Mastercard) com sua referência e confirme abaixo.',
      cardUnconfigured:
        'Confirme o pedido abaixo e enviaremos o link seguro de pagamento por cartão por e-mail (ou escolha transferência bancária).',
      txRefLabel: 'Referência / ID da transação (opcional)',
      txRefPlaceholder: 'Ex. ID do PayPal ou autorização do cartão',
      statusLabels: {
        'Awaiting Payment': 'Aguardando pagamento',
        'Awaiting Bank Transfer Verification': 'Aguardando verificação bancária',
        'Payment Confirmed': 'Pagamento confirmado',
        'Payment Rejected': 'Pagamento rejeitado',
        'Order Processing': 'Em preparação',
        Shipped: 'Enviado',
        Completed: 'Concluído',
        Cancelled: 'Cancelado',
      },
    },
    footer: {
      tagline: 'Casa de cerâmica marroquina autêntica. Safi e Marrakech.',
      languagesLabel: 'Idiomas disponíveis',
      followUs: 'Siga-nos',
      newsletterTitle: 'Receba novidades das novas coleções',
      newsletterSubtitle: 'Saiba em primeira mão quando novas peças de Safi e Marrakech saírem do forno.',
      newsletterPlaceholder: 'Seu endereço de e-mail',
      newsletterButton: 'Inscrever-se',
      newsletterSuccess: 'Inscrição confirmada! Obrigado.',
      atelierAddress: 'Ateliê, Bab Chaaba, Safi, Marrocos',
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
      kicker: 'Authentische Marokkanische Keramik · Safi · Marrakech',
      title: 'Handgeformter Ton, veredelt durch jahrhundertealte Mineralglasuren.',
      subtitle:
        'Jedes Stück wird in Marokko von Meisterhand gedreht, geschnitzt und gebrannt. Entdecken Sie unsere dynamische Galerie für feine Texturen und traditionelle Ornamente.',
      primaryCta: 'Galerie entdecken',
      secondaryCta: 'Alle Stücke ansehen',
      captionRegion: 'Werkstätten in Safi (Bab Chaaba) & Marrakech',
      captionCraft: 'Naturton und Mineralpigmente',
      captionShipping: 'Versicherter Spezialversand',
    },
    filters: {
      all: 'Alle Stücke',
      safi: 'Keramik aus Safi',
      terracotta: 'Terrakotta · Marrakech',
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
        'Vom Töpferhügel in Safi bis zu den Terrakotta-Werkstätten in Marrakech prägen Erde und Feuer jedes Gefäß.',
      cards: [
        {
          region: 'Safi · Bab Chaaba',
          title: 'Kobaltglasuren & Polychrome Sterne',
          description:
            'Atlantischer Kalkton aus Bab Chaaba, freihändig bemalt mit achtzackigen Sternen, tiefem Kobaltblau und leuchtenden Smaragdglasuren.',
          signature: 'Zweifach gebrannt · Freie Pinselmalerei',
        },
        {
          region: 'Marrakech',
          title: 'Geschnitzte Terrakotta & Tafelkultur',
          description:
            'Warmer ockerroter Ton, von Hand mit geometrischen Ornamenten verziert und mit zertifizierten bleifreien Glasuren veredelt.',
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
      checkoutTitle: 'Lieferung & Zahlung',
      fullName: 'Vollständiger Name',
      email: 'E-Mail-Adresse',
      phone: 'Telefonnummer',
      address: 'Straße und Hausnummer',
      cityCountry: 'Stadt & Land',
      paymentMethod: 'Zahlungsart',
      paypalTitle: 'PayPal',
      paypalDesc: 'Sicher online bezahlen',
      cardTitle: 'Kredit- / Debitkarte',
      cardDesc: 'Visa, Mastercard und unterstützte Karten',
      bankTitle: 'Direkte Banküberweisung',
      bankDesc: 'Direkt auf unser Bankkonto überweisen',
      bankNameLabel: 'Bankname',
      accountHolderLabel: 'Kontoinhaber',
      accountNumberLabel: 'Kontonummer',
      ribLabel: 'RIB (Marokko)',
      ibanLabel: 'IBAN (international)',
      swiftLabel: 'SWIFT / BIC-Code',
      bankAddressLabel: 'Bankadresse',
      acceptedCurrenciesLabel: 'Akzeptierte Währungen',
      bankNotConfigured:
        'Die Bankverbindung wurde vom Administrator noch nicht hinterlegt.',
      selectTransferCurrency: 'Überweisungswährung',
      amountToTransferLabel: 'Zu überweisender Betrag',
      beneficiaryLabel: 'Begünstigter',
      transferInstructions:
        'Bitte überweisen Sie den genauen Bestellbetrag auf das untenstehende Konto und geben Sie Ihre Bestellnummer im Verwendungszweck an.',
      copyBankDetails: 'Bankdaten kopieren',
      copiedBankDetails: 'Bankdaten kopiert',
      intlTransferTitle: 'Internationale Überweisungen',
      intlTransferDesc:
        'Internationale Überweisungen (IBAN / SWIFT in EUR, USD, GBP oder MAD) können Bankgebühren, Währungsumrechnung und Bearbeitungszeiten verursachen. Eine Bestätigung erfolgt nie sofort.',
      paymentRefLabel: 'Zahlungsreferenz (optional)',
      paymentRefPlaceholder: 'z. B. TRF-8472910',
      uploadReceiptLabel: 'Überweisungsbeleg hochladen (optional)',
      uploadReceiptHint: 'PNG, JPG, WEBP oder PDF (max. 450 KB)',
      receiptAttached: 'Beleg angehängt',
      removeReceipt: 'Beleg entfernen',
      completedTransferBtn: 'Ich habe die Banküberweisung abgeschlossen',
      saveAwaitingPaymentBtn: 'Bestellung reservieren (Zahlung ausstehend)',
      securityNote: 'Wir fragen niemals nach Bankpasswörtern, PINs oder TAN-Codes.',
      placeOrder: 'Bestellung bestätigen',
      orderConfirmedTitle: 'Bestellung erfasst',
      orderConfirmedSubtitle:
        'Vielen Dank. Bitte schließen Sie die Online-Zahlung ab, um den Versand vorzubereiten.',
      awaitingVerificationTitle: 'Warten auf Prüfung der Überweisung',
      awaitingVerificationSubtitle:
        'Vielen Dank. Unser Team prüft den Zahlungseingang und benachrichtigt Sie nach Bestätigung per E-Mail.',
      awaitingPaymentTitle: 'Warten auf Zahlung',
      awaitingPaymentSubtitle:
        'Ihre Bestellung ist reserviert. Bitte überweisen Sie den Betrag mit Angabe der Bestellnummer.',
      orderRefLabel: 'Bestellnummer',
      orderStatusLabel: 'Bestellstatus',
      continueShopping: 'Weiter stöbern',
      paypalPayNowBtn: 'Mit PayPal bezahlen',
      paypalEmailLabel: 'PayPal-Konto des Händlers',
      paypalInstructions:
        'Bezahlen Sie per PayPal unter Angabe Ihrer Bestellnummer und bestätigen Sie unten.',
      paypalUnconfigured:
        'Bestätigen Sie unten Ihre Bestellung; wir senden Ihnen die PayPal-Zahlungsanforderung per E-Mail (oder wählen Sie Banküberweisung).',
      cardPayNowBtn: 'Mit Kredit-/Debitkarte zahlen',
      cardInstructions:
        'Öffnen Sie den sicheren Kartenzahlungs-Link (Visa / Mastercard) mit Ihrer Bestellnummer und bestätigen Sie unten.',
      cardUnconfigured:
        'Bestätigen Sie unten Ihre Bestellung; wir senden Ihnen den sicheren Karten-Zahlungslink per E-Mail (oder wählen Sie Banküberweisung).',
      txRefLabel: 'Transaktions-ID / Referenz (optional)',
      txRefPlaceholder: 'z. B. PayPal-Transaktions-ID oder Kartencode',
      statusLabels: {
        'Awaiting Payment': 'Warten auf Zahlung',
        'Awaiting Bank Transfer Verification': 'Warten auf Überweisungsprüfung',
        'Payment Confirmed': 'Zahlung bestätigt',
        'Payment Rejected': 'Zahlung abgelehnt',
        'Order Processing': 'In Bearbeitung',
        Shipped: 'Versandt',
        Completed: 'Abgeschlossen',
        Cancelled: 'Storniert',
      },
    },
    footer: {
      tagline: 'Haus für authentische marokkanische Keramik. Safi & Marrakech.',
      languagesLabel: 'Verfügbare Sprachen',
      followUs: 'Folgen Sie uns',
      newsletterTitle: 'Neuigkeiten zu neuen Kollektionen',
      newsletterSubtitle: 'Erhalten Sie Hinweise zu frisch gebrannten Unikaten aus Safi & Marrakech.',
      newsletterPlaceholder: 'Ihre E-Mail-Adresse',
      newsletterButton: 'Abonnieren',
      newsletterSuccess: 'Erfolgreich angemeldet! Vielen Dank.',
      atelierAddress: 'Atelier, Bab Chaaba, Safi, Marokko',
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
      kicker: 'Подлинная марокканская керамика · Сафи · Марракеш',
      title: 'Глина ручной работы, украшенная многовековыми минеральными глазурями.',
      subtitle:
        'Каждое изделие вылеплено, расписано и обожжено в Марокко мастерами-гончарами. Исследуйте нашу динамическую галерею, чтобы рассмотреть живую фактуру и традиционные орнаменты.',
      primaryCta: 'Открыть галерею',
      secondaryCta: 'Все изделия',
      captionRegion: 'Мастерские Сафи (Баб-Шааба) и Марракеша',
      captionCraft: 'Природная глина и минеральные пигменты',
      captionShipping: 'Надёжная индивидуальная упаковка',
    },
    filters: {
      all: 'Все изделия',
      safi: 'Керамика Сафи',
      terracotta: 'Терракота Марракеша',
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
        'От Холма гончаров в Сафи до мастерских терракоты Марракеша — каждое изделие хранит свой огонь и глину.',
      cards: [
        {
          region: 'Сафи · Баб-Шааба',
          title: 'Кобальт и полихромные звёзды',
          description:
            'Атлантическая известковая глина из квартала Баб-Шааба, расписанная вручную восьмиконечными звёздами, кобальтом и изумрудной глазурью.',
          signature: 'Двойной обжиг · Ручная роспись',
        },
        {
          region: 'Марракеш',
          title: 'Резная терракота и сервировка',
          description:
            'Тёплая красная глина с ручной геометрической резьбой и безопасной пищевой глазурью без содержания свинца.',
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
      checkoutTitle: 'Доставка и оплата',
      fullName: 'Полное имя',
      email: 'Эл. почта',
      phone: 'Телефон',
      address: 'Адрес доставки',
      cityCountry: 'Город и страна',
      paymentMethod: 'Способ оплаты',
      paypalTitle: 'PayPal',
      paypalDesc: 'Безопасная онлайн-оплата',
      cardTitle: 'Банковская карта',
      cardDesc: 'Visa, Mastercard и поддерживаемые карты',
      bankTitle: 'Прямой банковский перевод',
      bankDesc: 'Оплата напрямую на наш банковский счёт',
      bankNameLabel: 'Банк',
      accountHolderLabel: 'Владелец счёта',
      accountNumberLabel: 'Номер счёта',
      ribLabel: 'RIB (Марокко)',
      ibanLabel: 'IBAN (международный)',
      swiftLabel: 'Код SWIFT / BIC',
      bankAddressLabel: 'Адрес банка',
      acceptedCurrenciesLabel: 'Принимаемые валюты',
      bankNotConfigured: 'Банковские реквизиты ещё не настроены администратором.',
      selectTransferCurrency: 'Валюта перевода',
      amountToTransferLabel: 'Сумма к переводу',
      beneficiaryLabel: 'Получатель',
      transferInstructions:
        'Пожалуйста, переведите точную сумму заказа на указанный ниже счёт и укажите номер заказа в назначении платежа.',
      copyBankDetails: 'Копировать реквизиты',
      copiedBankDetails: 'Реквизиты скопированы',
      intlTransferTitle: 'Международные переводы',
      intlTransferDesc:
        'Международные переводы (IBAN / SWIFT в EUR, USD, GBP или MAD) могут сопровождаться комиссией банка, конвертацией и задержками. Подтверждение выполняется вручную и не является мгновенным.',
      paymentRefLabel: 'Номер перевода (необязательно)',
      paymentRefPlaceholder: 'Напр. TRF-8472910',
      uploadReceiptLabel: 'Загрузить квитанцию (необязательно)',
      uploadReceiptHint: 'PNG, JPG, WEBP или PDF (до 450 КБ)',
      receiptAttached: 'Квитанция прикреплена',
      removeReceipt: 'Удалить квитанцию',
      completedTransferBtn: 'Я выполнил банковский перевод',
      saveAwaitingPaymentBtn: 'Сохранить заказ (ожидание оплаты)',
      securityNote: 'Мы никогда не запрашиваем пароли от банка, ПИН-коды или коды подтверждения.',
      placeOrder: 'Подтвердить заказ',
      orderConfirmedTitle: 'Заказ оформлен',
      orderConfirmedSubtitle:
        'Спасибо! Завершите онлайн-оплату для начала подготовки вашего заказа.',
      awaitingVerificationTitle: 'Ожидает проверки банковского перевода',
      awaitingVerificationSubtitle:
        'Спасибо. Администратор проверит поступление средств и отправит вам уведомление на эл. почту.',
      awaitingPaymentTitle: 'Ожидает оплаты',
      awaitingPaymentSubtitle:
        'Заказ зарезервирован. Выполните перевод с указанием номера заказа для проверки.',
      orderRefLabel: 'Номер заказа',
      orderStatusLabel: 'Статус заказа',
      continueShopping: 'Продолжить просмотр',
      paypalPayNowBtn: 'Оплатить через PayPal',
      paypalEmailLabel: 'Аккаунт PayPal продавца',
      paypalInstructions:
        'Оплатите заказ через PayPal с указанием номера заказа, затем подтвердите заказ ниже.',
      paypalUnconfigured:
        'Подтвердите заказ ниже — мы отправим ссылку для оплаты PayPal на ваш e-mail (или выберите банковский перевод).',
      cardPayNowBtn: 'Оплатить банковской картой',
      cardInstructions:
        'Перейдите по защищённой ссылке для оплаты картой (Visa / Mastercard) с номером заказа и подтвердите заказ ниже.',
      cardUnconfigured:
        'Подтвердите заказ ниже — мы отправим ссылку для оплаты картой на ваш e-mail (или выберите банковский перевод).',
      txRefLabel: 'ID транзакции / номер платежа (необязательно)',
      txRefPlaceholder: 'Например, ID транзакции PayPal или код карты',
      statusLabels: {
        'Awaiting Payment': 'Ожидает оплаты',
        'Awaiting Bank Transfer Verification': 'Ожидает проверки перевода',
        'Payment Confirmed': 'Оплата подтверждена',
        'Payment Rejected': 'Платёж отклонён',
        'Order Processing': 'В обработке',
        Shipped: 'Отправлен',
        Completed: 'Выполнен',
        Cancelled: 'Отменён',
      },
    },
    footer: {
      tagline: 'Дом подлинной марокканской керамики. Сафи и Марракеш.',
      languagesLabel: 'Доступные языки',
      followUs: 'Мы в соцсетях',
      newsletterTitle: 'Новости о новых коллекциях',
      newsletterSubtitle: 'Узнавайте первыми о свежих изделиях из Сафи и Марракеша.',
      newsletterPlaceholder: 'Ваш e-mail',
      newsletterButton: 'Подписаться',
      newsletterSuccess: 'Вы успешно подписались! Спасибо.',
      atelierAddress: 'Мастерская, Баб-Шааба, Сафи, Марокко',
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
      kicker: '摩洛哥正宗手工陶器 · 萨菲 · 马拉喀什',
      title: '手工揉塑泥土，承袭百年矿物釉彩之美。',
      subtitle:
        '每件器皿均由摩洛哥匠人手工拉坯、雕刻并入窑烧制。欢迎在动态画廊中细赏独特的矿物釉面纹理与传统几何纹样。',
      primaryCta: '探索动态画廊',
      secondaryCta: '浏览全部作品',
      captionRegion: '萨菲 (Bab Chaaba) 与马拉喀什工坊',
      captionCraft: '天然陶土与矿物颜料',
      captionShipping: '定制防震保险配送',
    },
    filters: {
      all: '全部作品',
      safi: '萨菲陶瓷',
      terracotta: '马拉喀什红陶',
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
        '从萨菲陶艺山丘到马拉喀什红陶工坊，每一件器皿都凝聚着摩洛哥南部大西洋沿岸与红城的千年匠心。',
      cards: [
        {
          region: '萨菲 · Bab Chaaba',
          title: '钴蓝釉彩与多彩八角星',
          description:
            '甄选大西洋沿岸石灰质陶土于萨菲拉坯成型，手工彩绘八角星辰、深邃钴蓝与翠绿矿物釉。',
          signature: '双重入窑 · 徒手细绘',
        },
        {
          region: '马拉喀什',
          title: '手工雕刻红陶与餐桌雅器',
          description:
            '暖赭红陶手工雕刻传统几何纹样，辅以认证无铅食品级釉料烧制，兼顾实用与雅致陈设。',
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
      checkoutTitle: '收货与支付',
      fullName: '收件人姓名',
      email: '电子邮箱',
      phone: '联系电话',
      address: '详细地址',
      cityCountry: '城市与国家',
      paymentMethod: '支付方式',
      paypalTitle: 'PayPal',
      paypalDesc: '安全在线支付',
      cardTitle: '信用卡 / 借记卡',
      cardDesc: '支持 Visa、Mastercard 等银行卡',
      bankTitle: '银行直接转账',
      bankDesc: '直接汇款至我们的银行账户',
      bankNameLabel: '银行名称',
      accountHolderLabel: '账户持有人',
      accountNumberLabel: '银行账号',
      ribLabel: 'RIB（摩洛哥账号）',
      ibanLabel: 'IBAN（国际账号）',
      swiftLabel: 'SWIFT / BIC 代码',
      bankAddressLabel: '银行地址',
      acceptedCurrenciesLabel: '支持币种',
      bankNotConfigured: '管理员尚未配置银行转账账户信息。',
      selectTransferCurrency: '转账币种',
      amountToTransferLabel: '应付转账金额',
      beneficiaryLabel: '收款人信息',
      transferInstructions:
        '请将准确的订单金额转入以下银行账户，并在转账附言中填写您的订单编号，以便我们核对款项。',
      copyBankDetails: '复制银行信息',
      copiedBankDetails: '银行信息已复制',
      intlTransferTitle: '国际银行汇款说明',
      intlTransferDesc:
        '国际汇款（IBAN / SWIFT，支持 EUR、USD、GBP、MAD）可能产生银行手续费、汇率转换及到账延迟，款项需人工核对，不会即时确认。',
      paymentRefLabel: '汇款参考号（选填）',
      paymentRefPlaceholder: '例如 TRF-8472910',
      uploadReceiptLabel: '上传转账凭证（选填）',
      uploadReceiptHint: 'PNG、JPG、WEBP 或 PDF（最大 450 KB）',
      receiptAttached: '已附加凭证',
      removeReceipt: '移除凭证',
      completedTransferBtn: '我已完成银行转账',
      saveAwaitingPaymentBtn: '保存订单（等待付款）',
      securityNote: '我们绝不会索要银行密码、PIN 码或一次性验证码。',
      placeOrder: '确认下单',
      orderConfirmedTitle: '订单已登记',
      orderConfirmedSubtitle: '感谢您的惠顾，请完成在线支付以安排工坊备货。',
      awaitingVerificationTitle: '等待银行转账核实',
      awaitingVerificationSubtitle:
        '感谢您。订单已进入“等待银行转账核实”状态，管理员确认收款后将向您发送邮件通知。',
      awaitingPaymentTitle: '等待付款',
      awaitingPaymentSubtitle: '订单已保留，请使用订单编号完成银行汇款以便我们核实。',
      orderRefLabel: '订单编号',
      orderStatusLabel: '订单状态',
      continueShopping: '继续浏览',
      paypalPayNowBtn: '使用 PayPal 付款',
      paypalEmailLabel: '卖家 PayPal 账户',
      paypalInstructions:
        '请通过 PayPal 付款并备注您的订单编号，然后在下方确认订单。',
      paypalUnconfigured:
        '在下方确认订单后，工坊将通过邮件向您发送 PayPal 付款链接（或选择银行直接转账）。',
      cardPayNowBtn: '使用银行卡付款',
      cardInstructions:
        '请打开安全银行卡付款链接（Visa / Mastercard）并填写订单编号，然后在下方确认订单。',
      cardUnconfigured:
        '在下方确认订单后，工坊将通过邮件向您发送安全银行卡付款链接（或选择银行直接转账）。',
      txRefLabel: '交易编号 / 付款参考号（选填）',
      txRefPlaceholder: '例如 PayPal 交易号或银行卡授权码',
      statusLabels: {
        'Awaiting Payment': '等待付款',
        'Awaiting Bank Transfer Verification': '等待银行转账核实',
        'Payment Confirmed': '已确认收款',
        'Payment Rejected': '付款被拒',
        'Order Processing': '备货中',
        Shipped: '已发货',
        Completed: '已完成',
        Cancelled: '已取消',
      },
    },
    footer: {
      tagline: '摩洛哥正宗手工陶器工坊。萨菲与马拉喀什。',
      languagesLabel: '支持语言',
      followUs: '关注我们',
      newsletterTitle: '订阅新作与窑烧动态',
      newsletterSubtitle: '第一时间获知萨菲与马拉喀什最新出窑的手工陶器系列。',
      newsletterPlaceholder: '输入您的电子邮箱',
      newsletterButton: '订阅',
      newsletterSuccess: '订阅成功！感谢您的关注。',
      atelierAddress: '工坊，摩洛哥萨菲 Bab Chaaba',
      guarantee: '匠人手造正品保障 · 抗震安全包装',
      copyright: '© 2026 Dar Al-Fakhar. 保留所有权利。',
    },
  },
};
