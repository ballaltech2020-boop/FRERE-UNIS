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
export const setPendingLogin = (phone) => {
  localStorage.setItem('pending_login', phone);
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
  
  // Initialiser les headers avec Content-Type par défaut
  const headers = {
    'Content-Type': 'application/json',
  };
  
  // Supprimer Content-Type pour FormData
  if (options.isFormData) {
    delete headers['Content-Type'];
  }
  
  // Ajouter les headers personnalisés (ne pas surcharger Content-Type)
  if (options.headers) {
    Object.assign(headers, options.headers);
  }

  if (token && !options.skipAuth) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const config = {
    method: options.method || 'GET',
    headers,
  };
  
  // Ajouter le body s'il existe
  if (options.body) {
    config.body = options.body;
  }

  // Debug log
  console.log('API Request Config:', {
    endpoint,
    method: config.method,
    headers: config.headers,
    bodyLength: config.body?.length,
    hasBody: !!config.body,
    bodyType: config.body?.constructor?.name
  });
  console.log('Full Headers:', JSON.stringify(config.headers, null, 2));
  if (config.body && typeof config.body === 'string') {
    console.log('Body preview:', config.body.substring(0, 200));
  } else if (config.body) {
    console.log('Body type:', config.body.constructor.name);
  }

  try {
    console.log(`Fetching ${config.method} ${API_BASE_URL}${endpoint}`);
    const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
    console.log('Response status:', response.status);
    console.log('Response headers:', Object.fromEntries(response.headers.entries()));
    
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
        // Échec du refresh, nettoyer et rediriger vers login
        console.warn('⚠️ Token refresh failed - clearing session and redirecting to login');
        clearTokens();
        window.location.replace('/login');
        throw new Error('Session expirée - Veuillez vous reconnecter');
      }
    }

    if (!response.ok) {
      let errorMessage = `HTTP error! status: ${response.status}`;
      let errorDetails = null;
      let fullErrorBody = null;
      
      try {
        const textError = await response.text();
        console.log('Response error text:', textError);
        console.log('Response status:', response.status);
        console.log('Response headers:', Object.fromEntries(response.headers.entries()));
        
        fullErrorBody = textError;
        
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
            errorMessage = JSON.stringify(error);
          }
        } catch {
          // Si ce n'est pas du JSON, utiliser le texte brut
          // Mais si c'est du HTML, extraire le message
          if (textError.includes('<') && textError.includes('>')) {
            // C'est probablement du HTML (stack trace)
            console.error('Backend retourna du HTML au lieu de JSON:');
            const match = textError.match(/<title>(.*?)<\/title>/) || 
                         textError.match(/<h1>(.*?)<\/h1>/);
            if (match) {
              errorMessage = `${response.status} - ${match[1]}`;
            } else {
              errorMessage = `${response.status} - Voir la console pour les détails`;
            }
            // Afficher le HTML complet en log
            console.log('HTML Response:', textError);
          } else {
            errorMessage = textError || errorMessage;
          }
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
        errorDetails,
        fullResponse: fullErrorBody
      });
      throw new Error(errorMessage);
    }

    return await response.json();
  } catch (error) {
    console.error('API Error:', error);
    throw error;
  }
};

// Refresh du token
const refreshAccessToken = async () => {
  const refreshToken = getRefreshToken();
  if (!refreshToken) {
    console.warn('⚠️ No refresh token available');
    return false;
  }

  try {
    console.log('🔄 Attempting to refresh access token...');
    const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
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
      if (data.user_info || data.user) {
        setUserInfo(data.user_info || data.user);
      }
      
      console.log('✅ Access token refreshed successfully');
      return true;
    } else {
      console.warn('⚠️ No access token in refresh response');
      return false;
    }
  } catch (err) {
    console.error('❌ Token refresh error:', err);
    clearTokens();
    return false;
  }
};

// ============ AUTHENTIFICATION ============

export const loginWithPin = async (phone, pin) => {
  const response = await apiRequest('/auth/login/pin', {
    method: 'POST',
    body: JSON.stringify({
      phone,
      pin
    }),
    skipAuth: true
  });

  if (response.access_token) {
    setTokens(response.access_token, response.refresh_token);
  }

  if (response.user_info || response.user) {
    setUserInfo(response.user_info || response.user);
  }

  return response;
};

export const getCurrentUserInfo = async () => {
  return await apiRequest('/auth/me', { method: 'GET' });
};

// ============ LOGOUT ============

export const logout = async () => {
  try {
    await apiRequest('/auth/logout', { method: 'POST' });
  } catch (err) {
    console.error('Logout error:', err);
  } finally {
    clearTokens();
  }
};

// ============ CLIENTS ============

export const listClients = async (page = 1, pageSize = 20) => {
  return await apiRequest(`/clients?page=${page}&page_size=${pageSize}`, {
    method: 'GET',
  });
};

// Client Approvals
export const registerClientApproval = async (payload) => {
  console.log('registerClientApproval called with payload');
  
  // Créer un FormData au lieu de JSON pour envoyer les fichiers
  const formData = new FormData();
  
  // Ajouter les champs texte
  formData.append('type', payload.type);
  formData.append('first_name', payload.first_name);
  formData.append('last_name', payload.last_name);
  formData.append('username', payload.username);
  formData.append('phone', payload.phone);
  if (payload.email) formData.append('email', payload.email);
  formData.append('id_type_id', payload.id_type_id);
  formData.append('id_number', payload.id_number);
  
  // Convertir les data URIs base64 en Blobs
  const base64ToBlob = (dataUri, filename) => {
    const arr = dataUri.split(',');
    const bstr = atob(arr[1]);
    const n = bstr.length;
    const u8arr = new Uint8Array(n);
    for (let i = 0; i < n; i++) {
      u8arr[i] = bstr.charCodeAt(i);
    }
    return new File([u8arr], filename, { type: 'image/jpeg' });
  };
  
  // Ajouter les photos converties
  formData.append('face_photo', base64ToBlob(payload.face_photo, 'face_photo.jpg'));
  formData.append('id_photo_recto', base64ToBlob(payload.id_photo_recto, 'id_photo_recto.jpg'));
  formData.append('id_photo_verso', base64ToBlob(payload.id_photo_verso, 'id_photo_verso.jpg'));
  
  // Ajouter les champs optionnels
  if (payload.employee_company) formData.append('employee_company', payload.employee_company);
  if (payload.employee_id_number) formData.append('employee_id_number', payload.employee_id_number);
  if (payload.company_address) formData.append('company_address', payload.company_address);
  if (payload.badge_photo) formData.append('badge_photo', base64ToBlob(payload.badge_photo, 'badge_photo.jpg'));
  if (payload.magnetic_card_photo) formData.append('magnetic_card_photo', base64ToBlob(payload.magnetic_card_photo, 'magnetic_card_photo.jpg'));
  
  console.log('FormData created with converted blobs. Sending to API...');
  
  try {
    const response = await apiRequest('/clients/approvals', {
      method: 'POST',
      body: formData,
      skipAuth: true,
      isFormData: true
    });
    console.log('Registration response:', response);
    return response;
  } catch (error) {
    console.error('Registration error:', error);
    throw error;
  }
};

export const getClientApprovals = async (params = {}) => {
  const queryParams = new URLSearchParams(params).toString();
  const endpoint = queryParams ? `/clients/approvals?${queryParams}` : '/clients/approvals';
  return await apiRequest(endpoint, { method: 'GET' });
};

export const reviewClientApproval = async (approvalId, reviewData) => {
  return await apiRequest(`/clients/approvals/${approvalId}`, {
    method: 'PATCH',
    body: JSON.stringify(reviewData)
  });
};

// Client Info & Management
export const getClientInfo = async (clientId) => {
  return await apiRequest(`/clients/${clientId}`, { method: 'GET' });
};

export const updateClientInfo = async (clientId, clientData) => {
  return await apiRequest(`/clients/${clientId}`, {
    method: 'PATCH',
    body: JSON.stringify(clientData)
  });
};

export const changeClientStatus = async (clientId, status) => {
  return await apiRequest(`/clients/${clientId}/status?status=${status}`, {
    method: 'PATCH'
  });
};

export const activateClient = async (clientId, activationData) => {
  return await apiRequest(`/clients/clients/${clientId}/activate`, {
    method: 'POST',
    body: JSON.stringify(activationData)
  });
};

export const getClientInvoices = async (clientId, params = {}) => {
  const queryParams = new URLSearchParams(params).toString();
  const endpoint = queryParams ? `/clients/${clientId}/invoices?${queryParams}` : `/clients/${clientId}/invoices`;
  return await apiRequest(endpoint, { method: 'GET' });
};

export const getClientPayments = async (clientId, params = {}) => {
  const queryParams = new URLSearchParams(params).toString();
  const endpoint = queryParams ? `/clients/${clientId}/payments?${queryParams}` : `/clients/${clientId}/payments`;
  return await apiRequest(endpoint, { method: 'GET' });
};

export const createClientPayment = async (clientId, paymentData) => {
  return await apiRequest(`/clients/${clientId}/payments`, {
    method: 'POST',
    body: JSON.stringify(paymentData)
  });
};

export const getClientReturns = async (params = {}) => {
  const queryParams = new URLSearchParams(params).toString();
  const endpoint = queryParams ? `/clients/client-returns?${queryParams}` : '/clients/client-returns';
  return await apiRequest(endpoint, { method: 'GET' });
};

export const createClientReturn = async (returnData) => {
  return await apiRequest('/clients/client-returns', {
    method: 'POST',
    body: JSON.stringify(returnData)
  });
};

export const getClientReturn = async (returnId) => {
  return await apiRequest(`/clients/client-returns/${returnId}/client-returns`, { method: 'GET' });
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

// POS Management
export const getUserPOS = async (params = {}) => {
  const queryParams = new URLSearchParams(params).toString();
  const endpoint = queryParams ? `/pos/my-pos?${queryParams}` : '/pos/my-pos';
  return await apiRequest(endpoint, { method: 'GET' });
};

export const getPOSDetails = async (posId) => {
  return await apiRequest(`/pos/${posId}`, { method: 'GET' });
};