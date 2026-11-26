import axios from "axios";

// Connect the frontend to the backend API
const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL,
    withCredentials: true,
    headers: {
        "Content-Type": "application/json"
    }
});

// Authentication endpoints that should not use an existing JWT
const publicAuthEndpoints = [
    "/users/register",
    "/users/login",
    "/users/verify-email",
    "/users/verify-login-otp",
    "/users/resend-otp"
];

// Add JWT only to protected requests
api.interceptors.request.use((config) => {
    const requestURL = config.url?.split("?")[0];

    const isPublicAuthRequest = publicAuthEndpoints.includes(requestURL);

    if (isPublicAuthRequest) {
        delete config.headers.Authorization;
    } else {
        const token = localStorage.getItem("mmtp_token");

        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
    }

    return config;
});

export default api;