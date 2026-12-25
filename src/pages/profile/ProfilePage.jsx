// ------------------------------------------------------------
// FILE: src/pages/profile/ProfilePage.jsx
// ------------------------------------------------------------
// This page allows the logged-in user to:
// 1. View their personal profile information.
// 2. Edit their name, phone number and address.
// 3. Save the updated information to the backend.
// 4. View their email and phone verification status.
// ------------------------------------------------------------


// Import useEffect and useState from React.

// useState:
// Allows this component to store information that can change.
// For example: profile data, form values, loading and error messages.

// useEffect:
// Allows us to run code after React displays the component.
// We use it to retrieve the user's profile when this page loads.
import { useEffect, useState } from "react";

// Import Link from React Router.

// Link allows the user to navigate to another page
// without refreshing the entire browser page.
import { Link } from "react-router-dom";


// Import the shared navigation bar.
// This is the same reusable Navbar component used in other pages.
import Navbar from "../../components/layout/Navbar";

// Import the shared Axios instance.

// This Axios instance already contains our base API URL,
// cookie settings and request interceptor that adds the JWT token.
import api from "../../api/api";

// Import the custom authentication hook.

// useAuth() gives this page access to the global authentication
// information stored inside AuthContext.
import { useAuth } from "../../context/AuthContext";


// ------------------------------------------------------------
// MAIN PROFILE COMPONENT
// ------------------------------------------------------------

// This function creates the ProfilePage component.
// React displays the JSX returned by this function.
function ProfilePage() {

    // Get the current user and updateUser function from AuthContext.

    // user:
    // Contains the logged-in user's global authentication information.

    // updateUser:
    // Updates the user information stored in AuthContext and localStorage.

    // We use updateUser after retrieving or saving profile information
    // so other components can access the latest user details.
    const { user, updateUser } = useAuth();


    // --------------------------------------------------------
    // 1. PROFILE STATE
    // --------------------------------------------------------

    // Store the complete profile information received from the backend.

    // null means we have not successfully loaded a profile yet.
    const [profile, setProfile] = useState(null);


    // --------------------------------------------------------
    // 2. FORM STATE
    // --------------------------------------------------------

    // Store the information currently displayed inside the editable form.

    // We create an object because the form contains several fields.

    // firstName, lastName and phone are normal fields.

    // address is another object inside formData.
    // This is called a nested object.

    // We use empty strings initially because the form has not
    // received the user's actual profile information yet.
    const [formData, setFormData] = useState({
        firstName: "",
        lastName: "",
        phone: "",
        address: {
            street: "",
            city: "",
            state: "",
            country: "",
            postalCode: ""
        }
    });


    // --------------------------------------------------------
    // 3. LOADING STATE
    // --------------------------------------------------------

    // true means the page is currently retrieving the profile.
    // false means the loading operation has finished.
    const [loading, setLoading] = useState(true);


    // --------------------------------------------------------
    // 4. SAVING STATE
    // --------------------------------------------------------

    // true means the user is currently submitting the form.
    // We use this to disable buttons and display "Saving...".
    const [saving, setSaving] = useState(false);


    // --------------------------------------------------------
    // 5. ERROR STATE
    // --------------------------------------------------------

    // Store an error message if something goes wrong.
    // An empty string means there is currently no error message.
    const [error, setError] = useState("");


    // --------------------------------------------------------
    // 6. SUCCESS STATE
    // --------------------------------------------------------

    // Store a message when the profile has been updated successfully.
    const [success, setSuccess] = useState("");


    // --------------------------------------------------------
    // 7. EDITING STATE
    // --------------------------------------------------------

    // false means the user is viewing their profile.
    // true means the user is allowed to edit the form fields.
    const [isEditing, setIsEditing] = useState(false);


    // --------------------------------------------------------
    // 8. FETCH THE PROFILE WHEN THE PAGE LOADS
    // --------------------------------------------------------

    // useEffect runs this operation after React renders the component.

    // The empty dependency array [] means this effect is intended
    // to run when this component mounts, rather than after every render.
    useEffect(() => {

        // Create an asynchronous function to request the profile.

        // We define this function inside useEffect because it is only
        // needed for this profile-loading operation.
        const fetchProfile = async () => {

            try {

                // Display the loading state while the request is running.
                setLoading(true);

                // Remove any previous error message.
                setError("");


                // ------------------------------------------------
                // SEND GET REQUEST TO THE BACKEND
                // ------------------------------------------------

                // Ask the backend for the profile of the logged-in user.

                // GET is used because we are retrieving information,
                // not creating or updating information.

                // The backend identifies the user through the
                // authentication token attached by api.js.
                const response = await api.get("/users/profile");


                // ------------------------------------------------
                // GET THE PROFILE OBJECT FROM THE RESPONSE
                // ------------------------------------------------

                // Different APIs sometimes return their data in
                // different object structures.

                // This code supports three possible structures:
                //
                // response.data.profile
                // response.data.user
                // response.data
                //
                // The || operator selects the first truthy value.
                const profileData =
                    response.data.profile ||
                    response.data.user ||
                    response.data;


                // Store the retrieved profile in React state.
                setProfile(profileData);


                // ------------------------------------------------
                // COPY THE PROFILE INFORMATION INTO THE FORM
                // ------------------------------------------------

                // We do not directly use the profile object as formData.
                // Instead, we prepare the fields the user can edit.

                // The || "" operator provides an empty string when
                // the backend does not return a value for a field.

                // The ?. operator is optional chaining.
                // It safely checks whether address exists before
                // trying to access one of its properties.
                setFormData({
                    firstName: profileData.firstName || "",
                    lastName: profileData.lastName || "",
                    phone: profileData.phone || "",
                    address: {
                        street: profileData.address?.street || "",
                        city: profileData.address?.city || "",
                        state: profileData.address?.state || "",
                        country: profileData.address?.country || "",
                        postalCode: profileData.address?.postalCode || ""
                    }
                });


                // ------------------------------------------------
                // UPDATE THE GLOBAL AUTHENTICATION CONTEXT
                // ------------------------------------------------

                // Keep the global user information synchronised
                // with the latest profile information from the backend.

                // This also updates the user data in localStorage
                // through the updateUser function in AuthContext.
                updateUser(profileData);

            } catch (err) {

                // If the request fails, try to display the message
                // returned by the backend.

                // err.response?.data?.message safely checks whether
                // the error contains an HTTP response and message.

                // If no backend message exists, display our own message.
                setError(
                    err.response?.data?.message ||
                    "Failed to load your profile. Please try again."
                );

            } finally {

                // finally runs whether the request succeeds or fails.

                // Stop showing the loading screen after the request
                // has finished.
                setLoading(false);
            }
        };


        // Actually call the function we created above.
        fetchProfile();

    }, []);


    // --------------------------------------------------------
    // 9. HANDLE NORMAL INPUT CHANGES
    // --------------------------------------------------------

    // This function runs when the user changes a normal form field.

    // e is the browser event object.
    // e.target represents the input that caused the event.
    const handleChange = (e) => {

        // Extract the input's name and current value.

        // name identifies the field, such as firstName or phone.
        // value contains what the user has typed.
        const { name, value } = e.target;


        // Update the form state.

        // previousData contains the previous form information.

        // ...previousData copies all existing properties.

        // [name]: value updates only the property whose name
        // matches the input's name.

        // This is called a computed property name.
        setFormData((previousData) => ({
            ...previousData,
            [name]: value
        }));


        // Clear old messages when the user starts editing.
        setError("");
        setSuccess("");
    };


    // --------------------------------------------------------
    // 10. HANDLE ADDRESS INPUT CHANGES
    // --------------------------------------------------------

    // Address fields need a separate function because address
    // is a nested object inside formData.
    const handleAddressChange = (e) => {

        // Get the name and value of the changed address input.
        const { name, value } = e.target;


        // Update the nested address object without losing
        // the other existing form information.

        // ...previousData:
        // Copies firstName, lastName, phone and the existing address.

        // address:
        // Creates a new address object.

        // ...previousData.address:
        // Copies the existing street, city, state, country
        // and postalCode values.

        // [name]: value:
        // Updates only the address field the user changed.
        setFormData((previousData) => ({
            ...previousData,
            address: {
                ...previousData.address,
                [name]: value
            }
        }));


        // Clear previous messages when the user edits an address.
        setError("");
        setSuccess("");
    };


    // --------------------------------------------------------
    // 11. SUBMIT THE UPDATED PROFILE
    // --------------------------------------------------------

    // This function runs when the user submits the profile form.
    const handleSubmit = async (e) => {

        // Stop the browser's normal form submission.

        // Normally, a browser form submission can refresh the page.
        // preventDefault() stops that behaviour so React can handle it.
        e.preventDefault();


        try {

            // Mark the form as currently saving.
            setSaving(true);

            // Clear old messages before starting a new request.
            setError("");
            setSuccess("");


            // ------------------------------------------------
            // SEND UPDATED PROFILE INFORMATION TO THE BACKEND
            // ------------------------------------------------

            // PUT is used here because we are updating the user's profile.

            // The second argument is the data we want to send.

            // Axios converts this JavaScript object into JSON
            // for the HTTP request.
            const response = await api.put("/users/profile", formData);


            // ------------------------------------------------
            // GET THE UPDATED PROFILE FROM THE RESPONSE
            // ------------------------------------------------

            // Support the same three possible response structures
            // that we supported when loading the profile.
            const updatedProfile =
                response.data.profile ||
                response.data.user ||
                response.data;


            // Save the latest profile in the profile state.
            setProfile(updatedProfile);


            // Update the form with the information returned by
            // the backend after saving.

            // We use the backend's returned information rather than
            // assuming that every submitted value was saved unchanged.
            setFormData({
                firstName: updatedProfile.firstName || "",
                lastName: updatedProfile.lastName || "",
                phone: updatedProfile.phone || "",
                address: {
                    street: updatedProfile.address?.street || "",
                    city: updatedProfile.address?.city || "",
                    state: updatedProfile.address?.state || "",
                    country: updatedProfile.address?.country || "",
                    postalCode: updatedProfile.address?.postalCode || ""
                }
            });


            // Update the global authentication context too.
            updateUser(updatedProfile);


            // The save was successful, so return to viewing mode.
            setIsEditing(false);


            // Display the backend's success message if it exists.
            // Otherwise, use our own success message.
            setSuccess(
                response.data.message || "Profile updated successfully!"
            );

        } catch (err) {

            // If the update fails, show the backend error message
            // when one is available.
            setError(
                err.response?.data?.message ||
                "Failed to update your profile. Please try again."
            );

        } finally {

            // Stop the saving state whether the request succeeded
            // or failed.
            setSaving(false);
        }
    };


    // --------------------------------------------------------
    // 12. CANCEL EDITING
    // --------------------------------------------------------

    // This function allows the user to cancel their changes
    // and return to the previously saved profile information.
    const handleCancel = () => {

        // If no profile has been loaded, there is nothing to restore.
        if (!profile) return;


        // Restore the form using the saved profile information.

        // This discards the unsaved changes currently stored
        // in formData and replaces them with the saved profile values.
        setFormData({
            firstName: profile.firstName || "",
            lastName: profile.lastName || "",
            phone: profile.phone || "",
            address: {
                street: profile.address?.street || "",
                city: profile.address?.city || "",
                state: profile.address?.state || "",
                country: profile.address?.country || "",
                postalCode: profile.address?.postalCode || ""
            }
        });


        // Return the page to viewing mode.
        setIsEditing(false);


        // Clear old messages.
        setError("");
        setSuccess("");
    };


    // --------------------------------------------------------
    // 13. LOADING SCREEN
    // --------------------------------------------------------

    // Before displaying the profile, we need to retrieve it.
    // While that request is running, show a simple loading screen.
    if (loading) {
        return (
            <>
                {/* Show the shared navigation bar. */}
                <Navbar />

                {/* Main content area. */}
                <main className="min-h-screen px-4 py-12">

                    {/* Centre the loading message in a limited-width container. */}
                    <div className="mx-auto max-w-5xl text-center">

                        {/* Tailwind: text-gray-500 gives the message grey text. */}
                        <p className="text-gray-500">
                            Loading your profile...
                        </p>

                    </div>
                </main>
            </>
        );
    }


    // --------------------------------------------------------
    // 14. ERROR SCREEN
    // --------------------------------------------------------

    // If loading has finished but profile is still null,
    // the profile could not be retrieved.
    if (!profile) {
        return (
            <>
                {/* Keep the navigation bar visible on the error screen. */}
                <Navbar />

                <main className="min-h-screen px-4 py-12">

                    {/* Centre the content and limit its width. */}
                    <div className="mx-auto max-w-5xl">

                        {/* Display the error message inside a red alert box. */}
                        <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-red-700">
                            {error || "Unable to load your profile."}
                        </div>


                        {/* Link takes the user back to the home page. */}
                        <Link
                            to="/"
                            className="mt-5 inline-block text-sm font-medium text-blue-600 hover:underline"
                        >
                            Return to Home
                        </Link>

                    </div>
                </main>
            </>
        );
    }


    // --------------------------------------------------------
    // 15. MAIN PROFILE PAGE
    // --------------------------------------------------------

    // If the code reaches this point:
    // - Loading has finished.
    // - A profile exists.
    // - We can display the actual profile page.

    return (
        <>

            {/* ------------------------------------------------
                SHARED NAVIGATION BAR
            ------------------------------------------------- */}

            {/* Display the existing Navbar component at the top. */}
            <Navbar />


            {/* ------------------------------------------------
                MAIN PAGE CONTAINER
            ------------------------------------------------- */}

            {/* Tailwind class explanations:
                min-h-screen = minimum height of the full screen.
                px-4         = horizontal padding.
                py-8         = vertical padding.
                sm:py-12     = larger vertical padding on small screens
                               and above.
            */}
            <main className="min-h-screen px-4 py-8 sm:py-12">


                {/* Centre the content and limit its maximum width. */}
                {/* mx-auto = automatic left and right margins.
                    max-w-5xl = maximum width of the content container.
                */}
                <div className="mx-auto max-w-5xl">


                    {/* ------------------------------------------------
                        PAGE HEADING
                    ------------------------------------------------- */}

                    {/* mb-8 adds space below the heading section. */}
                    <div className="mb-8">

                        {/* text-3xl = large heading.
                            font-bold = bold text.
                            text-gray-900 = very dark grey text.
                        */}
                        <h1 className="text-3xl font-bold text-gray-900">
                            My Profile
                        </h1>

                        {/* mt-2 adds space above the description.
                            text-gray-500 makes it a lighter grey.
                        */}
                        <p className="mt-2 text-gray-500">
                            View and manage your personal information.
                        </p>

                    </div>


                    {/* ------------------------------------------------
                        MAIN PROFILE CARD
                    ------------------------------------------------- */}

                    {/* overflow-hidden = prevents child content from
                        extending outside the rounded card.

                        rounded-2xl = large rounded corners.

                        border border-gray-200 = light grey border.

                        bg-white = white background.

                        shadow-sm = small shadow below the card.
                    */}
                    <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">


                        {/* ------------------------------------------------
                            PROFILE HEADER
                        ------------------------------------------------- */}

                        {/* border-b = bottom border.
                            bg-gray-50 = very light grey background.
                            p-6 = padding on all sides.
                            sm:p-8 = more padding on larger screens.
                        */}
                        <div className="border-b border-gray-200 bg-gray-50 p-6 sm:p-8">

                            {/* flex = use Flexbox layout.
                                flex-col = stack items vertically.
                                items-center = centre items horizontally
                                               when using column direction.
                                gap-5 = space between the items.
                                sm:flex-row = place items side by side
                                              on larger screens.
                            */}
                            <div className="flex flex-col items-center gap-5 sm:flex-row">


                                {/* ------------------------------------------------
                                    PROFILE IMAGE
                                ------------------------------------------------- */}

                                {/* Display the profile image.

                                    profile.image:
                                    The image URL returned by the backend.

                                    ||:
                                    If no image URL exists, use the default image.

                                    alt:
                                    Alternative text describing the image.

                                    Tailwind:
                                    h-24 w-24 = image height and width.
                                    rounded-full = circular image.
                                    border-4 = thick border.
                                    border-white = white border.
                                    object-cover = fill the image area without
                                                   stretching the image.
                                    shadow-sm = small shadow.
                                */}
                                <img
                                    src={
                                        profile.image ||
                                        "/images/default-profile.png"
                                    }
                                    alt="Profile"
                                    className="h-24 w-24 rounded-full border-4 border-white object-cover shadow-sm"
                                />


                                {/* ------------------------------------------------
                                    BASIC USER INFORMATION
                                ------------------------------------------------- */}

                                {/* text-center = centre text on smaller screens.
                                    sm:text-left = align text to the left
                                                   on larger screens.
                                */}
                                <div className="text-center sm:text-left">

                                    {/* Display first name and last name together. */}
                                    <h2 className="text-2xl font-semibold text-gray-900">
                                        {profile.firstName} {profile.lastName}
                                    </h2>

                                    {/* Display the user's email address. */}
                                    <p className="mt-1 text-gray-500">
                                        {profile.email}
                                    </p>


                                    {/* Display the account role.
                                        capitalize makes the first letter
                                        of each word appear uppercase.
                                    */}
                                    <span className="mt-3 inline-block rounded-full bg-blue-100 px-3 py-1 text-sm font-medium capitalize text-blue-700">
                                        {profile.role}
                                    </span>

                                </div>

                            </div>
                        </div>


                        {/* ------------------------------------------------
                            PROFILE FORM AREA
                        ------------------------------------------------- */}

                        {/* p-6 = padding around the form.
                            sm:p-8 = more padding on larger screens.
                        */}
                        <div className="p-6 sm:p-8">


                            {/* ------------------------------------------------
                                ERROR MESSAGE
                            ------------------------------------------------- */}

                            {/* && means render the alert only when error
                                contains a truthy value.
                            */}
                            {error && (
                                <div className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                                    {error}
                                </div>
                            )}


                            {/* ------------------------------------------------
                                SUCCESS MESSAGE
                            ------------------------------------------------- */}

                            {/* Only display this green message when
                                success contains a message.
                            */}
                            {success && (
                                <div className="mb-6 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
                                    {success}
                                </div>
                            )}


                            {/* ------------------------------------------------
                                PROFILE FORM
                            ------------------------------------------------- */}

                            {/* When the user submits this form,
                                handleSubmit() will run.

                                We use onSubmit on the form instead of
                                adding separate click handlers to every field.
                            */}
                            <form onSubmit={handleSubmit}>


                                {/* ============================================
                                    PERSONAL INFORMATION SECTION
                                ============================================ */}

                                <section>

                                    {/* Section heading. */}
                                    <h3 className="mb-5 text-lg font-semibold text-gray-900">
                                        Personal Information
                                    </h3>


                                    {/* Responsive form grid:

                                        grid = use CSS Grid.
                                        grid-cols-1 = one column by default.
                                        gap-5 = space between fields.
                                        sm:grid-cols-2 = two columns on
                                                         larger screens.
                                    */}
                                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">


                                        {/* ------------------------------------
                                            FIRST NAME
                                        ------------------------------------- */}

                                        <div>

                                            {/* htmlFor connects this label
                                                to the input with id="firstName".

                                                Clicking the label focuses
                                                the corresponding input.
                                            */}
                                            <label
                                                htmlFor="firstName"
                                                className="mb-2 block text-sm font-medium text-gray-700"
                                            >
                                                First Name
                                            </label>


                                            {/* Controlled React input:

                                                id = identifies the input.
                                                name = identifies the form field.
                                                type = text input.
                                                value = value comes from React state.
                                                onChange = updates React state.
                                                disabled = prevents editing
                                                          when isEditing is false.
                                                required = browser requires a value.
                                                maxLength = maximum 50 characters.

                                                Tailwind:
                                                w-full = full available width.
                                                rounded-lg = rounded corners.
                                                border border-gray-300 = grey border.
                                                px-4 py-3 = inner spacing.
                                                outline-none = removes default outline.
                                                transition = smooth visual changes.
                                                focus:border-blue-500 = blue border
                                                    when focused.
                                                focus:ring-2 = two-pixel focus ring.
                                                focus:ring-blue-100 = light blue ring.
                                                disabled:bg-gray-50 = grey background
                                                    when disabled.
                                                disabled:text-gray-500 = grey text
                                                    when disabled.
                                            */}
                                            <input
                                                id="firstName"
                                                name="firstName"
                                                type="text"
                                                value={formData.firstName}
                                                onChange={handleChange}
                                                disabled={!isEditing}
                                                required
                                                maxLength={50}
                                                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-gray-50 disabled:text-gray-500"
                                            />

                                        </div>


                                        {/* ------------------------------------
                                            LAST NAME
                                        ------------------------------------- */}

                                        <div>

                                            <label
                                                htmlFor="lastName"
                                                className="mb-2 block text-sm font-medium text-gray-700"
                                            >
                                                Last Name
                                            </label>

                                            <input
                                                id="lastName"
                                                name="lastName"
                                                type="text"
                                                value={formData.lastName}
                                                onChange={handleChange}
                                                disabled={!isEditing}
                                                required
                                                maxLength={50}
                                                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-gray-50 disabled:text-gray-500"
                                            />

                                        </div>


                                        {/* ------------------------------------
                                            EMAIL ADDRESS
                                        ------------------------------------- */}

                                        {/* The email is displayed but cannot
                                            be changed through this form.

                                            Notice that this input does not have
                                            a name or onChange handler because
                                            it is not part of the editable form.
                                        */}
                                        <div>

                                            <label
                                                htmlFor="email"
                                                className="mb-2 block text-sm font-medium text-gray-700"
                                            >
                                                Email Address
                                            </label>

                                            <input
                                                id="email"
                                                type="email"
                                                value={profile.email || ""}
                                                disabled
                                                className="w-full rounded-lg border border-gray-300 bg-gray-50 px-4 py-3 text-gray-500"
                                            />

                                            <p className="mt-1 text-xs text-gray-400">
                                                Email address cannot be changed here.
                                            </p>

                                        </div>


                                        {/* ------------------------------------
                                            PHONE NUMBER
                                        ------------------------------------- */}

                                        <div>

                                            <label
                                                htmlFor="phone"
                                                className="mb-2 block text-sm font-medium text-gray-700"
                                            >
                                                Phone Number
                                            </label>

                                            <input
                                                id="phone"
                                                name="phone"
                                                type="tel"
                                                value={formData.phone}
                                                onChange={handleChange}
                                                disabled={!isEditing}
                                                required
                                                placeholder="Enter your phone number"
                                                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-gray-50 disabled:text-gray-500"
                                            />

                                        </div>

                                    </div>
                                </section>


                                {/* ============================================
                                    ADDRESS INFORMATION SECTION
                                ============================================ */}

                                {/* mt-10 = space above this section.
                                    border-t = top border.
                                    border-gray-200 = light grey border.
                                    pt-8 = space inside the section above
                                           its heading.
                                */}
                                <section className="mt-10 border-t border-gray-200 pt-8">

                                    <h3 className="mb-5 text-lg font-semibold text-gray-900">
                                        Address Information
                                    </h3>


                                    {/* One column on small screens.
                                        Two columns on larger screens.
                                        gap-5 creates space between fields.
                                    */}
                                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">


                                        {/* ------------------------------------
                                            STREET ADDRESS
                                        ------------------------------------- */}

                                        {/* sm:col-span-2 means this field
                                            occupies both grid columns on
                                            larger screens.
                                        */}
                                        <div className="sm:col-span-2">

                                            <label
                                                htmlFor="street"
                                                className="mb-2 block text-sm font-medium text-gray-700"
                                            >
                                                Street Address
                                            </label>

                                            <input
                                                id="street"
                                                name="street"
                                                type="text"
                                                value={formData.address.street}
                                                onChange={handleAddressChange}
                                                disabled={!isEditing}
                                                maxLength={100}
                                                placeholder="Street address"
                                                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-gray-50 disabled:text-gray-500"
                                            />

                                        </div>


                                        {/* ------------------------------------
                                            CITY
                                        ------------------------------------- */}

                                        <div>

                                            <label
                                                htmlFor="city"
                                                className="mb-2 block text-sm font-medium text-gray-700"
                                            >
                                                City
                                            </label>

                                            <input
                                                id="city"
                                                name="city"
                                                type="text"
                                                value={formData.address.city}
                                                onChange={handleAddressChange}
                                                disabled={!isEditing}
                                                maxLength={100}
                                                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-gray-50 disabled:text-gray-500"
                                            />

                                        </div>


                                        {/* ------------------------------------
                                            STATE OR PROVINCE
                                        ------------------------------------- */}

                                        <div>

                                            <label
                                                htmlFor="state"
                                                className="mb-2 block text-sm font-medium text-gray-700"
                                            >
                                                State / Province
                                            </label>

                                            <input
                                                id="state"
                                                name="state"
                                                type="text"
                                                value={formData.address.state}
                                                onChange={handleAddressChange}
                                                disabled={!isEditing}
                                                maxLength={100}
                                                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-gray-50 disabled:text-gray-500"
                                            />

                                        </div>


                                        {/* ------------------------------------
                                            COUNTRY
                                        ------------------------------------- */}

                                        <div>

                                            <label
                                                htmlFor="country"
                                                className="mb-2 block text-sm font-medium text-gray-700"
                                            >
                                                Country
                                            </label>

                                            <input
                                                id="country"
                                                name="country"
                                                type="text"
                                                value={formData.address.country}
                                                onChange={handleAddressChange}
                                                disabled={!isEditing}
                                                maxLength={100}
                                                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-gray-50 disabled:text-gray-500"
                                            />

                                        </div>


                                        {/* ------------------------------------
                                            POSTAL CODE
                                        ------------------------------------- */}

                                        <div>

                                            <label
                                                htmlFor="postalCode"
                                                className="mb-2 block text-sm font-medium text-gray-700"
                                            >
                                                Postal Code
                                            </label>

                                            <input
                                                id="postalCode"
                                                name="postalCode"
                                                type="text"
                                                value={formData.address.postalCode}
                                                onChange={handleAddressChange}
                                                disabled={!isEditing}
                                                maxLength={100}
                                                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-gray-50 disabled:text-gray-500"
                                            />

                                        </div>

                                    </div>
                                </section>


                                {/* ============================================
                                    ACCOUNT INFORMATION SECTION
                                ============================================ */}

                                <section className="mt-10 border-t border-gray-200 pt-8">

                                    <h3 className="mb-5 text-lg font-semibold text-gray-900">
                                        Account Information
                                    </h3>


                                    {/* Display verification information
                                        using a responsive two-column grid.
                                    */}
                                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">


                                        {/* ------------------------------------
                                            EMAIL VERIFICATION STATUS
                                        ------------------------------------- */}

                                        <div className="rounded-lg bg-gray-50 p-4">

                                            <p className="text-sm text-gray-500">
                                                Email Verification
                                            </p>

                                            <p className="mt-2 font-medium">

                                                {/* Ternary condition:

                                                    If isEmailVerified is true,
                                                    display "Verified" in green.

                                                    Otherwise, display
                                                    "Not Verified" in red.
                                                */}
                                                {profile.isEmailVerified ? (
                                                    <span className="text-green-600">
                                                        Verified
                                                    </span>
                                                ) : (
                                                    <span className="text-red-600">
                                                        Not Verified
                                                    </span>
                                                )}

                                            </p>

                                        </div>


                                        {/* ------------------------------------
                                            PHONE VERIFICATION STATUS
                                        ------------------------------------- */}

                                        <div className="rounded-lg bg-gray-50 p-4">

                                            <p className="text-sm text-gray-500">
                                                Phone Verification
                                            </p>

                                            <p className="mt-2 font-medium">

                                                {/* Use the same conditional
                                                    display for phone verification.
                                                */}
                                                {profile.isPhoneVerified ? (
                                                    <span className="text-green-600">
                                                        Verified
                                                    </span>
                                                ) : (
                                                    <span className="text-gray-500">
                                                        Not Verified
                                                    </span>
                                                )}

                                            </p>

                                        </div>

                                    </div>
                                </section>


                                {/* ============================================
                                    FORM ACTION BUTTONS
                                ============================================ */}

                                {/* mt-10 = space above the buttons.
                                    flex = use Flexbox.
                                    flex-wrap = allow buttons to wrap if needed.
                                    justify-end = move buttons to the right.
                                    gap-3 = space between buttons.
                                    border-t = top border.
                                    pt-6 = padding above buttons.
                                */}
                                <div className="mt-10 flex flex-wrap justify-end gap-3 border-t border-gray-200 pt-6">


                                    {/* ----------------------------------------
                                        CONDITIONAL BUTTON DISPLAY
                                    ----------------------------------------- */}

                                    {/* If the user is NOT editing:
                                        show the Edit Profile button.

                                        If the user IS editing:
                                        show Cancel and Save Changes buttons.
                                    */}
                                    {!isEditing ? (

                                        // EDIT PROFILE BUTTON

                                        <button
                                            // type="button" prevents this button
                                            // from submitting the form.
                                            type="button"

                                            // Clicking this button enables editing
                                            // and clears previous messages.
                                            onClick={() => {
                                                setIsEditing(true);
                                                setError("");
                                                setSuccess("");
                                            }}

                                            // Tailwind:
                                            // rounded-lg = rounded corners.
                                            // bg-blue-600 = blue background.
                                            // px-6 py-3 = button padding.
                                            // font-medium = medium font weight.
                                            // text-white = white text.
                                            // transition = smooth visual changes.
                                            // hover:bg-blue-700 = darker blue
                                            // when the mouse moves over it.
                                            className="rounded-lg bg-blue-600 px-6 py-3 font-medium text-white transition hover:bg-blue-700"
                                        >
                                            Edit Profile
                                        </button>

                                    ) : (

                                        // When editing is enabled, show
                                        // both Cancel and Save buttons.
                                        <>

                                            {/* CANCEL BUTTON */}

                                            <button
                                                // type="button" prevents form submission.
                                                type="button"

                                                // Restore the previously saved data.
                                                onClick={handleCancel}

                                                // Disable cancellation while saving.
                                                disabled={saving}

                                                // Tailwind:
                                                // border = visible border.
                                                // border-gray-300 = grey border.
                                                // text-gray-700 = dark grey text.
                                                // hover:bg-gray-100 = light grey hover.
                                                // disabled:cursor-not-allowed =
                                                // show a blocked cursor when disabled.
                                                // disabled:opacity-50 =
                                                // make the disabled button transparent.
                                                className="rounded-lg border border-gray-300 px-6 py-3 font-medium text-gray-700 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50"
                                            >
                                                Cancel
                                            </button>


                                            {/* SAVE CHANGES BUTTON */}

                                            <button
                                                // type="submit" tells the browser
                                                // this button submits the form.
                                                type="submit"

                                                // Prevent another submission
                                                // while the current request is saving.
                                                disabled={saving}

                                                // Same blue button design.
                                                // Disabled classes show when saving.
                                                className="rounded-lg bg-blue-600 px-6 py-3 font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                                            >

                                                {/* Conditional button text:

                                                    saving = true:
                                                    display "Saving...".

                                                    saving = false:
                                                    display "Save Changes".
                                                */}
                                                {saving
                                                    ? "Saving..."
                                                    : "Save Changes"}

                                            </button>

                                        </>
                                    )}

                                </div>

                            </form>
                        </div>
                    </div>

                </div>
            </main>
        </>
    );
}


// Export the component so App.jsx or another route file
// can import and display this page.
export default ProfilePage;