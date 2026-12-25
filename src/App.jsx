// Import Routes and Route from React Router.
//
// Route:
// Defines one URL path and the React component
// that should appear when that URL is visited.
//
// Routes:
// Acts as the container that checks the available routes
// and renders the matching route.
import { Routes, Route } from "react-router-dom";


// ======================================================
// IMPORT HOMEPAGE
// ======================================================

// Import the homepage component.
//
// This page is displayed when someone visits:
//
// http://localhost:5173/
import HomePage from "./pages/HomePage";


// ======================================================
// IMPORT AUTHENTICATION PAGES
// ======================================================

// Login page:
// Allows an existing user to enter their email and password.
import LoginPage from "./pages/auth/LoginPage";

// Register page:
// Allows a new user to create an account.
import RegisterPage from "./pages/auth/RegisterPage";

// Email verification page:
// Allows a newly registered user to verify their email
// using the OTP sent by the backend.
import VerifyEmailPage from "./pages/auth/VerifyEmailPage";

// Login OTP verification page:
// Allows a user to enter the OTP required during login.
import VerifyLoginOTPPage from "./pages/auth/VerifyLoginOTPPage";


// ======================================================
// IMPORT PUBLIC PRODUCT PAGES
// ======================================================

// Public products page:
// Displays the products available in the marketplace.
//
// Guests can browse products without logging in.
import PublicProductsPage from "./pages/products/PublicProductsPage";

// Product details page:
// Displays detailed information about one product.
import ProductDetailsPage from "./pages/products/ProductDetailsPage";


// ======================================================
// IMPORT RENTER PAGES
// ======================================================

// Renter dashboard:
// The main dashboard for users whose role is "renter".
import RenterDashboard from "./pages/renter/RenterDashboard";


// ======================================================
// IMPORT LENDER PAGES
// ======================================================

// Lender dashboard:
// The main dashboard for users whose role is "lender".
import LenderDashboard from "./pages/lender/LenderDashboard";

// My products page:
// Displays products belonging to the logged-in lender.
import MyProductsPage from "./pages/lender/MyProductsPage";

// Add product page:
// Allows a lender to create a new product listing.
import AddProductPage from "./pages/lender/AddProductPage";

// Edit product page:
// Allows a lender to edit an existing product.
import EditProductPage from "./pages/lender/EditProductPage";

// Lender product details page:
// Displays the details of a product from the lender's area.
import LenderProductDetailsPage from "./pages/lender/LenderProductDetailsPage";


// ======================================================
// IMPORT ADMIN PAGES
// ======================================================

// Admin page:
// Provides the main admin area.
//
// This component handles the admin section and its
// internal navigation.
import AdminPage from "./pages/admin/AdminPage";


// ======================================================
// IMPORT PROFILE PAGE
// ======================================================

// Profile page:
// Allows an authenticated user to view and update
// their personal profile information.
//
// This page can be accessed by renters, lenders and admins.
import ProfilePage from "./pages/profile/ProfilePage";


// ======================================================
// IMPORT PROTECTED ROUTE COMPONENT
// ======================================================

// ProtectedRoute is our custom component.
//
// It checks whether the user is authenticated
// and whether the user's role is allowed to access
// a particular page.
//
// We will study its actual implementation separately.
import ProtectedRoute from "./routes/ProtectedRoute";


// ======================================================
// MAIN APP COMPONENT
// ======================================================

// function App()
//
// Creates a React function component named App.
//
// A function component is a JavaScript function
// that returns JSX.
//
// JSX describes what React should display.
function App() {

    // return:
    // Returns the JSX that describes the application UI.
    return (

        // This div is the outermost container of App.
        //
        // min-h-screen:
        // Tailwind utility class.
        // Makes this container at least as tall as the
        // browser's visible screen.
        //
        // bg-background:
        // Uses our custom background colour defined
        // in index.css.
        //
        // text-secondary:
        // Uses our custom secondary text colour.
        <div className="min-h-screen bg-background text-secondary">


            {/* ==================================================
                APPLICATION ROUTES
                ==================================================

                Routes checks the current browser URL
                against the Route definitions inside it.

                When a matching route is found, React displays
                the component specified in its element prop.
            */}
            <Routes>


                {/* ==================================================
                    PUBLIC HOMEPAGE
                    ==================================================

                    path="/"

                    This represents the homepage URL.

                    element={<HomePage />}

                    Tells React to display the HomePage component
                    when the user visits the root URL.

                    This route does not require authentication.
                */}
                <Route
                    path="/"
                    element={<HomePage />}
                />


                {/* ==================================================
                    PUBLIC MARKETPLACE
                    ==================================================

                    Guests and authenticated users can browse
                    the public product marketplace.

                    No ProtectedRoute is used here.
                */}

                {/* Display all public products. */}
                <Route
                    path="/products"
                    element={<PublicProductsPage />}
                />

                {/* Display one product using its productId. */}
                <Route
                    path="/products/:productId"
                    element={<ProductDetailsPage />}
                />


                {/* ==================================================
                    AUTHENTICATION ROUTES
                    ==================================================

                    These routes allow users to register,
                    log in and verify their email/OTP.

                    They are public routes in this configuration.
                */}

                {/* Login page. */}
                <Route
                    path="/login"
                    element={<LoginPage />}
                />

                {/* Registration page. */}
                <Route
                    path="/register"
                    element={<RegisterPage />}
                />

                {/* Email verification page. */}
                <Route
                    path="/verify-email"
                    element={<VerifyEmailPage />}
                />

                {/* Login OTP verification page. */}
                <Route
                    path="/verify-otp"
                    element={<VerifyLoginOTPPage />}
                />


                {/* ==================================================
                    PROFILE ROUTE
                    ==================================================

                    The profile page is available to all three
                    authenticated user roles:

                    - renter
                    - lender
                    - admin

                    ProtectedRoute checks whether the current user
                    is allowed to access this page.

                    allowedRoles:
                    An array containing the roles that are allowed.

                    children:
                    ProfilePage is passed as the child component
                    that ProtectedRoute should display if access
                    is permitted.
                */}
                <Route
                    path="/profile"
                    element={
                        <ProtectedRoute
                            allowedRoles={["renter", "lender", "admin"]}
                        >
                            <ProfilePage />
                        </ProtectedRoute>
                    }
                />


                {/* ==================================================
                    RENTER ROUTE
                    ==================================================

                    Only users whose role is "renter"
                    should access the renter dashboard.
                */}
                <Route
                    path="/renter"
                    element={
                        <ProtectedRoute allowedRoles={["renter"]}>
                            <RenterDashboard />
                        </ProtectedRoute>
                    }
                />


                {/* ==================================================
                    LENDER ROUTES
                    ==================================================

                    Only users whose role is "lender"
                    should access the lender area.
                */}

                {/* Lender dashboard. */}
                <Route
                    path="/lender"
                    element={
                        <ProtectedRoute allowedRoles={["lender"]}>
                            <LenderDashboard />
                        </ProtectedRoute>
                    }
                />

                {/* View all products owned by the lender. */}
                <Route
                    path="/lender/products"
                    element={
                        <ProtectedRoute allowedRoles={["lender"]}>
                            <MyProductsPage />
                        </ProtectedRoute>
                    }
                />

                {/* Create a new product listing. */}
                <Route
                    path="/lender/products/add"
                    element={
                        <ProtectedRoute allowedRoles={["lender"]}>
                            <AddProductPage />
                        </ProtectedRoute>
                    }
                />

                {/* View one product from the lender's area. */}
                <Route
                    path="/lender/products/:productId"
                    element={
                        <ProtectedRoute allowedRoles={["lender"]}>
                            <LenderProductDetailsPage />
                        </ProtectedRoute>
                    }
                />

                {/* Edit one existing product. */}
                <Route
                    path="/lender/products/:productId/edit"
                    element={
                        <ProtectedRoute allowedRoles={["lender"]}>
                            <EditProductPage />
                        </ProtectedRoute>
                    }
                />


                {/* ==================================================
                    ADMIN ROUTE
                    ==================================================

                    /admin/*

                    The * means that this route can also match
                    additional URL segments after /admin/.

                    For example:
                    /admin
                    /admin/pending
                    /admin/products
                    /admin/products/123

                    ProtectedRoute allows only administrators
                    to enter the admin area.

                    AdminPage is responsible for the internal
                    admin pages and navigation.
                */}
                <Route
                    path="/admin/*"
                    element={
                        <ProtectedRoute allowedRoles={["admin"]}>
                            <AdminPage />
                        </ProtectedRoute>
                    }
                />


                {/* ==================================================
                    UNKNOWN ROUTE
                    ==================================================

                    path="*"

                    This is the fallback route.

                    It matches a URL that did not match
                    any of the routes above.

                    For example:
                    /something-that-does-not-exist

                    Currently, we send the user to HomePage.
                */}
                <Route
                    path="*"
                    element={<HomePage />}
                />


            </Routes>

        </div>
    );
}


// ======================================================
// EXPORT APP COMPONENT
// ======================================================

// export default:
//
// Makes the App component available to other files.
//
// main.jsx imports it using:
//
// import App from "./App.jsx";
export default App;