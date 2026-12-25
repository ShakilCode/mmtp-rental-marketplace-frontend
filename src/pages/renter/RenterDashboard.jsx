// ------------------------------------------------------------
// FILE: src/pages/renter/RenterDashboard.jsx
// ------------------------------------------------------------
//
// PURPOSE OF THIS FILE:
//
// This is the main dashboard page for a renter.
//
// After a renter successfully logs into MMTP, they can visit
// this page to see a welcome message and access important areas
// of the rental marketplace.
//
// The renter can:
// 1. See their first name.
// 2. Browse products available for rent.
// 3. Open their account/dashboard page.
// 4. Log out of their account.
//
// IMPORTANT:
// This page mainly handles the user interface and navigation.
// It does not directly communicate with the backend to retrieve
// rental products.
// ------------------------------------------------------------


// ------------------------------------------------------------
// 1. IMPORT LINK FROM REACT ROUTER
// ------------------------------------------------------------

// Link is provided by the react-router-dom package.

// We use Link to navigate between pages inside our React application.

// For example:
// <Link to="/products">Browse Products</Link>
//
// When the user clicks this link, React Router displays the
// corresponding page without refreshing the entire browser.
//
// This is useful because MMTP is a Single Page Application (SPA).
import { Link } from "react-router-dom";


// ------------------------------------------------------------
// 2. IMPORT ICONS FROM REACT ICONS
// ------------------------------------------------------------

// Import FaSearch and FaUserCircle from the Font Awesome icon set.
//
// FaSearch:
// Displays a search icon inside the Browse Products card.
//
// FaUserCircle:
// Displays a user/profile icon inside the My Account card.
//
// These icons are visual components.
// We can use them inside JSX just like normal React components.
import {
    FaSearch,
    FaUserCircle,
} from "react-icons/fa";


// ------------------------------------------------------------
// 3. IMPORT THE AUTHENTICATION HOOK
// ------------------------------------------------------------

// Import our custom useAuth hook from AuthContext.
//
// AuthContext.jsx stores authentication information that can
// be accessed by different components throughout the application.
//
// useAuth() allows this dashboard to access:
// - user: information about the logged-in user.
// - logout: the function that logs the user out.
//
// We do not need to retrieve the user information again using
// a separate API request because AuthContext already provides it.
import { useAuth } from "../../context/AuthContext";


// ------------------------------------------------------------
// 4. CREATE THE RENTER DASHBOARD COMPONENT
// ------------------------------------------------------------

// export default means other files can import this component
// without using curly braces.
//
// For example, App.jsx can import it like this:
//
// import RenterDashboard from "./pages/renter/RenterDashboard";
//
// A React component is a JavaScript function that returns JSX.
// React uses that JSX to display the page in the browser.
export default function RenterDashboard() {


    // --------------------------------------------------------
    // 5. GET USER INFORMATION AND LOGOUT FUNCTION
    // --------------------------------------------------------

    // Call our custom useAuth() hook.

    // user:
    // Contains information about the currently logged-in user.
    //
    // Example:
    // {
    //     firstName: "Shakil",
    //     lastName: "Yunus",
    //     email: "example@gmail.com",
    //     role: "renter"
    // }

    // logout:
    // A function from AuthContext.jsx.
    // It removes the saved authentication information and
    // clears the authentication state.

    // The { user, logout } syntax is JavaScript object destructuring.
    // It extracts these two properties from the object returned
    // by useAuth().
    const { user, logout } = useAuth();


    // --------------------------------------------------------
    // 6. RETURN THE RENTER DASHBOARD USER INTERFACE
    // --------------------------------------------------------

    // return tells React what should appear on the screen.
    //
    // Everything inside the returned JSX describes the
    // dashboard's visual structure.
    return (

        // ----------------------------------------------------
        // MAIN PAGE CONTAINER
        // ----------------------------------------------------

        // This div is the outer container for the whole dashboard.

        // Tailwind class explanations:
        //
        // min-h-screen:
        // Makes the minimum height equal to the full screen height.
        //
        // bg-background:
        // Applies the custom background colour defined in index.css.
        //
        // p-4:
        // Adds padding on all four sides.
        //
        // sm:p-6:
        // On small screens and larger, increase the padding.
        //
        // This makes the page spacing responsive.
        <div className="min-h-screen bg-background p-4 sm:p-6">


            {/* ------------------------------------------------
                INNER CONTENT CONTAINER
            ------------------------------------------------- */}

            {/* 
                max-w-7xl:
                Prevents the dashboard from becoming excessively wide
                on large desktop screens.

                mx-auto:
                Automatically centres the container horizontally.

                Together, these classes keep the dashboard content
                centred and readable on wide screens.
            */}
            <div className="max-w-7xl mx-auto">


                {/* ------------------------------------------------
                    DASHBOARD HEADER
                ------------------------------------------------- */}

                {/*
                    This section contains:
                    - Dashboard heading and welcome message.
                    - Logout button.

                    Tailwind explanations:

                    flex:
                    Places the child elements in a Flexbox layout.

                    flex-wrap:
                    Allows items to move onto another line if there
                    is not enough horizontal space.

                    justify-between:
                    Places the first item at the beginning and the
                    second item at the opposite end.

                    items-center:
                    Aligns the items along the centre of the
                    cross-axis.

                    gap-4:
                    Adds space between the items.

                    mb-8:
                    Adds space below the header.
                */}
                <div className="flex flex-wrap justify-between items-center gap-4 mb-8">


                    {/* --------------------------------------------
                        DASHBOARD TITLE AND WELCOME MESSAGE
                    --------------------------------------------- */}

                    <div>

                        {/* 
                            text-3xl:
                            Makes the heading large.

                            font-bold:
                            Makes the heading bold.

                            This is the main heading of the dashboard.
                        */}
                        <h1 className="text-3xl font-bold">
                            Renter Dashboard
                        </h1>


                        {/* 
                            mt-2:
                            Adds space above the welcome message.

                            text-muted:
                            Uses the custom muted text colour
                            defined in our Tailwind theme.

                            {user?.firstName}:
                            Displays the first name of the logged-in user.

                            ?. is optional chaining.
                            It prevents an error if user is null or undefined.

                            For example:
                            If user.firstName is "Shakil", the message becomes:

                            Welcome, Shakil!

                            If user is unavailable, the name displays
                            as an empty value.
                        */}
                        <p className="text-muted mt-2">
                            Welcome, {user?.firstName}!
                        </p>

                    </div>


                    {/* --------------------------------------------
                        LOGOUT BUTTON
                    --------------------------------------------- */}

                    {/*
                        This button allows the renter to log out.

                        onClick={logout} means:
                        When the user clicks the button, React calls
                        the logout function from AuthContext.

                        Tailwind explanations:

                        bg-red-600:
                        Gives the button a red background.

                        text-white:
                        Makes the text white.

                        px-5:
                        Adds horizontal padding.

                        py-3:
                        Adds vertical padding.

                        rounded-xl:
                        Gives the button rounded corners.
                    */}
                    <button
                        onClick={logout}
                        className="bg-red-600 text-white px-5 py-3 rounded-xl"
                    >
                        Logout
                    </button>

                </div>


                {/* ------------------------------------------------
                    MAIN DASHBOARD CARD
                ------------------------------------------------- */}

                {/*
                    This is the large white card that contains
                    the welcome message and the two navigation cards.

                    Tailwind explanations:

                    bg-surface:
                    Uses the custom surface colour from index.css.

                    border:
                    Adds a border around the card.

                    border-border:
                    Uses our custom border colour.

                    rounded-2xl:
                    Gives the card large rounded corners.

                    p-6:
                    Adds padding inside the card.

                    sm:p-8:
                    Increases the padding on small screens and above.
                */}
                <div className="bg-surface border border-border rounded-2xl p-6 sm:p-8">


                    {/* --------------------------------------------
                        MAIN CARD HEADING
                    --------------------------------------------- */}

                    <h2 className="text-xl font-semibold">
                        Welcome to MMTP
                    </h2>


                    {/* --------------------------------------------
                        MAIN CARD DESCRIPTION
                    --------------------------------------------- */}

                    {/* 
                        text-muted:
                        Uses the custom muted text colour.

                        mt-2:
                        Adds space above the paragraph.
                    */}
                    <p className="text-muted mt-2">
                        Discover products available for rental.
                    </p>


                    {/* ------------------------------------------------
                        NAVIGATION CARDS GRID
                    ------------------------------------------------- */}

                    {/*
                        This grid contains two clickable cards:

                        1. Browse Products
                        2. My Account

                        Tailwind explanations:

                        grid:
                        Uses CSS Grid for arranging the cards.

                        grid-cols-1:
                        Displays one column by default.

                        md:grid-cols-2:
                        Displays two columns from the medium breakpoint
                        onwards.

                        gap-5:
                        Adds space between the cards.

                        mt-8:
                        Adds space above the grid.

                        Responsive result:

                        Mobile:
                        [ Browse Products ]
                        [ My Account       ]

                        Larger screens:
                        [ Browse Products ] [ My Account ]
                    */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-8">


                        {/* ============================================
                            CARD 1: BROWSE PRODUCTS
                        ============================================ */}

                        {/*
                            Link makes the entire card clickable.

                            to="/products":
                            When clicked, React Router navigates to
                            the public products page.

                            This route is defined in App.jsx.

                            The public products page displays the
                            actual products retrieved from the backend.

                            Tailwind explanations:

                            border:
                            Adds a border around the card.

                            border-border:
                            Uses the custom border colour.

                            rounded-2xl:
                            Adds rounded corners.

                            p-6:
                            Adds internal padding.

                            hover:shadow-md:
                            Adds a medium shadow when the mouse
                            moves over the card.

                            transition:
                            Makes supported visual changes smoother.
                        */}
                        <Link
                            to="/products"
                            className="border border-border rounded-2xl p-6 hover:shadow-md transition"
                        >


                            {/* ----------------------------------------
                                SEARCH ICON CONTAINER
                            ----------------------------------------- */}

                            {/*
                                This div creates the coloured square
                                behind the search icon.

                                w-12 h-12:
                                Sets the width and height.

                                rounded-xl:
                                Adds rounded corners.

                                bg-accent/10:
                                Uses the custom accent colour with
                                approximately 10% opacity.

                                text-accent:
                                Colours the search icon using the
                                custom accent colour.

                                flex:
                                Enables Flexbox.

                                items-center:
                                Centres the icon vertically.

                                justify-center:
                                Centres the icon horizontally.

                                text-xl:
                                Makes the icon larger.
                            */}
                            <div className="w-12 h-12 rounded-xl bg-accent/10 text-accent flex items-center justify-center text-xl">

                                {/* Display the Font Awesome search icon. */}
                                <FaSearch />

                            </div>


                            {/* ----------------------------------------
                                BROWSE PRODUCTS HEADING
                            ----------------------------------------- */}

                            <h3 className="font-semibold text-lg mt-4">
                                Browse Products
                            </h3>


                            {/* ----------------------------------------
                                BROWSE PRODUCTS DESCRIPTION
                            ----------------------------------------- */}

                            <p className="text-muted mt-2">
                                Search, filter and discover products available in your area.
                            </p>

                        </Link>


                        {/* ============================================
                            CARD 2: MY ACCOUNT
                        ============================================ */}

                        {/*
                            This is the second navigation card.

                            to="/renter":
                            Navigates to the renter dashboard route.

                            Important:
                            This is the same route that displays
                            the current RenterDashboard component.

                            So clicking My Account reloads/navigates
                            to the renter dashboard route rather than
                            opening a separate profile page.
                        */}
                        <Link
                            to="/renter"
                            className="border border-border rounded-2xl p-6 hover:shadow-md transition"
                        >


                            {/* ----------------------------------------
                                USER ICON CONTAINER
                            ----------------------------------------- */}

                            {/*
                                The design is the same as the search
                                icon container in the first card.

                                The only difference is the icon itself.
                            */}
                            <div className="w-12 h-12 rounded-xl bg-accent/10 text-accent flex items-center justify-center text-xl">

                                {/* Display the Font Awesome user icon. */}
                                <FaUserCircle />

                            </div>


                            {/* ----------------------------------------
                                MY ACCOUNT HEADING
                            ----------------------------------------- */}

                            <h3 className="font-semibold text-lg mt-4">
                                My Account
                            </h3>


                            {/* ----------------------------------------
                                MY ACCOUNT DESCRIPTION
                            ----------------------------------------- */}

                            <p className="text-muted mt-2">
                                Your account information and renter dashboard.
                            </p>

                        </Link>

                    </div>

                </div>

            </div>

        </div>
    );
}