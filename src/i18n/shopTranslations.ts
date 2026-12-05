import { LanguageCode } from '../types/pottery';

export interface ShopStrings {
  homeNav: string;
  shopNav: string;
  shopTitle: string;
  shopSubtitle: string;
  featuredTitle: string;
  featuredSubtitle: string;
  viewAllShop: string;
  viewDetails: string;
  backToHome: string;
  backToShop: string;
  colorVariationLabel: string;
  selectedColorLabel: string;
  stockAvailable: string;
  outOfStock: string;
  quantityLabel: string;
  buyNow: string;
  craftStoryLabel: string;
  colorsCount: string;
}

export const SHOP_TRANSLATIONS: Record<LanguageCode, ShopStrings> = {
  fr: {
    homeNav: 'Accueil',
    shopNav: 'Boutique',
    shopTitle: 'Boutique Dar Al-Fakhar',
    shopSubtitle:
      'Explorez nos céramiques marocaines authentiques. Sélectionnez une couleur d’émail pour prévisualiser la pièce correspondante.',
    featuredTitle: 'Collection Signature',
    featuredSubtitle:
      'Sélection d’œuvres façonnées à Safi et Marrakech — cliquez sur une couleur pour voir son fini réel.',
    viewAllShop: 'Voir toute la boutique',
    viewDetails: 'Voir la fiche',
    backToHome: 'Accueil',
    backToShop: 'Retour à la boutique',
    colorVariationLabel: 'Couleurs & Finitions',
    selectedColorLabel: 'Couleur sélectionnée',
    stockAvailable: 'en stock',
    outOfStock: 'Rupture de stock',
    quantityLabel: 'Quantité',
    buyNow: 'Commander maintenant',
    craftStoryLabel: 'Histoire de cuisson & atelier',
    colorsCount: 'coloris',
  },
  ar: {
    homeNav: 'الرئيسية',
    shopNav: 'المتجر',
    shopTitle: 'متجر دار الفخار',
    shopSubtitle:
      'اكتشفوا الخزف المغربي الأصيل. اختاروا اللون لمشاهدة صورة القطعة وتفاصيلها فوراً.',
    featuredTitle: 'مجموعة مختارة',
    featuredSubtitle:
      'قطع مصنوعة يدوياً في آسفي ومراكش — انقروا على اللون لتغيير صورة المنتج.',
    viewAllShop: 'تصفح جميع المنتجات',
    viewDetails: 'تفاصيل المنتج',
    backToHome: 'الرئيسية',
    backToShop: 'العودة إلى المتجر',
    colorVariationLabel: 'الألوان المتوفرة',
    selectedColorLabel: 'اللون المختار',
    stockAvailable: 'متوفر في المخزون',
    outOfStock: 'نفذت الكمية',
    quantityLabel: 'الكمية',
    buyNow: 'اطلب الآن',
    craftStoryLabel: 'قصة الصنع والفرن التقليدي',
    colorsCount: 'ألوان',
  },
  en: {
    homeNav: 'Home',
    shopNav: 'Shop',
    shopTitle: 'Dar Al-Fakhar Shop',
    shopSubtitle:
      'Browse authentic Moroccan pottery. Select a glaze color on any piece to preview its exact finish and photography.',
    featuredTitle: 'Featured Collection',
    featuredSubtitle:
      'Hand-thrown ceramics from Safi and Marrakech — click any color swatch to preview that glaze.',
    viewAllShop: 'Explore Full Shop',
    viewDetails: 'View Product',
    backToHome: 'Home',
    backToShop: 'Back to Shop',
    colorVariationLabel: 'Color & Glaze Variations',
    selectedColorLabel: 'Selected Color',
    stockAvailable: 'in stock',
    outOfStock: 'Out of stock',
    quantityLabel: 'Quantity',
    buyNow: 'Buy Now',
    craftStoryLabel: 'Kiln & Craft Notes',
    colorsCount: 'colors',
  },
  es: {
    homeNav: 'Inicio',
    shopNav: 'Tienda',
    shopTitle: 'Tienda Dar Al-Fakhar',
    shopSubtitle:
      'Explora nuestra cerámica marroquí auténtica. Selecciona un color de esmalte para ver su fotografía real.',
    featuredTitle: 'Colección Destacada',
    featuredSubtitle:
      'Piezas artesanales de Safi y Marrakech — pulsa un color para cambiar la imagen.',
    viewAllShop: 'Ver toda la tienda',
    viewDetails: 'Ver producto',
    backToHome: 'Inicio',
    backToShop: 'Volver a la tienda',
    colorVariationLabel: 'Colores y Acabados',
    selectedColorLabel: 'Color seleccionado',
    stockAvailable: 'en stock',
    outOfStock: 'Agotado',
    quantityLabel: 'Cantidad',
    buyNow: 'Comprar ahora',
    craftStoryLabel: 'Historia del taller',
    colorsCount: 'colores',
  },
  it: {
    homeNav: 'Home',
    shopNav: 'Negozio',
    shopTitle: 'Negozio Dar Al-Fakhar',
    shopSubtitle:
      'Scopri la ceramica marocchina autentica. Seleziona una variante colore per visualizzare la foto corrispondente.',
    featuredTitle: 'Collezione in Evidenza',
    featuredSubtitle:
      'Opere artigianali da Safi e Marrakech — clicca su un colore per cambiare immagine.',
    viewAllShop: 'Esplora tutto il negozio',
    viewDetails: 'Dettagli prodotto',
    backToHome: 'Home',
    backToShop: 'Torna al negozio',
    colorVariationLabel: 'Colori e Smalti',
    selectedColorLabel: 'Colore selezionato',
    stockAvailable: 'disponibili',
    outOfStock: 'Esaurito',
    quantityLabel: 'Quantità',
    buyNow: 'Acquista ora',
    craftStoryLabel: 'Note di cottura e laboratorio',
    colorsCount: 'colori',
  },
  pt: {
    homeNav: 'Início',
    shopNav: 'Loja',
    shopTitle: 'Loja Dar Al-Fakhar',
    shopSubtitle:
      'Explore nossa cerâmica marroquina autêntica. Selecione uma cor para visualizar a fotografia correspondente.',
    featuredTitle: 'Coleção em Destaque',
    featuredSubtitle:
      'Peças feitas à mão em Safi e Marrakech — clique em uma cor para trocar a imagem.',
    viewAllShop: 'Ver toda a loja',
    viewDetails: 'Ver produto',
    backToHome: 'Início',
    backToShop: 'Voltar à loja',
    colorVariationLabel: 'Variações de Cor',
    selectedColorLabel: 'Cor selecionada',
    stockAvailable: 'em estoque',
    outOfStock: 'Esgotado',
    quantityLabel: 'Quantidade',
    buyNow: 'Comprar agora',
    craftStoryLabel: 'Notas de forno e ateliê',
    colorsCount: 'cores',
  },
  de: {
    homeNav: 'Startseite',
    shopNav: 'Shop',
    shopTitle: 'Dar Al-Fakhar Shop',
    shopSubtitle:
      'Entdecken Sie echte marokkanische Keramik. Wählen Sie eine Glasurfarbe, um das entsprechende Produktfoto anzuzeigen.',
    featuredTitle: 'Ausgewählte Kollektion',
    featuredSubtitle:
      'Handgefertigte Keramik aus Safi und Marrakesch — klicken Sie auf eine Farbe zur Vorschau.',
    viewAllShop: 'Zum gesamten Shop',
    viewDetails: 'Produkt ansehen',
    backToHome: 'Startseite',
    backToShop: 'Zurück zum Shop',
    colorVariationLabel: 'Farbvarianten',
    selectedColorLabel: 'Gewählte Farbe',
    stockAvailable: 'auf Lager',
    outOfStock: 'Ausverkauft',
    quantityLabel: 'Menge',
    buyNow: 'Jetzt bestellen',
    craftStoryLabel: 'Brennofen & Handwerk',
    colorsCount: 'Farben',
  },
  ru: {
    homeNav: 'Главная',
    shopNav: 'Магазин',
    shopTitle: 'Магазин Dar Al-Fakhar',
    shopSubtitle:
      'Откройте подлинную марокканскую керамику. Выберите цвет глазури, чтобы увидеть соответствующее фото изделия.',
    featuredTitle: 'Избранная коллекция',
    featuredSubtitle:
      'Изделия ручной работы из Сафи и Марракеша — нажмите на цвет для смены фото.',
    viewAllShop: 'Перейти в магазин',
    viewDetails: 'Подробнее',
    backToHome: 'Главная',
    backToShop: 'Назад в магазин',
    colorVariationLabel: 'Цвета и оттенки',
    selectedColorLabel: 'Выбранный цвет',
    stockAvailable: 'в наличии',
    outOfStock: 'Нет в наличии',
    quantityLabel: 'Количество',
    buyNow: 'Купить сейчас',
    craftStoryLabel: 'История обжига и мастерской',
    colorsCount: 'цвета',
  },
  zh: {
    homeNav: '首页',
    shopNav: '商店',
    shopTitle: 'Dar Al-Fakhar 精选商店',
    shopSubtitle:
      '探索正宗摩洛哥手工陶器。点击不同釉色圆点即可实时预览对应配色的产品实拍图。',
    featuredTitle: '精选匠心系列',
    featuredSubtitle:
      '源自萨菲与马拉喀什的手工陶器——切换色彩即可预览实拍变化。',
    viewAllShop: '进入完整商店',
    viewDetails: '查看详情',
    backToHome: '首页',
    backToShop: '返回商店',
    colorVariationLabel: '釉色款式选择',
    selectedColorLabel: '当前所选釉色',
    stockAvailable: '件有货',
    outOfStock: '暂时缺货',
    quantityLabel: '购买数量',
    buyNow: '立即购买',
    craftStoryLabel: '窑烧与匠艺说明',
    colorsCount: '款釉色',
  },
};
