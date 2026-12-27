export type Card = { number: string; name: string; expiry: string; cvv: string };

export const formatCardNumber = (value: string) =>
  value.replace(/\D/g, '').slice(0, 19).replace(/(\d{4})(?=\d)/g, '$1 ');

export const formatExpiry = (value: string) => {
  const digits = value.replace(/\D/g, '').slice(0, 4);
  return digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
};

/** خوارزمية Luhn */
export const isCardNumberValid = (value: string) => {
  const digits = value.replace(/\D/g, '');
  if (digits.length < 13) return false;
  const sum = [...digits].reverse().reduce((total, char, i) => {
    let n = Number(char);
    if (i % 2) n = n * 2 > 9 ? n * 2 - 9 : n * 2;
    return total + n;
  }, 0);
  return sum % 10 === 0;
};

export const isExpiryValid = (value: string, now = new Date()) => {
  const match = value.match(/^(\d{2})\/(\d{2})$/);
  if (!match) return false;
  const month = Number(match[1]);
  // البطاقة صالحة حتى نهاية شهر الانتهاء
  return month >= 1 && month <= 12 && new Date(2000 + Number(match[2]), month, 1) > now;
};

export const cardErrors = (card: Card): Partial<Record<keyof Card, string>> => ({
  ...(!isCardNumberValid(card.number) && { number: 'Enter a valid card number' }),
  ...(!card.name.trim() && { name: 'Enter the name on the card' }),
  ...(!isExpiryValid(card.expiry) && { expiry: 'Enter a valid date as MM/YY' }),
  ...(!/^\d{3,4}$/.test(card.cvv) && { cvv: 'Enter the 3 or 4 digit code' }),
});
