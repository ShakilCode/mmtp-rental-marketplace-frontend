import { useState } from "react";
// useState lets this component store information that can change,
// such as input values, password visibility, error messages and loading status.

import { Link, useNavigate } from "react-router-dom";
// Link navigates between pages when clicked.
// useNavigate lets us redirect users through JavaScript after an event.

import { FaEnvelope, FaLock, FaEye, FaEyeSlash } from "react-icons/fa";
// Import the email, lock, eye and eye-slash icons.

import AuthLayout from "../../components/auth/AuthLayout";
// Shared authentication design: branding, background and content area.

import { useAuth } from "../../context/AuthContext";
// Gives this page access to the login function from AuthContext.

export default function LoginPage() {

    // Get the login function from the shared authentication context.
    const { login } = useAuth();

    // Create a function that can navigate to another application route.
    const navigate = useNavigate();

    // Store the values entered into the email and password fields.
    // Both fields start as empty strings.
    const [formData, setFormData] = useState({
        email: "",
        password: ""
    });

    // false means hide the password.
    // true means show the password as normal text.
    const [showPassword, setShowPassword] = useState(false);

    // Store an error message.
    // An empty string means there is no error to display.
    const [error, setError] = useState("");

    // Track whether the login request is running.
    // This controls the button's disabled state and displayed text.
    const [loading, setLoading] = useState(false);


    // This function runs whenever the user types in either input.
    const handleChange = (e) => {

        // Create a new formData object.
        // ...formData copies the existing values so the other field is preserved.
        // [e.target.name] selects the field being edited ("email" or "password").
        // e.target.value is the new value entered by the user.
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });

        // Clear an old error when the user starts correcting the form.
        setError("");
    };


    // Send the user to the dashboard that matches their account role.
    const redirectUser = (role) => {

        if (role === "admin") {
            navigate("/admin");

        } else if (role === "lender") {
            navigate("/lender");

        } else {
            // Current fallback: roles other than admin and lender go to renter.
            navigate("/renter");
        }
    };


    // Run this function when the user submits the login form.
    // async allows us to use await while waiting for the backend response.
    const handleSubmit = async (e) => {

        // Stop the browser from performing its normal form submission,
        // which could reload the page.
        e.preventDefault();

        // Remove any previous error before trying again.
        setError("");

        try {

            // Tell React that the login request has started.
            setLoading(true);

            // Send the email and password to the login function in AuthContext.
            // await waits for the API request to finish.
            // The returned response data is stored in response.
            const response = await login(formData);


            // CASE 1: The account's email has not been verified.
            if (response.requiresEmailVerification) {

                // Open the email verification page.
                // The state object passes the entered email to that page.
                // This information is passed through navigation, not the URL.
                navigate("/verify-email", {
                    state: {
                        email: formData.email
                    }
                });

                // Stop here because navigation has already been started.
                return;
            }


            // CASE 2: The backend requires a login OTP.
            if (response.requiresOTP) {

                // Open the OTP verification page.
                // Pass the email and role so the next page can use them.
                navigate("/verify-otp", {
                    state: {
                        // Prefer the email returned by the backend.
                        // If it is unavailable, use the entered email.
                        email: response.email || formData.email,

                        // Optional chaining safely checks response.user
                        // before trying to read its role.
                        // If that role is unavailable, use response.role.
                        role: response.user?.role || response.role,
                    }
                });

                // Stop here because the user must verify the OTP first.
                return;
            }


            // CASE 3: Login has completed directly.
            // This may happen when the backend accepts a trusted device.
            // AuthContext saves the token and user when a token is returned.
            if (response.token && response.user) {

                // Redirect the authenticated user according to their role.
                redirectUser(response.user.role);
            }

        } catch (err) {

            // If the request fails, try to display the backend's error message.
            // ?. safely checks each property in case it does not exist.
            // If no backend message is available, display our fallback message.
            setError(
                err.response?.data?.message ||
                "Login failed. Please check your details."
            );

        } finally {

            // Always stop the loading state after the request finishes,
            // whether it succeeded or failed.
            setLoading(false);
        }
    };


    // Return the visual interface of the login page.
    return (

        // Reuse the common authentication layout.
        // These title and subtitle values are passed as props.
        // Everything inside AuthLayout becomes its children prop.
        <AuthLayout
            title="Welcome back"
            subtitle="Login to continue using MMTP."
        >

            {/* LOGIN FORM

                onSubmit calls handleSubmit when the form is submitted.
                space-y-5 adds vertical spacing between direct child elements. */}
            <form onSubmit={handleSubmit} className="space-y-5">

                {/* EMAIL FIELD */}
                <div>

                    {/* block = label takes its own line.
                        text-sm = small text.
                        font-medium = medium font weight.
                        mb-2 = space below the label. */}
                    <label className="block text-sm font-medium mb-2">
                        Gmail address
                    </label>

                    {/* relative creates a positioning reference for the icon. */}
                    <div className="relative">

                        {/* Email icon.
                            absolute = position independently inside the wrapper.
                            left-4 = space from the left edge.
                            top-1/2 = place at the vertical midpoint.
                            -translate-y-1/2 = centre the icon vertically.
                            text-muted = use the custom muted colour. */}
                        <FaEnvelope className="absolute left-4 top-1/2 -translate-y-1/2 text-muted" />

                        {/* Controlled email input.

                            type="email" = browser recognises an email field.
                            name="email" = identifies this field to handleChange.
                            value = gets its current value from React state.
                            onChange = updates React state when the user types.
                            placeholder = example text shown while empty.
                            required = browser requires a value before submission.

                            Tailwind:
                            w-full = full available width.
                            pl-11 = left padding for the email icon.
                            pr-4 = right padding.
                            py-3 = vertical padding.
                            border = display a border.
                            border-border = use our custom border colour.
                            rounded-xl = rounded corners.
                            outline-none = remove the default browser outline.
                            focus:ring-2 = display a 2-pixel focus ring.
                            focus:ring-accent = accent-coloured focus ring.
                            focus:border-accent = accent border when focused. */}
                        <input
                            type="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            placeholder="example@gmail.com"
                            required
                            className="w-full pl-11 pr-4 py-3 border border-border rounded-xl outline-none focus:ring-2 focus:ring-accent focus:border-accent"
                        />
                    </div>
                </div>


                {/* PASSWORD FIELD */}
                <div>

                    {/* block = own line.
                        text-sm = small text.
                        font-medium = medium font weight.
                        mb-2 = space below the label. */}
                    <label className="block text-sm font-medium mb-2">
                        Password
                    </label>

                    {/* relative lets us position the lock icon and eye button
                        inside the password field area. */}
                    <div className="relative">

                        {/* Lock icon positioned on the left.
                            absolute = independent positioning.
                            left-4 = left spacing.
                            top-1/2 and -translate-y-1/2 = vertical centring.
                            text-muted = muted icon colour. */}
                        <FaLock className="absolute left-4 top-1/2 -translate-y-1/2 text-muted" />

                        {/* Password input.

                            The type uses a conditional expression:
                            showPassword true  -> type="text".
                            showPassword false -> type="password".

                            name identifies the field.
                            value comes from React state.
                            onChange updates that state.
                            placeholder displays a hint.
                            required prevents an empty submission.

                            Tailwind:
                            w-full = full width.
                            pl-11 = space for the lock icon.
                            pr-12 = space for the eye button.
                            py-3 = vertical padding.
                            border border-border = custom-coloured border.
                            rounded-xl = rounded corners.
                            outline-none = remove default outline.
                            focus:ring-2 = 2-pixel focus ring.
                            focus:ring-accent = accent focus ring.
                            focus:border-accent = accent border on focus. */}
                        <input
                            type={showPassword ? "text" : "password"}
                            name="password"
                            value={formData.password}
                            onChange={handleChange}
                            placeholder="Enter your password"
                            required
                            className="w-full pl-11 pr-12 py-3 border border-border rounded-xl outline-none focus:ring-2 focus:ring-accent focus:border-accent"
                        />

                        {/* PASSWORD VISIBILITY BUTTON

                            type="button" prevents this button from submitting
                            the surrounding form.

                            onClick runs an arrow function when clicked.
                            !showPassword reverses the current boolean value.

                            absolute = position inside the relative wrapper.
                            right-4 = space from the right edge.
                            top-1/2 and -translate-y-1/2 = vertical centring.
                            text-muted = muted icon colour.
                            hover:text-secondary = darker colour on mouse hover. */}
                        <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-4 top-1/2 -translate-y-1/2 text-muted hover:text-secondary"
                        >

                            {/* If the password is visible, show the eye-slash icon.
                                Otherwise, show the normal eye icon. */}
                            {showPassword ? <FaEyeSlash /> : <FaEye />}

                        </button>
                    </div>
                </div>


                {/* ERROR MESSAGE

                    error && (...) means:
                    If error is a non-empty string, display this div.
                    If error is empty, display nothing.

                    bg-danger/10 = danger background at 10% opacity.
                    text-danger = danger-coloured text.
                    border = display a border.
                    border-danger/20 = danger border at 20% opacity.
                    rounded-xl = rounded corners.
                    p-3 = padding.
                    text-sm = small text. */}
                {error && (
                    <div className="bg-danger/10 text-danger border border-danger/20 rounded-xl p-3 text-sm">
                        {error}
                    </div>
                )}


                {/* LOGIN BUTTON

                    type="submit" submits the form.
                    disabled={loading} disables it while the request runs.

                    w-full = full width.
                    bg-accent = accent background.
                    hover:bg-accent-600 = darker background on hover.
                    text-white = white text.
                    font-semibold = semibold text.
                    py-3 = vertical padding.
                    rounded-xl = rounded corners.
                    transition = animate supported visual changes.
                    disabled:opacity-60 = 60% opacity when disabled. */}
                <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-accent hover:bg-accent-600 text-white font-semibold py-3 rounded-xl transition disabled:opacity-60"
                >

                    {/* Show different text depending on loading state.
                        true = "Logging in..."
                        false = "Login" */}
                    {loading ? "Logging in..." : "Login"}

                </button>

            </form>


            {/* REGISTRATION LINK

                text-center = centre the text.
                text-sm = small text.
                text-muted = muted colour.
                mt-6 = top margin.

                {" "} adds a space before the Link component. */}
            <p className="text-center text-sm text-muted mt-6">
                Don't have an account?{" "}

                {/* Clicking this link navigates to /register.
                    text-accent-700 = custom accent colour.
                    font-semibold = semibold text.
                    hover:underline = underline on mouse hover. */}
                <Link
                    to="/register"
                    className="text-accent-700 font-semibold hover:underline"
                >
                    Create account
                </Link>
            </p>

        </AuthLayout>
    );
}

// Export this component so App.jsx can display it at the /login route.