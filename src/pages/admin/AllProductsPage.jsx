// Import useEffect and useState from React.
//
// useState:
// Allows this component to remember information that can change,
// such as the products, loading status, search text and current page.
//
// useEffect:
// Allows us to perform an action after React renders the component.
// We use it to automatically retrieve products when certain filters change.
import { useEffect, useState } from "react";

// Link is provided by React Router.
//
// It allows us to navigate to another page without completely
// reloading the browser.
//
// We use it when the admin clicks the View button for a product.
import { Link } from "react-router-dom";

// Import icons from the React Icons Font Awesome collection.
//
// FaEye   = eye icon, used for viewing a product.
// FaSync  = refresh icon, used for refreshing the product list.
// FaTrash = trash icon, used for deleting a product.
// FaUndo  = undo icon, used for restoring a deleted product.
import {
    FaEye,
    FaSync,
    FaTrash,
    FaUndo,
} from "react-icons/fa";

// Import the API functions responsible for admin product management.
//
// These functions are already defined in productApi.js.
// We do not write Axios requests directly inside this page.
//
// getAdminProducts:
// Retrieves products from the admin product endpoint.
//
// adminUpdateProductStatus:
// Changes a product's approval status, such as approved or suspended.
//
// adminDeleteProduct:
// Sends a request to remove a product.
//
// adminRestoreProduct:
// Sends a request to restore a previously deleted product.
import {
    getAdminProducts,
    adminUpdateProductStatus,
    adminDeleteProduct,
    adminRestoreProduct,
} from "../../api/productApi";

// Import our reusable ProductStatusBadge component.
//
// This component displays a coloured label showing the product status.
//
// Examples:
// pending  -> amber badge
// approved -> green badge
// rejected -> red badge
// suspended -> grey badge
// deleted  -> grey badge
//
// We reuse the same component instead of writing the badge design here.
import ProductStatusBadge from "../../components/products/ProductStatusBadge";

// This is the main React component for the admin's All Products page.
//
// initialStatus is a prop that can be passed from AdminPage.jsx.
//
// For example:
//
// <AllProductsPage initialStatus="approved" />
//
// This allows the same page to display only approved products.
//
// The default value "" means that no specific status filter is selected,
// so all product statuses can be displayed.
export default function AllProductsPage({ initialStatus = "" }) {

    // ------------------------------------------------------------
    // 1. REACT STATE: INFORMATION THAT THIS PAGE NEEDS TO REMEMBER
    // ------------------------------------------------------------

    // products:
    // Stores the list of products received from the backend.
    //
    // useState([]):
    // We start with an empty array because no products have been
    // retrieved yet.
    //
    // setProducts:
    // The function we use to update the products array.
    const [products, setProducts] = useState([]);

    // loading:
    // Tells us whether the page is currently retrieving products.
    //
    // true means the request is in progress.
    // false means the request has finished.
    //
    // We initially use true because the page needs to load products
    // when it first opens.
    const [loading, setLoading] = useState(true);

    // error:
    // Stores an error message if something goes wrong.
    //
    // An empty string means there is currently no error.
    const [error, setError] = useState("");

    // message:
    // Stores a success message after an admin performs an action.
    //
    // Examples:
    // Product removed successfully.
    // Product restored successfully.
    const [message, setMessage] = useState("");

    // ------------------------------------------------------------
    // 2. SEARCH, FILTER AND PAGINATION STATES
    // ------------------------------------------------------------

    // search:
    // Stores the text entered into the search input.
    //
    // Initially it is empty because the admin has not searched
    // for anything.
    const [search, setSearch] = useState("");

    // status:
    // Stores the currently selected product status.
    //
    // We initialise it using initialStatus.
    //
    // If AdminPage.jsx passes "approved", this state initially
    // becomes "approved".
    //
    // If nothing is passed, it becomes an empty string,
    // meaning all statuses.
    const [status, setStatus] = useState(initialStatus);

    // includeDeleted:
    // Controls whether deleted products should be included
    // in the results returned by the backend.
    //
    // false means deleted products are not requested.
    // true means we also want to retrieve deleted products.
    const [includeDeleted, setIncludeDeleted] = useState(false);

    // page:
    // Stores the current pagination page number.
    //
    // We start from page 1 because the first page is displayed
    // when the admin opens the product list.
    const [page, setPage] = useState(1);

    // pages:
    // Stores the total number of pages available.
    //
    // The backend calculates this based on the number of matching
    // products and the requested limit.
    //
    // We initially use 1 so that the value is a valid page count.
    const [pages, setPages] = useState(1);

    // ------------------------------------------------------------
    // 3. FETCH PRODUCTS FROM THE BACKEND
    // ------------------------------------------------------------

    // This asynchronous function retrieves products from our backend.
    //
    // async:
    // Allows us to use await inside this function.
    //
    // pageNumber = page:
    // pageNumber is an optional argument.
    //
    // If we call fetchProducts(2), it retrieves page 2.
    //
    // If we call fetchProducts() without an argument,
    // it uses the current page state.
    const fetchProducts = async (pageNumber = page) => {

        // Tell React that product retrieval has started.
        //
        // React will render the loading message while this is true.
        setLoading(true);

        // Clear an older error before starting another request.
        setError("");

        try {

            // Send a GET request to retrieve admin products.
            //
            // getAdminProducts comes from productApi.js.
            //
            // We pass an object containing the filters and pagination
            // information that the backend needs.
            const response = await getAdminProducts({

                // search.trim():
                // Removes unnecessary spaces from the beginning
                // and end of the search text.
                //
                // || undefined:
                // If the search text is empty, send undefined instead
                // of an empty string.
                //
                // Axios normally omits undefined query parameters.
                search: search.trim() || undefined,

                // Send the selected product status.
                //
                // If status is an empty string, send undefined.
                // This means the admin is not filtering by status.
                status: status || undefined,

                // Convert the checkbox's boolean value into a string.
                //
                // true becomes "true".
                // false becomes "false".
                //
                // This is useful when the backend reads query parameters
                // as strings.
                includeDeleted: includeDeleted ? "true" : "false",

                // Tell the backend which page we want.
                page: pageNumber,

                // Request a maximum of 20 products per page.
                //
                // For example:
                // Page 1 -> first 20 matching products.
                // Page 2 -> next 20 matching products.
                limit: 20,
            });

            // response:
            // The complete response returned by Axios.
            //
            // response.data:
            // The data returned by our Express backend.
            //
            // response.data.products:
            // The array of product records.
            //
            // || []:
            // If the backend does not provide a products array,
            // use an empty array instead of undefined.
            setProducts(response.data.products || []);

            // Store the total number of pages returned by the backend.
            //
            // || 1:
            // If the backend does not provide a page count,
            // use 1 as a safe default.
            setPages(response.data.pages || 1);

        } catch (err) {

            // This block runs if the API request fails.
            //
            // err.response:
            // Contains the server response when the server returned
            // an HTTP error.
            //
            // ?.:
            // Optional chaining. It prevents an error if response
            // or data is missing.
            //
            // ||:
            // If the backend did not provide a message,
            // display our own fallback message.
            setError(
                err.response?.data?.message ||
                "Unable to retrieve products."
            );

        } finally {

            // finally runs whether the request succeeds or fails.
            //
            // We must stop showing the loading state in both cases.
            setLoading(false);
        }
    };

    // ------------------------------------------------------------
    // 4. AUTOMATICALLY FETCH PRODUCTS WHEN FILTERS CHANGE
    // ------------------------------------------------------------

    // useEffect runs after React renders this component.
    //
    // When this component first opens, it retrieves products.
    //
    // It also runs again when one of the dependency values changes.
    useEffect(() => {

        // Retrieve the first page of products.
        fetchProducts(1);

        // These are the dependencies of this effect.
        //
        // If status changes, retrieve products again.
        //
        // If includeDeleted changes, retrieve products again.
        //
        // If page changes, retrieve products again.
        //
        // search is intentionally not included here because
        // searching is handled when the admin submits the search form.
    }, [status, includeDeleted, page]);

    // ------------------------------------------------------------
    // 5. HANDLE THE SEARCH FORM
    // ------------------------------------------------------------

    // This function runs when the admin submits the search form.
    //
    // event:
    // The browser event created when the form is submitted.
    const handleSearch = (event) => {

        // Stop the browser from performing its normal form submission.
        //
        // Without this, the browser may reload the entire page.
        //
        // We want React to handle the search instead.
        event.preventDefault();

        // Start from the first page when performing a new search.
        //
        // This is important because the previous page number
        // might not exist for the new search results.
        setPage(1);

        // Retrieve page 1 using the current search text.
        fetchProducts(1);
    };

    // ------------------------------------------------------------
    // 6. CHANGE A PRODUCT'S APPROVAL STATUS
    // ------------------------------------------------------------

    // This function handles admin status changes.
    //
    // product:
    // The complete product object selected by the admin.
    //
    // nextStatus:
    // The new status we want to assign.
    //
    // Examples:
    // "approved"
    // "rejected"
    // "suspended"
    const handleStatusChange = async (product, nextStatus) => {

        // Start with an empty reason.
        //
        // Approval does not necessarily require a reason.
        // Rejection and suspension require a reason in this UI.
        let reason = "";

        // Check whether the new status is rejected or suspended.
        //
        // ["rejected", "suspended"].includes(nextStatus)
        //
        // includes() checks whether nextStatus exists in this array.
        if (["rejected", "suspended"].includes(nextStatus)) {

            // Ask the administrator to enter a reason.
            //
            // window.prompt() opens a browser prompt dialog.
            //
            // The entered text is stored in reason.
            reason = window.prompt(
                `Reason for ${nextStatus}:`
            );

            // Stop if the admin cancels or enters only spaces.
            //
            // !reason:
            // Checks whether reason is null or an empty value.
            //
            // !reason.trim():
            // Checks whether the text contains only whitespace.
            //
            // return:
            // Exits this function without sending an API request.
            if (!reason || !reason.trim()) {
                return;
            }
        }

        // Ask the admin to confirm the status change.
        //
        // The product title and new status are included
        // in the confirmation message.
        const confirmed = window.confirm(
            `Change "${product.title}" status to ${nextStatus}?`
        );

        // If the admin clicks Cancel, stop here.
        if (!confirmed) return;

        // Clear previous error and success messages.
        setError("");
        setMessage("");

        try {

            // Send a request to update the product status.
            //
            // product._id:
            // MongoDB's unique ID for this product.
            //
            // The second argument is the request body.
            const response = await adminUpdateProductStatus(
                product._id,
                {
                    // The new status selected by the admin.
                    status: nextStatus,

                    // Remove unnecessary spaces from the reason.
                    reason: reason.trim(),
                }
            );

            // Display the success message returned by the backend.
            setMessage(response.data.message);

            // Retrieve the product list again.
            //
            // This ensures that the displayed status and product
            // information reflect the latest backend data.
            await fetchProducts();

        } catch (err) {

            // Display the backend error if available.
            // Otherwise, display our own fallback message.
            setError(
                err.response?.data?.message ||
                "Unable to update product status."
            );
        }
    };

    // ------------------------------------------------------------
    // 7. DELETE A PRODUCT
    // ------------------------------------------------------------

    // This function runs when the admin clicks Delete.
    //
    // We receive the complete product object so we can use
    // its ID and title.
    const handleDelete = async (product) => {

        // Ask the administrator why this product is being removed.
        //
        // The reason is important for moderation records and auditing.
        const reason = window.prompt(
            "Reason for removing this product:"
        );

        // If the administrator clicks Cancel, prompt() returns null.
        //
        // Stop without sending a request.
        if (reason === null) return;

        // Ask for final confirmation before removing the product.
        //
        // We display the product title to help the admin
        // confirm that they selected the correct product.
        const confirmed = window.confirm(
            `Remove "${product.title}"?`
        );

        // Stop if the admin does not confirm.
        if (!confirmed) return;

        try {

            // Send the delete request to the backend.
            //
            // First argument:
            // The MongoDB product ID.
            //
            // Second argument:
            // An object containing the deletion reason.
            await adminDeleteProduct(product._id, {
                reason: reason.trim(),
            });

            // Display a success message.
            //
            // Here we use our own message instead of reading
            // response.data.message from the backend.
            setMessage("Product removed successfully.");

            // Fetch the product list again.
            //
            // This updates the list after the deletion.
            await fetchProducts();

        } catch (err) {

            // Display the backend error if deletion fails.
            setError(
                err.response?.data?.message ||
                "Unable to remove product."
            );
        }
    };

    // ------------------------------------------------------------
    // 8. RESTORE A DELETED PRODUCT
    // ------------------------------------------------------------

    // This function handles product restoration.
    //
    // It receives the product object whose deleted state
    // the administrator wants to reverse.
    const handleRestore = async (product) => {

        // Ask for confirmation before restoring the product.
        if (
            !window.confirm(
                `Restore "${product.title}"?`
            )
        ) {
            // Stop if the administrator clicks Cancel.
            return;
        }

        try {

            // Send a restoration request to the backend.
            //
            // The backend identifies the product using its MongoDB ID.
            await adminRestoreProduct(product._id);

            // Display a success message.
            setMessage("Product restored successfully.");

            // Retrieve the updated product list.
            await fetchProducts();

        } catch (err) {

            // Display an error if restoration fails.
            setError(
                err.response?.data?.message ||
                "Unable to restore product."
            );
        }
    };

    // ------------------------------------------------------------
    // 9. RETURN THE PAGE'S USER INTERFACE
    // ------------------------------------------------------------

    // Everything below this point describes what the admin sees.
    //
    // React converts this JSX into the page's user interface.
    return (
        <div>

            {/* -------------------------------------------------- */}
            {/* PAGE TITLE AND REFRESH BUTTON                      */}
            {/* -------------------------------------------------- */}

            {/* 
                flex:
                Places the child elements in a horizontal flex layout.

                flex-wrap:
                Allows the children to move onto another line
                if there is not enough horizontal space.

                justify-between:
                Places the first child at the left and the last child
                at the right, with available space between them.

                items-center:
                Vertically aligns the children in the centre.

                gap-4:
                Adds 16px of spacing between flex items.

                mb-6:
                Adds 24px of margin below this section.
            */}
            <div className="flex flex-wrap justify-between items-center gap-4 mb-6">

                <div>
                    {/* 
                        text-2xl:
                        Makes the heading larger than normal text.

                        font-bold:
                        Makes the heading bold.
                    */}
                    <h1 className="text-2xl font-bold">
                        All Products
                    </h1>

                    {/* 
                        text-muted:
                        Uses our custom muted text colour from index.css.

                        mt-2:
                        Adds 8px of margin above the paragraph.
                    */}
                    <p className="text-muted mt-2">
                        Search and manage marketplace listings.
                    </p>
                </div>

                {/* 
                    This button manually retrieves the products again.

                    onClick:
                    Runs fetchProducts() when the admin clicks the button.

                    The function uses the current page and current filters.
                */}
                <button
                    onClick={() => fetchProducts()}
                    className="flex items-center gap-2 border border-border px-4 py-3 rounded-xl"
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
                Conditional rendering.

                If message contains text, show this green message box.
                If message is an empty string, React renders nothing here.

                bg-green-50:
                Very light green background.

                border border-green-200:
                Adds a light green border.

                text-green-700:
                Darker green text for readability.

                p-4:
                Adds 16px of padding inside the box.

                rounded-xl:
                Gives the box rounded corners.

                mb-4:
                Adds 16px of margin below it.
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
                Only display the error box when an error message exists.

                The red styling makes it visually different
                from the green success message.
            */}
            {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl mb-4">
                    {error}
                </div>
            )}

            {/* -------------------------------------------------- */}
            {/* SEARCH AND FILTER FORM                              */}
            {/* -------------------------------------------------- */}

            {/* 
                This form contains:
                1. Search input.
                2. Product status dropdown.
                3. Include deleted checkbox.
                4. Search button.

                onSubmit:
                Runs handleSearch when the form is submitted.

                The browser's normal submission is prevented
                inside handleSearch using event.preventDefault().

                Tailwind classes:

                bg-background:
                Uses our custom page background colour.

                border border-border:
                Adds a border using our custom border colour.

                p-4:
                Adds 16px of inner spacing.

                rounded-xl:
                Makes the corners rounded.

                mb-5:
                Adds 20px of space below the form.

                flex:
                Places the form controls in a flex layout.

                flex-wrap:
                Allows controls to wrap onto new lines on smaller screens.

                gap-3:
                Adds 12px of space between the controls.
            */}
            <form
                onSubmit={handleSearch}
                className="bg-background border border-border p-4 rounded-xl mb-5 flex flex-wrap gap-3"
            >

                {/* SEARCH INPUT */}

                {/* 
                    value={search}:
                    Connects this input to our React search state.

                    onChange:
                    Runs whenever the admin types or deletes text.

                    e.target.value:
                    Reads the latest text entered into the input.

                    setSearch():
                    Updates React state with that text.

                    placeholder:
                    Displays helpful text when the input is empty.

                    Tailwind:

                    flex-1:
                    Allows the input to grow and use available space.

                    min-w-[220px]:
                    Sets a minimum width of 220px.
                    The square brackets allow a custom CSS value.

                    px-4:
                    Adds 16px horizontal padding.

                    py-3:
                    Adds 12px vertical padding.

                    rounded-xl:
                    Rounded corners.

                    border border-border:
                    Adds the custom border.

                    bg-surface:
                    Uses the white surface colour from our theme.
                */}
                <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search title, product ID, category or city"
                    className="flex-1 min-w-[220px] px-4 py-3 rounded-xl border border-border bg-surface"
                />

                {/* PRODUCT STATUS DROPDOWN */}

                {/* 
                    value={status}:
                    Shows the status currently stored in React state.

                    onChange:
                    Runs when the admin selects another status.

                    e.target.value:
                    Gives us the newly selected option.

                    setStatus():
                    Updates the status state.

                    setPage(1):
                    Returns to the first page because the new filter
                    may have a different number of results.

                    className:
                    Adds padding, border, rounded corners and background.
                */}
                <select
                    value={status}
                    onChange={(e) => {
                        setStatus(e.target.value);
                        setPage(1);
                    }}
                    className="px-4 py-3 rounded-xl border border-border bg-surface"
                >
                    {/* Empty value means no status filter. */}
                    <option value="">All statuses</option>

                    {/* Only show products awaiting approval. */}
                    <option value="pending">Pending</option>

                    {/* Only show approved products. */}
                    <option value="approved">Approved</option>

                    {/* Only show rejected products. */}
                    <option value="rejected">Rejected</option>

                    {/* Only show suspended products. */}
                    <option value="suspended">Suspended</option>
                </select>

                {/* INCLUDE DELETED CHECKBOX */}

                {/* 
                    label:
                    Groups the checkbox and its text together.

                    This makes the text clickable as part of the label.

                    flex:
                    Places the checkbox and text next to each other.

                    items-center:
                    Vertically aligns them.

                    gap-2:
                    Adds 8px between the checkbox and text.

                    px-3:
                    Adds 12px horizontal padding.
                */}
                <label className="flex items-center gap-2 px-3">

                    {/* 
                        checked={includeDeleted}:
                        Connects the checkbox to React state.

                        onChange:
                        Runs when the checkbox is checked or unchecked.

                        e.target.checked:
                        Returns true when checked and false when unchecked.

                        setIncludeDeleted():
                        Updates the state.

                        setPage(1):
                        Returns to the first page after changing this filter.
                    */}
                    <input
                        type="checkbox"
                        checked={includeDeleted}
                        onChange={(e) => {
                            setIncludeDeleted(e.target.checked);
                            setPage(1);
                        }}
                    />

                    {/* Small text next to the checkbox. */}
                    <span className="text-sm">
                        Include deleted
                    </span>

                </label>

                {/* SEARCH BUTTON */}

                {/* 
                    type="submit":
                    Makes this button submit the form.

                    It therefore triggers the form's onSubmit handler.

                    px-5:
                    Adds 20px horizontal padding.

                    py-3:
                    Adds 12px vertical padding.

                    bg-accent:
                    Uses our custom accent colour.

                    text-white:
                    Makes the text white.

                    rounded-xl:
                    Gives the button rounded corners.
                */}
                <button
                    type="submit"
                    className="px-5 py-3 bg-accent text-white rounded-xl"
                >
                    Search
                </button>

            </form>

            {/* -------------------------------------------------- */}
            {/* PRODUCT LIST: LOADING, EMPTY OR SUCCESSFUL RESULTS */}
            {/* -------------------------------------------------- */}

            {/* 
                This is a nested ternary expression.

                First condition:
                loading ?

                If loading is true, display "Loading products..."

                Otherwise, check the second condition:
                products.length === 0 ?

                If there are no products, display "No products found."

                Otherwise, display the product list.

                This gives us three different UI states.
            */}
            {loading ? (

                // STATE 1: DATA IS BEING LOADED.
                <div className="text-center py-16">
                    Loading products...
                </div>

            ) : products.length === 0 ? (

                // STATE 2: REQUEST FINISHED, BUT NO PRODUCTS WERE FOUND.
                //
                // text-center:
                // Centres the text horizontally.

                // py-16:
                // Adds 64px of padding above and below the text.

                // border border-border:
                // Adds the custom border.

                // rounded-xl:
                // Rounded corners.
                <div className="text-center py-16 border border-border rounded-xl">
                    No products found.
                </div>

            ) : (

                // STATE 3: PRODUCTS EXIST, SO DISPLAY THE PRODUCT LIST.
                //
                // space-y-4:
                // Adds 16px of vertical spacing between each product card.
                <div className="space-y-4">

                    {/* 
                        products.map():
                        Loops through the products array.

                        For each product, React creates one article card.

                        product:
                        Represents the current product in this iteration.

                        key={product._id}:
                        Gives each rendered product a unique key.

                        React uses this key to identify items efficiently
                        when the array changes.
                    */}
                    {products.map((product) => (

                        // ARTICLE REPRESENTS ONE PRODUCT CARD.
                        <article
                            key={product._id}
                            className="border border-border rounded-xl p-4 flex flex-col lg:flex-row gap-4"
                        >

                            {/* PRODUCT IMAGE */}

                            {/* 
                                product.images?.[0]:
                                Gets the first image in the images array.

                                ?.:
                                Optional chaining. If images is missing,
                                it prevents an error.

                                || "/images/default-product.png":
                                If there is no first image, use our
                                default product image.

                                alt={product.title}:
                                Gives the image an accessible text description.

                                Tailwind:

                                w-full:
                                Makes the image use the full available width.

                                lg:w-36:
                                At the large breakpoint and above,
                                gives it a width of 36 * 4px = 144px.

                                h-36:
                                Gives it a height of 144px.

                                object-cover:
                                Fills the image area while keeping its
                                original proportions. Some edges may be cropped.

                                rounded-xl:
                                Rounded image corners.

                                bg-gray-100:
                                Light grey background behind the image.

                                flex-col and lg:flex-row are on the article:
                                On small screens, image and details stack vertically.
                                On large screens, they sit horizontally.
                            */}
                            <img
                                src={
                                    product.images?.[0] ||
                                    "/images/default-product.png"
                                }
                                alt={product.title}
                                className="w-full lg:w-36 h-36 object-cover rounded-xl bg-gray-100"
                            />

                            {/* PRODUCT INFORMATION */}

                            {/* 
                                flex-1:
                                Allows this section to grow and use
                                the available horizontal space.

                                min-w-0:
                                Allows the flex item to shrink below
                                its content's natural minimum width.

                                This helps prevent long text from
                                pushing the action buttons outside the card.
                            */}
                            <div className="flex-1 min-w-0">

                                {/* PRODUCT TITLE AND STATUS BADGES */}

                                {/* 
                                    flex:
                                    Places the heading and badges in a row.

                                    flex-wrap:
                                    Allows them to move onto another line
                                    when there is insufficient space.

                                    items-center:
                                    Vertically aligns them.

                                    gap-2:
                                    Adds 8px between the items.
                                */}
                                <div className="flex flex-wrap items-center gap-2">

                                    {/* Display the product title. */}
                                    <h2 className="font-semibold text-lg">
                                        {product.title}
                                    </h2>

                                    {/* 
                                        Reusable component showing the
                                        product's approval status.

                                        Example: approved, pending or rejected.
                                    */}
                                    <ProductStatusBadge
                                        status={product.approvalStatus}
                                    />

                                    {/* 
                                        Show an additional deleted badge
                                        if the product has been deleted.

                                        product.isDeleted &&:
                                        Only renders this badge when isDeleted is true.
                                    */}
                                    {product.isDeleted && (
                                        <ProductStatusBadge status="deleted" />
                                    )}

                                </div>

                                {/* Display our human-readable product reference. */}
                                <p className="text-muted text-sm mt-1">
                                    {product.productId}
                                </p>

                                {/* 
                                    Display product category and city.

                                    The middle dot separates the two values.

                                    product.location?.city:
                                    Optional chaining protects us if location
                                    is missing from the product object.
                                */}
                                <p className="text-muted mt-2">
                                    {product.category} · {product.location?.city}
                                </p>

                                {/* 
                                    Display the daily rental price.

                                    Number():
                                    Converts the value into a JavaScript number.

                                    toLocaleString():
                                    Adds number separators according to
                                    the browser's locale.

                                    Example:
                                    15000 may display as 15,000.

                                    / day:
                                    Explains that this is the daily rental price.
                                */}
                                <p className="font-semibold mt-2">
                                    Rs. {Number(product.pricePerDay).toLocaleString()} / day
                                </p>

                                {/* 
                                    Display the product owner's information.

                                    product.owner?.firstName:
                                    Safely reads the owner's first name.

                                    {" "}:
                                    Adds a literal space between first and last name.

                                    {" · "}:
                                    Displays a separator between the name
                                    and the email address.
                                */}
                                <p className="text-sm text-muted mt-2">
                                    Owner: {product.owner?.firstName}{" "}
                                    {product.owner?.lastName}
                                    {" · "}
                                    {product.owner?.email}
                                </p>

                                {/* 
                                    Show a warning when the lender has
                                    submitted changes that are waiting
                                    for administrator review.

                                    This is different from the original
                                    product approval status.

                                    pendingUpdateStatus:
                                    Describes the review status of proposed changes.
                                */}
                                {product.pendingUpdateStatus === "pending" && (
                                    <p className="text-amber-700 text-sm mt-2">
                                        An update is waiting for review.
                                    </p>
                                )}

                            </div>

                            {/* ------------------------------------------------ */}
                            {/* PRODUCT ACTION BUTTONS                           */}
                            {/* ------------------------------------------------ */}

                            {/* 
                                This section contains buttons for viewing,
                                approving again, suspending, deleting
                                or restoring a product.

                                flex:
                                Places buttons in a flex layout.

                                flex-wrap:
                                Allows buttons to wrap onto another line.

                                lg:flex-col:
                                At large screen sizes, places buttons vertically.

                                gap-2:
                                Adds 8px between buttons.

                                lg:w-44:
                                At large screen sizes, gives the action section
                                a width of 44 * 4px = 176px.
                            */}
                            <div className="flex flex-wrap lg:flex-col gap-2 lg:w-44">

                                {/* VIEW PRODUCT BUTTON */}

                                {/* 
                                    Link:
                                    Navigates to the product's admin details page.

                                    product._id:
                                    Adds the selected product's MongoDB ID
                                    to the URL.

                                    Example:
                                    /admin/products/65f123abc...

                                    App.jsx routes this URL to AdminPage.jsx,
                                    which then renders AdminProductDetailsPage.jsx
                                    for this product.
                                */}
                                <Link
                                    to={`/admin/products/${product._id}`}
                                    className="flex items-center justify-center gap-2 border border-border px-4 py-2 rounded-xl"
                                >
                                    <FaEye />
                                    View
                                </Link>

                                {/* 
                                    Conditional rendering:

                                    If product.isDeleted is true:
                                    Show the Restore button.

                                    Otherwise:
                                    Show the normal management buttons.
                                */}
                                {product.isDeleted ? (

                                    // RESTORE BUTTON
                                    <button
                                        onClick={() => handleRestore(product)}
                                        className="flex items-center justify-center gap-2 px-4 py-2 bg-green-600 text-white rounded-xl"
                                    >
                                        <FaUndo />
                                        Restore
                                    </button>

                                ) : (

                                    // ACTIONS FOR PRODUCTS THAT ARE NOT DELETED.
                                    <>
                                        {/* 
                                            Show Reapprove when:
                                            1. The product is not already approved.
                                            2. The product is not pending.

                                            This allows rejected or suspended
                                            products to be approved again.
                                        */}
                                        {product.approvalStatus !== "approved" &&
                                            product.approvalStatus !== "pending" && (
                                                <button
                                                    onClick={() => handleStatusChange(product, "approved")}
                                                    className="px-4 py-2 bg-green-600 text-white rounded-xl"
                                                >
                                                    Reapprove
                                                </button>
                                        )}

                                        {/* 
                                            Show Suspend when the product
                                            is not already suspended
                                            and is not pending.

                                            Clicking calls handleStatusChange()
                                            with the new status "suspended".
                                        */}
                                        {product.approvalStatus !== "suspended" &&
                                            product.approvalStatus !== "pending" && (
                                                <button
                                                    onClick={() => handleStatusChange(product, "suspended")}
                                                    className="px-4 py-2 bg-gray-700 text-white rounded-xl"
                                                >
                                                    Suspend
                                                </button>
                                        )}

                                        {/* 
                                            Delete button:
                                            Calls handleDelete() with the
                                            complete selected product object.
                                        */}
                                        <button
                                            onClick={() => handleDelete(product)}
                                            className="flex items-center justify-center gap-2 px-4 py-2 bg-red-50 text-red-700 rounded-xl"
                                        >
                                            <FaTrash />
                                            Delete
                                        </button>
                                    </>
                                )}

                            </div>

                        </article>
                    ))}

                </div>
            )}

            {/* -------------------------------------------------- */}
            {/* PAGINATION                                        */}
            {/* -------------------------------------------------- */}

            {/* 
                Show pagination only when:
                1. The products are not currently loading.
                2. There is more than one page.

                !loading:
                Means loading is false.

                pages > 1:
                Means there are at least two pages to navigate.
            */}
            {!loading && pages > 1 && (
                <div className="flex justify-center items-center gap-4 mt-8">

                    {/* PREVIOUS PAGE BUTTON */}

                    {/* 
                        disabled={page <= 1}:
                        Disables the button when the admin is already
                        on the first page.

                        onClick:
                        Uses the functional form of setPage.

                        (p) => p - 1:
                        React gives us the previous state value as p.
                        We subtract 1 to move to the previous page.

                        Using the previous state value is useful when
                        the next state depends on the current state.

                        disabled:opacity-40:
                        Tailwind applies 40% opacity when the button
                        is disabled.
                    */}
                    <button
                        disabled={page <= 1}
                        onClick={() => setPage((p) => p - 1)}
                        className="px-4 py-2 border border-border rounded-xl disabled:opacity-40"
                    >
                        Previous
                    </button>

                    {/* 
                        Display the current page and total page count.

                        Example:
                        Page 2 of 5
                    */}
                    <span>
                        Page {page} of {pages}
                    </span>

                    {/* NEXT PAGE BUTTON */}

                    {/* 
                        disabled={page >= pages}:
                        Disables the button when the admin reaches
                        the final page.

                        setPage((p) => p + 1):
                        Increases the current page by one.

                        The useEffect above detects the page change
                        and retrieves the next page's products.
                    */}
                    <button
                        disabled={page >= pages}
                        onClick={() => setPage((p) => p + 1)}
                        className="px-4 py-2 border border-border rounded-xl disabled:opacity-40"
                    >
                        Next
                    </button>

                </div>
            )}

        </div>
    );
}