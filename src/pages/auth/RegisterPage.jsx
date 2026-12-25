// Import useState from React.
// useState lets this component remember information that can change,
// such as what the user types, whether a password is visible,
// whether an error exists, and whether the form is submitting.
import { useState } from "react";

// Link is used to navigate to another page without a full browser reload.
// useNavigate lets us navigate to a page through JavaScript after an action,
// such as successfully registering an account.
import { Link, useNavigate } from "react-router-dom";

// Import icons from the React Icons library.
// These are visual icons used inside the form.
// FaEye and FaEyeSlash are used for password visibility.
// FaUser represents a person.
// FaEnvelope represents an email address.
// FaPhone represents a telephone number.
// FaLock represents a password.
import {
    FaEye,
    FaEyeSlash,
    FaUser,
    FaEnvelope,
    FaPhone,
    FaLock
} from "react-icons/fa";

// Import the shared authentication layout.
// This component provides the common MMTP branding and page design.
// We place the registration form inside this layout.
import AuthLayout from "../../components/auth/AuthLayout";

// Import the custom useAuth hook from AuthContext.
// This gives this page access to the register() function.
// That function sends registration details to the backend.
import { useAuth } from "../../context/AuthContext";


// This is the RegisterPage React component.
// React displays this component when the user visits the /register route.
export default function RegisterPage() {

    // Get the register function from our global authentication context.
    // We do not need to import Axios or write an API request here.
    // AuthContext already handles that communication.
    const { register } = useAuth();

    // Create a navigation function.
    // We use navigate() after registration to open the email verification page.
    const navigate = useNavigate();


    // Store all registration form values in one React state object.
    // Each property represents one input field in the registration form.
    //
    // firstName       = user's first name
    // lastName        = user's last name
    // email           = user's Gmail address
    // phone           = user's phone number
    // password        = password entered by the user
    // confirmPassword = second password entry for confirmation
    //
    // Initially, every field is an empty string.
    const [formData, setFormData] = useState({
        firstName: "",
        lastName: "",
        email: "",
        phone: "",
        password: "",
        confirmPassword: ""
    });


    // This state controls whether the main password is visible.
    // false means the password is hidden.
    // true means the password is displayed as normal text.
    const [showPassword, setShowPassword] = useState(false);

    // This separate state controls the confirm-password field.
    // We keep it separate because the user can show or hide
    // the two password fields independently.
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);


    // Store an error message when validation or registration fails.
    // An empty string means there is currently no error to display.
    const [error, setError] = useState("");

    // Track whether the registration request is in progress.
    // false = not currently submitting.
    // true  = registration request is being processed.
    const [loading, setLoading] = useState(false);


    // ---------------------------------------------------------
    // HANDLE CHANGES TO FORM INPUTS
    // ---------------------------------------------------------

    // This function runs whenever the user changes an input value.
    // Every input uses onChange={handleChange}.
    const handleChange = (e) => {

        // Update the formData state object.
        setFormData({

            // Copy all existing form values first.
            // This is important because we only want to change
            // the input that the user has just edited.
            ...formData,

            // Use the input's name attribute to identify which property
            // needs to be updated.
            //
            // e.target.name  = the name of the changed input.
            // e.target.value = the new value typed by the user.
            //
            // Example:
            // If the user types "Shakil" into the firstName field:
            // e.target.name  becomes "firstName".
            // e.target.value becomes "Shakil".
            //
            // The resulting update is:
            // firstName: "Shakil"
            [e.target.name]: e.target.value
        });

        // Clear the previous error when the user edits a field.
        // This gives the user an opportunity to correct the problem.
        setError("");
    };


    // ---------------------------------------------------------
    // PASSWORD REQUIREMENTS
    // ---------------------------------------------------------

    // This array contains the password rules that the user must satisfy.
    //
    // Each object contains:
    // label = the password requirement displayed on the page.
    // valid = whether the current password satisfies that requirement.
    //
    // These values are recalculated whenever this component renders.
    // Because formData.password changes when the user types,
    // the requirement indicators update automatically.
    const passwordRequirements = [

        {
            // The password must contain at least 8 characters.
            label: "At least 8 characters",

            // .length counts the number of characters in the password.
            // >= means greater than or equal to.
            // Therefore, 8 or more characters satisfies this rule.
            valid: formData.password.length >= 8
        },

        {
            // The password must contain at least one uppercase letter.
            label: "One uppercase letter",

            // This regular expression looks for any letter from A to Z.
            // .test() checks whether the password contains a matching character.
            // It returns true if a match is found, otherwise false.
            valid: /[A-Z]/.test(formData.password)
        },

        {
            // The password must contain at least one lowercase letter.
            label: "One lowercase letter",

            // [a-z] means any lowercase English letter.
            valid: /[a-z]/.test(formData.password)
        },

        {
            // The password must contain at least one number.
            label: "One number",

            // \d represents a digit from 0 to 9.
            // This checks whether the password contains at least one digit.
            valid: /\d/.test(formData.password)
        },

        {
            // The password must contain at least one special character.
            label: "One special character",

            // A-Z = uppercase letters.
            // a-z = lowercase letters.
            // 0-9 = numbers.
            // ^ inside these brackets means "anything except".
            //
            // Therefore, this expression searches for a character
            // that is NOT an English letter or a number.
            // Examples include @, #, !, $, %, and &.
            valid: /[^A-Za-z0-9]/.test(formData.password)
        }
    ];


    // ---------------------------------------------------------
    // SUBMIT THE REGISTRATION FORM
    // ---------------------------------------------------------

    // This asynchronous function runs when the user submits the form.
    // It is connected to the form through onSubmit={handleSubmit}.
    const handleSubmit = async (e) => {

        // Stop the browser's default form submission behaviour.
        // Without this, the browser may reload the page.
        // We want React to handle the submission instead.
        e.preventDefault();


        // Clear any previous error before checking the new submission.
        setError("");


        // -----------------------------------------------------
        // CHECK 1: PASSWORDS MUST MATCH
        // -----------------------------------------------------

        // Compare the password and confirm-password values.
        // !== means "not equal to".
        if (formData.password !== formData.confirmPassword) {

            // Display an error if the two values are different.
            setError("Passwords do not match.");

            // Stop the function here.
            // The backend registration request will not be sent.
            return;
        }


        // -----------------------------------------------------
        // CHECK 2: PASSWORD MUST SATISFY EVERY REQUIREMENT
        // -----------------------------------------------------

        // .some() checks whether at least one item in an array
        // satisfies the condition provided in the callback.
        //
        // Here, we check whether at least one password requirement
        // is invalid.
        //
        // !requirement.valid means the requirement is NOT satisfied.
        //
        // If any requirement is invalid, invalidPassword becomes true.
        // If every requirement is valid, invalidPassword becomes false.
        const invalidPassword = passwordRequirements.some(
            (requirement) => !requirement.valid
        );


        // If at least one password rule is not satisfied,
        // show an error and stop the registration process.
        if (invalidPassword) {
            setError("Please meet all password requirements.");
            return;
        }


        // -----------------------------------------------------
        // CHECK 3: ONLY GMAIL ADDRESSES ARE ACCEPTED
        // -----------------------------------------------------

        // Convert the email to lowercase before checking it.
        // This prevents uppercase/lowercase differences from affecting
        // this particular Gmail-domain check.
        //
        // .endsWith("@gmail.com") checks whether the email ends
        // with the exact text "@gmail.com".
        //
        // ! means NOT.
        // Therefore, if the email does not end with "@gmail.com",
        // the condition becomes true.
        if (!formData.email.toLowerCase().endsWith("@gmail.com")) {

            // Tell the user that a Gmail address is required.
            setError("Please use a Gmail address.");

            // Stop here without calling the backend.
            return;
        }


        // -----------------------------------------------------
        // CHECKS PASSED: SEND REGISTRATION REQUEST
        // -----------------------------------------------------

        // try contains code that may fail.
        // For example, the backend may reject the request,
        // the server may be unavailable, or the network may fail.
        try {

            // Tell React that the registration process has started.
            // This also changes the submit button's displayed text
            // and disables it while the request is processing.
            setLoading(true);


            // Call the register() function from AuthContext.
            //
            // formData contains the registration values.
            // await waits for the backend response before continuing.
            //
            // AuthContext's register() function calls:
            // api.post("/users/register", userData)
            //
            // The Axios instance sends the request to the backend.
            const response = await register(formData);


            // -------------------------------------------------
            // REGISTRATION SUCCESSFUL: GO TO EMAIL VERIFICATION
            // -------------------------------------------------

            // After the backend successfully accepts the registration,
            // send the user to the email verification page.
            navigate("/verify-email", {

                // state carries temporary navigation information
                // to the page we are opening.
                state: {

                    // Send the email address so the verification page
                    // knows which email address needs verification.
                    email: formData.email,

                    // Pass the message returned by the backend.
                    // The verification page can display this message.
                    message: response.message
                }
            });

        } catch (err) {

            // If the request fails, handle the error here.
            setError(

                // First, try to read the error message sent by the backend.
                //
                // err.response?.data?.message uses optional chaining.
                // If response or data does not exist, it safely returns
                // undefined instead of throwing an error.
                //
                // The || operator means OR.
                // If the backend message is missing or empty,
                // use the default message below.
                err.response?.data?.message ||

                // General fallback message shown when no backend
                // error message is available.
                "Registration failed. Please try again."
            );

        } finally {

            // finally runs after either success or failure.
            // Turn off the loading state so the button is no longer disabled.
            setLoading(false);
        }
    };


    // ---------------------------------------------------------
    // PAGE UI: WHAT THE USER SEES IN THE BROWSER
    // ---------------------------------------------------------

    return (

        // AuthLayout is the shared design for authentication pages.
        // It provides the MMTP branding panel and the form area.
        //
        // title and subtitle are props passed to AuthLayout.
        // The registration form below becomes its children.
        <AuthLayout
            title="Create your account"
            subtitle="Join MMTP and start renting or sharing products."
        >

            {/* The form groups all registration inputs together. */}
            <form
                // Run handleSubmit when the user submits this form.
                onSubmit={handleSubmit}

                // Tailwind: space-y-5 adds vertical spacing between
                // the form's direct child elements.
                // The spacing value is 5 Tailwind spacing units.
                className="space-y-5"
            >

                {/* ------------------------------------------------
                    FIRST NAME AND LAST NAME
                    ------------------------------------------------ */}

                {/* This container holds the first-name and last-name fields. */}
                <div
                    // grid = use CSS Grid layout.
                    // grid-cols-1 = use one column by default.
                    // sm:grid-cols-2 = use two columns on small screens
                    // and larger screens.
                    // gap-4 = add spacing between the grid items.
                    //
                    // On narrow screens, the fields appear vertically.
                    // On wider screens, they appear side by side.
                    className="grid grid-cols-1 sm:grid-cols-2 gap-4"
                >

                    {/* First-name field container. */}
                    <div>

                        {/* label describes the input field to the user. */}
                        <label className="block text-sm font-medium mb-2">
                            First name
                        </label>

                        {/* relative creates a positioning reference
                            for the icon placed inside this container. */}
                        <div className="relative">

                            {/* First-name icon.
                                absolute positions it inside the input area.
                                left-4 places it 4 spacing units from the left.
                                top-1/2 moves it to the vertical midpoint.
                                -translate-y-1/2 shifts it upward by half
                                its own height to centre it vertically.
                                text-muted applies the theme's muted colour. */}
                            <FaUser className="absolute left-4 top-1/2 -translate-y-1/2 text-muted" />

                            {/* First-name input field. */}
                            <input
                                // text means this is a normal text input.
                                type="text"

                                // This name matches formData.firstName.
                                // handleChange uses it to know which property
                                // needs updating.
                                name="firstName"

                                // Controlled input:
                                // React supplies the current value from state.
                                value={formData.firstName}

                                // Every edit calls handleChange.
                                onChange={handleChange}

                                // Placeholder appears while the input is empty.
                                placeholder="First name"

                                // The browser requires this field to be filled.
                                required

                                // Tailwind styling:
                                // w-full = take the full available width.
                                // pl-11 = extra left padding for the user icon.
                                // pr-4 = right padding.
                                // py-3 = vertical padding.
                                // border = display a border.
                                // border-border = use our custom theme border colour.
                                // rounded-xl = rounded corners.
                                // outline-none = remove the browser's default outline.
                                // focus:ring-2 = show a 2-unit ring when focused.
                                // focus:ring-accent = use the accent colour for that ring.
                                // focus:border-accent = change the border colour on focus.
                                className="w-full pl-11 pr-4 py-3 border border-border rounded-xl outline-none focus:ring-2 focus:ring-accent focus:border-accent"
                            />
                        </div>
                    </div>


                    {/* Last-name field container. */}
                    <div>

                        <label className="block text-sm font-medium mb-2">
                            Last name
                        </label>

                        {/* This input does not have an icon,
                            so it does not need a relative icon container. */}
                        <input
                            type="text"
                            name="lastName"
                            value={formData.lastName}
                            onChange={handleChange}
                            placeholder="Last name"
                            required

                            // px-4 gives equal left and right padding.
                            // The other border, spacing, and focus classes
                            // work the same way as the first-name input.
                            className="w-full px-4 py-3 border border-border rounded-xl outline-none focus:ring-2 focus:ring-accent focus:border-accent"
                        />
                    </div>

                </div>


                {/* ------------------------------------------------
                    EMAIL ADDRESS
                    ------------------------------------------------ */}

                <div>

                    <label className="block text-sm font-medium mb-2">
                        Gmail address
                    </label>

                    {/* relative allows the email icon to be positioned
                        inside the input field. */}
                    <div className="relative">

                        {/* Email icon positioned inside the left side. */}
                        <FaEnvelope className="absolute left-4 top-1/2 -translate-y-1/2 text-muted" />

                        <input
                            // email enables browser email-input validation.
                            type="email"

                            // Connect this input to formData.email.
                            name="email"
                            value={formData.email}
                            onChange={handleChange}

                            placeholder="example@gmail.com"
                            required

                            // pl-11 leaves space for the email icon.
                            className="w-full pl-11 pr-4 py-3 border border-border rounded-xl outline-none focus:ring-2 focus:ring-accent focus:border-accent"
                        />
                    </div>
                </div>


                {/* ------------------------------------------------
                    PHONE NUMBER
                    ------------------------------------------------ */}

                <div>

                    <label className="block text-sm font-medium mb-2">
                        Phone number
                    </label>

                    <div className="relative">

                        {/* Phone icon displayed inside the input. */}
                        <FaPhone className="absolute left-4 top-1/2 -translate-y-1/2 text-muted" />

                        <input
                            // tel is an input type intended for phone numbers.
                            // It may provide a suitable mobile keyboard.
                            type="tel"

                            name="phone"
                            value={formData.phone}
                            onChange={handleChange}

                            // Example placeholder for a Sri Lankan-style
                            // mobile number beginning with 07.
                            placeholder="07XXXXXXXX"
                            required

                            className="w-full pl-11 pr-4 py-3 border border-border rounded-xl outline-none focus:ring-2 focus:ring-accent focus:border-accent"
                        />
                    </div>
                </div>


                {/* ------------------------------------------------
                    PASSWORD
                    ------------------------------------------------ */}

                <div>

                    <label className="block text-sm font-medium mb-2">
                        Password
                    </label>

                    <div className="relative">

                        {/* Lock icon displayed on the left side. */}
                        <FaLock className="absolute left-4 top-1/2 -translate-y-1/2 text-muted" />

                        <input
                            // Conditional expression:
                            // If showPassword is true, use type="text".
                            // Otherwise, use type="password".
                            //
                            // A text input displays its characters.
                            // A password input hides its characters.
                            type={showPassword ? "text" : "password"}

                            name="password"
                            value={formData.password}
                            onChange={handleChange}
                            placeholder="Create a password"
                            required

                            // pl-11 leaves space for the left lock icon.
                            // pr-12 leaves space for the right eye button.
                            className="w-full pl-11 pr-12 py-3 border border-border rounded-xl outline-none focus:ring-2 focus:ring-accent focus:border-accent"
                        />

                        {/* Button used to show or hide the password. */}
                        <button
                            // type="button" prevents this button from
                            // submitting the registration form.
                            type="button"

                            // When clicked, reverse the current visibility state.
                            // true becomes false, and false becomes true.
                            onClick={() => setShowPassword(!showPassword)}

                            // absolute positions the button inside the input area.
                            // right-4 places it near the right edge.
                            // top-1/2 and -translate-y-1/2 centre it vertically.
                            // text-muted gives it the muted theme colour.
                            // hover:text-secondary changes its colour on hover.
                            className="absolute right-4 top-1/2 -translate-y-1/2 text-muted hover:text-secondary"
                        >

                            {/* Conditional icon:
                                If the password is visible, show the crossed-eye icon.
                                Otherwise, show the normal eye icon. */}
                            {showPassword ? <FaEyeSlash /> : <FaEye />}

                        </button>
                    </div>


                    {/* ------------------------------------------------
                        LIVE PASSWORD REQUIREMENT INDICATORS
                        ------------------------------------------------ */}

                    {/* This container displays the password rules. */}
                    <div
                        // mt-3 = margin above the requirements.
                        // grid = arrange items using CSS Grid.
                        // grid-cols-1 = one column on narrow screens.
                        // sm:grid-cols-2 = two columns on small screens and above.
                        // gap-2 = spacing between requirement items.
                        // text-xs = small text size.
                        className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs"
                    >

                        {/* .map() loops through the passwordRequirements array.
                            For each requirement, it creates one paragraph.
                            The requirement and index are available inside
                            this callback. */}
                        {passwordRequirements.map((requirement, index) => (

                            <p
                                // React needs a key to identify each item
                                // in a list and update it efficiently.
                                // Here, the array index is used as the key.
                                key={index}

                                // Change the text colour depending on whether
                                // the requirement has been satisfied.
                                className={
                                    requirement.valid
                                        // If valid is true, use the success colour.
                                        ? "text-success"

                                        // If valid is false, use the muted colour.
                                        : "text-muted"
                                }
                            >

                                {/* Display a check mark when valid.
                                    Otherwise, display an empty-circle symbol. */}
                                {requirement.valid ? "✓" : "○"}{" "}

                                {/* Display the requirement's label. */}
                                {requirement.label}

                            </p>
                        ))}

                    </div>
                </div>


                {/* ------------------------------------------------
                    CONFIRM PASSWORD
                    ------------------------------------------------ */}

                <div>

                    <label className="block text-sm font-medium mb-2">
                        Confirm password
                    </label>

                    <div className="relative">

                        {/* Lock icon for the confirmation input. */}
                        <FaLock className="absolute left-4 top-1/2 -translate-y-1/2 text-muted" />

                        <input
                            // This field has its own visibility state.
                            type={showConfirmPassword ? "text" : "password"}

                            name="confirmPassword"
                            value={formData.confirmPassword}
                            onChange={handleChange}
                            placeholder="Confirm your password"
                            required

                            // pl-11 leaves space for the lock icon.
                            // pr-12 leaves space for the visibility button.
                            className="w-full pl-11 pr-12 py-3 border border-border rounded-xl outline-none focus:ring-2 focus:ring-accent focus:border-accent"
                        />

                        {/* Separate button for confirming-password visibility. */}
                        <button
                            type="button"

                            // Toggle the confirm-password visibility state.
                            onClick={() =>
                                setShowConfirmPassword(!showConfirmPassword)
                            }

                            className="absolute right-4 top-1/2 -translate-y-1/2 text-muted hover:text-secondary"
                        >

                            {/* Show the suitable icon based on the state. */}
                            {showConfirmPassword ? <FaEyeSlash /> : <FaEye />}

                        </button>
                    </div>
                </div>


                {/* ------------------------------------------------
                    ERROR MESSAGE
                    ------------------------------------------------ */}

                {/* Conditional rendering:
                    Only display this section when error contains a message.
                    An empty string is treated as false, so nothing is displayed. */}
                {error && (

                    // Display the error inside a styled message container.
                    <div
                        // bg-danger/10 = danger colour with 10% opacity.
                        // text-danger = danger-coloured text.
                        // border = show a border.
                        // border-danger/20 = danger border with 20% opacity.
                        // rounded-xl = rounded corners.
                        // p-3 = padding on all sides.
                        // text-sm = small text.
                        className="bg-danger/10 text-danger border border-danger/20 rounded-xl p-3 text-sm"
                    >
                        {/* Print the current error message. */}
                        {error}
                    </div>
                )}


                {/* ------------------------------------------------
                    CREATE ACCOUNT BUTTON
                    ------------------------------------------------ */}

                <button
                    // submit means clicking this button submits the form.
                    type="submit"

                    // Disable the button while the registration request
                    // is being processed.
                    disabled={loading}

                    // w-full = full available width.
                    // bg-accent = theme accent background.
                    // hover:bg-accent-600 = darker accent colour on hover.
                    // text-white = white button text.
                    // font-semibold = semi-bold text.
                    // py-3 = vertical padding.
                    // rounded-xl = rounded corners.
                    // transition = animate supported visual changes smoothly.
                    // disabled:opacity-60 = reduce opacity when disabled.
                    // disabled:cursor-not-allowed = show a not-allowed cursor
                    // when the button is disabled.
                    className="w-full bg-accent hover:bg-accent-600 text-white font-semibold py-3 rounded-xl transition disabled:opacity-60 disabled:cursor-not-allowed"
                >

                    {/* Conditional button text:
                        While loading is true, show "Creating account...".
                        Otherwise, show "Create account". */}
                    {loading ? "Creating account..." : "Create account"}

                </button>

            </form>


            {/* ----------------------------------------------------
                LINK TO THE LOGIN PAGE
                ---------------------------------------------------- */}

            {/* A paragraph below the registration form. */}
            <p className="text-center text-sm text-muted mt-6">

                Already have an account?{" "}

                {/* Link navigates to the login page without a full reload. */}
                <Link
                    to="/login"

                    // text-accent-700 = custom accent shade.
                    // font-semibold = semi-bold text.
                    // hover:underline = underline when the user hovers.
                    className="text-accent-700 font-semibold hover:underline"
                >
                    Login
                </Link>

            </p>

        </AuthLayout>
    );
}