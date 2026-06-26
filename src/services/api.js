import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export async function getExplanation(question) {
  const { data } = await api.post('/explain', { question });
  return data;
}
