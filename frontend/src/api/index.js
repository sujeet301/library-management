import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:5000/api',
  withCredentials: true,
});

// AUTH
export const login    = (data) => api.post('/auth/login', data);
export const signup   = (data) => api.post('/auth/signup', data);
export const logout   = ()     => api.post('/auth/logout');

// STUDENT
export const getBooks    = ()       => api.get('/student/books');
export const borrowBook  = (id)     => api.post(`/student/borrow/${id}`);
export const getMyBooks  = ()       => api.get('/student/my-books');

// LIBRARIAN
export const getAllBorrows = ()     => api.get('/librarian/borrows');
export const markReturned  = (id)  => api.patch(`/librarian/return/${id}`);
export const addBook       = (data)=> api.post('/librarian/books', data);
export const getAllBooks    = ()    => api.get('/librarian/books');
