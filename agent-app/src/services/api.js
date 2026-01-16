const API_BASE_URL = '/api/v1';

// Gestion du token
export const getAccessToken = () => localStorage.getItem('access_token');
export const getRefreshToken = () => localStorage.getItem('refresh_token');
export const setTokens = (accessToken, refreshToken) => {
  localStorage.setItem('access_token', accessToken);
  localStorage.setItem('refresh_token', refreshToken);
};
export const clearTokens = () => {
  localStorage.removeItem('access_token');
  localStorage.removeItem('refresh_token');
  localStorage.removeItem('user_info');
};
export const getUserInfo = () => {
  const user = localStorage.getItem('user_info');
  return user ? JSON.parse(user) : null;
};
export const setUserInfo = (userInfo) => {
  localStorage.setItem('user_info', JSON.stringify(userInfo));
};

// Fonction générique pour les requêtes API
const apiRequest = async (endpoint, options = {}) => {
  const token = getAccessToken();
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const config = {
    ...options,
    headers,
  };

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
    
    // Si le token est expiré, essayer de le rafraîchir
    if (response.status === 401) {
      const refreshed = await refreshAccessToken();
      if (refreshed) {
        // Réessayer la requête avec le nouveau token
        const newToken = getAccessToken();
        const retryConfig = {
          ...config,
          headers: {
            ...config.headers,
            'Authorization': `Bearer ${newToken}`
          }
        };
        const retryResponse = await fetch(`${API_BASE_URL}${endpoint}`, retryConfig);
        if (!retryResponse.ok) {
          throw new Error(`HTTP error! status: ${retryResponse.status}`);
        }
        return await retryResponse.json();
      } else {
        // Échec du refresh, nettoyer et rediriger vers login
        console.warn('⚠️ Token refresh failed - clearing session and redirecting to login');
        clearTokens();
        window.location.replace('/login');
        throw new Error('Session expirée - Veuillez vous reconnecter');
      }
    }

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || `HTTP error! status: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('API Error:', error);
    throw error;
  }
};

// ============ AUTHENTIFICATION ============

export const loginWithPin = async (phone, pin) => {
  const response = await apiRequest('/auth/login/pin', {
    method: 'POST',
    body: JSON.stringify({ phone, pin }),
  });
  
  if (response.access_token) {
    setTokens(response.access_token, response.refresh_token);
  }
  
  // Stocker les infos utilisateur si disponibles
  if (response.user || response.user_info) {
    setUserInfo(response.user || response.user_info);
  }
  
  return response;
};

export const loginWithPassword = async (email, phone, password) => {
  const response = await apiRequest('/auth/login/password', {
    method: 'POST',
    body: JSON.stringify({ 
      email: email || null, 
      phone: phone || null, 
      password 
    }),
  });
  
  if (response.access_token) {
    setTokens(response.access_token, response.refresh_token);
  }
  
  // Stocker les infos utilisateur si disponibles
  if (response.user || response.user_info) {
    setUserInfo(response.user || response.user_info);
  }
  
  return response;
};

export const refreshAccessToken = async () => {
  try {
    const refreshToken = getRefreshToken();
    if (!refreshToken) {
      console.warn('⚠️ No refresh token available');
      return false;
    }

    console.log('🔄 Attempting to refresh access token...');
    const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refresh_token: refreshToken }),
    });

    if (!response.ok) {
      console.warn('⚠️ Refresh token failed with status:', response.status);
      // Si le refresh token est invalide/expiré, nettoyer complètement
      if (response.status === 401 || response.status === 403) {
        clearTokens();
      }
      return false;
    }

    const data = await response.json();
    if (data.access_token) {
      setTokens(data.access_token, data.refresh_token);
      
      // Aussi stocker les infos utilisateur si disponibles
      if (data.user || data.user_info) {
        setUserInfo(data.user || data.user_info);
      }
      
      console.log('✅ Access token refreshed successfully');
      return true;
    } else {
      console.warn('⚠️ No access token in refresh response');
      return false;
    }
  } catch (error) {
    console.error('❌ Refresh token error:', error);
    clearTokens();
    return false;
  }
};

export const logout = async () => {
  try {
    await apiRequest('/auth/logout', { method: 'POST' });
  } catch (error) {
    console.error('Logout error:', error);
  } finally {
    clearTokens();
  }
};

export const changePassword = async (oldPassword, newPassword, confirmPassword) => {
  return await apiRequest('/auth/change-password', {
    method: 'POST',
    body: JSON.stringify({
      old_password: oldPassword,
      new_password: newPassword,
      confirm_password: confirmPassword
    })
  });
};

export const getCurrentUserInfo = async () => {
  return await apiRequest('/auth/me', { method: 'GET' });
};

// ============ UTILISATEURS POS ============

export const createPOSUser = async (posId, userData) => {
  return await apiRequest(`/pos/${posId}/users`, {
    method: 'POST',
    body: JSON.stringify(userData),
  });
};

export const updatePOSUser = async (userId, userData) => {
  return await apiRequest(`/pos/users/${userId}`, {
    method: 'PATCH',
    body: JSON.stringify(userData),
  });
};

// ============ POS ============

export const createPOS = async (posData) => {
  return await apiRequest('/pos/create', {
    method: 'POST',
    body: JSON.stringify(posData),
  });
};

export const getPOS = async (posId) => {
  return await apiRequest(`/pos/${posId}`, { method: 'GET' });
};

export const updatePOS = async (posId, posData) => {
  return await apiRequest(`/pos/${posId}`, {
    method: 'PATCH',
    body: JSON.stringify(posData),
  });
};

// ============ CLIENTS ============

export const listClients = async (page = 1, pageSize = 20) => {
  return await apiRequest(`/clients?page=${page}&page_size=${pageSize}`, {
    method: 'GET',
  });
};

export const getClient = async (clientId) => {
  return await apiRequest(`/clients/${clientId}`, { method: 'GET' });
};

export const updateClient = async (clientId, clientData) => {
  return await apiRequest(`/clients/${clientId}`, {
    method: 'PATCH',
    body: JSON.stringify(clientData),
  });
};

export const createClientApproval = async (approvalData) => {
  return await apiRequest('/clients/approvals', {
    method: 'POST',
    body: JSON.stringify(approvalData),
  });
};

export const listClientApprovals = async () => {
  return await apiRequest('/clients/approvals', { method: 'GET' });
};

// ============ FACTURES CLIENT ============

export const createClientInvoice = async (clientId, invoiceData) => {
  return await apiRequest(`/clients/${clientId}/invoices`, {
    method: 'POST',
    body: JSON.stringify(invoiceData),
  });
};

export const listClientInvoices = async (clientId) => {
  return await apiRequest(`/clients/${clientId}/invoices`, { method: 'GET' });
};

// ============ PAIEMENTS CLIENT ============

export const createClientPayment = async (clientId, paymentData) => {
  return await apiRequest(`/clients/${clientId}/payments`, {
    method: 'POST',
    body: JSON.stringify(paymentData),
  });
};

export const listClientPayments = async (clientId) => {
  return await apiRequest(`/clients/${clientId}/payments`, { method: 'GET' });
};

// ============ RETOURS CLIENT ============

export const createClientReturn = async (returnData) => {
  return await apiRequest('/clients/client-returns', {
    method: 'POST',
    body: JSON.stringify(returnData),
  });
};

export const listClientReturns = async (filters = {}) => {
  const params = new URLSearchParams();
  if (filters.page) params.append('page', filters.page);
  if (filters.pageSize) params.append('page_size', filters.pageSize);
  if (filters.clientId) params.append('client_id', filters.clientId);
  if (filters.orderId) params.append('order_id', filters.orderId);
  
  return await apiRequest(`/clients/client-returns?${params.toString()}`, {
    method: 'GET',
  });
};

export const getClientReturn = async (returnId) => {
  return await apiRequest(`/clients/client-returns/${returnId}/client-returns`, {
    method: 'GET',
  });
};

export const approveClientReturn = async (returnId) => {
  return await apiRequest(`/clients/client-returns/${returnId}/approve`, {
    method: 'POST',
  });
};

export const rejectClientReturn = async (returnId, reason) => {
  return await apiRequest(`/clients/client-returns/${returnId}/reject?reason=${encodeURIComponent(reason)}`, {
    method: 'POST',
  });
};

// ============ UTILISATEURS SYSTÈME ============

export const createUser = async (userData) => {
  return await apiRequest('/users/create', {
    method: 'POST',
    body: JSON.stringify(userData),
  });
};

export const updateUser = async (userId, userData) => {
  return await apiRequest(`/users/update/${userId}`, {
    method: 'PATCH',
    body: JSON.stringify(userData),
  });
};

export const deleteUser = async (userId) => {
  return await apiRequest(`/users/users/${userId}`, { method: 'DELETE' });
};

export const listUsers = async (filters = {}) => {
  const params = new URLSearchParams();
  if (filters.role) params.append('role', filters.role);
  if (filters.status) params.append('status', filters.status);
  if (filters.email) params.append('email', filters.email);
  if (filters.page) params.append('page', filters.page);
  if (filters.pageSize) params.append('page_size', filters.pageSize);
  
  return await apiRequest(`/users/list-users?${params.toString()}`, {
    method: 'GET',
  });
};
