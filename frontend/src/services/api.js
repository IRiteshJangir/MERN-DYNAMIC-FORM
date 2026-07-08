const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

async function request(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
    ...options
  });
  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: "Request failed" }));
    throw new Error(error.message || "Request failed");
  }
  return response.json();
}

export const api = {
  listForms: () => request("/forms"),
  getForm: (id) => request(`/forms/${id}`),
  createForm: (payload) => request("/forms", { method: "POST", body: JSON.stringify(payload) }),
  updateForm: (id, payload) => request(`/forms/${id}`, { method: "PUT", body: JSON.stringify(payload) }),
  duplicateForm: (id) => request(`/forms/${id}/duplicate`, { method: "POST" }),
  deleteForm: (id) => request(`/forms/${id}`, { method: "DELETE" }),
  getPublicForm: (id) => request(`/public/forms/${id}`),
  submitResponse: (id, answers) => request(`/public/forms/${id}/responses`, { method: "POST", body: JSON.stringify({ answers }) }),
  getResponses: (id) => request(`/responses/forms/${id}`),
  getSummary: (id) => request(`/responses/forms/${id}/summary`),
  downloadUrl: (id) => `${API_URL}/responses/forms/${id}/download`
};
