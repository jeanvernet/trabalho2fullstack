import axios from 'axios';

const API = axios.create({
  baseURL: 'http://localhost:5001'
});

export const login = (data) => API.post('/auth/login', data);
export const getCategorias = () => API.get('/api/categorias');
export const createCategoria = (data) => API.post('/api/categorias', data);
export const getGastos = () => API.get('/api/gastos');
export const createGasto = (data) => API.post('/api/gastos', data);
export const convertMoeda = (data) => API.post('/api/convert', data);
