// Import useEffect and useState from React.
//
// useState:
// Stores information that changes while the page is being used.
// Examples: OTP, error messages, loading state and countdown.
//
// useEffect:
// Runs side-effect code after React renders the component.
// We use it here to manage the OTP resend countdown.
import { useEffect, useState } from "react";

// Link:
// Allows navigation to another route without a full page reload.
//
// useLocation:
// Gives us information about the current navigation.
// We use it to receive the email address passed from RegisterPage.
//
// useNavigate:
// Allows us to redirect the user using JavaScript.
import { Link, useLocation, useNavigate } from "react-router-dom";

// Import the envelope icon used in the verification page.
import { FaEnvelope } from "react-icons/fa";

// Shared authentication layout.
// It provides the MMTP branding and common authentication-page design.
import AuthLayout from "../../components/auth/AuthLayout";

// useAuth gives us access to authentication functions
// provided by AuthContext.jsx.
import { useAuth } from "../../context/AuthContext";


// This component displays the email verification page.
// It is connected to the /verify-email route in App.jsx.
export default function VerifyEmailPage() {

    // Get two functions from the global authentication context.
    //
    // verifyEmail:
    // Sends the email address and OTP to the backend for verification.
    //
    // resendOTP:
    // Requests another OTP to be sent to the user's email address.
    const { verifyEmail, resendOTP } = useAuth();


    // useLocation gives us access to the current navigation information.
    const location = useLocation();

    // useNavigate gives us a function for redirecting the user
    // after successful email verification.
    const navigate = useNavigate();


    // Read the email address passed from RegisterPage.
    //
    // location.state contains information passed during navigation.
    // ?. is optional chaining. It safely checks whether state exists.
    //
    // If location.state or its email property does not exist,
    // use an empty string instead.
    //
    // Example:
    // RegisterPage navigates here with:
    // state: { email: "example@gmail.com" }
    //
    // Then this variable receives:
    // email = "example@gmail.com"
    const email = location.state?.email || "";


    // Store the OTP entered by the user.
    // Initially, the OTP field is empty.
    const [otp, setOtp] = useState("");


    // Store an error message.
    // An empty string means there is no error to display.
    const [error, setError] = useState("");


    // Store a success message.
    // For example, we can display a message after sending a new OTP.
    const [success, setSuccess] = useState("");


    // Track whether the OTP verification request is processing.
    // true means the verification request is currently running.
    const [loading, setLoading] = useState(false);


    // Track whether the request to resend an OTP is processing.
    // This is separate from the verification loading state.
    const [resendLoading, setResendLoading] = useState(false);


    // Store the number of seconds remaining before another OTP
    // can be requested through the resend button.
    //
    // The initial value is 60 seconds.
    const [countdown, setCountdown] = useState(60);


    // ---------------------------------------------------------
    // OTP RESEND COUNTDOWN
    // ---------------------------------------------------------

    // useEffect runs after React renders the component.
    //
    // The second argument [countdown] is called the dependency array.
    // It tells React to run this effect again whenever countdown changes.
    useEffect(() => {

        // If countdown has reached zero or gone below zero,
        // stop here without creating another timer.
        if (countdown <= 0) return;


        // setTimeout schedules a function to run after a delay.
        //
        // 1000 milliseconds = 1 second.
        //
        // After one second, decrease the countdown by one.
        const timer = setTimeout(() => {

            // Use the previous state value to calculate the next value.
            //
            // Example:
            // Previous value = 60
            // New value      = 59
            //
            // React then updates the countdown state and renders again.
            setCountdown((previous) => previous - 1);

        }, 1000);


        // Cleanup function:
        // This function runs before the effect runs again
        // and when the component is removed from the page.
        //
        // clearTimeout cancels the scheduled timer.
        //
        // This prevents an old timer from remaining active
        // when React starts the next countdown effect.
        return () => clearTimeout(timer);


    // Run this effect again whenever countdown changes.
    }, [countdown]);


    // ---------------------------------------------------------
    // VERIFY THE EMAIL OTP
    // ---------------------------------------------------------

    // This asynchronous function runs when the user submits
    // the email verification form.
    const handleSubmit = async (e) => {

        // Prevent the browser's default form submission.
        // We want React to handle the submission without a page reload.
        e.preventDefault();


        // Clear any previous error message.
        setError("");

        // Clear any previous success message.
        setSuccess("");


        // -----------------------------------------------------
        // CHECK 1: OTP MUST CONTAIN EXACTLY SIX CHARACTERS
        // -----------------------------------------------------

        // Check the number of characters in the OTP string.
        //
        // .length gives the number of characters.
        // !== means "not equal to".
        //
        // If the OTP does not contain exactly six characters,
        // display an error and stop the function.
        if (otp.length !== 6) {

            setError("Please enter the 6-digit OTP.");

            // return stops the function immediately.
            // The backend request will not be sent.
            return;
        }


        // -----------------------------------------------------
        // SEND THE OTP TO THE BACKEND
        // -----------------------------------------------------

        // try contains code that might fail.
        // For example, the OTP might be incorrect or expired.
        try {

            // Indicate that OTP verification is processing.
            // The Verify button will use this state.
            setLoading(true);


            // Call verifyEmail() from AuthContext.
            //
            // We send an object containing:
            //
            // email = the email address being verified.
            // otp   = the six-digit code entered by the user.
            //
            // await waits until the backend responds.
            const response = await verifyEmail({

                // Email address received from RegisterPage.
                email,

                // OTP entered by the user.
                otp

            });


            // -------------------------------------------------
            // DETERMINE THE USER'S ROLE
            // -------------------------------------------------

            // Read the user's role from the backend response.
            //
            // response.user?.role:
            // First check whether response.user exists.
            // If it exists, read its role property.
            //
            // || "renter":
            // If the role is missing or falsy, use "renter".
            //
            // This matches the project's default role for new users.
            const role = response.user?.role || "renter";


            // -------------------------------------------------
            // REDIRECT THE USER TO THE CORRECT DASHBOARD
            // -------------------------------------------------

            // Admin users should open the admin dashboard.
            if (role === "admin") {

                navigate("/admin");

            // Lender users should open the lender dashboard.
            } else if (role === "lender") {

                navigate("/lender");

            // All other roles in our current system go to the renter dashboard.
            } else {

                navigate("/renter");
            }


        } catch (err) {

            // If verification fails, display an error message.
            setError(

                // First try to get the message returned by the backend.
                //
                // Optional chaining prevents an error if response
                // or data does not exist.
                //
                // If the backend message is missing, display
                // the fallback message.
                err.response?.data?.message ||

                "OTP verification failed."
            );


        } finally {

            // This executes whether verification succeeds or fails.
            // Turn off the loading state when the request finishes.
            setLoading(false);
        }
    };


    // ---------------------------------------------------------
    // RESEND ANOTHER EMAIL OTP
    // ---------------------------------------------------------

    // This function runs when the user clicks the Resend OTP button.
    const handleResend = async () => {

        // Clear the previous error message.
        setError("");

        // Clear the previous success message.
        setSuccess("");


        // try handles errors that may happen during the resend request.
        try {

            // Indicate that the resend request is processing.
            setResendLoading(true);


            // Call resendOTP() from AuthContext.
            //
            // We pass the email address so the backend knows
            // which user's OTP needs to be resent.
            const response = await resendOTP(email);


            // Display the message returned by the backend.
            //
            // If the backend does not return a message,
            // display our default success message instead.
            setSuccess(response.message || "A new OTP has been sent.");


            // Restart the countdown at 60 seconds.
            //
            // This prevents the user from immediately requesting
            // another OTP through this page.
            setCountdown(60);


            // Clear the old OTP from the input field.
            // The user can enter the newly received code.
            setOtp("");


        } catch (err) {

            // If the resend request fails, display the backend message
            // or use the fallback message.
            setError(
                err.response?.data?.message ||
                "Unable to resend OTP."
            );


        } finally {

            // Turn off the resend loading state after the request finishes.
            setResendLoading(false);
        }
    };


    // ---------------------------------------------------------
    // CHECK WHETHER AN EMAIL ADDRESS WAS PROVIDED
    // ---------------------------------------------------------

    // This check happens before the normal verification page is returned.
    //
    // If the user opens /verify-email directly without coming from
    // the registration flow, email may be an empty string.
    //
    // In that situation, we display a helpful message instead
    // of showing a verification form that cannot work.
    if (!email) {

        // Return an alternative version of the page.
        // This is called conditional rendering.
        return (

            // Use the same shared authentication layout.
            <AuthLayout
                title="Email verification"
                subtitle="Verify your email address."
            >

                {/* A container for the error message and registration link. */}
                <div className="text-center space-y-4">

                    {/* Explain why verification cannot continue. */}
                    <p className="text-danger">
                        Email address is missing.
                    </p>


                    {/* Give the user a way to return to registration. */}
                    <Link
                        to="/register"
                        className="text-accent-700 font-semibold"
                    >
                        Go to registration
                    </Link>

                </div>

            </AuthLayout>
        );
    }


    // ---------------------------------------------------------
    // NORMAL EMAIL VERIFICATION PAGE
    // ---------------------------------------------------------

    // If an email address exists, display the normal verification page.
    return (

        // Shared layout provides the MMTP branding and page structure.
        <AuthLayout
            title="Verify your email"
            subtitle="Enter the OTP sent to your Gmail address."
        >

            {/* ------------------------------------------------
                EMAIL ICON
                ------------------------------------------------ */}

            {/* Center the email icon above the verification instructions. */}
            <div className="flex justify-center mb-6">

                {/* A rounded background box containing the envelope icon. */}
                <div className="w-16 h-16 bg-primary-100 text-accent rounded-2xl flex items-center justify-center text-2xl">

                    {/* Display the envelope icon. */}
                    <FaEnvelope />

                </div>

            </div>


            {/* ------------------------------------------------
                EMAIL ADDRESS INFORMATION
                ------------------------------------------------ */}

            {/* Display the email address where the OTP was sent. */}
            <p className="text-center text-muted text-sm mb-6">

                We sent a verification code to

                {/* Move the email address to a new line. */}
                <br />

                {/* Make the email address bold and use the secondary theme colour. */}
                <span className="font-semibold text-secondary">

                    {/* Display the email received from RegisterPage. */}
                    {email}

                </span>

            </p>


            {/* ------------------------------------------------
                OTP VERIFICATION FORM
                ------------------------------------------------ */}

            {/* When this form is submitted, handleSubmit runs. */}
            <form
                onSubmit={handleSubmit}

                // space-y-5 adds vertical space between the form's
                // direct child elements.
                className="space-y-5"
            >

                {/* OTP input field container. */}
                <div>

                    {/* Label tells the user what to enter. */}
                    <label className="block text-sm font-medium mb-2">
                        Verification code
                    </label>


                    {/* The OTP input field. */}
                    <input

                        // Use a text input so we can control the entered characters.
                        // OTP values should be treated as strings because
                        // a code may begin with zero.
                        type="text"


                        // Ask mobile browsers to show a numeric keyboard.
                        // This is a keyboard hint, not a security validation.
                        inputMode="numeric"


                        // Limit the input to a maximum of six characters.
                        maxLength={6}


                        // Controlled input:
                        // The displayed value always comes from React state.
                        value={otp}


                        // Run this function whenever the user types or edits the OTP.
                        onChange={(e) =>

                            // Get the new input value.
                            // .replace() searches for characters matching the pattern.
                            //
                            // /\D/g:
                            // \D means any character that is NOT a digit.
                            // g means search globally through the entire string.
                            //
                            // Replace every non-digit character with an empty string.
                            //
                            // Example:
                            // "12A34B" becomes "1234".
                            //
                            // setOtp saves the cleaned value in React state.
                            setOtp(e.target.value.replace(/\D/g, ""))

                        }


                        // Display six zeros as a visual example while empty.
                        placeholder="000000"


                        // Browser requires the input to contain a value
                        // before the form can be submitted.
                        required


                        // Tailwind styling:
                        //
                        // w-full = take the full available width.
                        // text-center = centre the OTP characters.
                        // text-2xl = large text.
                        // tracking-[0.5em] = add extra space between characters.
                        // font-bold = bold characters.
                        // px-4 = horizontal padding.
                        // py-4 = vertical padding.
                        // border = display a border.
                        // border-border = use the custom theme border colour.
                        // rounded-xl = rounded corners.
                        // outline-none = remove the default browser outline.
                        // focus:ring-2 = show a focus ring when selected.
                        // focus:ring-accent = use the accent colour for the ring.
                        // focus:border-accent = change the border colour on focus.
                        className="w-full text-center text-2xl tracking-[0.5em] font-bold px-4 py-4 border border-border rounded-xl outline-none focus:ring-2 focus:ring-accent focus:border-accent"
                    />

                </div>


                {/* ------------------------------------------------
                    ERROR MESSAGE
                    ------------------------------------------------ */}

                {/* Display this section only when error is not empty. */}
                {error && (

                    <div
                        // bg-danger/10 = danger background at 10% opacity.
                        // text-danger = danger-coloured text.
                        // border-danger/20 = danger border at 20% opacity.
                        // rounded-xl = rounded corners.
                        // p-3 = padding on all sides.
                        // text-sm = small text.
                        className="bg-danger/10 text-danger border border-danger/20 rounded-xl p-3 text-sm"
                    >

                        {/* Show the current error message. */}
                        {error}

                    </div>
                )}


                {/* ------------------------------------------------
                    SUCCESS MESSAGE
                    ------------------------------------------------ */}

                {/* Display this section only when success is not empty. */}
                {success && (

                    <div
                        // bg-success/10 = success background at 10% opacity.
                        // text-success = success-coloured text.
                        // border-success/20 = success border at 20% opacity.
                        // Other classes control the spacing and shape.
                        className="bg-success/10 text-success border border-success/20 rounded-xl p-3 text-sm"
                    >

                        {/* Display the successful operation message. */}
                        {success}

                    </div>
                )}


                {/* ------------------------------------------------
                    VERIFY EMAIL BUTTON
                    ------------------------------------------------ */}

                <button

                    // Submit this form when the button is clicked.
                    type="submit"


                    // Disable the button while OTP verification is processing.
                    disabled={loading}


                    // w-full = full width.
                    // bg-accent = custom accent background colour.
                    // hover:bg-accent-600 = darker accent colour on hover.
                    // text-white = white text.
                    // font-semibold = semi-bold text.
                    // py-3 = vertical padding.
                    // rounded-xl = rounded corners.
                    // transition = smooth visual transitions.
                    // disabled:opacity-60 = reduce opacity while disabled.
                    className="w-full bg-accent hover:bg-accent-600 text-white font-semibold py-3 rounded-xl transition disabled:opacity-60"
                >

                    {/* Change the button text while verification is processing. */}
                    {loading ? "Verifying..." : "Verify email"}

                </button>

            </form>


            {/* ----------------------------------------------------
                RESEND OTP SECTION
                ---------------------------------------------------- */}

            {/* A separate section below the verification form. */}
            <div className="text-center mt-6 text-sm">

                {/* Check whether there is still time remaining. */}
                {countdown > 0 ? (

                    // If countdown is above zero, display the remaining time.
                    <p className="text-muted">

                        Resend OTP in {countdown} seconds

                    </p>

                ) : (

                    // If countdown reaches zero, display the resend button.
                    <button

                        // This is not a form submission button.
                        // It only runs the resend function.
                        type="button"


                        // Call handleResend when the user clicks the button.
                        onClick={handleResend}


                        // Disable the button while another OTP is being requested.
                        disabled={resendLoading}


                        // text-accent-700 = accent-coloured text.
                        // font-semibold = semi-bold text.
                        // hover:underline = underline when hovered.
                        // disabled:opacity-60 = reduce opacity when disabled.
                        className="text-accent-700 font-semibold hover:underline disabled:opacity-60"
                    >

                        {/* Display different text while the resend request runs. */}
                        {resendLoading ? "Sending..." : "Resend OTP"}

                    </button>

                )}

            </div>


            {/* ----------------------------------------------------
                RETURN TO REGISTRATION
                ---------------------------------------------------- */}

            <p className="text-center text-sm text-muted mt-6">

                Wrong email?{" "}


                {/* Navigate back to the registration page. */}
                <Link
                    to="/register"
                    className="text-accent-700 font-semibold hover:underline"
                >

                    Register again

                </Link>

            </p>

        </AuthLayout>
    );
}