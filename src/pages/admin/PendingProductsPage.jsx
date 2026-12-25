// Import useEffect and useState from React.
//
// useState:
// Allows this component to store information that can change.
//
// We use it for:
// - The pending products list.
// - Loading status.
// - Which product is currently being processed.
// - Error messages.
// - Success messages.
//
// useEffect:
// Allows us to perform an action after the component renders.
//
// We use it to automatically retrieve pending products
// when the administrator opens this page.
import { useEffect, useState } from "react";

// Import icons from React Icons' Font Awesome collection.
//
// FaCheck = check mark icon, used on the Approve button.
// FaTimes = cross icon, used on the Reject button.
// FaSync = refresh icon, used to retrieve pending products again.
// FaEye = eye icon, currently imported but not used in this file.
import {
    FaCheck,
    FaTimes,
    FaSync,
    FaEye,
} from "react-icons/fa";

// Import the API functions needed for pending product reviews.
//
// getPendingProducts:
// Retrieves products and proposed changes waiting for admin review.
//
// reviewProduct:
// Sends the administrator's approval or rejection decision
// to the backend.
import {
    getPendingProducts,
    reviewProduct,
} from "../../api/productApi";

// Import our reusable product status badge.
//
// This component displays a coloured label for a product's
// approval status, such as pending, approved or rejected.
import ProductStatusBadge from "../../components/products/ProductStatusBadge";

// This is the main React component for the admin's
// Pending Product Reviews page.
//
// It is rendered inside AdminPage.jsx when the administrator
// navigates to the /admin/products/pending route.
export default function PendingProductsPage() {

    // ------------------------------------------------------------
    // 1. REACT STATE: INFORMATION USED BY THIS PAGE
    // ------------------------------------------------------------

    // products:
    // Stores the list of products waiting for administrator review.
    //
    // Initially we use [] because no products have been retrieved yet.
    //
    // setProducts:
    // Updates the products array when the backend returns data.
    const [products, setProducts] = useState([]);

    // loading:
    // Tells us whether the page is currently retrieving pending products.
    //
    // true  = request is in progress.
    // false = request has finished.
    //
    // We initially use true because we want to load the pending
    // products when the page first opens.
    const [loading, setLoading] = useState(true);

    // processingId:
    // Stores the MongoDB ID of the product currently being approved
    // or rejected.
    //
    // Initially it is an empty string because no product is processing.
    //
    // We use this state to disable the action buttons for the product
    // currently being processed and show "Processing...".
    const [processingId, setProcessingId] = useState("");

    // error:
    // Stores an error message if retrieving or reviewing a product fails.
    //
    // An empty string means there is no current error message.
    const [error, setError] = useState("");

    // message:
    // Stores a success message after an approval or rejection succeeds.
    //
    // For example:
    // "Product approved successfully."
    const [message, setMessage] = useState("");

    // ------------------------------------------------------------
    // 2. RETRIEVE PENDING PRODUCTS FROM THE BACKEND
    // ------------------------------------------------------------

    // This asynchronous function retrieves products waiting
    // for administrator review.
    //
    // async:
    // Allows us to use await inside the function.
    const fetchPending = async () => {

        // Start the loading state.
        //
        // React will show the loading message while the request runs.
        setLoading(true);

        // Clear any previous error message before trying again.
        setError("");

        try {

            // Call the API function imported from productApi.js.
            //
            // getPendingProducts() sends a GET request to the backend.
            //
            // We wait for the backend to respond before continuing.
            const response = await getPendingProducts();

            // Store the returned product array in React state.
            //
            // response:
            // The complete Axios response.
            //
            // response.data:
            // The response data sent by our backend.
            //
            // response.data.products:
            // The array containing the pending product review records.
            //
            // || []:
            // If products is missing or undefined, use an empty array.
            setProducts(response.data.products || []);

        } catch (err) {

            // This block runs if the request fails.
            //
            // err.response?.data?.message:
            // Tries to retrieve the error message sent by the backend.
            //
            // ?. is optional chaining.
            // It prevents an error if one of these properties is missing.
            //
            // ||:
            // If the backend did not send a message, use our own message.
            setError(
                err.response?.data?.message ||
                "Unable to retrieve pending reviews."
            );

        } finally {

            // finally runs whether the request succeeds or fails.
            //
            // Stop showing the loading state.
            setLoading(false);
        }
    };

    // ------------------------------------------------------------
    // 3. AUTOMATICALLY LOAD PENDING PRODUCTS WHEN PAGE OPENS
    // ------------------------------------------------------------

    // useEffect:
    // Runs after React renders the component.
    //
    // fetchPending():
    // Retrieves the pending products from the backend.
    //
    // []:
    // This is an empty dependency array.
    //
    // It tells React that this effect should run when the component
    // first mounts, rather than every time the component renders.
    //
    // The effect runs again if the component is genuinely unmounted
    // and later mounted again.
    useEffect(() => {
        fetchPending();
    }, []);

    // ------------------------------------------------------------
    // 4. APPROVE A PRODUCT OR PROPOSED PRODUCT UPDATE
    // ------------------------------------------------------------

    // This function runs when the administrator clicks Approve.
    //
    // product:
    // The complete product review object selected by the administrator.
    //
    // We receive this object so we can access its ID, title,
    // and review type.
    const handleApprove = async (product) => {

        // Check whether this review is for a proposed update
        // to an existing product.
        //
        // product.reviewType:
        // Tells us what type of review the backend returned.
        //
        // "product_update":
        // Means a lender has proposed changes to an existing product.
        //
        // true:
        // This is a proposed product update.
        //
        // false:
        // This is a new product submission.
        const isUpdate = product.reviewType === "product_update";

        // Ask the administrator to confirm the approval.
        //
        // We use different confirmation messages depending on
        // the review type.
        //
        // ?:
        // This is the ternary operator.
        //
        // If isUpdate is true:
        // Ask whether to approve the proposed changes.
        //
        // Otherwise:
        // Ask whether to approve and publish the new product.
        const confirmed = window.confirm(
            isUpdate
                ? `Approve the proposed changes to "${product.title}"?`
                : `Approve "${product.title}" and publish it?`
        );

        // If the administrator clicks Cancel, stop the function.
        //
        // No API request will be sent.
        if (!confirmed) return;

        // Store the ID of the product currently being processed.
        //
        // This allows the interface to show which product
        // is currently being approved.
        setProcessingId(product._id);

        // Remove old error messages.
        setError("");

        // Remove old success messages.
        setMessage("");

        try {

            // Send the administrator's approval decision to the backend.
            //
            // reviewProduct():
            // Imported from productApi.js.
            //
            // First argument:
            // product._id identifies the product being reviewed.
            //
            // Second argument:
            // Contains the decision and an audit note.
            const response = await reviewProduct(product._id, {

                // Tell the backend that the administrator approves it.
                status: "approved",

                // Add a different note depending on whether
                // this is a new submission or a proposed update.
                //
                // These notes help explain what the administrator did
                // in the moderation history.
                note: isUpdate
                    ? "Product update reviewed and approved."
                    : "New product reviewed and approved.",
            });

            // Store the success message returned by the backend.
            setMessage(response.data.message);

            // Retrieve the pending list again.
            //
            // The approved item should no longer be waiting for review.
            //
            // await:
            // Wait until the refresh request finishes.
            await fetchPending();

        } catch (err) {

            // If the approval request fails, display the backend error.
            //
            // If the backend did not provide a message,
            // display our own fallback message.
            setError(
                err.response?.data?.message ||
                "Unable to approve product."
            );

        } finally {

            // Clear the processing ID whether approval succeeds or fails.
            //
            // This allows the buttons to become enabled again.
            setProcessingId("");
        }
    };

    // ------------------------------------------------------------
    // 5. REJECT A PRODUCT OR PROPOSED PRODUCT UPDATE
    // ------------------------------------------------------------

    // This function runs when the administrator clicks Reject.
    //
    // The selected product object is passed into the function.
    const handleReject = async (product) => {

        // Ask the administrator to enter a reason for rejection.
        //
        // window.prompt():
        // Opens a browser prompt dialog and returns the entered text.
        const reason = window.prompt(
            "Please enter the rejection reason:"
        );

        // Stop if the administrator cancels or enters empty text.
        //
        // !reason:
        // Checks for null or an empty value.
        //
        // !reason.trim():
        // Checks whether the entered text contains only spaces.
        //
        // A rejection reason is important because the lender
        // should know why the product or proposed changes were rejected.
        if (!reason || !reason.trim()) {
            return;
        }

        // Identify whether this is a proposed update
        // or a new product submission.
        const isUpdate = product.reviewType === "product_update";

        // Store the ID of the product being processed.
        setProcessingId(product._id);

        // Clear previous messages.
        setError("");
        setMessage("");

        try {

            // Send the rejection decision to the backend.
            const response = await reviewProduct(product._id, {

                // Tell the backend that the administrator rejects it.
                status: "rejected",

                // Send the reason entered by the administrator.
                //
                // trim():
                // Removes unnecessary spaces from both ends.
                rejectionReason: reason.trim(),

                // Store an explanatory note in the moderation history.
                //
                // The note depends on the review type.
                note: isUpdate
                    ? "Proposed product update rejected."
                    : "New product submission rejected.",
            });

            // Display the success message returned by the backend.
            setMessage(response.data.message);

            // Refresh the pending review list.
            //
            // The rejected item should no longer be waiting for review.
            await fetchPending();

        } catch (err) {

            // Display the backend error if rejection fails.
            setError(
                err.response?.data?.message ||
                "Unable to reject product."
            );

        } finally {

            // Clear the processing ID after the request finishes.
            setProcessingId("");
        }
    };

    // ------------------------------------------------------------
    // 6. CONVERT DIFFERENT DATA TYPES INTO DISPLAYABLE TEXT
    // ------------------------------------------------------------

    // This helper function converts a value into text
    // that can be displayed inside the proposed changes section.
    //
    // value:
    // Can be a string, number, boolean, array, object, null or undefined.
    //
    // We need this helper because proposed product changes
    // may contain different types of values.
    const renderValue = (value) => {

        // Check whether value exists and is an object.
        //
        // typeof value === "object":
        // Checks the JavaScript data type.
        //
        // Arrays also have the JavaScript type "object".
        //
        // The truthy check excludes null because typeof null
        // also returns "object" in JavaScript.
        if (
            value &&
            typeof value === "object"
        ) {

            // Convert an object or array into readable JSON text.
            //
            // JSON.stringify(value, null, 2):
            //
            // First argument:
            // The object or array we want to convert.
            //
            // Second argument:
            // null means we are not using a custom replacer.
            //
            // Third argument:
            // 2 means use two spaces for indentation.
            //
            // This makes nested objects easier to read.
            return JSON.stringify(value, null, 2);
        }

        // Check whether the value is null or undefined.
        //
        // These values mean that information was not provided.
        if (value === null || value === undefined) {

            // Display a human-readable message instead of
            // showing null or undefined to the administrator.
            return "Not provided";
        }

        // If the value is not an object, convert it into a string.
        //
        // String():
        // Converts numbers, booleans and other primitive values
        // into text.
        //
        // Examples:
        // 15000 -> "15000"
        // true  -> "true"
        return String(value);
    };

    // ------------------------------------------------------------
    // 7. RETURN THE USER INTERFACE
    // ------------------------------------------------------------

    // Everything below this point describes what the administrator
    // sees in the browser.
    return (
        <div>

            {/* -------------------------------------------------- */}
            {/* PAGE HEADING AND REFRESH BUTTON                    */}
            {/* -------------------------------------------------- */}

            {/* 
                flex:
                Uses Flexbox to arrange the child elements.

                flex-wrap:
                Allows the heading and refresh button to wrap
                onto separate lines when the screen is too narrow.

                justify-between:
                Places the heading at the left and refresh button
                at the right, with available space between them.

                items-center:
                Vertically aligns both sections.

                gap-4:
                Adds 16px of space between the flex items.

                mb-6:
                Adds 24px of bottom margin.
            */}
            <div className="flex flex-wrap justify-between items-center gap-4 mb-6">

                <div>

                    {/* 
                        text-2xl:
                        Makes the heading extra large.

                        font-bold:
                        Makes the heading bold.
                    */}
                    <h1 className="text-2xl font-bold">
                        Pending Product Reviews
                    </h1>

                    {/* 
                        text-muted:
                        Uses our custom muted text colour from index.css.

                        mt-2:
                        Adds 8px of top margin.
                    */}
                    <p className="text-muted mt-2">
                        Review new listings and proposed product changes.
                    </p>

                </div>

                {/* 
                    Refresh button:

                    onClick={fetchPending}:
                    Calls fetchPending when clicked.

                    It retrieves the pending products again.

                    flex:
                    Places the icon and text next to each other.

                    items-center:
                    Vertically aligns the icon and text.

                    gap-2:
                    Adds 8px between the icon and text.

                    px-4:
                    Adds 16px horizontal padding.

                    py-3:
                    Adds 12px vertical padding.

                    border border-border:
                    Adds a border using our custom theme colour.

                    rounded-xl:
                    Makes the button corners rounded.
                */}
                <button
                    onClick={fetchPending}
                    className="flex items-center gap-2 px-4 py-3 border border-border rounded-xl"
                >
                    {/* Refresh icon */}
                    <FaSync />

                    Refresh
                </button>

            </div>

            {/* -------------------------------------------------- */}
            {/* SUCCESS MESSAGE                                    */}
            {/* -------------------------------------------------- */}

            {/* 
                message &&:
                Shows this box only when a success message exists.

                bg-green-50:
                Light green background.

                border border-green-200:
                Light green border.

                text-green-700:
                Dark green text.

                p-4:
                16px padding on all sides.

                rounded-xl:
                Rounded corners.

                mb-4:
                16px bottom margin.
            */}
            {message && (
                <div className="bg-green-50 border border-green-200 text-green-700 p-4 rounded-xl mb-4">
                    {message}
                </div>
            )}

            {/* -------------------------------------------------- */}
            {/* ERROR MESSAGE                                      */}
            {/* -------------------------------------------------- */}

            {/* 
                error &&:
                Displays this box only if an error message exists.

                Red styling helps the administrator distinguish
                errors from successful actions.
            */}
            {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl mb-4">
                    {error}
                </div>
            )}

            {/* -------------------------------------------------- */}
            {/* LOADING, EMPTY OR PENDING PRODUCT LIST              */}
            {/* -------------------------------------------------- */}

            {/* 
                Nested ternary:

                First condition:
                loading ?

                If true:
                Display "Loading pending reviews..."

                Otherwise:
                Check products.length === 0.

                If true:
                Display the empty-state message.

                Otherwise:
                Display the list of pending products.
            */}
            {loading ? (

                // STATE 1: THE BACKEND REQUEST IS STILL RUNNING.
                <div className="text-center py-16">
                    Loading pending reviews...
                </div>

            ) : products.length === 0 ? (

                // STATE 2: THE REQUEST FINISHED, BUT NO ITEMS ARE PENDING.
                //
                // text-center:
                // Centres the text.

                // py-16:
                // Adds 64px padding above and below.

                // border border-border:
                // Adds our custom border.

                // rounded-2xl:
                // Gives the box extra-rounded corners.
                <div className="text-center py-16 border border-border rounded-2xl">

                    {/* Empty-state heading */}
                    <h2 className="font-semibold text-lg">
                        No pending reviews
                    </h2>

                    {/* Additional explanation */}
                    <p className="text-muted mt-2">
                        All product submissions have been reviewed.
                    </p>

                </div>

            ) : (

                // STATE 3: PENDING PRODUCTS EXIST.
                //
                // space-y-5:
                // Adds 20px of vertical spacing between product review cards.
                <div className="space-y-5">

                    {/* 
                        products.map():

                        Loops through every item in the products array.

                        For each product:
                        1. Determine whether it is a new product or update.
                        2. Get the proposed changes.
                        3. Return one review card.

                        We use curly braces in the map callback because
                        we need to declare local variables before returning JSX.
                    */}
                    {products.map((product) => {

                        // Determine whether this review represents
                        // proposed changes to an existing product.
                        //
                        // true:
                        // Product update.
                        //
                        // false:
                        // New product submission.
                        const isUpdate =
                            product.reviewType === "product_update";

                        // Get the proposed changes object.
                        //
                        // If the backend does not provide proposedChanges,
                        // use an empty object instead.
                        //
                        // This prevents errors when we later use
                        // Object.entries().
                        const proposedChanges =
                            product.proposedChanges || {};

                        // Return the JSX for this product's review card.
                        return (

                            // ARTICLE:
                            // Represents one individual product review card.
                            //
                            // key={product._id}:
                            // Gives React a unique key for this product.
                            //
                            // border border-border:
                            // Adds our custom border.

                            // rounded-2xl:
                            // Extra-rounded corners.

                            // overflow-hidden:
                            // Hides content that extends outside the card's
                            // rounded boundaries.
                            <article
                                key={product._id}
                                className="border border-border rounded-2xl overflow-hidden"
                            >

                                {/* ---------------------------------- */}
                                {/* REVIEW TYPE HEADER                 */}
                                {/* ---------------------------------- */}

                                {/* 
                                    This header identifies the type of review.

                                    bg-background:
                                    Uses our custom light background colour.

                                    border-b:
                                    Adds a border at the bottom.

                                    border-border:
                                    Uses the custom border colour.

                                    p-4:
                                    Adds 16px of padding.

                                    flex:
                                    Places the header's child sections in a row.

                                    flex-wrap:
                                    Allows sections to wrap on smaller screens.

                                    justify-between:
                                    Pushes the two sections apart.

                                    items-center:
                                    Vertically aligns the contents.

                                    gap-3:
                                    Adds 12px of spacing.
                                */}
                                <div className="bg-background border-b border-border p-4 flex flex-wrap justify-between items-center gap-3">

                                    {/* 
                                        This section contains:
                                        1. Review type badge.
                                        2. Product approval status badge.
                                    */}
                                    <div className="flex flex-wrap items-center gap-3">

                                        {/* REVIEW TYPE BADGE */}

                                        {/* 
                                            Template literal:

                                            className={`... ${...}`}

                                            This allows us to insert JavaScript
                                            expressions inside a string.

                                            The badge's colours depend on isUpdate.

                                            If isUpdate is true:
                                            Blue background and blue text.

                                            Otherwise:
                                            Amber background and amber text.

                                            px-3:
                                            12px horizontal padding.

                                            py-1:
                                            4px vertical padding.

                                            rounded-full:
                                            Makes the badge completely rounded.
                                        */}
                                        <span className={`text-sm font-semibold px-3 py-1 rounded-full ${
                                            isUpdate
                                                ? "bg-blue-100 text-blue-800"
                                                : "bg-amber-100 text-amber-800"
                                        }`}>
                                            {/* 
                                                Display the correct badge text.

                                                Product update:
                                                This is a proposed change.

                                                New submission:
                                                This is a new product.
                                            */}
                                            {isUpdate
                                                ? "Product update"
                                                : "New submission"}
                                        </span>

                                        {/* 
                                            Display the existing product's
                                            approval status using our reusable badge.
                                        */}
                                        <ProductStatusBadge
                                            status={product.approvalStatus}
                                        />

                                    </div>

                                    {/* 
                                        Display the human-readable product ID.

                                        text-sm:
                                        Small text.

                                        text-muted:
                                        Muted theme colour.
                                    */}
                                    <span className="text-sm text-muted">
                                        {product.productId}
                                    </span>

                                </div>

                                {/* ---------------------------------- */}
                                {/* PRODUCT DETAILS                   */}
                                {/* ---------------------------------- */}

                                {/* 
                                    p-4:
                                    16px padding on all sides.

                                    sm:p-6:
                                    At the small breakpoint and above,
                                    increase padding to 24px.

                                    This gives the card more breathing room
                                    on larger screens.
                                */}
                                <div className="p-4 sm:p-6">

                                    {/* 
                                        Main product details layout.

                                        grid:
                                        Uses CSS Grid.

                                        grid-cols-1:
                                        One column by default.

                                        lg:grid-cols-[220px_1fr]:
                                        At large screen sizes, use two columns:
                                        - First column: 220px.
                                        - Second column: remaining available space.

                                        The square brackets allow us to write
                                        a custom CSS grid-template-columns value.

                                        gap-6:
                                        Adds 24px between the columns.
                                    */}
                                    <div className="grid grid-cols-1 lg:grid-cols-[220px_1fr] gap-6">

                                        {/* IMAGE COLUMN */}

                                        <div>

                                            {/* 
                                                Display the first product image.

                                                product.images?.[0]:
                                                Safely gets the first image.

                                                ||:
                                                Uses the default image if the first
                                                image is missing.

                                                alt:
                                                Provides an accessible description.

                                                w-full:
                                                Full width of its parent column.

                                                h-52:
                                                208px image height.

                                                object-cover:
                                                Fills the image area while maintaining
                                                its aspect ratio. Cropping can occur.

                                                rounded-xl:
                                                Rounded corners.

                                                bg-gray-100:
                                                Light grey background.
                                            */}
                                            <img
                                                src={
                                                    product.images?.[0] ||
                                                    "/images/default-product.png"
                                                }
                                                alt={product.title}
                                                className="w-full h-52 object-cover rounded-xl bg-gray-100"

                                                // onError:
                                                // Runs if the image cannot be loaded.
                                                //
                                                // event:
                                                // The browser image error event.
                                                //
                                                // event.currentTarget:
                                                // The actual img element that failed.
                                                //
                                                // We replace its source with our
                                                // default product image.
                                                onError={(event) => {
                                                    event.currentTarget.src =
                                                        "/images/default-product.png";
                                                }}
                                            />

                                        </div>

                                        {/* PRODUCT INFORMATION COLUMN */}

                                        <div>

                                            {/* Product title */}
                                            <h2 className="text-xl font-bold">
                                                {product.title}
                                            </h2>

                                            {/* Product category */}
                                            <p className="text-muted mt-2">
                                                {product.category}
                                            </p>

                                            {/* 
                                                Product location.

                                                product.location?.city:
                                                Safely reads the city.

                                                The ternary condition checks
                                                whether a district exists.

                                                If a district exists:
                                                Display a comma and the district.

                                                Otherwise:
                                                Display an empty string.
                                            */}
                                            <p className="text-muted text-sm mt-2">
                                                {product.location?.city}
                                                {product.location?.district
                                                    ? `, ${product.location.district}`
                                                    : ""}
                                            </p>

                                            {/* 
                                                Daily rental price.

                                                Number():
                                                Converts the price to a number.

                                                toLocaleString():
                                                Adds number separators according
                                                to the browser's locale.

                                                mt-3:
                                                Adds 12px top margin.
                                            */}
                                            <p className="font-semibold mt-3">
                                                Rs. {Number(product.pricePerDay).toLocaleString()} / day
                                            </p>

                                            {/* 
                                                Product description.

                                                text-muted:
                                                Muted text colour.

                                                mt-3:
                                                12px top margin.

                                                whitespace-pre-wrap:
                                                Preserves existing line breaks
                                                and spaces in the description.

                                                For example, if the lender enters
                                                a description on three lines,
                                                those line breaks remain visible.
                                            */}
                                            <p className="text-muted mt-3 whitespace-pre-wrap">
                                                {product.description}
                                            </p>

                                            {/* ---------------------------------- */}
                                            {/* PRODUCT OWNER INFORMATION         */}
                                            {/* ---------------------------------- */}

                                            {/* 
                                                Owner information container.

                                                mt-5:
                                                20px top margin.

                                                p-4:
                                                16px padding.

                                                bg-background:
                                                Custom background colour.

                                                border border-border:
                                                Custom border.

                                                rounded-xl:
                                                Rounded corners.
                                            */}
                                            <div className="mt-5 p-4 bg-background border border-border rounded-xl">

                                                <h3 className="font-semibold">
                                                    Product owner
                                                </h3>

                                                {/* Owner's full name */}
                                                <p className="text-sm mt-2">
                                                    {product.owner?.firstName}{" "}
                                                    {product.owner?.lastName}
                                                </p>

                                                {/* Owner's email */}
                                                <p className="text-sm text-muted mt-1">
                                                    {product.owner?.email}
                                                </p>

                                                {/* 
                                                    Owner's phone number.

                                                    If no phone number exists,
                                                    display "Phone not provided".
                                                */}
                                                <p className="text-sm text-muted mt-1">
                                                    {product.owner?.phone || "Phone not provided"}
                                                </p>

                                                {/* Owner's account role */}
                                                <p className="text-xs text-muted mt-2">
                                                    Owner role: {product.owner?.role}
                                                </p>

                                            </div>

                                        </div>

                                    </div>

                                    {/* ---------------------------------- */}
                                    {/* PROPOSED CHANGES                  */}
                                    {/* ---------------------------------- */}

                                    {/* 
                                        Only display this section when
                                        the review is a proposed product update.

                                        New product submissions do not use
                                        this proposedChanges section.

                                        isUpdate &&:
                                        Conditional rendering.
                                    */}
                                    {isUpdate && (
                                        <section className="mt-6">

                                            <h3 className="text-lg font-semibold">
                                                Proposed changes
                                            </h3>

                                            {/* 
                                                Important explanation:

                                                The currently approved product
                                                remains unchanged until the admin
                                                approves these proposed changes.

                                                This helps prevent unreviewed
                                                changes from becoming public.
                                            */}
                                            <p className="text-muted text-sm mt-1">
                                                The existing approved listing remains unchanged until you approve these changes.
                                            </p>

                                            {/* 
                                                Proposed changes container.

                                                mt-4:
                                                16px top margin.

                                                border border-border:
                                                Custom border.

                                                rounded-xl:
                                                Rounded corners.

                                                overflow-hidden:
                                                Keeps the child elements
                                                inside the rounded container.
                                            */}
                                            <div className="mt-4 border border-border rounded-xl overflow-hidden">

                                                {/* 
                                                    Object.entries():

                                                    Converts an object into an array
                                                    of key-value pairs.

                                                    Example:

                                                    {
                                                        title: "New camera",
                                                        pricePerDay: 5000
                                                    }

                                                    Becomes:

                                                    [
                                                        ["title", "New camera"],
                                                        ["pricePerDay", 5000]
                                                    ]

                                                    .map():

                                                    Loops through each key-value pair.

                                                    [field, value]:

                                                    Destructures the pair into:
                                                    - field: property name.
                                                    - value: proposed new value.
                                                */}
                                                {Object.entries(proposedChanges).map(
                                                    ([field, value]) => (

                                                        // One row in the proposed changes table.
                                                        <div
                                                            key={field}
                                                            className="grid grid-cols-1 md:grid-cols-[180px_1fr] border-b border-border last:border-b-0"
                                                        >

                                                            {/* 
                                                                FIELD NAME COLUMN

                                                                bg-background:
                                                                Background colour.

                                                                p-3:
                                                                12px padding.

                                                                font-medium:
                                                                Medium font weight.

                                                                capitalize:
                                                                Makes the first letter
                                                                of each word appear uppercase.
                                                            */}
                                                            <div className="bg-background p-3 font-medium capitalize">
                                                                {field}
                                                            </div>

                                                            {/* 
                                                                FIELD VALUE COLUMN

                                                                p-3:
                                                                12px padding.

                                                                text-sm:
                                                                Small text.

                                                                whitespace-pre-wrap:
                                                                Preserves line breaks and spaces.

                                                                break-words:
                                                                Allows long words or values
                                                                to break onto another line
                                                                rather than overflowing.
                                                            */}
                                                            <div className="p-3 text-sm whitespace-pre-wrap break-words">

                                                                {/* 
                                                                    renderValue():

                                                                    Converts the proposed value
                                                                    into displayable text.

                                                                    It supports strings, numbers,
                                                                    booleans, objects and arrays.
                                                                */}
                                                                {renderValue(value)}

                                                            </div>

                                                        </div>
                                                    )
                                                )}

                                            </div>

                                        </section>
                                    )}

                                    {/* ---------------------------------- */}
                                    {/* PREVIOUS REJECTION REASON         */}
                                    {/* ---------------------------------- */}

                                    {/* 
                                        Display the previous rejection reason
                                        only when product.rejectionReason exists.

                                        This gives the administrator context
                                        when reviewing a resubmitted product.
                                    */}
                                    {product.rejectionReason && (
                                        <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-xl">

                                            <h3 className="font-semibold text-red-700">
                                                Previous rejection reason
                                            </h3>

                                            <p className="text-red-700 text-sm mt-2">
                                                {product.rejectionReason}
                                            </p>

                                        </div>
                                    )}

                                    {/* ---------------------------------- */}
                                    {/* APPROVE AND REJECT BUTTONS        */}
                                    {/* ---------------------------------- */}

                                    {/* 
                                        flex:
                                        Places the buttons in a flex layout.

                                        flex-wrap:
                                        Allows buttons to wrap onto another line.

                                        gap-3:
                                        Adds 12px between buttons.

                                        mt-6:
                                        Adds 24px top margin.
                                    */}
                                    <div className="flex flex-wrap gap-3 mt-6">

                                        {/* APPROVE BUTTON */}

                                        <button
                                            // Pass the selected product object
                                            // into the approval function.
                                            onClick={() => handleApprove(product)}

                                            // Disable the button while this
                                            // particular product is processing.
                                            //
                                            // This helps prevent repeated clicks
                                            // from sending multiple requests.
                                            disabled={processingId === product._id}

                                            // bg-green-600:
                                            // Green background.

                                            // text-white:
                                            // White text.

                                            // disabled:opacity-50:
                                            // When disabled, reduce opacity to 50%.
                                            className="flex items-center gap-2 px-5 py-3 rounded-xl bg-green-600 text-white disabled:opacity-50"
                                        >

                                            {/* Check icon */}
                                            <FaCheck />

                                            {/* 
                                                Display different text depending
                                                on processing status and review type.

                                                First condition:
                                                If this product is processing,
                                                display "Processing...".

                                                Otherwise, check isUpdate.

                                                If true:
                                                Display "Approve changes".

                                                Otherwise:
                                                Display "Approve product".
                                            */}
                                            {processingId === product._id
                                                ? "Processing..."
                                                : isUpdate
                                                    ? "Approve changes"
                                                    : "Approve product"}

                                        </button>

                                        {/* REJECT BUTTON */}

                                        <button
                                            // Pass the selected product
                                            // into the rejection function.
                                            onClick={() => handleReject(product)}

                                            // Disable while this product is processing.
                                            disabled={processingId === product._id}

                                            // bg-red-600:
                                            // Red background.

                                            // text-white:
                                            // White text.

                                            // disabled:opacity-50:
                                            // 50% opacity when disabled.
                                            className="flex items-center gap-2 px-5 py-3 rounded-xl bg-red-600 text-white disabled:opacity-50"
                                        >

                                            {/* Cross icon */}
                                            <FaTimes />

                                            Reject

                                        </button>

                                    </div>

                                </div>

                            </article>
                        );
                    })}

                </div>
            )}

        </div>
    );
}