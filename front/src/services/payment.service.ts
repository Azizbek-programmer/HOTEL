import api from '../api/axios';

export interface Payment {
  id: string;
  bookingId: string;
  amount: number;
  method: string;
  status: string;
  transactionId?: string;
  paidAt?: string;
}

const paymentService = {
  async create(data: { bookingId: string; amount: number; method: string }) {
    const response = await api.post('/payments', data);
    return response.data;
  },

  async updateTransactionStatus(id: string, status: 'success' | 'failed' | 'pending') {
    const response = await api.patch(`/payments/${id}/status`, { status });
    return response.data;
  }
};

export default paymentService;
