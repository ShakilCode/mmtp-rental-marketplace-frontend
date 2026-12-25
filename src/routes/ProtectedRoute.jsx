// ============================================================
// 1. IMPORT NAVIGATION COMPONENT FROM REACT ROUTER
// ============================================================

// Import Navigate from the react-router-dom package.
//
// Navigate is a React Router component used to redirect
// the user from one URL to another.
//
// For example:
//
// <Navigate to="/login" replace />
//
// This tells React Router to send the user to the login page.
//
// IMPORTANT:
// Navigate is different from Link.
//
// Link is normally used when a user clicks a link to visit
// another page.
//
// Navigate is used when our application needs to redirect
// the user automatically based on a condition.
import { Navigate } from "react-router-dom";


// ============================================================
// 2. IMPORT OUR CUSTOM AUTHENTICATION HOOK
// ============================================================

// Import useAuth from our AuthContext.jsx file.
//
// Remember Part 3?
//
// We created a custom hook called useAuth() there.
//
// That hook allows components to access authentication
// information shared by AuthProvider.
//
// Through useAuth(), we can access:
//
// - isAuthenticated: whether the frontend has a token and user.
// - user: information about the currently saved user.
//
// We don't need to read localStorage directly here.
// AuthContext already manages that information for us.
import { useAuth } from "../context/AuthContext";


// ============================================================
// 3. CREATE THE PROTECTED ROUTE COMPONENT
// ============================================================

// Create and export a React component called ProtectedRoute.
//
// "export default" means another file can import this component
// as the default export.
//
// It receives two props:
//
// 1. children
// 2. allowedRoles
//
// CHILDREN:
// This is the actual page or component we want to protect.
//
// Example from App.jsx:
//
// <ProtectedRoute allowedRoles={["renter"]}>
//     <RenterDashboard />
// </ProtectedRoute>
//
// Here, RenterDashboard is the children.
//
// ALLOWEDROLES:
// This is an array containing the roles permitted to access
// the page.
//
// For example:
//
// ["renter"]
// ["lender"]
// ["admin"]
// ["renter", "lender", "admin"]
//
// The component checks whether the current user's role
// is included in this array.
export default function ProtectedRoute({ children, allowedRoles }) {


    // ========================================================
    // 4. GET AUTHENTICATION INFORMATION FROM AUTHCONTEXT
    // ========================================================

    // Call our custom useAuth() hook.
    //
    // The AuthContext.Provider in main.jsx provides the
    // authentication information to this component.
    //
    // We use object destructuring to extract only the two
    // properties we need:
    //
    // isAuthenticated:
    // Tells us whether the frontend currently has both
    // a token and user object.
    //
    // user:
    // Contains the current user's information, including
    // their role.
    //
    // Example:
    //
    // isAuthenticated = true
    //
    // user = {
    //     name: "John",
    //     email: "john@example.com",
    //     role: "renter"
    // }
    const { isAuthenticated, user } = useAuth();


    // ========================================================
    // 5. CHECK WHETHER THE USER IS AUTHENTICATED
    // ========================================================

    // If the user is NOT authenticated, redirect them to login.
    //
    // The exclamation mark (!) means NOT.
    //
    // Therefore:
    //
    // !isAuthenticated
    //
    // means:
    //
    // "isAuthenticated is false".
    //
    // We use this check to prevent guests from viewing
    // pages that require a logged-in user.
    if (!isAuthenticated) {

        // Navigate redirects the user to the login page.
        //
        // "to="/login"" tells React Router the destination URL.
        //
        // "replace" tells React Router to replace the current
        // history entry rather than adding another entry.
        //
        // This helps prevent the user from pressing the browser's
        // Back button and returning to the protected URL they
        // were redirected away from.
        return <Navigate to="/login" replace />;
    }


    // ========================================================
    // 6. CHECK WHETHER THE USER'S ROLE IS ALLOWED
    // ========================================================

    // This condition checks whether the current user has
    // permission to access the requested page.
    //
    // "allowedRoles" is the list of roles permitted to access
    // this particular route.
    //
    // "allowedRoles &&" checks whether allowedRoles exists
    // and is truthy.
    //
    // "allowedRoles.includes(user.role)" checks whether
    // the user's role is present inside the allowedRoles array.
    //
    // Example:
    //
    // allowedRoles = ["lender"]
    //
    // user.role = "renter"
    //
    // allowedRoles.includes("renter") returns false.
    //
    // Therefore, the renter is not allowed to access
    // this lender-protected page.
    if (allowedRoles && !allowedRoles.includes(user.role)) {


        // ----------------------------------------------------
        // 6.1 IF THE USER IS AN ADMIN
        // ----------------------------------------------------

        // If the current user's role is "admin",
        // redirect them to the admin dashboard.
        //
        // This prevents an admin who visits a renter-only
        // or lender-only route from staying on that page.
        if (user.role === "admin") {

            return <Navigate to="/admin" replace />;
        }


        // ----------------------------------------------------
        // 6.2 IF THE USER IS A LENDER
        // ----------------------------------------------------

        // If the current user's role is "lender",
        // redirect them to the lender dashboard.
        //
        // This prevents a lender from accessing a route
        // that is restricted to another role.
        if (user.role === "lender") {

            return <Navigate to="/lender" replace />;
        }


        // ----------------------------------------------------
        // 6.3 OTHERWISE, REDIRECT TO THE RENTER DASHBOARD
        // ----------------------------------------------------

        // If the user's role is neither admin nor lender,
        // redirect them to the renter dashboard.
        //
        // In our MMTP project, the normal registered user
        // role is "renter".
        //
        // This is the final fallback for other roles.
        return <Navigate to="/renter" replace />;
    }


    // ========================================================
    // 7. ALLOW ACCESS TO THE REQUESTED PAGE
    // ========================================================

    // If the code reaches this line, the user has passed
    // the checks above.
    //
    // That means:
    //
    // 1. The frontend considers the user authenticated.
    // 2. The user's role is permitted, if allowedRoles was provided.
    //
    // Return "children" to display the actual protected page.
    //
    // For example, if the children are:
    //
    // <RenterDashboard />
    //
    // React will render the RenterDashboard component.
    return children;
}