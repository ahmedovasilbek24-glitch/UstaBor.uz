import { useState, useEffect } from 'react';
import axios from 'axios';

export const useOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const res = await axios.get('/api/orders');
      setOrders(res.data.orders);
    } catch (err) {
      setError(err.response?.data?.message || 'Xatolik yuz berdi');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchOrders(); }, []);

  const createOrder = async (data) => {
    const res = await axios.post('/api/orders', data);
    setOrders(prev => [res.data.order, ...prev]);
    return res.data.order;
  };

  const acceptOrder = async (id) => {
    const res = await axios.patch(`/api/orders/${id}/accept`);
    setOrders(prev => prev.filter(o => o._id !== id));
    return res.data.order;
  };

  return { orders, loading, error, createOrder, acceptOrder, refetch: fetchOrders };
};
