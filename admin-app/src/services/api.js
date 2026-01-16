const API_BASE_URL = '/api/v1';

// ============ MOCK MODE FOR DEVELOPMENT ============
// Set to true to bypass backend and use mock data
const MOCK_MODE = localStorage.getItem('MOCK_MODE') === 'true';

// Mock users database
const MOCK_USERS = {
  'barrypatheing12@gmail.com': {
    id: 1,
    email: 'barrypatheing12@gmail.com',
    password: 'Admin123@',
    first_name: 'Barry',
    last_name: 'Patheing',
    role: 'admin',
    is_active: true
  },
  'admin@test.com': {
    id: 2,
    email: 'admin@test.com',
    password: 'admin123',
    first_name: 'Admin',
    last_name: 'Test',
    role: 'admin',
    is_active: true
  }
};

// Generate mock tokens
const generateMockTokens = (userId) => {
  const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const payload = btoa(JSON.stringify({
    sub: userId,
    iat: Math.floor(Date.now() / 1000),
    exp: Math.floor(Date.now() / 1000) + 86400 // 24 hours
  }));
  const signature = 'mock_signature_' + userId;
  return `${header}.${payload}.${signature}`;
};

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
  localStorage.removeItem('pending_login');
};
export const getUserInfo = () => {
  const user = localStorage.getItem('user_info');
  return user ? JSON.parse(user) : null;
};
export const setUserInfo = (userInfo) => {
  localStorage.setItem('user_info', JSON.stringify(userInfo));
};

// Gestion login en attente (pour OTP)
export const setPendingLogin = (email) => {
  localStorage.setItem('pending_login', email);
};
export const getPendingLogin = () => {
  return localStorage.getItem('pending_login');
};
export const clearPendingLogin = () => {
  localStorage.removeItem('pending_login');
};

// Fonction générique pour les requêtes API
const apiRequest = async (endpoint, options = {}) => {
  const token = getAccessToken();
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (token && !options.skipAuth) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const config = {
    ...options,
    headers,
  };

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
    
    // Si le token est expiré, essayer de le rafraîchir
    if (response.status === 401 && !options.skipAuth) {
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
          let errorMessage = `HTTP error! status: ${retryResponse.status}`;
          try {
            const textError = await retryResponse.text();
            try {
              const error = JSON.parse(textError);
              if (error.detail) {
                errorMessage = typeof error.detail === 'object' 
                  ? JSON.stringify(error.detail, null, 2) 
                  : error.detail;
              } else if (error.message) {
                errorMessage = error.message;
              } else {
                errorMessage = textError;
              }
            } catch {
              errorMessage = textError || errorMessage;
            }
          } catch (e) {
            console.error('Error reading response:', e);
          }
          throw new Error(errorMessage);
        }
        return await retryResponse.json();
      } else {
        // Échec du refresh, nettoyer la session et rediriger vers login
        console.warn('⚠️ Token refresh failed - clearing session and redirecting to login');
        clearTokens();
        // Forcer le rechargement complet de la page pour éviter le cache navigateur
        window.location.replace('/login');
        throw new Error('Session expirée - Veuillez vous reconnecter');
      }
    }

    if (!response.ok) {
      let errorMessage = `HTTP error! status: ${response.status}`;
      let errorDetails = null;
      try {
        const textError = await response.text();
        console.log('Response error text:', textError);
        console.log('Response status:', response.status);
        console.log('Response headers:', Object.fromEntries(response.headers.entries()));
        // Essayer de parser comme JSON
        try {
          const error = JSON.parse(textError);
          errorDetails = error;
          console.log('Parsed error details:', errorDetails);
          // Gérer error.detail qui peut être un objet ou une string
          if (error.detail) {
            errorMessage = typeof error.detail === 'object' 
              ? JSON.stringify(error.detail, null, 2) 
              : error.detail;
          } else if (error.message) {
            errorMessage = error.message;
          } else {
            errorMessage = textError;
          }
        } catch {
          // Si ce n'est pas du JSON, utiliser le texte brut
          errorMessage = textError || errorMessage;
        }
      } catch (e) {
        // Erreur lors de la lecture de la réponse
        console.error('Error reading response:', e);
      }
      console.error('API Request failed:', {
        endpoint,
        status: response.status,
        statusText: response.statusText,
        errorMessage,
        errorDetails
      });
      throw new Error(errorMessage);
    }

    return await response.json();
  } catch (error) {
    console.error('API Error:', error);
    throw error;
  }
};

// ============ AUTHENTIFICATION ============

export const loginWithPassword = async (email, phone, password) => {
  console.log('🔐 LoginWithPassword called with:', { email, phone });
  
  // ============ MOCK MODE ============
  if (MOCK_MODE) {
    console.warn('⚠️ MOCK MODE ENABLED - Using mock authentication');
    const mockUser = MOCK_USERS[email];
    
    if (!mockUser || mockUser.password !== password) {
      throw new Error('Email ou mot de passe incorrect');
    }
    
    const accessToken = generateMockTokens(mockUser.id);
    const refreshToken = generateMockTokens(mockUser.id + 1000);
    
    setTokens(accessToken, refreshToken);
    setUserInfo({
      id: mockUser.id,
      email: mockUser.email,
      first_name: mockUser.first_name,
      last_name: mockUser.last_name,
      role: mockUser.role,
      is_active: mockUser.is_active
    });
    
    console.log('✅ Mock login successful for:', email);
    return {
      access_token: accessToken,
      refresh_token: refreshToken,
      user: mockUser
    };
  }
  // ============ END MOCK MODE ============
  
  const response = await apiRequest('/auth/login/password', {
    method: 'POST',
    skipAuth: true,
    body: JSON.stringify({ 
      email: email || null, 
      phone: phone || null, 
      password 
    }),
  });
  
  console.log('📨 API Response received:', {
    has_access_token: !!response.access_token,
    has_refresh_token: !!response.refresh_token,
    requires_otp: response.requires_otp || response.otp_required,
    require_password_change: response.require_password_change,
    response_keys: Object.keys(response || {})
  });
  
  // Si l'API demande un OTP (vérifier les deux variantes)
  if (response.requires_otp || response.otp_required) {
    console.log('✋ OTP required');
    setPendingLogin(email || phone);
    return { requires_otp: true, email: email || phone };
  }
  
  // Si l'utilisateur doit changer son mot de passe
  if (response.require_password_change) {
    console.log('🔄 Password change required');
    // Stocker temporairement les tokens et l'info
    if (response.access_token) {
      setTokens(response.access_token, response.refresh_token);
    }
    return { 
      require_password_change: true, 
      email: email || phone,
      access_token: response.access_token 
    };
  }
  
  // Si pas d'OTP requis, stocker les tokens
  if (response.access_token) {
    console.log('✅ Tokens stored successfully');
    setTokens(response.access_token, response.refresh_token);
    clearPendingLogin();
    
    // Aussi stocker les infos utilisateur si disponibles
    if (response.user) {
      console.log('💾 Storing user info:', response.user);
      setUserInfo(response.user);
    }
  }
  
  console.log('📤 Returning response to Login component');
  return response;
};

export const verifyOTP = async (email, otpCode) => {
  const response = await apiRequest('/auth/verify-otp', {
    method: 'POST',
    skipAuth: true,
    body: JSON.stringify({ 
      email, 
      otp_code: otpCode 
    }),
  });
  
  if (response.access_token) {
    console.log('✅ OTP verified - tokens stored');
    setTokens(response.access_token, response.refresh_token);
    clearPendingLogin();
    
    // Aussi stocker les infos utilisateur si disponibles
    if (response.user) {
      console.log('💾 Storing user info after OTP:', response.user);
      setUserInfo(response.user);
    }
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
      if (data.user) {
        console.log('💾 Storing user info after token refresh:', data.user);
        setUserInfo(data.user);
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

export const logoutAll = async () => {
  try {
    await apiRequest('/auth/logout-all', { method: 'POST' });
  } catch (error) {
    console.error('Logout all error:', error);
  } finally {
    clearTokens();
  }
};

export const changePassword = async (oldPassword, newPassword, confirmPassword) => {
  const payload = {
    old_password: oldPassword,
    new_password: newPassword,
    confirm_password: confirmPassword
  };
  console.log('Change password payload:', payload);
  return await apiRequest('/auth/change-password', {
    method: 'POST',
    body: JSON.stringify(payload)
  });
};

export const getCurrentUserInfo = async () => {
  return await apiRequest('/auth/me', { method: 'GET' });
};

// ============ API KEYS ============

export const createAPIKey = async (keyData) => {
  return await apiRequest('/auth/api-keys', {
    method: 'POST',
    body: JSON.stringify(keyData),
  });
};

export const listAPIKeys = async (companyId) => {
  return await apiRequest(`/auth/api-keys?company_id=${companyId}`, {
    method: 'GET',
  });
};

export const revokeAPIKey = async (keyId) => {
  return await apiRequest(`/auth/api-keys/${keyId}`, {
    method: 'DELETE',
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

export const getUserById = async (userId) => {
  // Note: L'API ne fournit pas d'endpoint direct GET /users/{user_id}
  // On utilise list-users avec pagination pour trouver l'utilisateur
  let page = 1;
  const pageSize = 100; // Maximum autorisé par l'API
  
  while (true) {
    const response = await listUsers({ page, pageSize });
    const user = response.items?.find(u => u.id === parseInt(userId));
    
    if (user) {
      return user;
    }
    
    // Si on a parcouru toutes les pages sans trouver l'utilisateur
    if (!response.items || response.items.length < pageSize) {
      throw new Error('Utilisateur non trouvé');
    }
    
    page++;
  }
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

export const changeClientStatus = async (clientId, status) => {
  return await apiRequest(`/clients/${clientId}/status?status=${status}`, {
    method: 'PATCH',
  });
};

export const activateClient = async (clientId, activationData) => {
  return await apiRequest(`/clients/clients/${clientId}/activate`, {
    method: 'POST',
    body: JSON.stringify(activationData),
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

export const reviewClientApproval = async (approvalId, approvalData) => {
  return await apiRequest(`/clients/approvals/${approvalId}`, {
    method: 'PATCH',
    body: JSON.stringify(approvalData),
  });
};

// Client Returns
export const listClientReturns = async (page = 1, pageSize = 20, filters = {}) => {
  const params = new URLSearchParams({ page, page_size: pageSize });
  if (filters.client_id) params.append('client_id', filters.client_id);
  if (filters.order_id) params.append('order_id', filters.order_id);
  if (filters.min_amount) params.append('min_amount', filters.min_amount);
  if (filters.max_amount) params.append('max_amount', filters.max_amount);
  if (filters.start_date) params.append('start_date', filters.start_date);
  if (filters.end_date) params.append('end_date', filters.end_date);
  const queryString = params.toString();
  const endpoint = queryString ? `/clients/client-returns?${queryString}` : '/clients/client-returns';
  return await apiRequest(endpoint, { method: 'GET' });
};

export const getClientReturn = async (returnId) => {
  return await apiRequest(`/clients/client-returns/${returnId}/client-returns`, {
    method: 'GET',
  });
};

export const createClientReturn = async (returnData) => {
  return await apiRequest('/clients/client-returns', {
    method: 'POST',
    body: JSON.stringify(returnData),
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

export const getPOSList = async (page = 1, page_size = 100) => {
  const response = await apiRequest(`/pos/list?page=${page}&page_size=${page_size}`, { method: 'GET' });
  return response?.items || [];
};

export const updatePOS = async (posId, posData) => {
  return await apiRequest(`/pos/${posId}`, {
    method: 'PATCH',
    body: JSON.stringify(posData),
  });
};

// ========================================
// Gestion des Adresses
// ========================================

// Pays (Countries)
export const listCountries = async () => {
  return await apiRequest('/address/countries', { method: 'GET' });
};

export const createCountry = async (countryData) => {
  return await apiRequest('/address/countries', {
    method: 'POST',
    body: JSON.stringify(countryData),
  });
};

export const updateCountry = async (countryId, countryData) => {
  return await apiRequest(`/address/countries/${countryId}`, {
    method: 'PATCH',
    body: JSON.stringify(countryData),
  });
};

// Régions
export const createRegion = async (regionData) => {
  return await apiRequest('/address/regions', {
    method: 'POST',
    body: JSON.stringify(regionData),
  });
};

export const updateRegion = async (regionId, regionData) => {
  return await apiRequest(`/address/regions/${regionId}`, {
    method: 'PATCH',
    body: JSON.stringify(regionData),
  });
};

// Villes (Cities)
export const createCity = async (cityData) => {
  return await apiRequest('/address/cities', {
    method: 'POST',
    body: JSON.stringify(cityData),
  });
};

// ============ ADRESSES ============

// Adresses utilisateurs
export const createUserAddress = async (userId, addressData) => {
  return await apiRequest(`/address/users/${userId}/addresses`, {
    method: 'POST',
    body: JSON.stringify(addressData),
  });
};

export const listUserAddresses = async (userId) => {
  return await apiRequest(`/address/users/${userId}/addresses`, {
    method: 'GET',
  });
};

export const updateAddress = async (addressId, addressData) => {
  return await apiRequest(`/address/addresses/${addressId}`, {
    method: 'PATCH',
    body: JSON.stringify(addressData),
  });
};
// ============ POS USERS ============

export const listPOSUsers = async (posId) => {
  return await apiRequest(`/pos/${posId}/users`, {
    method: 'GET',
  });
};

export const createPOSUser = async (posId, userData) => {
  console.log('🔵 Creating POS user for POS ID:', posId);
  console.log('📤 User data being sent:', userData);
  
  const payload = JSON.stringify(userData);
  console.log('📦 Payload size:', payload.length, 'bytes');
  console.log('📄 Payload JSON:', payload);
  
  return await apiRequest(`/pos/${posId}/users`, {
    method: 'POST',
    body: payload,
  });
};

export const updatePOSUser = async (userId, userData) => {
  return await apiRequest(`/pos/users/${userId}`, {
    method: 'PATCH',
    body: JSON.stringify(userData),
  });
};

// ============ UTILISATEURS ============

export const listAllUsers = async (page = 1, page_size = 100) => {
  try {
    console.log('👥 Chargement de tous les utilisateurs...');
    const response = await apiRequest(`/users?page=${page}&page_size=${page_size}`);
    console.log('👥 Utilisateurs reçus:', response);
    return Array.isArray(response) ? response : (response.items || []);
  } catch (err) {
    console.error('❌ Erreur lors du chargement des utilisateurs:', err);
    throw err;
  }
};

// Récupérer les activités récentes
export const getRecentActivities = async (limit = 10) => {
  try {
    console.log('📊 Chargement des activités récentes...');
    const response = await apiRequest(`/activities?limit=${limit}`);
    console.log('📊 Activités récentes reçues:', response);
    return response;
  } catch (err) {
    console.warn('⚠️ Activités non disponibles via API, utilisation de données par défaut:', err.message);
    // Retourner les activités par défaut si l'endpoint n'existe pas
    return [
      { type: 'vente', message: 'Nouvelle vente - Point Central - 450,000 GNF', time: 'Il y a 5 min' },
      { type: 'commande', message: 'Commande en attente - Point Mafanco', time: 'Il y a 15 min' },
      { type: 'client', message: 'Nouveau client inscrit - Point Ratoma', time: 'Il y a 30 min' },
      { type: 'stock', message: 'Stock faible - Riz 50kg - Point Central', time: 'Il y a 1h' }
    ];
  }
};

// ============ MOCK MODE TOGGLE ============
// Use this in browser console: window.toggleMockMode() to switch between mock and real API
export const toggleMockMode = () => {
  const currentMode = localStorage.getItem('MOCK_MODE') === 'true';
  const newMode = !currentMode;
  localStorage.setItem('MOCK_MODE', newMode.toString());
  console.log(`🔄 Mock mode ${newMode ? 'ENABLED' : 'DISABLED'}`);
  console.log('ℹ️ Page will reload in 2 seconds...');
  setTimeout(() => {
    window.location.reload();
  }, 2000);
};

// Make it accessible from console
window.toggleMockMode = toggleMockMode;
console.log('💡 Tip: Use window.toggleMockMode() in console to switch between mock and real API');