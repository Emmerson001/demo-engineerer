/**
 * Auth Manager: Handles registration, login, session validation, and logout
 */

const Auth = {
  getUser: () => {
    const userStr = localStorage.getItem('buildpro_user');
    return userStr ? JSON.parse(userStr) : null;
  },

  getToken: () => {
    return localStorage.getItem('buildpro_token');
  },

  isLoggedIn: () => {
    return !!Auth.getToken();
  },

  isAdmin: () => {
    const user = Auth.getUser();
    return user && user.role === 'admin';
  },

  login: async (email, password) => {
    const res = await apiRequest('/auth/login', 'POST', { email, password });
    if (res.success && res.token) {
      localStorage.setItem('buildpro_token', res.token);
      localStorage.setItem('buildpro_user', JSON.stringify(res.user));
      
      if (window.showToast) window.showToast('Login successful! Redirecting...', 'success');

      setTimeout(() => {
        if (res.user.role === 'admin') {
          window.location.href = '/admin/dashboard.html';
        } else {
          window.location.href = '/client/dashboard.html';
        }
      }, 1000);
    }
  },

  register: async (formData) => {
    const res = await apiRequest('/auth/register', 'POST', formData);
    if (res.success && res.token) {
      localStorage.setItem('buildpro_token', res.token);
      localStorage.setItem('buildpro_user', JSON.stringify(res.user));

      if (window.showToast) window.showToast('Registration successful! Redirecting...', 'success');

      setTimeout(() => {
        window.location.href = '/client/dashboard.html';
      }, 1000);
    }
  },

  logout: () => {
    localStorage.removeItem('buildpro_token');
    localStorage.removeItem('buildpro_user');
    window.location.href = '/login.html';
  },

  protectPage: (requiredRole = null) => {
    if (!Auth.isLoggedIn()) {
      window.location.href = '/login.html';
      return;
    }

    if (requiredRole && Auth.getUser().role !== requiredRole) {
      if (Auth.getUser().role === 'admin') {
        window.location.href = '/admin/dashboard.html';
      } else {
        window.location.href = '/client/dashboard.html';
      }
    }
  }
};

window.Auth = Auth;
