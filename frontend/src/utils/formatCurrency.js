export const formatCurrency = (amount, currency = 'VND') => {
  const numericAmount = Number(amount);
  if (amount === null || amount === undefined || isNaN(numericAmount)) {
    return currency === 'VND' ? '0 ₫' : `$0`; 
  }

  const locale = currency === 'VND' ? 'vi-VN' : 'en-US';

  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: currency === 'VND' ? 0 : 2,
    maximumFractionDigits: currency === 'VND' ? 0 : 2,
  }).format(numericAmount);
};

export const formatNumber = (number) => {
  const numeric = Number(number);
  if (number === null || number === undefined || isNaN(numeric)) return '0';

  return new Intl.NumberFormat('vi-VN').format(numeric);
};
