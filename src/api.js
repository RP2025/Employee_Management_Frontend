const API = {
  setToken: (t) => localStorage.setItem("token", t),
  getToken: () => localStorage.getItem("token"),
  clearToken: () => localStorage.removeItem("token"),

  async request(path, options = {}) {
    const headers = { "Content-Type": "application/json", ...(options.headers || {}) };
    const token = API.getToken();
    if (token) headers["Authorization"] = `Bearer ${token}`;

    // thanks to "proxy" in package.json we can call relative "/api/..."
    const res = await fetch(path, { ...options, headers });
    if (!res.ok) {
      // try to parse error; rethrow for UI to show message
      let msg;
      try { msg = await res.text(); } catch { msg = res.statusText; }
      throw new Error(msg || "Request failed");
    }
    if (res.status === 204) return null;
    return res.json();
  },

  // Auth
  login: (username, password) =>
    API.request("/api/login", { method: "POST", body: JSON.stringify({ username, password }) }),
  logout: () => API.request("/api/logout", { method: "POST" }),

  // Employees
  list: () => API.request("/api/employees"),
  get: (id) => API.request(`/api/employees/${id}`),
  create: (e) => API.request("/api/employees", { method: "POST", body: JSON.stringify(e) }),
  update: (id, e) => API.request(`/api/employees/${id}`, { method: "PUT", body: JSON.stringify(e) }),
  remove: (id) => API.request(`/api/employees/${id}`, { method: "DELETE" }),
};

export default API;
