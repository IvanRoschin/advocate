/**
 * Сторінка «Ціни на послуги адвоката» (/tsiny).
 * Ціни беруться з SERVICE_PRICES (config/servicePrices.ts) — тут лише
 * групування, тексти та FAQ. Назви послуг підтягуються з БД за slug;
 * fallbackTitle — на випадок, якщо БД недоступна.
 */
export type PriceGroup = {
  id: string;
  title: string;
  items: { slug: string; fallbackTitle: string }[];
};

export const pricesPage = {
  path: '/tsiny',
  seo: {
    title: 'Ціни на послуги адвоката у Києві — прайс 2026',
    description:
      'Вартість послуг адвоката Івана Рощина: консультація від 2 000 грн/год, стягнення боргу, договори, розлучення, аліменти, спадщина. Ціна фіксується в договорі.',
  },
  hero: {
    eyebrow: 'Прайс · Ціна фіксується в договорі',
    title: 'Ціни на послуги адвоката',
    lead: 'Стартова вартість основних послуг. Точну ціну називаю після аналізу документів і закріплюю в договорі про надання правничої допомоги — без доплат у процесі.',
  },
  groups: [
    {
      id: 'consultation',
      title: 'Консультації',
      items: [
        {
          slug: 'yurydychna-konsultatsiya-advokata',
          fallbackTitle: 'Юридична консультація адвоката',
        },
      ],
    },
    {
      id: 'debts-contracts',
      title: 'Борги, договори, суд',
      items: [
        { slug: 'styahnennya-borhu', fallbackTitle: 'Стягнення боргу' },
        {
          slug: 'perevirka-ta-analiz-dohovoriv',
          fallbackTitle: 'Перевірка та аналіз договорів',
        },
        {
          slug: 'skladannya-pozovnoyi-zayavy',
          fallbackTitle: 'Складання позовної заяви',
        },
      ],
    },
    {
      id: 'family',
      title: 'Сімейні справи',
      items: [
        {
          slug: 'suprovid-pry-rozluchenni',
          fallbackTitle: 'Супровід при розлученні',
        },
        {
          slug: 'podil-mayna-podruzhzhya',
          fallbackTitle: 'Поділ майна подружжя',
        },
        { slug: 'styahnennya-alimentiv', fallbackTitle: 'Стягнення аліментів' },
        {
          slug: 'vyznachennya-mistsya-prozhyvannya-dytyny',
          fallbackTitle: 'Визначення місця проживання дитини',
        },
      ],
    },
    {
      id: 'property',
      title: 'Спадщина та нерухомість',
      items: [
        {
          slug: 'oformlennya-spadshchyny',
          fallbackTitle: 'Оформлення спадщини',
        },
        {
          slug: 'perevirka-nerukhomosti-pered-kupivleyu',
          fallbackTitle: 'Перевірка нерухомості перед купівлею',
        },
      ],
    },
  ] satisfies PriceGroup[],
  faq: [
    {
      question: 'Від чого залежить вартість послуг адвоката?',
      answer:
        'Від складності справи, обсягу документів, кількості судових засідань і того, чи потрібне виконавче провадження. Після першої консультації я називаю конкретну суму, а не діапазон.',
    },
    {
      question: 'Чи може ціна змінитися в процесі?',
      answer:
        'Ні, якщо обсяг роботи не змінився. Вартість і перелік дій фіксуються в договорі про надання правничої допомоги. Додаткові етапи (апеляція, виконавче провадження) погоджуємо окремо й заздалегідь.',
    },
    {
      question: 'Чи входить судовий збір у вартість?',
      answer:
        'Ні. Судовий збір, нотаріальні та інші обовʼязкові платежі сплачуються окремо — я заздалегідь розраховую їх суму. У разі виграшу ці витрати, як і частину гонорару, можна стягнути з іншої сторони.',
    },
    {
      question: 'Як оплатити послуги?',
      answer:
        'Онлайн карткою на сторінці «Оплата» або за рахунком. Можлива поетапна оплата — за кожен етап роботи окремо.',
    },
  ],
  cta: {
    title: 'Дізнайтеся точну вартість вашої справи',
    text: 'Опишіть ситуацію — відповім протягом години в робочий час і назву ціну.',
    primary: 'Отримати оцінку',
    secondary: 'Зателефонувати',
  },
} as const;
