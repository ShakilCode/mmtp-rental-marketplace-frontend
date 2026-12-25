// ======================================================
// 1. IMPORT AXIOS
// ======================================================

// Import Axios from the installed "axios" package.
//
// Axios is a JavaScript library that helps our React
// frontend communicate with our Node.js/Express backend.
//
// We can use Axios to send HTTP requests such as:
//
// GET     - Retrieve information.
// POST    - Send information or create something.
// PUT     - Update information.
// PATCH   - Partially update information.
// DELETE  - Delete something.
//
// Example:
// axios.get("/products")
//
// This sends a GET request to the backend.
import axios from "axios";


// ======================================================
// 2. CREATE A REUSABLE AXIOS INSTANCE
// ======================================================

// axios.create()
//
// Creates a new Axios instance with default settings.
//
// Instead of writing the backend URL and other settings
// every time we send an API request, we configure them once.
//
// We store this configured Axios instance in a constant
// named "api".
const api = axios.create({

    // baseURL:
    //
    // Defines the main backend address that Axios
    // should use when sending requests.
    //
    // import.meta.env:
    // Vite provides this object to access environment
    // variables inside frontend code.
    //
    // VITE_API_URL:
    // The name of our custom environment variable.
    //
    // Example value during development:
    // http://localhost:3000/api
    //
    // If we later deploy the backend, we can change
    // this environment variable instead of changing
    // the URL in every API request.
    baseURL: import.meta.env.VITE_API_URL,


    // withCredentials:
    //
    // true tells the browser to include credentials
    // such as cookies in cross-origin requests when
    // the browser's cookie and CORS rules allow it.
    //
    // This is important for our MMTP trusted-device
    // authentication cookie.
    //
    // The backend must also allow credentials through
    // its CORS configuration.
    withCredentials: true,


    // headers:
    //
    // Headers are additional information sent along
    // with an HTTP request.
    //
    // Content-Type tells the backend what format
    // the request body is using.
    headers: {

        // application/json means that our normal API
        // request bodies are expected to contain JSON.
        //
        // Example:
        // {
        //     "email": "user@example.com",
        //     "password": "Example@123"
        // }
        //
        // This is suitable for normal JSON requests.
        // File uploads using FormData need special handling.
        "Content-Type": "application/json"
    }
});


// ======================================================
// 3. DEFINE PUBLIC AUTHENTICATION ENDPOINTS
// ======================================================

// Create an array containing authentication endpoints
// that should not receive an existing JWT Authorization header.
//
// Why do we need this?
//
// Imagine a user already has an old JWT token stored
// in their browser.
//
// They decide to log in again.
//
// We don't want the old token to be automatically attached
// to the login request.
//
// The same idea applies to registration, email verification,
// login OTP verification and OTP resend requests.
//
// These endpoints can work without an existing JWT.
//
// IMPORTANT:
// These are paths relative to the baseURL configured above.
const publicAuthEndpoints = [

    // Create a new user account.
    "/users/register",

    // Log in using email and password.
    "/users/login",

    // Verify the email address using an OTP.
    "/users/verify-email",

    // Verify the OTP required during login.
    "/users/verify-login-otp",

    // Request another OTP email.
    "/users/resend-otp"
];


// ======================================================
// 4. ADD A REQUEST INTERCEPTOR
// ======================================================

// api.interceptors.request.use()
//
// An interceptor is code that Axios runs automatically
// before sending a request.
//
// "request" means this interceptor works with outgoing
// requests from the frontend to the backend.
//
// ".use()" registers the interceptor.
//
// The callback receives a parameter named "config".
//
// config contains information about the request,
// including its URL, headers, HTTP method and other settings.
//
// We use an arrow function because we want to execute
// our custom logic before Axios sends each request.
api.interceptors.request.use((config) => {


    // --------------------------------------------------
    // 4.1 GET THE REQUEST URL WITHOUT QUERY PARAMETERS
    // --------------------------------------------------

    // config.url:
    //
    // Contains the URL path for the current API request.
    //
    // Example:
    // "/users/login"
    //
    // But sometimes a request may contain query parameters:
    //
    // "/products?page=1&limit=10"
    //
    // ?.split("?")[0]:
    //
    // The question mark before the dot is optional chaining.
    //
    // It prevents an error if config.url is undefined.
    //
    // If config.url exists:
    // split("?") divides the URL wherever "?" appears.
    //
    // Example:
    // "/products?page=1&limit=10"
    //
    // becomes:
    // ["/products", "page=1&limit=10"]
    //
    // [0] selects the first part:
    // "/products"
    //
    // The result is stored in requestURL.
    const requestURL = config.url?.split("?")[0];


    // --------------------------------------------------
    // 4.2 CHECK WHETHER THIS IS A PUBLIC AUTH REQUEST
    // --------------------------------------------------

    // publicAuthEndpoints.includes(requestURL)
    //
    // includes() checks whether an array contains
    // a particular value.
    //
    // If requestURL matches one of our public
    // authentication paths, the result is true.
    //
    // Otherwise, the result is false.
    //
    // We store that true/false result in:
    // isPublicAuthRequest.
    const isPublicAuthRequest = publicAuthEndpoints.includes(requestURL);


    // --------------------------------------------------
    // 4.3 HANDLE PUBLIC AND PROTECTED REQUESTS
    // --------------------------------------------------

    // if / else:
    //
    // If this is a public authentication request,
    // remove any existing Authorization header.
    //
    // Otherwise, check whether a JWT token is stored
    // in the browser and attach it to the request.
    if (isPublicAuthRequest) {


        // delete:
        //
        // Removes a property from a JavaScript object.
        //
        // config.headers.Authorization:
        //
        // This is the Authorization header.
        //
        // We delete it because public authentication
        // requests should not send an existing JWT.
        delete config.headers.Authorization;


    } else {


        // --------------------------------------------------
        // 4.4 GET THE SAVED JWT TOKEN
        // --------------------------------------------------

        // localStorage:
        //
        // localStorage is a browser storage feature.
        //
        // It allows a website to save small amounts
        // of information in the user's browser.
        //
        // getItem():
        //
        // Retrieves a saved value using its key.
        //
        // "mmtp_token":
        //
        // This is the key under which our frontend
        // stores the JWT token.
        //
        // If the key exists, token receives its value.
        //
        // If it does not exist, token becomes null.
        const token = localStorage.getItem("mmtp_token");


        // --------------------------------------------------
        // 4.5 ATTACH JWT TO THE AUTHORIZATION HEADER
        // --------------------------------------------------

        // if (token):
        //
        // Checks whether we found a saved token.
        //
        // If token exists, we attach it to the request.
        //
        // If token is null or an empty string,
        // this block will not run.
        if (token) {


            // Authorization:
            //
            // This is the HTTP header commonly used
            // to send authentication credentials.
            //
            // Bearer:
            //
            // "Bearer" is the authentication scheme
            // used to present the token.
            //
            // Template literal:
            //
            // Backticks allow us to insert a variable
            // into a string using ${...}.
            //
            // Example:
            // If token = "abc123"
            //
            // The final header becomes:
            // Authorization: Bearer abc123
            //
            // The backend JWT middleware reads this header
            // and verifies the token.
            config.headers.Authorization = `Bearer ${token}`;
        }
    }


    // --------------------------------------------------
    // 4.6 RETURN THE REQUEST CONFIGURATION
    // --------------------------------------------------

    // This is VERY IMPORTANT.
    //
    // The interceptor must return the config object
    // so Axios can continue sending the request.
    //
    // We return the modified config, including the JWT
    // header if one was added.
    return config;

});


// ======================================================
// 5. EXPORT THE CONFIGURED AXIOS INSTANCE
// ======================================================

// export default:
// Makes the configured "api" instance available
// to other files in our frontend.
//
// Other files can import it like this:
//
// import api from "./api";
//
// Then they can make requests:
//
// api.get("/products")
// api.post("/users/login", loginData)
//
// All those requests automatically use the baseURL,
// credentials setting, JSON header and request interceptor
// configured above.
export default api;