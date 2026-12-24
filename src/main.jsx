
// Import StrictMode from React.
//
// StrictMode is a development tool that helps us identify
// certain problems in our React application.
//
// It does not create a visible HTML element.
// It wraps our application and checks for potential problems.
import { StrictMode } from "react";

// Import createRoot from react-dom/client.
//
// React needs a connection to the browser's HTML document.
// createRoot() creates the React root where our application
// will be displayed.
import { createRoot } from "react-dom/client";

// Import BrowserRouter from React Router.
//
// BrowserRouter allows our application to use browser URLs
// for navigation.
//
// For example:
// /
// /login
// /register
// /products
//
// It makes these URLs work with React Router.
import { BrowserRouter } from "react-router-dom";

// Import the main App component.
//
// App.jsx contains the main application structure
// and the routes that decide which page should be displayed.
import App from "./App.jsx";

// Import AuthProvider from our authentication context.
//
// AuthProvider makes authentication information available
// to components throughout the application.
//
// For example:
// - Logged-in user information
// - User role
// - Authentication token
// - Login/logout state
import { AuthProvider } from "./context/AuthContext.jsx";

// Import the global CSS file.
//
// This file contains our Tailwind CSS import
// and custom theme colours.
//
// Importing it here makes these styles available
// throughout the application.
import "./index.css";


// ======================================================
// START THE REACT APPLICATION
// ======================================================

// document.getElementById("root")
//
// document represents the browser's current HTML document.
//
// getElementById("root") searches for an HTML element
// whose id is "root".
//
// In a normal Vite project, this element is found
// in index.html:
//
// <div id="root"></div>
//
// createRoot(...)
//
// Connects React to that HTML element.
//
// .render(...)
//
// Tells React which component tree should be displayed
// inside the root HTML element.
createRoot(document.getElementById("root")).render(

    // StrictMode wraps the application in development checks.
    <StrictMode>

        {/* BrowserRouter enables navigation using URL paths. */}
        <BrowserRouter>

            {/* AuthProvider provides shared authentication data */}
            {/* to all components inside it. */}
            <AuthProvider>

                {/* App is the main component of our application. */}
                {/* It contains the application's routes and pages. */}
                <App />

            </AuthProvider>

        </BrowserRouter>

    </StrictMode>

);