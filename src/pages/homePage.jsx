/*
===============================================================
FILE: src/pages/HomePage.jsx
PROJECT: MMTP Rental Marketplace
===============================================================

PURPOSE:

This file creates the public homepage of our MMTP application.

This is the page visitors normally see when they first open
our website.

The homepage introduces the rental marketplace and provides
navigation to important parts of the application.

It contains:

1. The shared navigation bar.
2. The main welcome message.
3. A short explanation of MMTP.
4. A button to explore rental products.
5. A second button that changes depending on login status.

IMPORTANT:

This component does not directly retrieve products from MongoDB.
It mainly displays information and provides navigation.

The authentication information comes from AuthContext.jsx.
The navigation is handled by React Router.
===============================================================
*/


// ---------------------------------------------------------------
// 1. IMPORT LINK FROM REACT ROUTER
// ---------------------------------------------------------------

// Link is a component provided by react-router-dom.
//
// We use Link to move from one frontend page to another.
//
// Examples from this file:
//
// <Link to="/products">Explore Marketplace</Link>
//
// <Link to="/register">Become a Lender</Link>
//
// When someone clicks a Link, React Router changes the displayed
// page without refreshing the entire browser.
//
// This is called client-side navigation.
//
// It is useful because MMTP is a React Single Page Application.
import { Link } from "react-router-dom";


// ---------------------------------------------------------------
// 2. IMPORT THE AUTHENTICATION HOOK
// ---------------------------------------------------------------

// useAuth is our own custom React hook.
//
// We created this hook inside:
//
// src/context/AuthContext.jsx
//
// It allows this homepage to access shared authentication data.
//
// We need it because the homepage must know:
//
// 1. Is someone logged in?
// 2. What is the logged-in user's role?
//
// We can then display the correct navigation option.
import { useAuth } from "../context/AuthContext";


// ---------------------------------------------------------------
// 3. IMPORT THE SHARED NAVIGATION BAR
// ---------------------------------------------------------------

// Navbar is a reusable component located inside:
//
// src/components/layout/Navbar.jsx
//
// We use the same Navbar in different pages instead of
// creating a separate navigation bar for every page.
//
// This helps us maintain a consistent design.
//
// The Navbar component accepts a prop called variant.
// In this file, we pass variant="dark" to request its dark style.
import Navbar from "../components/layout/Navbar";


// ---------------------------------------------------------------
// 4. CREATE THE HOMEPAGE COMPONENT
// ---------------------------------------------------------------

// export default:
// Makes this component available for importing into other files.
//
// function HomePage():
// Declares a JavaScript function called HomePage.
//
// React treats this function as a component because it returns JSX.
//
// App.jsx imports this component and displays it when the visitor
// opens the root URL: /
export default function HomePage() {


    // -----------------------------------------------------------
    // 5. GET AUTHENTICATION INFORMATION
    // -----------------------------------------------------------

    // useAuth() returns the shared authentication information
    // from AuthContext.jsx.
    //
    // user:
    // Contains information about the logged-in user.
    //
    // For example:
    //
    // {
    //     firstName: "Shakil",
    //     lastName: "Yunus",
    //     email: "example@gmail.com",
    //     role: "renter"
    // }
    //
    // isAuthenticated:
    // A boolean value that tells us whether the user is logged in.
    //
    // true  = authenticated user
    // false = guest / not authenticated
    //
    // The curly braces here use JavaScript object destructuring.
    // We extract only the two properties this page needs.
    const { user, isAuthenticated } = useAuth();


    // -----------------------------------------------------------
    // 6. CREATE A FUNCTION TO SELECT THE USER'S DASHBOARD
    // -----------------------------------------------------------

    // This function decides which dashboard URL should be opened
    // based on the role of the logged-in user.
    //
    // We use a function because different users have different
    // dashboards in MMTP.
    //
    // Admin   -> /admin
    // Lender  -> /lender
    // Renter  -> /renter
    //
    // We will call this function when the user clicks
    // the "Go to Dashboard" button.
    const getDashboardPath = () => {


        // -------------------------------------------------------
        // CHECK 1: IS THE USER AN ADMIN?
        // -------------------------------------------------------

        // user?.role:
        // Reads the role property from the user object.
        //
        // ?. is optional chaining.
        // It prevents an error if user is null or undefined.
        //
        // ===:
        // Strict equality operator.
        // It checks whether both values are equal without
        // automatically converting their data types.
        //
        // If the role is "admin", return the admin dashboard URL.
        if (user?.role === "admin") {
            return "/admin";
        }


        // -------------------------------------------------------
        // CHECK 2: IS THE USER A LENDER?
        // -------------------------------------------------------

        // If the first condition was false, JavaScript continues here.
        //
        // If the user's role is "lender", return "/lender".
        if (user?.role === "lender") {
            return "/lender";
        }


        // -------------------------------------------------------
        // CHECK 3: DEFAULT TO THE RENTER DASHBOARD
        // -------------------------------------------------------

        // If the user is not an admin or lender, this function
        // returns "/renter".
        //
        // This is the default dashboard path.
        //
        // In our application, newly registered users receive
        // the renter role by default.
        return "/renter";
    };


    // -----------------------------------------------------------
    // 7. RETURN THE HOMEPAGE USER INTERFACE
    // -----------------------------------------------------------

    // return tells React what should be displayed in the browser.
    //
    // The JSX below describes the visual structure of the homepage.
    return (


        // -------------------------------------------------------
        // MAIN HOMEPAGE CONTAINER
        // -------------------------------------------------------

        /*
            This div is the outer container for the entire homepage.

            Tailwind class explanations:

            min-h-screen:
            Makes the minimum height of this container equal to
            the height of the browser screen.

            bg-primary:
            Uses our custom primary background colour.

            We defined this colour in index.css inside @theme.

            text-white:
            Makes the default text colour white for text that
            does not have another text-colour class.

            Together, these classes create the main dark-style
            homepage background and white default text.
        */
        <div className="min-h-screen bg-primary text-white">


            {/* ---------------------------------------------------
                8. NAVIGATION BAR
            ---------------------------------------------------- */}

            {/*
                We display our existing reusable Navbar component.

                Navbar is not written again inside this file.
                We simply import it and use it.

                variant="dark":

                This passes a prop named variant to Navbar.

                In our Navbar.jsx file, we previously created:

                function Navbar({ variant = "light" })

                That means Navbar can receive different visual styles.

                Here we pass "dark", so the Navbar uses its dark
                appearance.

                This is an example of component reuse and props.
            */}
            <Navbar variant="dark" />


            {/* ---------------------------------------------------
                9. HERO SECTION
            ---------------------------------------------------- */}

            {/*
                A hero section is the main introductory area of a
                website.

                It normally contains:
                - A main heading.
                - A short description.
                - Important action buttons.

                The main element represents the main content of
                this page semantically.

                Tailwind class explanations:

                flex:
                Activates CSS Flexbox.

                min-h-[80vh]:
                Sets the minimum height to 80vh.

                vh means viewport height.
                80vh means 80% of the browser's visible height.

                flex-col:
                Arranges the children vertically, one below another.

                items-center:
                Centres the children horizontally in this column layout.

                justify-center:
                Centres the children vertically in the available space.

                px-6:
                Adds horizontal padding on the left and right.

                text-center:
                Centres the text inside the hero section.

                The result is a vertically arranged and centred
                homepage introduction.
            */}
            <main className="flex min-h-[80vh] flex-col items-center justify-center px-6 text-center">


                {/* ------------------------------------------------
                    10. MAIN HOMEPAGE HEADING
                ------------------------------------------------- */}

                {/*
                    This is the most important heading on the homepage.

                    It introduces the main idea behind MMTP.

                    Tailwind class explanations:

                    mb-6:
                    Adds margin below the heading.

                    text-4xl:
                    Sets a large font size by default.

                    font-bold:
                    Makes the heading bold.

                    md:text-6xl:
                    At the medium breakpoint and above, increases
                    the heading to a larger font size.

                    This makes the heading responsive.

                    On smaller screens:
                    The heading uses text-4xl.

                    On medium and larger screens:
                    The heading uses text-6xl.
                */}
                <h1 className="mb-6 text-4xl font-bold md:text-6xl">


                    {/* First line of the main heading. */}
                    Rent What You Need.


                    {/* 
                        br means line break.

                        It moves the next text onto a new line.

                        We use it to split the heading into two lines.
                    */}
                    <br />


                    {/* ------------------------------------------------
                        SECOND LINE OF THE HEADING
                    ------------------------------------------------- */}

                    {/*
                        span is an inline element.

                        It allows us to style a particular part of
                        the heading differently without creating
                        a separate heading.

                        text-blue-500:
                        Changes this text to Tailwind's blue-500 colour.

                        Only this second line receives this blue colour.
                    */}
                    <span className="text-blue-500">
                        Share What You Own.
                    </span>

                </h1>


                {/* ------------------------------------------------
                    11. HOMEPAGE DESCRIPTION
                ------------------------------------------------- */}

                {/*
                    This paragraph explains what MMTP does.

                    mb-8:
                    Adds margin below the paragraph.

                    max-w-2xl:
                    Limits the maximum width of the paragraph.
                    This prevents the text from stretching too far
                    across large screens.

                    text-lg:
                    Makes the text larger than normal body text.

                    text-gray-400:
                    Gives the paragraph a light grey colour.

                    The paragraph is centred because its parent
                    main element uses text-center.
                */}
                <p className="mb-8 max-w-2xl text-lg text-gray-400">

                    MMTP connects people who want to rent products with people
                    who have products available for rent. Find affordable rentals
                    or earn money by sharing your belongings.

                </p>


                {/* ------------------------------------------------
                    12. HOMEPAGE ACTION BUTTONS CONTAINER
                ------------------------------------------------- */}

                {/*
                    This div holds the two main navigation links.

                    flex:
                    Places the links in a Flexbox layout.

                    flex-wrap:
                    Allows the links to move onto another line
                    if there is not enough horizontal space.

                    justify-center:
                    Centres the links horizontally.

                    gap-4:
                    Adds spacing between the two links.

                    These classes help the buttons look organised
                    on both mobile and desktop screens.
                */}
                <div className="flex flex-wrap justify-center gap-4">


                    {/* =============================================
                        13. BUTTON 1: EXPLORE MARKETPLACE
                    ============================================== */}

                    {/*
                        This Link takes visitors to the public
                        products page.

                        to="/products":

                        This URL matches the products route
                        defined in App.jsx.

                        The PublicProductsPage.jsx component handles
                        displaying and searching available products.

                        IMPORTANT:
                        This button is available to both guests
                        and authenticated users.

                        We do not check isAuthenticated here.
                        Anyone can explore public products.
                    */}
                    <Link
                        to="/products"

                        /*
                            Tailwind classes for this button:

                            rounded-lg:
                            Adds rounded corners.

                            bg-blue-600:
                            Gives the button a blue background.

                            px-6:
                            Adds horizontal padding.

                            py-3:
                            Adds vertical padding.

                            font-semibold:
                            Makes the button text semi-bold.

                            hover:bg-blue-700:
                            Changes the background to a darker blue
                            when the mouse moves over the button.

                            transition:
                            Makes supported visual changes smoother.
                        */
                        className="rounded-lg bg-blue-600 px-6 py-3 font-semibold hover:bg-blue-700 transition"
                    >
                        Explore Marketplace
                    </Link>


                    {/* =============================================
                        14. BUTTON 2: CONDITIONAL NAVIGATION
                    ============================================== */}

                    {/*
                        This is one of the most important React
                        concepts in this file.

                        We use a ternary operator to display
                        different links depending on login status.

                        General JavaScript ternary structure:

                        condition ? valueIfTrue : valueIfFalse

                        In our case:

                        isAuthenticated ? (
                            Show Dashboard link
                        ) : (
                            Show Registration link
                        )

                        So the visitor sees different buttons
                        depending on whether they are logged in.
                    */}
                    {isAuthenticated ? (


                        // ------------------------------------------------
                        // 15. AUTHENTICATED USER: DASHBOARD LINK
                        // ------------------------------------------------

                        // If isAuthenticated is true, display this Link.
                        //
                        // to={getDashboardPath()}:
                        // Calls the function we created earlier.
                        //
                        // The function checks the user's role and returns
                        // the correct dashboard URL.
                        //
                        // Admin  -> /admin
                        // Lender -> /lender
                        // Renter -> /renter
                        //
                        // This means one button works for all three roles.
                        <Link
                            to={getDashboardPath()}
                            className="rounded-lg border border-gray-600 px-6 py-3 font-semibold hover:bg-gray-800 transition"
                        >
                            Go to Dashboard
                        </Link>


                    ) : (


                        // ------------------------------------------------
                        // 16. GUEST USER: REGISTRATION LINK
                        // ------------------------------------------------

                        // If isAuthenticated is false, display this Link.
                        //
                        // to="/register":
                        // Navigates to the registration page.
                        //
                        // Become a Lender:
                        // This is the text shown to visitors who are
                        // not currently logged in.
                        //
                        // The user can follow this link to register.
                        <Link
                            to="/register"
                            className="rounded-lg border border-gray-600 px-6 py-3 font-semibold hover:bg-gray-800 transition"
                        >
                            Become a Lender
                        </Link>

                    )}

                </div>

            </main>

        </div>
    );
}