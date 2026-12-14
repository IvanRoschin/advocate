import type { PublicStringRouteKey } from '@/app/config/routes';

export type FooterQuickLink = {
  id: string;
  title: string;
  route: PublicStringRouteKey;
};

export const footerSection = {
  brand: {
    text: 'Я вірю у Ваш успіх і готовий підтримати Вашу позицію правовими аргументами.',
  },
  columns: {
    practices: {
      title: 'Мої практики',
      items: [
        { id: 'family', title: 'Сімейне право' },
        { id: 'criminal', title: 'Кримінальне право' },
        { id: 'civil', title: 'Цивільні спори' },
      ],
    },
    quickLinks: {
      title: 'Швидкі посилання',
      items: [
        { id: 'about', title: 'Про мене', route: 'about' as const },
        { id: 'services', title: 'Послуги', route: 'services' as const },
        { id: 'prices', title: 'Ціни', route: 'prices' as const },
        {
          id: 'irpin',
          title: 'Адвокат в Ірпені та Бучі',
          route: 'irpin' as const,
        },
        {
          id: 'contact',
          title: 'Контакти',
          route: 'contact' as const,
        },
        {
          id: 'privacy-policy',
          title: 'Політика конфіденційності',
          route: 'privacyPolicy' as const,
        },
        {
          id: 'offer',
          title: 'Публічний договір',
          route: 'offer' as const,
        },
      ] satisfies FooterQuickLink[],
    },
    contacts: {
      title: 'Мої контакти',
      locationLabel: '📍 Київ, Україна',
    },
  },
  bottom: {
    rights: 'Всі права захищені',
  },
} as const;
