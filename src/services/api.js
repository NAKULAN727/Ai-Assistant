import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export async function getExplanation({ question, history = [], session = {}, userMessage = null }) {
  const { data } = await api.post('/explain', { question, history, session, userMessage });
  return data;
}
