// ============================================================
// 1. IMPORTS
// ============================================================

// Import the React functions we need from the "react" package.
//
// createContext:
// Creates a shared context that different components can access.
//
// useContext:
// Allows a component to read information from a React context.
//
// useState:
// Allows a component to store information that can change over time.
// When state changes, React can update the user interface.
//
// useCallback:
// Allows us to keep a function reference stable between renders
// when its dependencies have not changed.
import {
    createContext,
    useContext,
    useState,
    useCallback
} from "react";


// Import our configured Axios instance.
//
// This is the same "api" instance we studied in Part 2.
//
// It already knows:
// - Our backend base URL.
// - How to attach the JWT from localStorage.
// - How to send cookies when required.
// - The default JSON request configuration.
//
// We reuse it instead of creating another Axios instance here.
import api from "../api/api";


// ============================================================
// 2. CREATE THE AUTHENTICATION CONTEXT
// ============================================================

// Create a new React context for authentication information.
//
// Think of this context as a shared place where we can provide
// information such as:
//
// - The currently logged-in user.
// - The JWT token.
// - Whether the user is authenticated.
// - Functions for registering and logging in.
// - Functions for verifying OTPs.
// - Functions for updating the user.
// - The logout function.
//
// "null" is the default value.
//
// This means that if a component tries to access this context
// without being inside the AuthProvider, useContext(AuthContext)
// will return null.
const AuthContext = createContext(null);


// ============================================================
// 3. CREATE THE AUTHENTICATION PROVIDER
// ============================================================

// AuthProvider is a React component.
//
// Its job is to make authentication information available
// to all the components placed inside it.
//
// "{ children }" uses JavaScript object destructuring.
//
// React automatically provides the nested content through
// a prop called "children".
//
// For example, in main.jsx we have:
//
// <AuthProvider>
//     <App />
// </AuthProvider>
//
// In that example, <App /> is the children of AuthProvider.
export function AuthProvider({ children }) {

    // --------------------------------------------------------
    // 3.1 USER STATE
    // --------------------------------------------------------

    // Create a React state variable called "user".
    //
    // useState() stores information that React can track.
    //
    // The first returned value is the current state: user.
    //
    // The second returned value is the function used to update
    // that state: setUser.
    //
    // We use a function inside useState:
    //
    // useState(() => { ... })
    //
    // This is called a lazy initial state.
    //
    // React runs this initializer when the component is first
    // initialized, rather than running the localStorage lookup
    // again as the initial value on every render.
    const [user, setUser] = useState(() => {

        // Check localStorage for previously saved user information.
        //
        // localStorage is browser storage that can keep information
        // even after the browser tab is closed or the page is refreshed.
        //
        // "mmtp_user" is the key we use to identify the saved user data.
        const savedUser = localStorage.getItem("mmtp_user");


        // Check whether savedUser contains a value.
        //
        // If it exists:
        // JSON.parse(savedUser) converts the saved JSON string
        // back into a JavaScript object.
        //
        // If it does not exist:
        // return null, meaning there is no saved user information.
        //
        // Example saved JSON:
        //
        // '{"name":"John","role":"renter"}'
        //
        // After JSON.parse(), it becomes a JavaScript object:
        //
        // { name: "John", role: "renter" }
        return savedUser ? JSON.parse(savedUser) : null;
    });


    // --------------------------------------------------------
    // 3.2 TOKEN STATE
    // --------------------------------------------------------

    // Create another React state variable called "token".
    //
    // The token is the JWT that our backend generates
    // after successful authentication.
    //
    // We retrieve the previously saved token from localStorage.
    //
    // "mmtp_token" is the key used to store the JWT.
    //
    // If no token exists, getItem() returns null.
    const [token, setToken] = useState(() => {

        return localStorage.getItem("mmtp_token");
    });


    // ========================================================
    // 4. SAVE AUTHENTICATION INFORMATION
    // ========================================================

    // This function saves the user's authentication information
    // after successful authentication.
    //
    // "data" is expected to contain the backend response data.
    //
    // For example, it may contain:
    //
    // {
    //     token: "...",
    //     user: {
    //         name: "John",
    //         email: "john@example.com",
    //         role: "renter"
    //     }
    // }
    //
    // The exact response structure must match our backend.
    const saveAuth = (data) => {

        // Check that BOTH a token and a user object are available.
        //
        // We should not save incomplete authentication information.
        if (data.token && data.user) {

            // Save the JWT token in browser localStorage.
            //
            // localStorage stores string values.
            //
            // The token is already a string, so we can save it directly.
            localStorage.setItem("mmtp_token", data.token);


            // Save the user object in localStorage.
            //
            // JSON.stringify() converts a JavaScript object into
            // a JSON string because localStorage stores strings.
            localStorage.setItem(
                "mmtp_user",
                JSON.stringify(data.user)
            );


            // Update React's token state.
            //
            // This tells React that the token state has changed.
            setToken(data.token);


            // Update React's user state.
            //
            // Components using AuthContext can now receive
            // the newly authenticated user's information.
            setUser(data.user);
        }
    };


    // ========================================================
    // 5. UPDATE USER INFORMATION
    // ========================================================

    // This function updates the currently saved user's information.
    //
    // We use it when a user changes profile details, for example:
    //
    // - Name
    // - Phone number
    // - Profile image
    // - Other editable profile fields
    //
    // useCallback() helps React reuse the same function reference
    // between renders while its dependencies remain unchanged.
    //
    // The empty dependency array [] means this callback does not
    // depend on any changing values from the component.
    const updateUser = useCallback((updatedUserData) => {

        // If no updated user information was provided,
        // stop this function immediately.
        //
        // "return" exits the function.
        if (!updatedUserData) return;


        // Read the latest saved user information from localStorage.
        //
        // We use localStorage here to get the current stored object.
        const savedUser = localStorage.getItem("mmtp_user");


        // If user information exists:
        // Convert the JSON string back into an object.
        //
        // If it does not exist:
        // Use an empty object instead.
        const currentUser = savedUser
            ? JSON.parse(savedUser)
            : {};


        // Merge the existing user information with the new information.
        //
        // The spread operator (...) copies properties from an object.
        //
        // First, we copy the existing user information.
        // Then, we copy the updated information.
        //
        // If both objects contain the same property,
        // the value from updatedUserData takes priority.
        //
        // Example:
        //
        // currentUser:
        // { name: "John", role: "renter" }
        //
        // updatedUserData:
        // { name: "John Silva" }
        //
        // updatedUser becomes:
        // { name: "John Silva", role: "renter" }
        const updatedUser = {
            ...currentUser,
            ...updatedUserData
        };


        // Save the merged user object back into localStorage.
        //
        // JSON.stringify() converts the object into a string.
        localStorage.setItem(
            "mmtp_user",
            JSON.stringify(updatedUser)
        );


        // Update React state immediately.
        //
        // This allows components using AuthContext to receive
        // the updated user information without needing a page refresh.
        setUser(updatedUser);

    }, []);


    // ========================================================
    // 6. REGISTER A NEW USER
    // ========================================================

    // This function handles the registration API request.
    //
    // "async" allows us to use "await".
    //
    // userData contains the information entered into the
    // registration form.
    //
    // For example:
    // {
    //     name: "John",
    //     email: "john@example.com",
    //     password: "..."
    // }
    const register = async (userData) => {

        // Send a POST request to the backend registration endpoint.
        //
        // api.post() sends userData as the request body.
        //
        // The backend receives the request and handles:
        // - Registration validation.
        // - Checking existing accounts.
        // - Password hashing.
        // - Creating the user.
        // - Sending the email verification OTP.
        const response = await api.post(
            "/users/register",
            userData
        );


        // Return the response body to the component that called register().
        //
        // response.data contains the data returned by the backend.
        //
        // We return it so RegisterPage can decide what to do next,
        // such as showing a message or navigating to email verification.
        return response.data;
    };


    // ========================================================
    // 7. LOGIN WITH EMAIL AND PASSWORD
    // ========================================================

    // This function sends the login information to the backend.
    //
    // loginData contains the information entered in the login form.
    //
    // For example:
    // {
    //     email: "john@example.com",
    //     password: "..."
    // }
    const login = async (loginData) => {

        // Send a POST request to the backend login endpoint.
        //
        // The backend checks the email and password.
        //
        // Depending on the authentication flow,
        // the backend may send an OTP instead of immediately
        // returning a JWT token.
        const response = await api.post(
            "/users/login",
            loginData
        );


        // Check whether the backend response already contains a token.
        //
        // If it does, save the authentication information.
        //
        // This supports a login response that completes authentication
        // immediately, if the backend returns both token and user.
        //
        // If the backend only sends an OTP challenge,
        // this condition will be false and authentication will not
        // be saved at this stage.
        if (response.data.token) {

            saveAuth(response.data);
        }


        // Return the backend response to the login page.
        //
        // The page can inspect the response and decide whether
        // to navigate to OTP verification or another page.
        return response.data;
    };


    // ========================================================
    // 8. VERIFY EMAIL OTP
    // ========================================================

    // This function verifies the OTP sent to a new user's email.
    //
    // verificationData contains the information required by
    // the backend to verify the email.
    //
    // It may include the email address and OTP, depending
    // on the backend's expected request structure.
    const verifyEmail = async (verificationData) => {

        // Send a POST request to the email verification endpoint.
        //
        // The backend checks the submitted OTP.
        //
        // If the OTP is valid, the backend completes email verification.
        const response = await api.post(
            "/users/verify-email",
            verificationData
        );


        // Email verification also completes the first login
        // in our current authentication design.
        //
        // Therefore, if the backend returns a token,
        // save the token and user information.
        if (response.data.token) {

            saveAuth(response.data);
        }


        // Return the backend response to the calling component.
        return response.data;
    };


    // ========================================================
    // 9. VERIFY LOGIN OTP
    // ========================================================

    // This function verifies the OTP sent during the login process.
    //
    // otpData contains the login verification information,
    // such as the email and OTP, according to our backend API.
    const verifyLoginOTP = async (otpData) => {

        // Send the OTP information to the backend.
        //
        // The backend checks whether the OTP is correct and valid.
        const response = await api.post(
            "/users/verify-login-otp",
            otpData
        );


        // If OTP verification succeeds and the backend returns
        // a token and user object, save the authentication information.
        //
        // This is where the normal email-and-password-plus-OTP
        // login process completes.
        if (response.data.token) {

            saveAuth(response.data);
        }


        // Return the response body to the component.
        return response.data;
    };


    // ========================================================
    // 10. RESEND OTP
    // ========================================================

    // This function requests another OTP for a given email address.
    //
    // "email" is the email address passed by the calling component.
    const resendOTP = async (email) => {

        // Send a POST request to the backend resend OTP endpoint.
        //
        // We create an object containing the email property.
        //
        // Example:
        // { email: "john@example.com" }
        //
        // The backend decides whether the request is allowed
        // and handles generating and sending another OTP.
        const response = await api.post(
            "/users/resend-otp",
            {
                email
            }
        );


        // Return the backend response to the calling component.
        return response.data;
    };


    // ========================================================
    // 11. LOG OUT
    // ========================================================

    // This function logs the user out of the frontend application.
    const logout = () => {

        // Remove the saved JWT token from localStorage.
        //
        // After this, the frontend will no longer find the
        // previously saved token under this key.
        localStorage.removeItem("mmtp_token");


        // Remove the saved user information from localStorage.
        localStorage.removeItem("mmtp_user");


        // Clear the token from React state.
        //
        // null means there is currently no token in this state.
        setToken(null);


        // Clear the user from React state.
        //
        // This updates components that depend on the user state.
        setUser(null);
    };


    // ========================================================
    // 12. CHECK AUTHENTICATION STATUS
    // ========================================================

    // Determine whether the application currently has
    // both a token and user information.
    //
    // Boolean() converts a value into true or false.
    //
    // If BOTH token and user exist:
    // isAuthenticated becomes true.
    //
    // If either one is missing:
    // isAuthenticated becomes false.
    //
    // IMPORTANT:
    // This is a frontend check. It does not independently prove
    // that the JWT is valid or has not expired.
    const isAuthenticated = Boolean(token && user);


    // ========================================================
    // 13. PROVIDE AUTHENTICATION INFORMATION TO CHILD COMPONENTS
    // ========================================================

    // AuthContext.Provider makes the value below available
    // to every component inside this provider.
    //
    // Any child component can access this information by using:
    //
    // const { user, logout } = useAuth();
    //
    // We provide the current state and authentication functions.
    return (
        <AuthContext.Provider
            value={{

                // Current logged-in user information.
                user,

                // Current JWT token.
                token,

                // Frontend authentication status.
                isAuthenticated,

                // Authentication functions.
                register,
                login,
                verifyEmail,
                verifyLoginOTP,
                resendOTP,

                // Update user profile information.
                updateUser,

                // Log out the current user.
                logout
            }}
        >

            {/* 
                Render the components placed inside AuthProvider.

                For example, main.jsx wraps <App /> inside AuthProvider.

                Therefore, App and its descendant components can
                access the authentication context.
            */}
            {children}

        </AuthContext.Provider>
    );
}


// ============================================================
// 14. CREATE A CUSTOM HOOK TO ACCESS AUTHENTICATION CONTEXT
// ============================================================

// This custom React hook makes it easier for components
// to access the authentication context.
//
// Instead of writing:
//
// useContext(AuthContext)
//
// in every component, we can simply write:
//
// useAuth()
//
// "export" allows other files to import this hook.
export function useAuth() {

    // useContext() reads the nearest AuthContext.Provider value.
    //
    // If the component is inside AuthProvider,
    // it receives the authentication information provided above.
    //
    // If it is outside AuthProvider,
    // it receives the default value, which is null.
    return useContext(AuthContext);
}