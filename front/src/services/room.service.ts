import api from '../api/axios';

export interface Room {
  id: string;
  hotelId: string;
  roomNumber: string;
  type: string;
  category: string;
  pricePerNight: number;
  capacity: number;
  beds: number;
  tvs: number;
  description: string;
  status: string;
  serviceStatus: string;
  rating: number;
  reviewCount: number;
  bookingCount: number;
  hotel?: {
    id: string;
    name: string;
  };
  images: {
    id: string;
    imageUrl: string;
    isMain: boolean;
    order: number;
  }[];
  reviews?: any[];
  _count?: {
    bookings: number;
    reviews: number;
  };
}

const roomService = {
  async getAll(params?: { hotelId?: string; category?: string; status?: string }) {
    const cleanedParams: any = { ...params };
    Object.keys(cleanedParams).forEach(key => {
      if (!cleanedParams[key]) {
        delete cleanedParams[key];
      }
    });

    const response = await api.get('/rooms', { params: cleanedParams });
    return response.data;
  },

  async getOne(id: string) {
    const response = await api.get(`/rooms/${id}`);
    return response.data;
  },

  async updateStatus(id: string, data: { status?: string; serviceStatus?: string }) {
    const response = await api.patch(`/rooms/${id}/status`, data);
    return response.data;
  }
};

export default roomService;
