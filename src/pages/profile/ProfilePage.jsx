import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import Navbar from "../../components/layout/Navbar";
import api from "../../api/api";
import { useAuth } from "../../context/AuthContext";

// Profile page for viewing and updating the logged-in user's information.
function ProfilePage() {
    // Get the logged-in user and the function to update authentication context.
    const { user, updateUser } = useAuth();

    // Store the profile information retrieved from the backend.
    const [profile, setProfile] = useState(null);

    // Store the editable profile form information.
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

    // Track whether the profile is currently loading.
    const [loading, setLoading] = useState(true);

    // Track whether the form is currently being submitted.
    const [saving, setSaving] = useState(false);

    // Store error messages.
    const [error, setError] = useState("");

    // Store successful update messages.
    const [success, setSuccess] = useState("");

    // Track whether the user is currently editing the profile.
    const [isEditing, setIsEditing] = useState(false);

    // Fetch the logged-in user's profile when the page loads.
    useEffect(() => {
        const fetchProfile = async () => {
            try {
                setLoading(true);
                setError("");

                // Request the current user's profile from the backend.
                const response = await api.get("/users/profile");

                // Support common response structures returned by the API.
                const profileData =
                    response.data.profile ||
                    response.data.user ||
                    response.data;

                // Save the retrieved profile.
                setProfile(profileData);

                // Populate the form with the current profile information.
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

                // Update the authentication context with the latest user data.
                updateUser(profileData);
            } catch (err) {
                // Display the backend error if available.
                setError(
                    err.response?.data?.message ||
                    "Failed to load your profile. Please try again."
                );
            } finally {
                // Stop the loading state after the request finishes.
                setLoading(false);
            }
        };

        fetchProfile();
    }, []);

    // Handle changes to normal form fields.
    const handleChange = (e) => {
        const { name, value } = e.target;

        // Update the corresponding field in the form.
        setFormData((previousData) => ({
            ...previousData,
            [name]: value
        }));

        // Clear previous messages when the user edits something.
        setError("");
        setSuccess("");
    };

    // Handle changes to address fields.
    const handleAddressChange = (e) => {
        const { name, value } = e.target;

        // Update only the selected address field.
        setFormData((previousData) => ({
            ...previousData,
            address: {
                ...previousData.address,
                [name]: value
            }
        }));

        // Clear previous messages when the user edits something.
        setError("");
        setSuccess("");
    };

    // Submit the updated profile information to the backend.
    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            setSaving(true);
            setError("");
            setSuccess("");

            // Send the updated profile information to the backend.
            const response = await api.put("/users/profile", formData);

            // Support common response structures returned by the API.
            const updatedProfile =
                response.data.profile ||
                response.data.user ||
                response.data;

            // Update the displayed profile information.
            setProfile(updatedProfile);

            // Update the form with the saved information.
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

            // Update the global authentication context.
            updateUser(updatedProfile);

            // Exit editing mode after successful submission.
            setIsEditing(false);

            // Display a success message.
            setSuccess(
                response.data.message || "Profile updated successfully!"
            );
        } catch (err) {
            // Display the backend validation or error message.
            setError(
                err.response?.data?.message ||
                "Failed to update your profile. Please try again."
            );
        } finally {
            // Stop the submitting state after the request finishes.
            setSaving(false);
        }
    };

    // Cancel editing and restore the previously saved information.
    const handleCancel = () => {
        if (!profile) return;

        // Restore the form using the saved profile information.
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

        // Exit editing mode.
        setIsEditing(false);

        // Clear previous messages.
        setError("");
        setSuccess("");
    };

    // Display a loading screen while retrieving the profile.
    if (loading) {
        return (
            <>
                <Navbar />

                <main className="min-h-screen px-4 py-12">
                    <div className="mx-auto max-w-5xl text-center">
                        <p className="text-gray-500">
                            Loading your profile...
                        </p>
                    </div>
                </main>
            </>
        );
    }

    // Display an error if the profile could not be retrieved.
    if (!profile) {
        return (
            <>
                <Navbar />

                <main className="min-h-screen px-4 py-12">
                    <div className="mx-auto max-w-5xl">
                        <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-red-700">
                            {error || "Unable to load your profile."}
                        </div>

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

    // Main profile page.
    return (
        <>
            {/* Display the existing shared navigation bar. */}
            <Navbar />

            <main className="min-h-screen px-4 py-8 sm:py-12">
                <div className="mx-auto max-w-5xl">

                    {/* Profile page heading. */}
                    <div className="mb-8">
                        <h1 className="text-3xl font-bold text-gray-900">
                            My Profile
                        </h1>

                        <p className="mt-2 text-gray-500">
                            View and manage your personal information.
                        </p>
                    </div>

                    {/* Main profile card. */}
                    <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">

                        {/* Profile header section. */}
                        <div className="border-b border-gray-200 bg-gray-50 p-6 sm:p-8">
                            <div className="flex flex-col items-center gap-5 sm:flex-row">

                                {/* Display the current profile picture. */}
                                <img
                                    src={
                                        profile.image ||
                                        "/images/default-profile.png"
                                    }
                                    alt="Profile"
                                    className="h-24 w-24 rounded-full border-4 border-white object-cover shadow-sm"
                                />

                                {/* Display the user's basic information. */}
                                <div className="text-center sm:text-left">
                                    <h2 className="text-2xl font-semibold text-gray-900">
                                        {profile.firstName} {profile.lastName}
                                    </h2>

                                    <p className="mt-1 text-gray-500">
                                        {profile.email}
                                    </p>

                                    {/* Display the user's account role. */}
                                    <span className="mt-3 inline-block rounded-full bg-blue-100 px-3 py-1 text-sm font-medium capitalize text-blue-700">
                                        {profile.role}
                                    </span>
                                </div>

                            </div>
                        </div>

                        {/* Profile form section. */}
                        <div className="p-6 sm:p-8">

                            {/* Display error messages. */}
                            {error && (
                                <div className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                                    {error}
                                </div>
                            )}

                            {/* Display success messages. */}
                            {success && (
                                <div className="mb-6 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
                                    {success}
                                </div>
                            )}

                            {/* Profile information form. */}
                            <form onSubmit={handleSubmit}>

                                {/* Personal information section. */}
                                <section>
                                    <h3 className="mb-5 text-lg font-semibold text-gray-900">
                                        Personal Information
                                    </h3>

                                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

                                        {/* First name field. */}
                                        <div>
                                            <label
                                                htmlFor="firstName"
                                                className="mb-2 block text-sm font-medium text-gray-700"
                                            >
                                                First Name
                                            </label>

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

                                        {/* Last name field. */}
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

                                        {/* Email field - cannot be changed here. */}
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

                                        {/* Phone number field. */}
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

                                {/* Address section. */}
                                <section className="mt-10 border-t border-gray-200 pt-8">
                                    <h3 className="mb-5 text-lg font-semibold text-gray-900">
                                        Address Information
                                    </h3>

                                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

                                        {/* Street address. */}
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

                                        {/* City. */}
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

                                        {/* State or province. */}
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

                                        {/* Country. */}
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

                                        {/* Postal code. */}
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

                                {/* Account information section. */}
                                <section className="mt-10 border-t border-gray-200 pt-8">
                                    <h3 className="mb-5 text-lg font-semibold text-gray-900">
                                        Account Information
                                    </h3>

                                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

                                        {/* Email verification status. */}
                                        <div className="rounded-lg bg-gray-50 p-4">
                                            <p className="text-sm text-gray-500">
                                                Email Verification
                                            </p>

                                            <p className="mt-2 font-medium">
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

                                        {/* Phone verification status. */}
                                        <div className="rounded-lg bg-gray-50 p-4">
                                            <p className="text-sm text-gray-500">
                                                Phone Verification
                                            </p>

                                            <p className="mt-2 font-medium">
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

                                {/* Form action buttons. */}
                                <div className="mt-10 flex flex-wrap justify-end gap-3 border-t border-gray-200 pt-6">

                                    {!isEditing ? (
                                        // Display the Edit Profile button.
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setIsEditing(true);
                                                setError("");
                                                setSuccess("");
                                            }}
                                            className="rounded-lg bg-blue-600 px-6 py-3 font-medium text-white transition hover:bg-blue-700"
                                        >
                                            Edit Profile
                                        </button>
                                    ) : (
                                        <>
                                            {/* Cancel editing and restore saved information. */}
                                            <button
                                                type="button"
                                                onClick={handleCancel}
                                                disabled={saving}
                                                className="rounded-lg border border-gray-300 px-6 py-3 font-medium text-gray-700 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50"
                                            >
                                                Cancel
                                            </button>

                                            {/* Submit the updated profile. */}
                                            <button
                                                type="submit"
                                                disabled={saving}
                                                className="rounded-lg bg-blue-600 px-6 py-3 font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                                            >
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

export default ProfilePage;