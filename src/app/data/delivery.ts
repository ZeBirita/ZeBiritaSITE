export const deliveryCities = [
  'Portimão',
  'Alvor',
  'Ferragudo',
  'Parchal',
  'Lagoa',
  'Silves',
  'Carvoeiro',
  'Autódromo',
  'Outras localidades',
] as const;

const normalizeCityName = (city: string) =>
  city
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLocaleLowerCase();

export const getDeliveryCity = (city: string) => {
  if (!city.trim()) return '';
  return deliveryCities.find((deliveryCity) => normalizeCityName(deliveryCity) === normalizeCityName(city))
    ?? 'Outras localidades';
};

export const getDeliveryFee = (city: string): number | null => {
  switch (city) {
    case 'Portimão':
      return 1;
    case 'Alvor':
    case 'Ferragudo':
    case 'Parchal':
      return 3;
    case 'Lagoa':
      return 5;
    case 'Silves':
      return 6;
    case 'Carvoeiro':
    case 'Autódromo':
      return 10;
    default:
      return null;
  }
};
