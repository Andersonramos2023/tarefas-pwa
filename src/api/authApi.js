import apiClient from './config';

export default {
  login(email, password) {
    return apiClient.post('/api/token', { email, password });
  },
  register(email, password) {
    return apiClient.post("/users",  {email, password} )
  }
};