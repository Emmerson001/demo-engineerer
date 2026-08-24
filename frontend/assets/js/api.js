/**
 * API Fetch Wrapper handling JWT headers, error handling, and JSON/FormData payloads.
 */

async function apiRequest(endpoint, method = 'GET', data = null, isFormData = false) {
  const token = localStorage.getItem('buildpro_token');
  const headers = {};

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  if (data && !isFormData) {
    headers['Content-Type'] = 'application/json';
  }

  const options = {
    method,
    headers
  };

  if (data) {
    options.body = isFormData ? data : JSON.stringify(data);
  }

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, options);
    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || 'An error occurred during network request.');
    }

    return result;
  } catch (error) {
    console.error(`[API ERROR ${method} ${endpoint}]:`, error);
    if (window.showToast) {
      window.showToast(error.message || 'Network error connection failed.', 'error');
    }
    throw error;
  }
}

window.apiRequest = apiRequest;
