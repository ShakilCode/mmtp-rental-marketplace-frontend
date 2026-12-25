// Import React hooks.
import { useEffect, useState } from "react";

// Import navigation hooks from React Router.
import { useLocation, useNavigate } from "react-router-dom";

// Import the global authentication functions.
import { useAuth } from "../../context/AuthContext";

// Import the shared authentication layout.
import AuthLayout from "../../components/auth/AuthLayout";


// This component verifies an OTP during the normal login process.
const VerifyLoginOTPPage = () => {

    // navigate() lets us redirect the user to another route.
    const navigate = useNavigate();

    // location gives us access to data passed from LoginPage.
    const location = useLocation();

    // Get the login OTP verification and resend functions from AuthContext.
    const { verifyLoginOTP, resendOTP } = useAuth();


    // Receive the email and role passed from LoginPage.
    // Optional chaining protects us if location.state is missing.
    // The empty string is used as a fallback.
    const email = location.state?.email || "";
    const role = location.state?.role || "";


    // Store the OTP typed by the user.
    const [otp, setOtp] = useState("");

    // Store whether the user selected the trust-device checkbox.
    // false means it starts unchecked.
    const [trustDevice, setTrustDevice] = useState(false);

    // Track whether OTP verification is currently running.
    const [loading, setLoading] = useState(false);

    // Track whether the resend request is currently running.
    const [resending, setResending] = useState(false);

    // Store an error message to display to the user.
    const [error, setError] = useState("");

    // Store a success message to display to the user.
    const [success, setSuccess] = useState("");

    // Start the resend cooldown at 60 seconds.
    const [resendTimer, setResendTimer] = useState(60);


    // Only renters and lenders are allowed to trust their devices.
    // This produces true for renter/lender and false for admin.
    const canTrustDevice = role === "renter" || role === "lender";


    // ---------------------------------------------------------
    // COUNTDOWN TIMER
    // ---------------------------------------------------------

    // Run this effect when the component renders and whenever
    // resendTimer changes.
    useEffect(() => {

        // Stop when the countdown reaches zero.
        if (resendTimer <= 0) return;

        // Schedule the countdown to decrease after one second.
        const timer = setTimeout(() => {
            setResendTimer((previous) => previous - 1);
        }, 1000);

        // Cancel the previous timeout before starting another one,
        // or when this component is removed from the page.
        return () => clearTimeout(timer);

    }, [resendTimer]);


    // ---------------------------------------------------------
    // REDIRECT ACCORDING TO USER ROLE
    // ---------------------------------------------------------

    // This helper function is reused after successful verification.
    const redirectUser = (userRole) => {

        // Admin users go to the admin dashboard.
        if (userRole === "admin") {
            navigate("/admin");

        // Lender users go to the lender dashboard.
        } else if (userRole === "lender") {
            navigate("/lender");

        // Other current users go to the renter dashboard.
        } else {
            navigate("/renter");
        }
    };


    // ---------------------------------------------------------
    // VERIFY THE LOGIN OTP
    // ---------------------------------------------------------

    // Run this asynchronous function when the form is submitted.
    const handleSubmit = async (e) => {

        // Stop the browser from reloading the page after form submission.
        e.preventDefault();

        // Clear previous messages before starting another attempt.
        setError("");
        setSuccess("");

        // Make sure the email address was passed from LoginPage.
        if (!email) {
            setError("Email is missing. Please login again.");
            return;
        }

        // Make sure the user entered exactly six OTP characters.
        if (otp.length !== 6) {
            setError("Please enter the 6-digit OTP.");
            return;
        }

        try {

            // Show that verification is in progress.
            setLoading(true);

            // The device can only be trusted if:
            // 1. The user's role permits trusted devices.
            // 2. The user selected the checkbox.
            //
            // The && operator means both conditions must be true.
            const shouldTrustDevice =
                canTrustDevice && trustDevice;

            // Send the email, OTP and trust-device choice
            // to the verifyLoginOTP function in AuthContext.
            //
            // await waits for the backend response.
            const response = await verifyLoginOTP({
                email,
                otp,
                trustDevice: shouldTrustDevice,
            });

            // Prefer the role returned by the backend.
            // If it is unavailable, fall back to the role from LoginPage.
            const userRole =
                response?.user?.role || role;

            // Redirect the user to the appropriate dashboard.
            redirectUser(userRole);

        } catch (err) {

            // Show the backend error message when available.
            // Otherwise, show the fallback message.
            setError(
                err.response?.data?.message ||
                "Invalid OTP. Please try again."
            );

        } finally {

            // Stop the loading state whether the request succeeds or fails.
            setLoading(false);
        }
    };


    // ---------------------------------------------------------
    // RESEND OTP
    // ---------------------------------------------------------

    // Run this function when the user clicks the resend button.
    const handleResendOTP = async () => {

        // Do nothing if the countdown has not finished
        // or if another resend request is already running.
        if (resendTimer > 0 || resending) return;

        // Clear previous messages.
        setError("");
        setSuccess("");

        try {

            // Show that the resend request is running.
            setResending(true);

            // Request another OTP for the user's email address.
            //
            // NOTE: The original call is retained here.
            // See the important AuthContext issue explained below.
            await resendOTP({ email });

            // Display a success message when the request succeeds.
            setSuccess("A new OTP has been sent to your email.");

            // Start the 60-second cooldown again.
            setResendTimer(60);

        } catch (err) {

            // Display the backend error message or a fallback.
            setError(
                err.response?.data?.message ||
                "Unable to resend OTP. Please try again."
            );

        } finally {

            // Stop the resend loading state.
            setResending(false);
        }
    };


    // ---------------------------------------------------------
    // PAGE JSX
    // ---------------------------------------------------------

    return (

        // AuthLayout supplies the shared authentication-page design.
        <AuthLayout>

            {/* Main content container. */}
            <div className="w-full max-w-md mx-auto">

                {/* Page heading and email information. */}
                <div className="text-center mb-8">

                    <h1 className="text-3xl font-bold text-secondary">
                        Verify Your Login
                    </h1>

                    <p className="text-muted mt-3">
                        Enter the 6-digit verification code sent
                        to your email.
                    </p>

                    {/* Display the email received from LoginPage. */}
                    <p className="text-secondary font-medium mt-2">
                        {email}
                    </p>

                </div>


                {/* The form calls handleSubmit when submitted.
                    space-y-5 adds vertical spacing between its children. */}
                <form onSubmit={handleSubmit} className="space-y-5">

                    {/* OTP input section. */}
                    <div>

                        {/* htmlFor connects this label to the input with id="otp".
                            This improves accessibility and allows the label
                            to focus the input when clicked. */}
                        <label
                            htmlFor="otp"
                            className="block text-sm font-medium text-secondary mb-2"
                        >
                            Verification Code
                        </label>

                        {/* Input for the six-digit OTP. */}
                        <input
                            id="otp"
                            type="text"
                            inputMode="numeric"
                            autoComplete="one-time-code"
                            maxLength={6}
                            value={otp}
                            onChange={(e) =>
                                setOtp(
                                    e.target.value.replace(/\D/g, "")
                                )
                            }
                            placeholder="Enter 6-digit OTP"
                            className="w-full px-4 py-3 text-center text-xl tracking-[0.5em] font-semibold border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-accent"
                            required
                        />

                    </div>


                    {/* Display the trust-device option only for renters and lenders. */}
                    {canTrustDevice && (
                        <div className="p-4 border border-border rounded-xl bg-surface">

                            {/* The label wraps the checkbox and its description.
                                Clicking the text also toggles the checkbox. */}
                            <label className="flex items-start gap-3 cursor-pointer">

                                {/* Controlled checkbox:
                                    checked reads the React state.
                                    onChange updates the state. */}
                                <input
                                    type="checkbox"
                                    checked={trustDevice}
                                    onChange={(e) =>
                                        setTrustDevice(e.target.checked)
                                    }
                                    className="mt-1 w-4 h-4 accent-accent cursor-pointer"
                                />

                                {/* Text displayed beside the checkbox. */}
                                <div>

                                    <p className="font-semibold text-secondary">
                                        Trust this device
                                    </p>

                                    <p className="text-sm text-muted mt-1">
                                        Skip OTP on future logins from
                                        this device for the permitted period.
                                    </p>

                                </div>

                            </label>

                        </div>
                    )}


                    {/* Show an error message only when error is not empty. */}
                    {error && (
                        <div className="p-3 rounded-lg bg-red-50 text-red-600 text-sm">
                            {error}
                        </div>
                    )}


                    {/* Show a success message only when success is not empty. */}
                    {success && (
                        <div className="p-3 rounded-lg bg-green-50 text-green-600 text-sm">
                            {success}
                        </div>
                    )}


                    {/* Main verification button. */}
                    <button
                        type="submit"
                        disabled={loading || otp.length !== 6}
                        className="w-full py-3 rounded-xl bg-secondary text-white font-semibold hover:bg-secondary/90 transition disabled:opacity-50 disabled:cursor-not-allowed"
                    >

                        {/* Change the text while verification is processing. */}
                        {loading
                            ? "Verifying..."
                            : "Verify & Login"}

                    </button>

                </form>


                {/* Resend OTP section. */}
                <div className="text-center mt-6">

                    <p className="text-sm text-muted">
                        Didn't receive the code?
                    </p>

                    {/* This button requests another OTP.
                        It is not a form submission button. */}
                    <button
                        type="button"
                        onClick={handleResendOTP}
                        disabled={resendTimer > 0 || resending}
                        className="mt-2 font-semibold text-accent hover:underline disabled:text-muted disabled:no-underline disabled:cursor-not-allowed"
                    >

                        {/* Nested ternary:
                            First check if a resend request is running.
                            If yes, show "Sending...".
                            Otherwise, check the countdown.
                            If time remains, show the remaining seconds.
                            If time is over, show "Resend OTP". */}
                        {resending
                            ? "Sending..."
                            : resendTimer > 0
                                ? `Resend OTP in ${resendTimer}s`
                                : "Resend OTP"}

                    </button>

                </div>


                {/* Return to the login page. */}
                <div className="text-center mt-6">

                    {/* Clicking this button navigates to /login. */}
                    <button
                        type="button"
                        onClick={() => navigate("/login")}
                        className="text-sm text-secondary hover:underline"
                    >
                        Back to Login
                    </button>

                </div>

            </div>

        </AuthLayout>
    );
};


// Export the component so App.jsx can import it.
export default VerifyLoginOTPPage;