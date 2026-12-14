export interface LeadClientContentProps {
  name?: string;
}

export function leadClientContent({ name }: LeadClientContentProps) {
  return `
  <p style="font-size: 15px; line-height: 1.6;">
    Привіт, ${name}!
    Я отримав вашу заявку та вже працюю над нею.
  </p>

  <p style="font-size: 15px; line-height: 1.6;">
    Найближчим часом я звʼяжусь з вами, щоб уточнити деталі.
  </p>

  `;
}
