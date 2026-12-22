export interface ImageOption {
  src: string;
  label: string;
}

export const SERVICE_CATEGORIES = ['Стрижки', 'Борода', 'Комплекс', 'Детям', 'Уход'] as const;

export const SERVICE_IMAGE_OPTIONS: ImageOption[] = [
  { src: '/images/service-haircut.jpg', label: 'Стрижка ножницами' },
  { src: '/images/service-machine.jpg', label: 'Стрижка машинкой' },
  { src: '/images/service-beard.jpg', label: 'Работа с бородой' },
  { src: '/images/service-combo.jpg', label: 'Стрижка и борода' },
  { src: '/images/service-kids.jpg', label: 'Детская стрижка' },
  { src: '/images/service-gray.jpg', label: 'Ухоженная седина' },
  { src: '/images/service-royal.jpg', label: 'Королевское бритьё' },
  { src: '/images/service-styling.jpg', label: 'Стайлинг и уход' },
];

export const CATEGORY_IMAGE: Record<string, string> = {
  Стрижки: '/images/service-haircut.jpg',
  Борода: '/images/service-beard.jpg',
  Комплекс: '/images/service-combo.jpg',
  Детям: '/images/service-kids.jpg',
  Уход: '/images/service-gray.jpg',
};

export const MASTER_PHOTO_OPTIONS: ImageOption[] = [
  { src: '/images/master-artem.jpg', label: 'Барбер в джинсовом жилете' },
  { src: '/images/master-daniil.jpg', label: 'Барбер в кепке' },
  { src: '/images/master-maxim.jpg', label: 'Барбер в бежевом свитшоте' },
  { src: '/images/master-extra-1.jpg', label: 'Барбер в синей рубашке' },
  { src: '/images/master-extra-2.jpg', label: 'Барбер с инструментами' },
];
