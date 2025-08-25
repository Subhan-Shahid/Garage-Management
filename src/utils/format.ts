import { useSettings } from '@/context/SettingsContext';

export const useCurrencyFormatter = () => {
  const { systemSettings } = useSettings();
  const formatter = new Intl.NumberFormat(undefined, {
    style: 'currency',
    currency: systemSettings.currency || 'USD',
    minimumFractionDigits: 2,
  });
  return (value: number) => formatter.format(value);
};
