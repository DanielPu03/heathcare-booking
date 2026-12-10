export const formatDate = (dateString, format = 'DD/MM/YYYY') => {
  if (!dateString) return '';

  const date = new Date(dateString);
  
  if (isNaN(date.getTime())) return dateString;

  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');

  switch (format) {
    case 'DD/MM/YYYY':
      return `${day}/${month}/${year}`;
    case 'DD/MM/YYYY HH:mm':
      return `${day}/${month}/${year} ${hours}:${minutes}`;
    case 'YYYY-MM-DD':
      return `${year}-${month}-${day}`;
    case 'HH:mm':
      return `${hours}:${minutes}`;
    default:
      return `${day}/${month}/${year}`;
  }
};

export const formatTimeSlot = (timeType) => {
  const timeSlots = {
    T1: '08:00 - 09:00',
    T2: '09:00 - 10:00',
    T3: '10:00 - 11:00',
    T4: '11:00 - 12:00',
    T5: '13:00 - 14:00',
    T6: '14:00 - 15:00',
    T7: '15:00 - 16:00',
    T8: '16:00 - 17:00',
  };
  return timeSlots[timeType] || timeType;
};

export const isPastDate = (dateString) => {
  const date = new Date(dateString);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return date < today;
};

export const isToday = (dateString) => {
  const date = new Date(dateString);
  const today = new Date();
  return (
    date.getDate() === today.getDate() &&
    date.getMonth() === today.getMonth() &&
    date.getFullYear() === today.getFullYear()
  );
};
