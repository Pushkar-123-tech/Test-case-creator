const API_BASE = "https://test-case-api-665275641208.asia-south1.run.app"; 

export const apiRequest = async (endpoint, options = {}) => { 
  const response = await fetch(`${API_BASE}${endpoint}`, { 
    headers: { 
      "Content-Type": "application/json", 
      ...(options.headers || {}) 
    }, 
    ...options 
  }); 

  if (!response.ok) { 
    throw new Error("API request failed"); 
  } 

  return await response.json(); 
};
