import { LanguageCode } from '../types/pottery';

export interface DonationStrings {
  kicker: string;
  title: string;
  subtitle: string;
  impactPoints: string[];
  paypalDirectLabel: string;
  copyEmail: string;
  copiedEmail: string;
  selectAmountLabel: string;
  customAmountLabel: string;
  customAmountPlaceholder: string;
  noteLabel: string;
  notePlaceholder: string;
  donateButtonPrefix: string;
  donateButtonSuffix: string;
  paypalNote: string;
  footerLink: string;
  editDonation: string;
}

export const DONATION_TRANSLATIONS: Record<LanguageCode, DonationStrings> = {
  fr: {
    kicker: 'Mécénat & Soutien Artisanal',
    title: 'Soutenir l’atelier & nos maîtres potiers',
    subtitle:
      'Votre don libre accompagne la formation des apprentis potiers à Safi et Marrakech, l’entretien des fours traditionnels et la préservation d’un savoir-faire ancestral.',
    impactPoints: [
      'Transmission du tournage et du décor au pinceau aux jeunes artisans',
      'Approvisionnement en argiles naturelles et émaux minéraux sans plomb',
      'Préservation des fours traditionnels et du patrimoine céramique marocain',
    ],
    paypalDirectLabel: 'Compte PayPal de l’atelier',
    copyEmail: 'Copier',
    copiedEmail: 'Copié',
    selectAmountLabel: 'Choisissez un montant de soutien',
    customAmountLabel: 'Ou saisissez un montant libre',
    customAmountPlaceholder: 'Autre montant',
    noteLabel: 'Message de soutien (optionnel)',
    notePlaceholder: 'Un mot d’encouragement pour les artisans...',
    donateButtonPrefix: 'Faire un don de',
    donateButtonSuffix: 'via PayPal',
    paypalNote: 'Redirection sécurisée vers PayPal · Aucun frais caché',
    footerLink: 'Faire un don',
    editDonation: 'Modifier Donation',
  },
  ar: {
    kicker: 'دعم الحرفيين والمشغل',
    title: 'ادعموا مشغل دار الفخار ومعلمي الصنعة',
    subtitle:
      'مساهمتكم الطوعية تساعد في تكوين الحرفيين الشباب في آسفي ومراكش، وصيانة الأفران التقليدية، والحفاظ على التراث المغربي الأصيل للخزف.',
    impactPoints: [
      'نقل مهارات الدولاب والزخرفة اليدوية للأجيال الجديدة',
      'توفير الطين الطبيعي والأصباغ المعدنية الخالية من الرصاص',
      'الحفاظ على الأفران التقليدية وتراث الفخار المغربي',
    ],
    paypalDirectLabel: 'حساب باي بال الخاص بالمشغل',
    copyEmail: 'نسخ',
    copiedEmail: 'تم النسخ',
    selectAmountLabel: 'اختر مبلغ المساهمة',
    customAmountLabel: 'أو أدخل مبلغاً آخر',
    customAmountPlaceholder: 'مبلغ مخصص',
    noteLabel: 'رسالة دعم (اختياري)',
    notePlaceholder: 'كلمة تشجيع لصناع الفخار...',
    donateButtonPrefix: 'تبرع بمبلغ',
    donateButtonSuffix: 'عبر PayPal',
    paypalNote: 'تحويل آمن عبر PayPal · دون أي رسوم إضافية',
    footerLink: 'تبرع للمشغل',
    editDonation: 'تعديل التبرع',
  },
  en: {
    kicker: 'Atelier Patronage',
    title: 'Support Our Atelier & Master Potters',
    subtitle:
      'Your voluntary contribution helps train pottery apprentices in Safi and Marrakech, maintain traditional kilns, and preserve centuries-old Moroccan ceramic craft.',
    impactPoints: [
      'Apprenticeship support for wheel-throwing and hand-painted cobalt motifs',
      'Sourcing natural river clay and lead-free mineral glazes',
      'Preserving traditional firing kilns and Moroccan ceramic heritage',
    ],
    paypalDirectLabel: 'Atelier PayPal Account',
    copyEmail: 'Copy',
    copiedEmail: 'Copied',
    selectAmountLabel: 'Choose a support amount',
    customAmountLabel: 'Or enter a custom amount',
    customAmountPlaceholder: 'Custom amount',
    noteLabel: 'Support note (optional)',
    notePlaceholder: 'A note of encouragement for the artisans...',
    donateButtonPrefix: 'Donate',
    donateButtonSuffix: 'via PayPal',
    paypalNote: 'Secure checkout on PayPal · Instant transfer',
    footerLink: 'Donate',
    editDonation: 'Edit Donation',
  },
  es: {
    kicker: 'Mecenazgo Artesanal',
    title: 'Apoya al taller y a nuestros maestros alfareros',
    subtitle:
      'Tu donación voluntaria ayuda a formar aprendices en Safi y Marrakech, mantener los hornos tradicionales y preservar la cerámica marroquí.',
    impactPoints: [
      'Formación en torno tradicional y pintura manual al pincel',
      'Arcillas naturales y esmaltes minerales sin plomo',
      'Conservación de los hornos tradicionales de Safi',
    ],
    paypalDirectLabel: 'Cuenta PayPal del taller',
    copyEmail: 'Copiar',
    copiedEmail: 'Copiado',
    selectAmountLabel: 'Elige una cantidad de apoyo',
    customAmountLabel: 'O introduce otro importe',
    customAmountPlaceholder: 'Otro importe',
    noteLabel: 'Mensaje de apoyo (opcional)',
    notePlaceholder: 'Un mensaje para los artesanos...',
    donateButtonPrefix: 'Donar',
    donateButtonSuffix: 'con PayPal',
    paypalNote: 'Pago seguro en PayPal · Sin comisiones ocultas',
    footerLink: 'Hacer una donación',
    editDonation: 'Editar donación',
  },
  it: {
    kicker: 'Sostegno Artigianale',
    title: 'Sostieni l’atelier e i nostri maestri ceramisti',
    subtitle:
      'Il tuo contributo volontario sostiene la formazione dei giovani apprendisti a Safi e Marrakech e la tutela della ceramica tradizionale marocchina.',
    impactPoints: [
      'Formazione al tornio e alla decorazione a mano',
      'Argille naturali e smalti minerali senza piombo',
      'Manutenzione dei forni tradizionali di Safi',
    ],
    paypalDirectLabel: 'Account PayPal dell’atelier',
    copyEmail: 'Copia',
    copiedEmail: 'Copiato',
    selectAmountLabel: 'Scegli un importo',
    customAmountLabel: 'Oppure inserisci un importo libero',
    customAmountPlaceholder: 'Altro importo',
    noteLabel: 'Messaggio di sostegno (opzionale)',
    notePlaceholder: 'Una dedica per gli artigiani...',
    donateButtonPrefix: 'Dona',
    donateButtonSuffix: 'con PayPal',
    paypalNote: 'Reindirizzamento sicuro su PayPal',
    footerLink: 'Fai una donazione',
    editDonation: 'Modifica donazione',
  },
  pt: {
    kicker: 'Apoio Artesanal',
    title: 'Apoie o ateliê e os mestres oleiros',
    subtitle:
      'A sua contribuição voluntária ajuda a formar aprendizes em Safi e Marraquexe e a preservar a cerâmica tradicional marroquina.',
    impactPoints: [
      'Ensino de olaria em roda e pintura manual tradicional',
      'Argilas naturais e esmaltes minerais sem chumbo',
      'Preservação dos fornos tradicionais de Safi',
    ],
    paypalDirectLabel: 'Conta PayPal do ateliê',
    copyEmail: 'Copiar',
    copiedEmail: 'Copiado',
    selectAmountLabel: 'Escolha um valor de apoio',
    customAmountLabel: 'Ou introduza outro valor',
    customAmountPlaceholder: 'Outro valor',
    noteLabel: 'Mensagem de apoio (opcional)',
    notePlaceholder: 'Uma palavra de incentivo aos artesãos...',
    donateButtonPrefix: 'Doar',
    donateButtonSuffix: 'via PayPal',
    paypalNote: 'Pagamento seguro via PayPal',
    footerLink: 'Fazer donativo',
    editDonation: 'Editar donativo',
  },
  de: {
    kicker: 'Handwerksförderung',
    title: 'Unterstützen Sie unser Atelier & unsere Meister',
    subtitle:
      'Ihr freiwilliger Beitrag fördert die Ausbildung junger Töpfer in Safi und Marrakesch sowie den Erhalt traditioneller Brennöfen.',
    impactPoints: [
      'Ausbildung an der Töpferscheibe und traditionelle Handbemalung',
      'Natürliche Tone und bleifreie Mineralglasuren',
      'Erhalt traditioneller Keramiköfen in Marokko',
    ],
    paypalDirectLabel: 'PayPal-Konto des Ateliers',
    copyEmail: 'Kopieren',
    copiedEmail: 'Kopiert',
    selectAmountLabel: 'Unterstützungsbetrag wählen',
    customAmountLabel: 'Oder eigenen Betrag eingeben',
    customAmountPlaceholder: 'Wunschbetrag',
    noteLabel: 'Nachricht (optional)',
    notePlaceholder: 'Eine Nachricht für die Kunsthandwerker...',
    donateButtonPrefix: 'Spenden:',
    donateButtonSuffix: 'über PayPal',
    paypalNote: 'Sichere Weiterleitung zu PayPal',
    footerLink: 'Spenden',
    editDonation: 'Spende bearbeiten',
  },
  ru: {
    kicker: 'Поддержка ремесла',
    title: 'Поддержите мастерскую и мастеров-гончаров',
    subtitle:
      'Ваш добровольный вклад помогает обучать молодых мастеров в Сафи и Марракеше и сохранять традиционную марокканскую керамику.',
    impactPoints: [
      'Обучение работе на гончарном круге и ручной росписи',
      'Натуральная глина и минеральные глазури без свинца',
      'Сохранение традиционных печей обжига',
    ],
    paypalDirectLabel: 'PayPal мастерской',
    copyEmail: 'Копировать',
    copiedEmail: 'Скопировано',
    selectAmountLabel: 'Выберите сумму поддержки',
    customAmountLabel: 'Или введите свою сумму',
    customAmountPlaceholder: 'Другая сумма',
    noteLabel: 'Сообщение поддержки (необязательно)',
    notePlaceholder: 'Тёплые слова для мастеров...',
    donateButtonPrefix: 'Пожертвовать',
    donateButtonSuffix: 'через PayPal',
    paypalNote: 'Безопасный переход на PayPal',
    footerLink: 'Поддержать',
    editDonation: 'Изменить донат',
  },
  zh: {
    kicker: '手工艺赞助',
    title: '支持 Dar Al-Fakhar 陶艺工坊与匠人',
    subtitle:
      '您的自愿捐赠将用于支持萨菲与马拉喀什的年轻陶艺学徒培养、传统窑炉维护以及摩洛哥传统制陶技艺的传承。',
    impactPoints: [
      '支持年轻匠人学习传统拉坯与手工彩绘技艺',
      '采购天然河泥与无铅矿物釉料',
      '保护摩洛哥传统柴烧窑炉与陶瓷文化遗产',
    ],
    paypalDirectLabel: '工坊 PayPal 账户',
    copyEmail: '复制',
    copiedEmail: '已复制',
    selectAmountLabel: '选择支持金额',
    customAmountLabel: '或输入自定义金额',
    customAmountPlaceholder: '自定义金额',
    noteLabel: '留言鼓励（可选）',
    notePlaceholder: '给匠人们的寄语...',
    donateButtonPrefix: '通过 PayPal 捐赠',
    donateButtonSuffix: '',
    paypalNote: '安全跳转至 PayPal 完成捐赠',
    footerLink: '赞助支持',
    editDonation: '编辑捐赠设置',
  },
};
