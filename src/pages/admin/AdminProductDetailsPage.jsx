import { useEffect, useState } from "react";

// useEffect:
// Runs code after React renders the component.
// We use it here to request the product details from the backend.
//
// useState:
// Stores information that can change while the page is being used.
// Examples: the product, loading status, editing mode and error messages.

import { Link, useParams } from "react-router-dom";

// Link:
// Navigates between frontend pages without refreshing the entire website.
//
// useParams:
// Reads dynamic values from the current URL.
// Our route is /admin/products/:productId.
// If the URL is /admin/products/MMTP-10025,
// useParams() gives us the value of productId.

import {
    FaArrowLeft,
    FaEdit,
    FaSave,
    FaTimes,
} from "react-icons/fa";

// These are icons from the React Icons library.
//
// FaArrowLeft: Back navigation icon.
// FaEdit: Edit icon.
// FaSave: Save icon.
// FaTimes: Cancel/close icon.
//
// Note: FaSave is imported but is not used anywhere in this component.
// We could remove it to keep the imports clean.

import {
    getAdminProduct,
    adminUpdateProduct,
    adminUpdateProductStatus,
    adminDeleteProduct,
    adminRestoreProduct,
} from "../../api/productApi";

// These functions are imported from our product API service file.
//
// getAdminProduct:
// Gets one product's details for the administrator.
//
// adminUpdateProduct:
// Sends updated product information to the backend.
//
// adminUpdateProductStatus:
// Changes the product's approval status, such as approved or rejected.
//
// adminDeleteProduct:
// Requests deletion of a product.
//
// adminRestoreProduct:
// Requests restoration of a previously deleted product.
//
// Important:
// These functions are defined in productApi.js.
// That file uses our shared Axios instance from api.js.
// api.js adds the configured backend URL and JWT authorization header.

import ProductForm from "../../components/products/ProductForm";

// ProductForm is our reusable product form component.
//
// We already used this component in AddProductPage and EditProductPage.
// Instead of creating another form just for administrators,
// we reuse the same component and pass it the product information.

import ProductStatusBadge from "../../components/products/ProductStatusBadge";

// Displays a coloured label showing the product's current status.
// For example: pending, approved, rejected or suspended.


export default function AdminProductDetailsPage() {

    // Read the productId from the current URL.
    //
    // Example:
    // URL: /admin/products/MMTP-10025
    //
    // productId will contain:
    // "MMTP-10025"
    //
    // This is the product's public/reference ID used by our frontend route.
    // The API function sends this ID to the backend to find the product.

    const { productId } = useParams();


    // --------------------------------------------------
    // REACT STATE
    // --------------------------------------------------

    // Stores the product information received from the backend.
    //
    // null means that we have not loaded a product yet.
    //
    // After the API request succeeds, we store the product object here.
    //
    // Example of information stored:
    // product.title
    // product.pricePerDay
    // product.images
    // product.owner
    // product.approvalStatus

    const [product, setProduct] = useState(null);


    // Controls whether the page is currently loading product information.
    //
    // Initially true because the product has not been fetched yet.
    //
    // While true, we display "Loading product...".
    // After the API request finishes, we change it to false.

    const [loading, setLoading] = useState(true);


    // Controls whether the administrator is currently editing the product.
    //
    // false = display the normal product details.
    // true = display the ProductForm component.
    //
    // This lets us switch between two different views without navigating
    // to another URL.

    const [editing, setEditing] = useState(false);


    // Controls the saving process when the administrator updates a product.
    //
    // true = the update request is being processed.
    // false = the update request is not currently being processed.
    //
    // ProductForm receives this value through its loading prop.

    const [saving, setSaving] = useState(false);


    // Stores an error message if something goes wrong.
    //
    // Examples:
    // - Product could not be loaded.
    // - Product update failed.
    // - Product could not be deleted.
    //
    // An empty string means there is currently no error message.

    const [error, setError] = useState("");


    // Stores a successful action message.
    //
    // Examples:
    // - Product updated successfully.
    // - Product approved successfully.
    // - Product restored successfully.
    //
    // We display this message in the green notification area.

    const [message, setMessage] = useState("");


    // --------------------------------------------------
    // FETCH ONE PRODUCT FROM THE BACKEND
    // --------------------------------------------------

    // This asynchronous function retrieves the selected product.
    //
    // async allows us to use await inside the function.
    //
    // We keep this function separate so we can reuse it:
    // 1. When the page first opens.
    // 2. After deleting a product, to refresh its information.

    const fetchProduct = async () => {

        // Start the loading state.
        // React will re-render the component and show the loading message.

        setLoading(true);

        try {

            // Call the API function from productApi.js.
            //
            // getAdminProduct(productId) sends a GET request
            // to the backend for this particular product.
            //
            // The API response is stored in the response variable.

            const response = await getAdminProduct(productId);


            // The backend response is expected to contain:
            //
            // response.data.product
            //
            // We store that product object in React state.
            // React then updates the displayed product information.

            setProduct(response.data.product);


            // Clear any previous error message because the latest
            // product request has succeeded.

            setError("");

        } catch (err) {

            // If the API request fails, catch receives the error.
            //
            // err.response?.data?.message:
            // Tries to read the error message returned by the backend.
            //
            // The ?. operator is optional chaining.
            // It prevents an error if response or data does not exist.
            //
            // ||:
            // If the backend did not provide a message,
            // display our own fallback message.

            setError(
                err.response?.data?.message ||
                "Unable to load product."
            );

        } finally {

            // finally runs whether the request succeeds or fails.
            //
            // We stop the loading state so the page does not remain
            // stuck displaying "Loading product...".

            setLoading(false);
        }
    };


    // --------------------------------------------------
    // AUTOMATICALLY LOAD THE PRODUCT WHEN THE URL CHANGES
    // --------------------------------------------------

    useEffect(() => {

        // When this component is displayed, fetch the product
        // whose ID is present in the current URL.

        fetchProduct();

        // Dependency array:
        // React runs this effect when productId changes.
        //
        // Example:
        // /admin/products/MMTP-10025
        // changes to
        // /admin/products/MMTP-10026
        //
        // React fetches the newly selected product.

    }, [productId]);


    // --------------------------------------------------
    // UPDATE PRODUCT INFORMATION
    // --------------------------------------------------

    // This function runs when the administrator submits ProductForm.
    //
    // data contains the updated product information collected
    // by the reusable ProductForm component.
    //
    // ProductForm calls this function through its onSubmit prop.

    const handleEdit = async (data) => {

        // Start the saving state.
        // The ProductForm can use this to show that an update is happening.

        setSaving(true);


        // Remove any old error message before attempting a new update.

        setError("");

        try {

            // Send the updated product information to the backend.
            //
            // product._id:
            // MongoDB's internal ID of this product.
            //
            // data:
            // The updated information collected by ProductForm.
            //
            // adminUpdateProduct is defined in productApi.js.

            const response = await adminUpdateProduct(
                product._id,
                data
            );


            // The backend returns the updated product.
            // We replace the old product in React state with the new one.

            setProduct(response.data.product);


            // Leave editing mode.
            // This makes React display the normal product details again.

            setEditing(false);


            // Display the success message returned by the backend.

            setMessage(response.data.message);

        } catch (err) {

            // Try to display validation errors returned by the backend.
            //
            // errors?.join(", "):
            // If the backend sends an array of errors,
            // join combines them into one readable string.
            //
            // Example:
            // ["Invalid price", "Title is required"]
            //
            // becomes:
            // "Invalid price, Title is required"
            //
            // If there is no errors array, use the backend message.
            // If neither exists, use our fallback message.

            setError(
                err.response?.data?.errors?.join(", ") ||
                err.response?.data?.message ||
                "Unable to update product."
            );


            // Pass the error back to ProductForm.
            //
            // ProductForm also has its own error handling.
            // Throwing the error allows the child component to know
            // that the submission failed.
            //
            // Without this throw, the parent would catch the error
            // and the child could mistakenly treat the submission
            // as successful.

            throw err;

        } finally {

            // Stop the saving state whether the update succeeds or fails.

            setSaving(false);
        }
    };


    // --------------------------------------------------
    // CHANGE PRODUCT APPROVAL STATUS
    // --------------------------------------------------

    // This function handles administrator moderation actions.
    //
    // We pass the new status when calling it.
    //
    // Examples:
    // handleStatus("approved")
    // handleStatus("rejected")
    // handleStatus("suspended")

    const handleStatus = async (status) => {

        // Start with an empty reason.
        //
        // Some moderation actions require a reason.
        // We will collect that reason using window.prompt().

        let reason = "";


        // Rejection and suspension require an explanation.
        //
        // If the requested status is rejected or suspended,
        // show a browser prompt asking the administrator for a reason.

        if (status === "rejected" || status === "suspended") {

            reason = window.prompt(
                `Enter reason for ${status}:`
            );


            // Stop if the administrator cancels or enters only spaces.
            //
            // !reason checks whether the value is empty, null or undefined.
            //
            // reason.trim() removes spaces from the beginning and end.
            //
            // !reason.trim() checks whether anything meaningful remains.

            if (!reason || !reason.trim()) return;
        }


        // Ask for final confirmation before changing the product status.
        //
        // window.confirm() displays a browser confirmation box.
        //
        // It returns:
        // true = administrator confirms.
        // false = administrator cancels.

        if (
            !window.confirm(
                `Change product status to ${status}?`
            )
        ) {
            return;
        }


        try {

            // Send the status update request to the backend.
            //
            // First argument:
            // product._id identifies which product to update.
            //
            // Second argument:
            // An object containing the new status and reason.
            //
            // Example:
            // {
            //     status: "rejected",
            //     reason: "Product information is incomplete"
            // }

            const response = await adminUpdateProductStatus(
                product._id,
                {
                    status,
                    reason,
                }
            );


            // Replace the old product with the updated product
            // returned by the backend.

            setProduct(response.data.product);


            // Display the backend's success message.

            setMessage(response.data.message);


            // Clear any old error message after a successful action.

            setError("");

        } catch (err) {

            // If the status update fails, display the backend error
            // or our fallback message.

            setError(
                err.response?.data?.message ||
                "Unable to change status."
            );
        }
    };


    // --------------------------------------------------
    // DELETE PRODUCT
    // --------------------------------------------------

    // This function is called when the administrator clicks
    // the Delete product button.

    const handleDelete = async () => {

        // Ask the administrator to provide a deletion reason.

        const reason = window.prompt(
            "Enter reason for deleting this product:"
        );


        // window.prompt() returns null when the user presses Cancel.
        //
        // If the administrator cancels, stop the function.
        //
        // Notice that an empty string is not stopped here.
        // We will discuss this behaviour in the technical review.

        if (reason === null) return;


        // Ask for another confirmation before deleting.

        if (!window.confirm("Delete this product?")) return;


        try {

            // Send the delete request to the backend.
            //
            // product._id identifies the product.
            //
            // { reason } is shorthand for:
            // { reason: reason }
            //
            // We send the reason so the backend can record
            // why the administrator deleted the product.

            const response = await adminDeleteProduct(
                product._id,
                { reason }
            );


            // Display the success message returned by the backend.

            setMessage(response.data.message);


            // Fetch the product again after deletion.
            //
            // This is useful if the backend uses soft deletion.
            // The product may still exist in MongoDB, but isDeleted
            // will now be true.
            //
            // The refreshed product can display the deleted warning
            // and the Restore product button.

            await fetchProduct();

        } catch (err) {

            // Display an error if the delete request fails.

            setError(
                err.response?.data?.message ||
                "Unable to delete product."
            );
        }
    };


    // --------------------------------------------------
    // RESTORE DELETED PRODUCT
    // --------------------------------------------------

    // This function allows the administrator to restore a product
    // that was previously deleted.

    const handleRestore = async () => {

        // Confirm the restore action before sending the request.

        if (!window.confirm("Restore this product?")) return;


        try {

            // Send a restore request to the backend.
            //
            // product._id identifies which deleted product
            // should be restored.

            const response = await adminRestoreProduct(
                product._id
            );


            // Store the restored product returned by the backend.
            //
            // For example, isDeleted may now be false.

            setProduct(response.data.product);


            // Display the success message.

            setMessage(response.data.message);

        } catch (err) {

            // Display an error if restoration fails.

            setError(
                err.response?.data?.message ||
                "Unable to restore product."
            );
        }
    };


    // --------------------------------------------------
    // LOADING SCREEN
    // --------------------------------------------------

    // This is an early return.
    //
    // If loading is true, React displays this small loading screen
    // instead of displaying the complete product details page.
    //
    // After loading becomes false, React continues to the next conditions.

    if (loading) {
        return (
            <div className="text-center py-16">
                Loading product...
            </div>
        );
    }


    // --------------------------------------------------
    // PRODUCT NOT FOUND / FAILED TO LOAD
    // --------------------------------------------------

    // If product is still null, there is no product object to display.
    //
    // This can happen if:
    // - The product ID does not exist.
    // - The backend cannot find the product.
    // - The API request failed.
    //
    // We display the error message if one exists.
    // Otherwise, we display "Product not found.".

    if (!product) {
        return (
            <div className="p-6">
                {error || "Product not found."}
            </div>
        );
    }


    // --------------------------------------------------
    // MAIN ADMIN PRODUCT DETAILS PAGE
    // --------------------------------------------------

    // If we reach this return:
    // - The page is not loading.
    // - A product object exists.
    //
    // We can now safely display the product details and admin controls.

    return (
        <div>

            {/* Back navigation:
                Link takes the administrator back to the all-products page.
                It does not reload the entire React application. */}

            <Link
                to="/admin/products"
                className="inline-flex items-center gap-2 text-accent mb-6"
            >
                <FaArrowLeft />
                Back to products
            </Link>


            {/* Success notification:
                Only displayed when message contains something.
                The && operator means the right side is rendered
                only when message is truthy. */}

            {message && (
                <div className="bg-green-50 border border-green-200 text-green-700 p-4 rounded-xl mb-4">
                    {message}
                </div>
            )}


            {/* Error notification:
                Only displayed when error contains something. */}

            {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl mb-4">
                    {error}
                </div>
            )}


            {/* Conditional rendering:
                editing === true:
                    Show the product editing form.
                
                editing === false:
                    Show the normal product details and admin controls.
                
                The ? and : symbols form the JavaScript ternary operator. */}

            {editing ? (

                // ==========================================
                // EDITING VIEW
                // ==========================================

                <div className="border border-border rounded-2xl p-5 sm:p-8">

                    <div className="flex justify-between items-center mb-6">

                        <h1 className="text-2xl font-bold">
                            Edit product
                        </h1>


                        {/* Cancel button:
                            Clicking it changes editing to false.
                            React then returns to the normal details view.
                            
                            The arrow function ensures setEditing(false)
                            runs only when the button is clicked. */}

                        <button
                            onClick={() => setEditing(false)}
                            className="flex items-center gap-2 border border-border px-4 py-2 rounded-xl"
                        >
                            <FaTimes />
                            Cancel
                        </button>

                    </div>


                    {/* Reuse the ProductForm component.
                        
                        initialData:
                            Sends the current product information into the form.
                            ProductForm uses it to fill the input fields.
                        
                        onSubmit:
                            Gives ProductForm the handleEdit function.
                            When the form is submitted, handleEdit receives
                            the updated form data.
                        
                        submitLabel:
                            Changes the text displayed on the submit button.
                        
                        loading:
                            Sends the saving state to ProductForm.
                            
                        Important:
                            This original usage does not pass uploadImages.
                            We need to check this if administrators should
                            be allowed to upload new product images. */}

                    <ProductForm
                        initialData={product}
                        onSubmit={handleEdit}
                        submitLabel="Save admin changes"
                        loading={saving}
                    />

                </div>

            ) : (

                // ==========================================
                // NORMAL PRODUCT DETAILS VIEW
                // ==========================================

                <div className="border border-border rounded-2xl p-5 sm:p-8">

                    {/* Product heading and status */}

                    <div className="flex flex-wrap justify-between gap-4 items-center">

                        <div>

                            {/* Display the product's title from MongoDB data. */}

                            <h1 className="text-2xl font-bold">
                                {product.title}
                            </h1>


                            {/* Display the product's reference ID.
                                This is useful when identifying a product
                                during administration. */}

                            <p className="text-muted mt-2">
                                {product.productId}
                            </p>

                        </div>


                        {/* Reusable status badge.
                            We pass the product's approvalStatus as a prop.
                            ProductStatusBadge decides which colour to display. */}

                        <ProductStatusBadge
                            status={product.approvalStatus}
                        />

                    </div>


                    {/* Deleted product warning:
                        Only appears when isDeleted is true.
                        This is useful because soft-deleted products
                        can still be viewed by administrators. */}

                    {product.isDeleted && (
                        <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl mt-5">
                            This product has been deleted.
                        </div>
                    )}


                    {/* Main content layout:
                        On small screens, use one column.
                        On large screens, use two columns:
                        left = images
                        right = product information. */}

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-8">

                        {/* LEFT COLUMN: PRODUCT IMAGES */}

                        <div>

                            {/* Main product image.
                                
                                product.images?.[0]:
                                    Gets the first image if the images array exists.
                                
                                ||:
                                    If there is no first image, use the default image.
                                
                                alt:
                                    Provides alternative text for accessibility
                                    and when the image cannot be displayed. */}

                            <img
                                src={
                                    product.images?.[0] ||
                                    "/images/default-product.png"
                                }
                                alt={product.title}
                                className="w-full h-96 object-contain bg-gray-50 rounded-xl border border-border"
                            />


                            {/* Additional product images:
                                Only display the thumbnail section if there
                                is more than one image.
                                
                                slice(1):
                                    Creates a new array starting from index 1.
                                    This skips the first image because it is
                                    already displayed as the main image.
                                
                                map():
                                    Creates one thumbnail element for each
                                    remaining image.
                                
                                index:
                                    The position of the current image.
                                
                                key:
                                    Helps React identify each rendered item. */}

                            {product.images?.length > 1 && (
                                <div className="grid grid-cols-3 gap-3 mt-4">

                                    {product.images.slice(1).map((image, index) => (
                                        <img
                                            key={`${image}-${index}`}
                                            src={image}
                                            alt={`Product ${index + 2}`}
                                            className="w-full h-24 object-cover rounded-xl"
                                        />
                                    ))}

                                </div>
                            )}

                        </div>


                        {/* RIGHT COLUMN: PRODUCT INFORMATION */}

                        <div className="space-y-5">

                            {/* PRODUCT DESCRIPTION */}

                            <div>

                                <h2 className="font-semibold">
                                    Product description
                                </h2>

                                {/* whitespace-pre-wrap:
                                    Preserves line breaks and repeated spaces
                                    from the product description.
                                    
                                    For example, if the description contains:
                                    "First line
                                     Second line"
                                    
                                    the browser displays it on two lines. */}

                                <p className="text-muted mt-2 whitespace-pre-wrap">
                                    {product.description}
                                </p>

                            </div>


                            {/* PRODUCT PRICING */}

                            <div className="grid grid-cols-2 gap-4">

                                {/* DAILY PRICE */}

                                <div className="p-4 bg-background rounded-xl">

                                    <p className="text-muted text-sm">
                                        Daily price
                                    </p>

                                    {/* Number():
                                        Converts the value into a JavaScript number.
                                        
                                        toLocaleString():
                                        Formats the number using the browser's locale.
                                        For example, 25000 may display as 25,000.
                                        
                                        Rs.:
                                        Displays the Sri Lankan Rupee label. */}

                                    <p className="font-semibold mt-1">
                                        Rs. {Number(product.pricePerDay).toLocaleString()}
                                    </p>

                                </div>


                                {/* REFUNDABLE DEPOSIT */}

                                <div className="p-4 bg-background rounded-xl">

                                    <p className="text-muted text-sm">
                                        Deposit
                                    </p>

                                    {/* product.deposit || 0:
                                        If deposit is missing, null or zero,
                                        use 0 as the fallback.
                                        
                                        Number() converts the value into a number.
                                        toLocaleString() formats it for display. */}

                                    <p className="font-semibold mt-1">
                                        Rs. {Number(product.deposit || 0).toLocaleString()}
                                    </p>

                                </div>

                            </div>


                            {/* PRODUCT OWNER INFORMATION */}

                            <div>

                                <h2 className="font-semibold">
                                    Owner information
                                </h2>

                                <div className="p-4 bg-background rounded-xl mt-2">

                                    {/* owner is a nested object inside product.
                                        
                                        owner?.firstName:
                                        Reads firstName only if owner exists.
                                        
                                        The {" "} expression adds a space between
                                        the first name and last name. */}

                                    <p>
                                        {product.owner?.firstName}{" "}
                                        {product.owner?.lastName}
                                    </p>


                                    {/* Display the owner's email address. */}

                                    <p className="text-muted text-sm mt-1">
                                        {product.owner?.email}
                                    </p>


                                    {/* Display the phone number.
                                        If there is no phone number, display
                                        "No phone" instead. */}

                                    <p className="text-muted text-sm mt-1">
                                        {product.owner?.phone || "No phone"}
                                    </p>


                                    {/* Display the account's role.
                                        For example: lender. */}

                                    <p className="text-sm mt-2">
                                        Role: {product.owner?.role}
                                    </p>


                                    {/* Display the owner's account status.
                                        
                                        If isBlocked is true:
                                            Show "Blocked".
                                        
                                        Otherwise:
                                            Show "Active".
                                        
                                        This is a ternary operator. */}

                                    <p className="text-sm mt-1">
                                        Account: {product.owner?.isBlocked
                                            ? "Blocked"
                                            : "Active"}
                                    </p>

                                </div>

                            </div>


                            {/* PENDING PRODUCT CHANGES */}

                            {/* Some lenders may submit changes to an existing
                                product that require administrator review.
                                
                                pendingChanges contains the proposed information.
                                If it exists, display it in this highlighted section. */}

                            {product.pendingChanges && (
                                <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl">

                                    <h2 className="font-semibold">
                                        Pending update
                                    </h2>


                                    {/* JSON.stringify():
                                        Converts a JavaScript object into text.
                                        
                                        First argument:
                                            The object to convert.
                                        
                                        Second argument:
                                            null means we are not using a custom replacer.
                                        
                                        Third argument:
                                            2 means use two spaces for indentation.
                                        
                                        This is useful for displaying nested data
                                        in a readable format.
                                        
                                        pre:
                                            Preserves the formatting and line breaks. */}

                                    <pre className="text-sm mt-3 overflow-x-auto whitespace-pre-wrap">
                                        {JSON.stringify(
                                            product.pendingChanges,
                                            null,
                                            2
                                        )}
                                    </pre>

                                </div>
                            )}

                        </div>

                    </div>


                    {/* ==========================================
                        MODERATION HISTORY
                    ========================================== */}

                    {/* This section displays previous administrator actions.
                        It helps administrators understand what happened
                        to the product in the past. */}

                    <section className="mt-10">

                        <h2 className="text-xl font-semibold">
                            Moderation history
                        </h2>


                        {/* Check whether moderationHistory exists
                            and contains at least one item.
                            
                            ?.length safely checks the array length.
                            
                            If the array has entries, show the history.
                            Otherwise, show the empty-state message. */}

                        {product.moderationHistory?.length ? (

                            <div className="space-y-3 mt-4">

                                {/* slice():
                                    Makes a copy of the history array.
                                    It does not modify the original array.
                                
                                    reverse():
                                    Reverses the copied array.
                                    This displays the latest history entry first.
                                
                                    map():
                                    Creates a UI card for every history entry. */}

                                {product.moderationHistory
                                    .slice()
                                    .reverse()
                                    .map((history, index) => (

                                        <div
                                            key={index}
                                            className="border border-border p-4 rounded-xl"
                                        >

                                            {/* The action recorded in history.
                                                Example: approved, rejected or deleted. */}

                                            <p className="font-medium">
                                                {history.action}
                                            </p>


                                            {/* Additional explanation recorded
                                                by the backend. */}

                                            <p className="text-sm text-muted mt-1">
                                                {history.note}
                                            </p>


                                            {/* Display the rejection reason
                                                only if one was recorded. */}

                                            {history.rejectionReason && (
                                                <p className="text-sm text-red-700 mt-2">
                                                    Reason: {history.rejectionReason}
                                                </p>
                                            )}


                                            {/* If this history entry contains changes,
                                                provide a collapsible section.
                                                
                                                details:
                                                    Native HTML element that can open
                                                    and close its content.
                                                
                                                summary:
                                                    The clickable heading of that section.
                                                
                                                This lets the administrator inspect
                                                recorded changes without displaying
                                                all the information immediately. */}

                                            {history.changes && (
                                                <details className="mt-3">

                                                    <summary className="cursor-pointer text-sm text-accent">
                                                        View recorded changes
                                                    </summary>


                                                    {/* Display the changes as formatted JSON. */}

                                                    <pre className="text-xs mt-2 whitespace-pre-wrap overflow-x-auto">
                                                        {JSON.stringify(
                                                            history.changes,
                                                            null,
                                                            2
                                                        )}
                                                    </pre>

                                                </details>
                                            )}


                                            {/* Display the date and time of this action.
                                                
                                                history.at:
                                                    The date/time saved by the backend.
                                                
                                                new Date():
                                                    Converts the saved value into a Date object.
                                                
                                                toLocaleString():
                                                    Formats the date and time for display.
                                                
                                                The ternary operator prevents displaying
                                                an invalid or missing date. */}

                                            <p className="text-xs text-muted mt-2">
                                                {history.at
                                                    ? new Date(history.at).toLocaleString()
                                                    : ""}
                                            </p>

                                        </div>
                                    ))}

                            </div>

                        ) : (

                            // Display this message if there is no moderation history.

                            <p className="text-muted mt-3">
                                No moderation history available.
                            </p>

                        )}

                    </section>


                    {/* ==========================================
                        ADMINISTRATOR ACTIONS
                    ========================================== */}

                    {/* This section contains the buttons that allow
                        the administrator to manage this product. */}

                    <section className="mt-10 border-t border-border pt-6">

                        <h2 className="text-lg font-semibold">
                            Administrator actions
                        </h2>


                        {/* flex and flex-wrap place buttons next to each other.
                            If the screen becomes too narrow, buttons move
                            onto another line instead of overflowing. */}

                        <div className="flex flex-wrap gap-3 mt-4">


                            {/* DIRECT EDIT BUTTON */}

                            {/* Only show this button if the product
                                has not been deleted.
                                
                                Deleted products cannot be edited through
                                this particular interface. */}

                            {!product.isDeleted && (
                                <button
                                    onClick={() => setEditing(true)}
                                    className="flex items-center gap-2 px-4 py-3 bg-accent text-white rounded-xl"
                                >
                                    <FaEdit />
                                    Direct edit
                                </button>
                            )}


                            {/* APPROVE / REAPPROVE BUTTON */}

                            {/* Show this button only when:
                                1. The product is not deleted.
                                2. Its current status is not pending.
                                3. Its current status is not already approved.
                                
                                This prevents displaying an unnecessary
                                approval button for an already approved product.
                                
                                Clicking it calls handleStatus("approved"). */}

                            {!product.isDeleted &&
                                product.approvalStatus !== "pending" &&
                                product.approvalStatus !== "approved" && (
                                    <button
                                        onClick={() => handleStatus("approved")}
                                        className="px-4 py-3 bg-green-600 text-white rounded-xl"
                                    >
                                        Approve / Reapprove
                                    </button>
                            )}


                            {/* SUSPEND BUTTON */}

                            {/* Display only when:
                                1. The product is not deleted.
                                2. The product is not already suspended.
                                
                                Clicking it calls handleStatus("suspended").
                                The function asks the administrator for a reason. */}

                            {!product.isDeleted &&
                                product.approvalStatus !== "suspended" && (
                                    <button
                                        onClick={() => handleStatus("suspended")}
                                        className="px-4 py-3 bg-gray-700 text-white rounded-xl"
                                    >
                                        Suspend
                                    </button>
                            )}


                            {/* REJECT BUTTON */}

                            {/* Display only when:
                                1. The product is not deleted.
                                2. The product is not already rejected.
                                3. The product is not currently pending.
                                
                                Clicking it calls handleStatus("rejected").
                                The administrator must enter a rejection reason. */}

                            {!product.isDeleted &&
                                product.approvalStatus !== "rejected" &&
                                product.approvalStatus !== "pending" && (
                                    <button
                                        onClick={() => handleStatus("rejected")}
                                        className="px-4 py-3 bg-red-600 text-white rounded-xl"
                                    >
                                        Reject
                                    </button>
                            )}


                            {/* RESTORE OR DELETE BUTTON */}

                            {/* Another ternary condition:
                                
                                If isDeleted is true:
                                    Display Restore product.
                                
                                Otherwise:
                                    Display Delete product.
                                
                                This means the administrator sees the
                                appropriate action for the product's state. */}

                            {product.isDeleted ? (

                                <button
                                    onClick={handleRestore}
                                    className="px-4 py-3 bg-green-600 text-white rounded-xl"
                                >
                                    Restore product
                                </button>

                            ) : (

                                <button
                                    onClick={handleDelete}
                                    className="px-4 py-3 border border-red-300 text-red-700 rounded-xl"
                                >
                                    Delete product
                                </button>

                            )}

                        </div>

                    </section>

                </div>

            )}

        </div>
    );
}