import api from '../api/axios';

export interface Booking {
  id: string;
  userId: string;
  roomId: string;
  checkInDate: string;
  checkOutDate: string;
  totalPrice: number;
  guestName?: string;
  passportNumber?: string;
  status: string;
  paymentStatus: string;
  createdAt: string;
  room?: any;
  user?: any;
}

const bookingService = {
  async create(data: { roomId: string; checkInDate: string; checkOutDate: string; totalPrice: number; guestName: string; passportNumber: string }) {
    const response = await api.post('/bookings', data);
    return response.data;
  },

  async getMyBookings() {
    const response = await api.get('/bookings/my');
    return response.data;
  },

  async getAll() {
    const response = await api.get('/bookings');
    return response.data;
  },

  async getOne(id: string) {
    const response = await api.get(`/bookings/${id}`);
    return response.data;
  }
};

export default bookingService;
