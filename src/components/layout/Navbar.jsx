import { useState } from "react";
// useState is a React Hook.
// A Hook lets a React component use a React feature.
// Here, we use useState to remember whether the mobile navigation menu is open or closed.

import { Link, useNavigate } from "react-router-dom";
// Link lets users move between pages without doing a full browser-page reload.
// useNavigate gives us a function that can navigate to another route through JavaScript.

import { FaBars, FaTimes } from "react-icons/fa";
// FaBars is the three-line hamburger menu icon.
// FaTimes is the X-shaped close icon.
// These icons come from the Font Awesome icon collection.

import { useAuth } from "../../context/AuthContext";
// useAuth is our custom Hook from AuthContext.
// It gives this component access to the logged-in user, authentication status, and logout function.


export default function Navbar({ variant = "light" }) {
    // This creates and exports the Navbar React component.
    //
    // variant is a prop: a value that another component can pass into Navbar.
    // The default value is "light".
    // If a parent component uses <Navbar />, the navbar uses the light design.
    // If it uses <Navbar variant="dark" />, the navbar uses the dark design.

    const { user, isAuthenticated, logout } = useAuth();
    // Call our custom useAuth Hook to get authentication information.
    //
    // user:
    // Contains the currently logged-in user's information, such as their name and role.
    //
    // isAuthenticated:
    // A boolean value. It tells us whether our frontend currently considers the user logged in.
    //
    // logout:
    // A function that clears the authentication information from AuthContext and localStorage.
    //
    // The curly braces here are JavaScript object destructuring.
    // Instead of writing auth.user, auth.isAuthenticated, and auth.logout,
    // we extract those three properties directly into separate variables.

    const navigate = useNavigate();
    // useNavigate is a React Router Hook.
    // It gives us a function named navigate.
    // We can call navigate("/") to move to the Home page.
    // We use it below after the user logs out.

    const [menuOpen, setMenuOpen] = useState(false);
    // Create a piece of React state called menuOpen.
    //
    // useState(false) means the mobile menu starts closed.
    //
    // menuOpen:
    // Stores the current state: true or false.
    //
    // setMenuOpen:
    // Updates menuOpen.
    //
    // When setMenuOpen changes the state, React renders the component again
    // so the screen can display the updated menu.

    const isDark = variant === "dark";
    // Check whether the parent component requested the dark navbar design.
    //
    // === means strict equality.
    // If variant is exactly the string "dark", isDark becomes true.
    // Otherwise, isDark becomes false.
    //
    // This variable helps us choose the correct Tailwind classes below.

    const textColor = isDark
        ? "text-white"
        : "text-secondary";
    // This is a JavaScript ternary expression.
    //
    // If isDark is true:
    // Use text-white, which makes the text white.
    //
    // If isDark is false:
    // Use text-secondary, which uses our custom secondary theme colour.
    //
    // We store the selected Tailwind class in a variable
    // so that we can reuse it in several places.

    const linkColor = isDark
        ? "text-gray-300 hover:text-white"
        : "text-muted hover:text-secondary";
    // Select the colour for ordinary navigation links.
    //
    // Dark version:
    // text-gray-300 = light grey text.
    // hover:text-white = text becomes white when the mouse is over the link.
    //
    // Light version:
    // text-muted = our custom muted text colour.
    // hover:text-secondary = text changes to the secondary theme colour on hover.

    const borderColor = isDark
        ? "border-gray-600"
        : "border-border";
    // Select the border colour based on the navbar variant.
    //
    // Dark version:
    // border-gray-600 = medium-dark grey border.
    //
    // Light version:
    // border-border = our custom border colour from index.css.

    const hoverBackground = isDark
        ? "hover:bg-gray-800"
        : "hover:bg-background";
    // Select the background colour that appears when the user hovers over certain links.
    //
    // Dark version:
    // hover:bg-gray-800 = dark grey background on hover.
    //
    // Light version:
    // hover:bg-background = our custom background colour on hover.


    const dashboardPath = () => {
        // This is a normal JavaScript arrow function.
        // Its job is to decide which dashboard URL the current user should visit.

        if (user?.role === "admin") {
            // user?.role uses optional chaining.
            //
            // It checks user.role only if user is not null or undefined.
            // If user is null, it safely returns undefined instead of causing an error.
            //
            // If the user's role is admin, return the admin dashboard URL.

            return "/admin";
        }

        if (user?.role === "lender") {
            // If the user's role is lender, return the lender dashboard URL.

            return "/lender";
        }

        // If the user is neither admin nor lender,
        // this function returns the renter dashboard URL.
        //
        // This is the fallback for all other roles.

        return "/renter";
    };


    const handleLogout = () => {
        // This function runs when the user clicks the Logout button.

        logout();
        // Call the logout function received from AuthContext.
        // In our AuthContext, logout:
        // 1. Removes "mmtp_token" from localStorage.
        // 2. Removes "mmtp_user" from localStorage.
        // 3. Sets the token state to null.
        // 4. Sets the user state to null.
        //
        // This makes the frontend consider the user logged out.

        setMenuOpen(false);
        // Close the mobile menu.
        // This is useful when the user logs out using the mobile navigation.

        navigate("/");
        // After logging out, navigate the user to the Home page.
        // This changes the route without a full browser-page reload.
    };


    const closeMenu = () => {
        // A small helper function used by mobile navigation links.

        setMenuOpen(false);
        // Set the mobile menu state to false.
        // The mobile navigation disappears when React renders again.
    };


    return (
        // Everything inside return is the JSX that React displays on the screen.

        <nav className={`border-b ${borderColor}`}>
            {/* 
                nav is a semantic HTML element for a section containing navigation links.

                className is the React version of the HTML class attribute.

                border-b:
                Adds a border at the bottom of the navbar.

                ${borderColor}:
                Inserts the border colour selected earlier.
                It will become either border-gray-600 or border-border.

                The backticks create a JavaScript template literal.
                This lets us combine normal text and JavaScript variables.
            */}

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {/*
                    This div controls the navbar's overall width and horizontal spacing.

                    max-w-7xl:
                    Sets a maximum content width of 80rem (1280px).

                    mx-auto:
                    Sets the left and right margins to auto.
                    This centres the content horizontally when there is extra space.

                    px-4:
                    Adds horizontal padding of 1rem (16px) on smaller screens.

                    sm:px-6:
                    From the small breakpoint (640px) upwards,
                    horizontal padding becomes 1.5rem (24px).

                    lg:px-8:
                    From the large breakpoint (1024px) upwards,
                    horizontal padding becomes 2rem (32px).

                    These responsive classes help the navbar fit different screen sizes.
                */}

                {/* Desktop and mobile header */}
                <div className="flex items-center justify-between py-4">
                    {/*
                        flex:
                        Uses Flexbox to arrange the direct children in a row.

                        items-center:
                        Vertically centres the children.

                        justify-between:
                        Places the first child at the left and the last child at the right,
                        distributing available space between them.

                        py-4:
                        Adds 1rem (16px) of padding to the top and bottom.

                        This row contains the logo and the mobile menu button.
                        On desktop, it also contains the desktop navigation links.
                    */}

                    {/* Logo */}
                    <Link
                        to="/"
                        onClick={closeMenu}
                        className={`text-2xl font-bold ${textColor}`}
                    >
                        {/*
                            Link:
                            A React Router component used for internal navigation.

                            to="/":
                            Clicking the logo takes the user to the Home page.

                            onClick={closeMenu}:
                            Calls closeMenu when the logo is clicked.
                            This ensures the mobile menu closes after navigation.

                            text-2xl:
                            Makes the text larger (1.5rem / 24px).

                            font-bold:
                            Makes the logo text bold.

                            ${textColor}:
                            Uses the text colour selected for the light or dark variant.
                        */}

                        MMTP
                        {/* The visible text used as our marketplace logo. */}
                    </Link>


                    {/* Desktop navigation */}
                    <div className="hidden md:flex items-center gap-6">
                        {/*
                            hidden:
                            Hides this navigation container by default.

                            md:flex:
                            From the medium breakpoint (768px) upwards,
                            displays the container using Flexbox.

                            Therefore, these links are hidden on smaller screens
                            and shown on desktop/tablet-sized screens.

                            items-center:
                            Vertically centres the navigation links.

                            gap-6:
                            Adds 1.5rem (24px) of space between the direct children.
                        */}

                        <Link
                            to="/"
                            className={`transition ${linkColor}`}
                        >
                            Home
                            {/*
                                Clicking Home navigates to the root route "/".

                                transition:
                                Adds a smooth transition when supported CSS properties change.

                                ${linkColor}:
                                Applies the selected normal and hover text colours.
                            */}
                        </Link>

                        <Link
                            to="/products"
                            className={`transition ${linkColor}`}
                        >
                            Marketplace
                            {/*
                                Clicking Marketplace opens the public products page.

                                to="/products":
                                This URL matches the public products route in App.jsx.
                            */}
                        </Link>


                        {isAuthenticated ? (
                            // If the user is logged in, display Dashboard and Logout.

                            <>
                                {/* React Fragment: groups elements without adding another HTML element. */}

                                <Link
                                    to={dashboardPath()}
                                    className={`px-4 py-2 rounded-xl border ${borderColor} ${hoverBackground} ${textColor} transition`}
                                >
                                    Dashboard
                                    {/*
                                        to={dashboardPath()}:
                                        Calls our function to choose the correct dashboard URL.

                                        px-4:
                                        Adds 1rem (16px) of left and right padding.

                                        py-2:
                                        Adds 0.5rem (8px) of top and bottom padding.

                                        rounded-xl:
                                        Gives the link rounded corners.

                                        border:
                                        Adds a border around the link.

                                        ${borderColor}:
                                        Chooses the border colour for the current variant.

                                        ${hoverBackground}:
                                        Adds the selected background colour when hovered.

                                        ${textColor}:
                                        Uses the selected text colour.

                                        transition:
                                        Makes supported visual changes smoother.
                                    */}
                                </Link>

                                <button
                                    onClick={handleLogout}
                                    className="px-4 py-2 rounded-xl bg-red-600 text-white hover:bg-red-700 transition"
                                >
                                    Logout
                                    {/*
                                        onClick={handleLogout}:
                                        Calls handleLogout when the button is clicked.

                                        px-4 py-2:
                                        Adds horizontal and vertical padding.

                                        rounded-xl:
                                        Gives the button rounded corners.

                                        bg-red-600:
                                        Sets a red background.

                                        text-white:
                                        Makes the button text white.

                                        hover:bg-red-700:
                                        Makes the background a darker red when hovered.

                                        transition:
                                        Makes the hover colour change smoother.
                                    */}
                                </button>
                            </>
                        ) : (
                            // If the user is not logged in, display Login and Register.

                            <>
                                {/* Another React Fragment grouping the two links. */}

                                <Link
                                    to="/login"
                                    className={`px-4 py-2 rounded-xl border ${borderColor} ${hoverBackground} ${textColor} transition`}
                                >
                                    Login
                                    {/*
                                        Clicking this link opens the Login page.

                                        The Tailwind classes give it a button-like appearance.
                                        It uses the same border, hover background, and text colours
                                        selected for the current navbar variant.
                                    */}
                                </Link>

                                <Link
                                    to="/register"
                                    className="px-4 py-2 rounded-xl bg-accent text-white hover:opacity-90 transition"
                                >
                                    Register
                                    {/*
                                        Clicking this link opens the Register page.

                                        px-4 py-2:
                                        Adds space inside the link.

                                        rounded-xl:
                                        Gives it rounded corners.

                                        bg-accent:
                                        Uses our custom accent colour from index.css.

                                        text-white:
                                        Makes the text white.

                                        hover:opacity-90:
                                        Reduces opacity to 90% when hovered.

                                        transition:
                                        Smooths the visual change.
                                    */}
                                </Link>
                            </>
                        )}

                    </div>


                    {/* Mobile menu button */}
                    <button
                        type="button"
                        onClick={() => setMenuOpen((previous) => !previous)}
                        className={`md:hidden p-2 rounded-lg ${textColor} ${hoverBackground}`}
                        aria-label={menuOpen ? "Close menu" : "Open menu"}
                    >
                        {/*
                            type="button":
                            Makes this a normal button rather than a form-submit button.

                            onClick:
                            Runs when the user presses the button.

                            setMenuOpen((previous) => !previous):
                            Reads the previous state and changes it to the opposite value.

                            If previous is false:
                            !false becomes true, so the menu opens.

                            If previous is true:
                            !true becomes false, so the menu closes.

                            md:hidden:
                            Hides this button from the medium breakpoint upwards.
                            It is therefore used on smaller screens.

                            p-2:
                            Adds 0.5rem (8px) of padding on all sides.

                            rounded-lg:
                            Gives the button rounded corners.

                            ${textColor}:
                            Applies the correct icon/text colour.

                            ${hoverBackground}:
                            Applies the correct hover background.

                            aria-label:
                            Provides an accessible name for screen readers.
                            The label changes depending on whether the menu is open.
                        */}

                        {menuOpen ? (
                            // If the menu is open, show the close icon.

                            <FaTimes size={20} />
                            // X-shaped icon, displayed at 20px.

                        ) : (
                            // If the menu is closed, show the hamburger icon.

                            <FaBars size={20} />
                            // Three horizontal lines, displayed at 20px.
                        )}
                    </button>

                </div>


                {/* Mobile navigation */}
                {menuOpen && (
                    // Conditional rendering:
                    // React displays this entire section only when menuOpen is true.

                    <div className={`md:hidden pb-4 ${textColor}`}>
                        {/*
                            md:hidden:
                            Keeps this mobile navigation hidden on medium and larger screens.

                            pb-4:
                            Adds 1rem (16px) of padding at the bottom.

                            ${textColor}:
                            Applies the selected text colour.
                        */}

                        <div className="flex flex-col gap-2">
                            {/*
                                flex:
                                Uses Flexbox.

                                flex-col:
                                Arranges the links vertically in a column.

                                gap-2:
                                Adds 0.5rem (8px) of space between the direct children.

                                This creates a vertical mobile menu instead of a horizontal one.
                            */}

                            <Link
                                to="/"
                                onClick={closeMenu}
                                className={`px-4 py-3 rounded-lg ${hoverBackground} transition`}
                            >
                                Home
                                {/*
                                    Navigates to the Home page.

                                    onClick={closeMenu}:
                                    Closes the mobile menu after the link is clicked.

                                    px-4:
                                    Adds 16px of horizontal padding.

                                    py-3:
                                    Adds 12px of vertical padding.

                                    rounded-lg:
                                    Gives the link rounded corners.

                                    ${hoverBackground}:
                                    Applies the correct hover background.

                                    transition:
                                    Smooths supported visual changes.
                                */}
                            </Link>

                            <Link
                                to="/products"
                                onClick={closeMenu}
                                className={`px-4 py-3 rounded-lg ${hoverBackground} transition`}
                            >
                                Marketplace
                                {/*
                                    Navigates to the public Marketplace page
                                    and closes the mobile menu.
                                */}
                            </Link>


                            {isAuthenticated ? (
                                // Logged-in mobile navigation.

                                <>
                                    <Link
                                        to={dashboardPath()}
                                        onClick={closeMenu}
                                        className={`px-4 py-3 rounded-lg border ${borderColor} ${hoverBackground} transition`}
                                    >
                                        Dashboard
                                        {/*
                                            Opens the correct dashboard based on the user's role.
                                            Also closes the mobile menu after clicking.
                                        */}
                                    </Link>

                                    <button
                                        onClick={handleLogout}
                                        className="w-full text-left px-4 py-3 rounded-lg bg-red-600 text-white hover:bg-red-700 transition"
                                    >
                                        Logout
                                        {/*
                                            w-full:
                                            Makes the button take up the full available width.

                                            text-left:
                                            Aligns the button text to the left.

                                            px-4 py-3:
                                            Adds comfortable space inside the button.

                                            rounded-lg:
                                            Gives it rounded corners.

                                            bg-red-600:
                                            Sets a red background.

                                            text-white:
                                            Makes the text white.

                                            hover:bg-red-700:
                                            Makes the background darker on hover.

                                            transition:
                                            Smooths the colour change.

                                            Clicking calls handleLogout, which logs the user out,
                                            closes the menu, and navigates to Home.
                                        */}
                                    </button>
                                </>
                            ) : (
                                // Logged-out mobile navigation.

                                <>
                                    <Link
                                        to="/login"
                                        onClick={closeMenu}
                                        className={`px-4 py-3 rounded-lg border ${borderColor} ${hoverBackground} transition`}
                                    >
                                        Login
                                        {/*
                                            Opens the Login page and closes the mobile menu.
                                            The link has padding, rounded corners, and a border.
                                        */}
                                    </Link>

                                    <Link
                                        to="/register"
                                        onClick={closeMenu}
                                        className="px-4 py-3 rounded-lg bg-accent text-white hover:opacity-90 transition"
                                    >
                                        Register
                                        {/*
                                            Opens the Register page and closes the mobile menu.

                                            bg-accent:
                                            Uses our custom accent colour.

                                            text-white:
                                            Makes the text white.

                                            hover:opacity-90:
                                            Slightly reduces opacity when hovered.
                                        */}
                                    </Link>
                                </>
                            )}

                        </div>

                    </div>
                )}

            </div>
        </nav>
    );
    // End of the JSX returned by Navbar.
}