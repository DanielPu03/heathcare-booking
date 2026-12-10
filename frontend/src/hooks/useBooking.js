import { useAppDispatch, useAppSelector } from '../store/hooks';
import { createBooking, getPatientBookings } from '../features/booking/bookingSlice';

export const useBooking = () => {
  const dispatch = useAppDispatch();
  const { bookings, currentBooking, loading, error } = useAppSelector((state) => state.booking);

  const create = async (bookingData) => {
    const result = await dispatch(createBooking(bookingData));
    return result;
  };

  const fetchBookings = async () => {
    const result = await dispatch(getPatientBookings());
    return result;
  };

  return {
    bookings,
    currentBooking,
    loading,
    error,
    create,
    fetchBookings,
  };
};
