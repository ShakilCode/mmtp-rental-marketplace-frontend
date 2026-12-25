/*
    LENDER DASHBOARD
    File: src/pages/lender/LenderDashboard.jsx

    PURPOSE:
    This is the main dashboard that a lender sees after logging in.

    It currently provides two main navigation options:

    1. My Products:
       Allows the lender to view and manage their rental listings.

    2. Add Product:
       Allows the lender to submit a new product for approval.

    This component also:
    - Displays the logged-in lender's first name.
    - Provides a logout button.
    - Uses AuthContext to access user information and logout.
    - Uses React Router Link to navigate between pages.

    IMPORTANT:
    This dashboard does not directly retrieve products from MongoDB.
    It is currently a navigation page, not a statistics dashboard.
*/


// Import Link from React Router.
//
// Link is used to navigate between pages inside our React application.
//
// For example:
// Clicking a Link with to="/lender/products"
// takes the user to the lender's product list.
//
// Unlike a normal HTML anchor link, React Router Link
// normally navigates without reloading the entire website.
import { Link } from "react-router-dom";


// Import the icons used in our dashboard.
//
// FaBoxOpen:
// Represents products or packages.
//
// FaPlus:
// Represents adding something new.
//
// FaClipboardList:
// Represents a list or checklist.
//
// IMPORTANT:
// FaClipboardList is imported in your original code,
// but it is not currently used anywhere in this component.
// We will discuss this below.
import {
    FaBoxOpen,
    FaPlus,
    FaClipboardList,
} from "react-icons/fa";


// Import our custom authentication hook.
//
// useAuth() allows this component to access the information
// and functions shared by AuthContext.jsx.
//
// We use it to get:
// - user: information about the logged-in user.
// - logout: the function that logs the user out.
import { useAuth } from "../../context/AuthContext";


// Create and export the LenderDashboard component.
//
// export default means other files can import this component
// without using curly braces.
//
// For example, App.jsx can import it like this:
// import LenderDashboard from "./pages/lender/LenderDashboard";
export default function LenderDashboard() {


    // -------------------------------------------------------
    // 1. GET USER INFORMATION AND LOGOUT FUNCTION
    // -------------------------------------------------------

    // Call our custom useAuth() hook.
    //
    // It reads the value provided by AuthContext.Provider.
    //
    // user:
    // Contains the currently logged-in user's information.
    //
    // logout:
    // A function that clears the authentication information
    // from localStorage and React state.
    //
    // We use object destructuring to extract these two properties.
    const { user, logout } = useAuth();


    // -------------------------------------------------------
    // 2. CREATE THE DASHBOARD ACTIONS
    // -------------------------------------------------------

    // Create a JavaScript array called actions.
    //
    // This array contains the navigation cards that we want
    // to display on the lender dashboard.
    //
    // Each object represents one dashboard action.
    //
    // We use an array because it is easier to manage multiple
    // dashboard cards using one reusable rendering structure.
    const actions = [

        // FIRST DASHBOARD ACTION
        {
            // The heading displayed on the card.
            title: "My Products",

            // A short explanation displayed below the heading.
            description: "View and manage all your rental listings.",

            // The icon displayed inside the card.
            //
            // JSX can be stored inside a JavaScript object.
            // Here, we store the FaBoxOpen React component.
            icon: <FaBoxOpen />,

            // The destination URL when the user clicks the card.
            path: "/lender/products",
        },


        // SECOND DASHBOARD ACTION
        {
            // The heading displayed on the card.
            title: "Add Product",

            // A short explanation of this action.
            description: "Submit a new product for admin approval.",

            // The plus icon represents adding a new product.
            icon: <FaPlus />,

            // Clicking this card opens the add-product page.
            path: "/lender/products/add",
        },

    ];


    // -------------------------------------------------------
    // 3. RETURN THE DASHBOARD UI
    // -------------------------------------------------------

    // return tells React what should appear on the screen.
    //
    // Everything inside this return statement is JSX.
    //
    // JSX allows us to write HTML-like elements inside JavaScript.
    return (

        // MAIN PAGE CONTAINER
        //
        // min-h-screen:
        // Makes the page at least as tall as the browser screen.
        //
        // bg-background:
        // Uses the custom background colour defined in index.css.
        //
        // p-4:
        // Adds padding around the page.
        //
        // sm:p-6:
        // At the small screen breakpoint and above,
        // increases the padding.
        <div className="min-h-screen bg-background p-4 sm:p-6">


            {/* ------------------------------------------------
                MAIN CONTENT CONTAINER
                ------------------------------------------------ */}

            {/*
                max-w-7xl:
                Limits how wide the dashboard content can become.

                mx-auto:
                Centres the container horizontally.

                This prevents the dashboard content from stretching
                across the entire width of a very large screen.
            */}
            <div className="max-w-7xl mx-auto">


                {/* ------------------------------------------------
                    DASHBOARD HEADER
                    ------------------------------------------------ */}

                {/*
                    flex:
                    Places the header's child elements in a flex layout.

                    flex-wrap:
                    Allows the children to move onto another line
                    when there is not enough horizontal space.

                    justify-between:
                    Pushes the welcome section to the left
                    and the logout button to the right.

                    items-center:
                    Vertically aligns the items in the centre.

                    gap-4:
                    Adds space between the items.

                    mb-8:
                    Adds space below the header.
                */}
                <div className="flex flex-wrap justify-between items-center gap-4 mb-8">


                    {/* LEFT SIDE: WELCOME MESSAGE */}
                    <div>

                        {/* Main dashboard heading. */}
                        <h1 className="text-3xl font-bold">

                            Lender Dashboard

                        </h1>


                        {/*
                            Display a welcome message using the logged-in
                            user's first name.

                            user?.firstName:

                            user:
                            The user object received from AuthContext.

                            ?:
                            Optional chaining.

                            firstName:
                            The property containing the user's first name.

                            If user is null or undefined,
                            optional chaining prevents an error
                            and returns undefined instead.
                        */}
                        <p className="text-muted mt-2">

                            Welcome, {user?.firstName}!

                        </p>

                    </div>


                    {/* RIGHT SIDE: LOGOUT BUTTON */}

                    <button

                        // When the user clicks this button,
                        // execute the logout function from AuthContext.
                        onClick={logout}

                        // bg-red-600:
                        // Gives the button a red background.

                        // text-white:
                        // Makes the button text white.

                        // px-5:
                        // Adds horizontal padding.

                        // py-3:
                        // Adds vertical padding.

                        // rounded-xl:
                        // Gives the button rounded corners.
                        className="bg-red-600 text-white px-5 py-3 rounded-xl"
                    >

                        Logout

                    </button>

                </div>


                {/* ------------------------------------------------
                    DASHBOARD MAIN CARD
                    ------------------------------------------------ */}

                {/*
                    bg-surface:
                    Uses the custom surface colour from index.css.

                    border:
                    Adds a border around the card.

                    border-border:
                    Uses our custom border colour.

                    rounded-2xl:
                    Creates rounded corners.

                    p-6:
                    Adds internal padding.

                    sm:p-8:
                    Increases internal padding on small screens
                    and larger screens.
                */}
                <div className="bg-surface border border-border rounded-2xl p-6 sm:p-8">


                    {/* Main section heading. */}
                    <h2 className="text-xl font-semibold">

                        Manage your rental business

                    </h2>


                    {/* Short description of the dashboard. */}
                    <p className="text-muted mt-2">

                        Add products, manage listings and monitor product approvals.

                    </p>


                    {/* ------------------------------------------------
                        DASHBOARD ACTION CARDS
                        ------------------------------------------------ */}

                    {/*
                        grid:
                        Enables CSS Grid layout.

                        grid-cols-1:
                        Displays one column by default.

                        md:grid-cols-2:
                        At the medium breakpoint and above,
                        displays two columns.

                        gap-5:
                        Adds space between the cards.

                        mt-8:
                        Adds space above the card grid.
                    */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-8">


                        {/*
                            MAP THROUGH THE ACTIONS ARRAY.

                            actions:
                            Our JavaScript array containing the dashboard cards.

                            .map():
                            A JavaScript array method.

                            It goes through every item in the array
                            and creates a new result for each item.

                            action:
                            Represents the current object being processed.

                            For the first iteration:
                            action contains My Products information.

                            For the second iteration:
                            action contains Add Product information.

                            We use map() because we do not need to
                            write the same card JSX separately
                            for every dashboard action.
                        */}
                        {actions.map((action) => (

                            // Each action is displayed as a React Router Link.
                            //
                            // key:
                            // Gives React a unique identifier for each card.
                            //
                            // We use action.path because each card
                            // has a different destination URL.
                            //
                            // to:
                            // Defines where the user goes after clicking.
                            //
                            // The entire card becomes clickable.
                            <Link
                                key={action.path}
                                to={action.path}

                                // border:
                                // Adds a border around the card.

                                // border-border:
                                // Uses the custom border colour.

                                // rounded-2xl:
                                // Gives the card rounded corners.

                                // p-6:
                                // Adds internal spacing.

                                // hover:shadow-md:
                                // Adds a medium shadow when the mouse
                                // moves over the card.

                                // transition:
                                // Makes supported visual changes
                                // happen more smoothly.
                                className="border border-border rounded-2xl p-6 hover:shadow-md transition"
                            >


                                {/* ICON CONTAINER */}

                                {/*
                                    w-12:
                                    Sets the width.

                                    h-12:
                                    Sets the height.

                                    rounded-xl:
                                    Gives the icon container rounded corners.

                                    bg-accent/10:
                                    Uses the accent colour with 10% opacity.

                                    text-accent:
                                    Gives the icon the accent colour.

                                    flex:
                                    Enables Flexbox.

                                    items-center:
                                    Vertically centres the icon.

                                    justify-center:
                                    Horizontally centres the icon.

                                    text-xl:
                                    Sets the icon's text size.
                                */}
                                <div className="w-12 h-12 rounded-xl bg-accent/10 text-accent flex items-center justify-center text-xl">

                                    {/*
                                        Display the icon stored in the current
                                        action object.

                                        First card:
                                        FaBoxOpen.

                                        Second card:
                                        FaPlus.
                                    */}
                                    {action.icon}

                                </div>


                                {/* CARD TITLE */}

                                {/*
                                    action.title:
                                    Gets the title from the current action object.

                                    font-semibold:
                                    Makes the title semi-bold.

                                    text-lg:
                                    Sets the text size.

                                    mt-4:
                                    Adds space above the title.
                                */}
                                <h3 className="font-semibold text-lg mt-4">

                                    {action.title}

                                </h3>


                                {/* CARD DESCRIPTION */}

                                {/*
                                    action.description:
                                    Gets the description from the current action.

                                    text-muted:
                                    Uses our muted text colour.

                                    mt-2:
                                    Adds space above the description.
                                */}
                                <p className="text-muted mt-2">

                                    {action.description}

                                </p>


                            </Link>

                        ))}


                    </div>

                </div>

            </div>

        </div>
    );
}