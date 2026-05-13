import api from '../api/axios';

export interface CreateReviewDto {
  hotelId?: string;
  roomId?: string;
  serviceId?: string;
  bookingId: string;
  type: 'ROOM' | 'SERVICE';
  rating: number;
  comment?: string;
}

const reviewService = {
  async create(data: CreateReviewDto) {
    const response = await api.post('/reviews', data);
    return response.data;
  },

  async getAll(params: { hotelId?: string; roomId?: string; serviceId?: string; type?: string }) {
    const response = await api.get('/reviews', { params });
    return response.data;
  }
};

export default reviewService;
