
export interface ImageOption {
  src: string;
  label: string;
}

export const imagePath = (path: string) => {
  if (/^(https?:)?\/\//.test(path) || path.startsWith('data:')) return path;

  const base = import.meta.env.BASE_URL;
  const normalizedPath = path.startsWith(base)
    ? path.slice(base.length)
    : path.replace(/^\/+/, '');

  return `${base}${normalizedPath}`;
};

export const SERVICE_CATEGORIES = ['Стрижки', 'Борода', 'Комплекс', 'Детям', 'Уход'] as const;

export const SERVICE_IMAGE_OPTIONS: ImageOption[] = [
  { src: imagePath('/images/service-haircut.jpg'), label: 'Стрижка ножницами' },
  { src: imagePath('/images/service-machine.jpg'), label: 'Стрижка машинкой' },
  { src: imagePath('/images/service-beard.jpg'), label: 'Работа с бородой' },
  { src: imagePath('/images/service-combo.jpg'), label: 'Стрижка и борода' },
  { src: imagePath('/images/service-kids.jpg'), label: 'Детская стрижка' },
  { src: imagePath('/images/service-gray.jpg'), label: 'Ухоженная седина' },
  { src: imagePath('/images/service-royal.jpg'), label: 'Королевское бритьё' },
  { src: imagePath('/images/service-styling.jpg'), label: 'Стайлинг и уход' },
];

export const CATEGORY_IMAGE: Record<string, string> = {
  Стрижки: imagePath('/images/service-haircut.jpg'),
  Борода: imagePath('/images/service-beard.jpg'),
  Комплекс: imagePath('/images/service-combo.jpg'),
  Детям: imagePath('/images/service-kids.jpg'),
  Уход: imagePath('/images/service-gray.jpg'),
};

export const MASTER_PHOTO_OPTIONS: ImageOption[] = [
  { src: imagePath('/images/master-artem.jpg'), label: 'Барбер в джинсовом жилете' },
  { src: imagePath('/images/master-daniil.jpg'), label: 'Барбер в кепке' },
  { src: imagePath('/images/master-maxim.jpg'), label: 'Барбер в бежевом свитшоте' },
  { src: imagePath('/images/master-extra-1.jpg'), label: 'Барбер в синей рубашке' },
  { src: imagePath('/images/master-extra-2.jpg'), label: 'Барбер с инструментами' },
];
