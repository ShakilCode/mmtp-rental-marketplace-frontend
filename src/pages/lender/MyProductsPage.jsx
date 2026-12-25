import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";

// Icons used for the Add Product, View, Edit, Withdraw,
// and Refresh actions.
import {
    FaPlus,
    FaEye,
    FaEdit,
    FaTrash,
    FaSync,
} from "react-icons/fa";

// These functions are defined in productApi.js.
// getMyProducts() retrieves the lender's products.
// withdrawProduct() sends a request to withdraw a product.
import {
    getMyProducts,
    withdrawProduct,
} from "../../api/productApi";

// Reusable component that displays statuses such as
// Pending, Approved, Rejected, and Suspended.
import ProductStatusBadge from "../../components/products/ProductStatusBadge";

export default function MyProductsPage() {

    // Stores the list of products returned by the backend.
    // An empty array means that we currently have no products
    // stored in this component's state.
    const [products, setProducts] = useState([]);

    // Controls whether the page is currently loading products.
    // It starts as true because we fetch products when the page opens.
    const [loading, setLoading] = useState(true);

    // Stores an error message if loading or withdrawing fails.
    // An empty string means there is no error to display.
    const [error, setError] = useState("");

    // useLocation() gives us information about the current URL
    // and navigation state.
    // We use it to receive a success message from another page.
    const location = useLocation();

    // Read a message passed by the previous page through navigate().
    // Optional chaining prevents an error if location.state is missing.
    const [message, setMessage] = useState(
        location.state?.message || ""
    );

    // This function requests the lender's products from the backend.
    // We reuse it when the page first opens and when the user refreshes
    // or withdraws a product.
    const fetchProducts = async () => {

        // Tell React that the product list is being loaded.
        setLoading(true);

        // Clear an older error before starting another request.
        setError("");

        try {

            // Call the API function from productApi.js.
            // The backend identifies the logged-in lender using
            // the authentication information sent with the request.
            const response = await getMyProducts();

            // Read the products from the backend response.
            // If response.data.products is missing or undefined,
            // use an empty array instead.
            setProducts(response.data.products || []);

        } catch (err) {

            // If the backend provides an error message, display it.
            // Otherwise, display our own fallback message.
            setError(
                err.response?.data?.message ||
                "Unable to load your products."
            );

        } finally {

            // This runs whether the request succeeds or fails.
            // Stop displaying the loading state.
            setLoading(false);
        }
    };

    // useEffect runs this code after the component first renders.
    // The empty dependency array means this effect is intended
    // to run when this component mounts.
    useEffect(() => {

        // Load the lender's products when the page opens.
        fetchProducts();

    }, []);

    // This function withdraws a product after asking the lender
    // to confirm the action.
    const handleWithdraw = async (product) => {

        // Show the browser's built-in confirmation dialog.
        // Include the product title so the lender knows what
        // they are about to withdraw.
        const confirmed = window.confirm(
            `Are you sure you want to withdraw "${product.title}"?`
        );

        // If the lender clicks Cancel, stop this function.
        if (!confirmed) return;

        // Clear previous success and error messages.
        setMessage("");
        setError("");

        try {

            // Send the product's MongoDB document ID to the API.
            // The backend uses this ID to identify the product.
            await withdrawProduct(product._id);

            // Display a success message after the request succeeds.
            setMessage("Product withdrawn successfully.");

            // Fetch the product list again so the page displays
            // the latest data returned by the backend.
            await fetchProducts();

        } catch (err) {

            // Display the backend's error message if available.
            setError(
                err.response?.data?.message ||
                "Unable to withdraw product."
            );
        }
    };

    // Decide whether a particular product can display its Edit button.
    // This function only controls the frontend interface.
    const getEditPermission = (product) => {

        // A product waiting for its initial approval cannot be edited.
        if (product.approvalStatus === "pending") {
            return false;
        }

        // If an update is already waiting for administrator approval,
        // prevent another edit while that proposed update is pending.
        if (
            product.pendingUpdateStatus === "pending" &&
            product.pendingChanges
        ) {
            return false;
        }

        // A suspended product cannot be edited through this interface.
        if (product.approvalStatus === "suspended") {
            return false;
        }

        // If none of the restrictions above apply,
        // allow the Edit button to be displayed.
        return true;
    };

    return (

        // Main page container.
        // min-h-screen: at least the full height of the screen.
        // bg-background: use our custom background colour.
        // p-4: add padding on all sides.
        // sm:p-6: increase padding on small screens and larger.
        <div className="min-h-screen bg-background p-4 sm:p-6">

            // Centre the content and prevent it from becoming too wide.
            // max-w-7xl: maximum content width.
            // mx-auto: centre the container horizontally.
            <div className="max-w-7xl mx-auto">

                // Header section containing the page title
                // and the Add Product navigation link.
                // flex: arrange children using Flexbox.
                // flex-wrap: allow children to move to another line
                // when there is not enough horizontal space.
                // items-center: align children vertically.
                // justify-between: place them at opposite ends.
                // gap-4: spacing between children.
                // mb-8: bottom margin.
                <div className="flex flex-wrap items-center justify-between gap-4 mb-8">

                    <div>
                        <h1 className="text-3xl font-bold">
                            My products
                        </h1>

                        <p className="text-muted mt-2">
                            Manage your rental listings.
                        </p>
                    </div>

                    // Link navigates to the Add Product page
                    // without performing a full browser-page reload.
                    <Link
                        to="/lender/products/add"
                        className="flex items-center gap-2 bg-accent text-white px-5 py-3 rounded-xl"
                    >
                        <FaPlus />
                        Add product
                    </Link>

                </div>

                // A separate section for the Refresh button.
                // justify-end moves the button to the right.
                <div className="flex justify-end mb-4">

                    // Clicking this button calls fetchProducts()
                    // and requests the latest product list.
                    <button
                        onClick={fetchProducts}
                        className="flex items-center gap-2 border border-border px-4 py-2 rounded-xl"
                    >
                        <FaSync />
                        Refresh
                    </button>

                </div>

                // Show the success message only when message
                // contains a non-empty value.
                {message && (
                    <div className="bg-green-50 border border-green-200 text-green-700 p-4 rounded-xl mb-4">
                        {message}
                    </div>
                )}

                // Show the error message only when error
                // contains a non-empty value.
                {error && (
                    <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl mb-4">
                        {error}
                    </div>
                )}

                // Conditional rendering:
                // 1. If loading is true, show the loading message.
                // 2. Otherwise, if there are no products, show an empty state.
                // 3. Otherwise, display the product list.
                {loading ? (

                    <div className="text-center py-20">
                        Loading your products...
                    </div>

                ) : products.length === 0 ? (

                    <div className="bg-surface border border-border rounded-2xl p-10 text-center">

                        <h2 className="text-xl font-semibold">
                            You haven't listed any products yet.
                        </h2>

                        <p className="text-muted mt-2">
                            Add your first product to start renting it out.
                        </p>

                        // Give the lender another way to open
                        // the Add Product page.
                        <Link
                            to="/lender/products/add"
                            className="inline-block mt-5 bg-accent text-white px-5 py-3 rounded-xl"
                        >
                            Add your first product
                        </Link>

                    </div>

                ) : (

                    // This section appears when products are available.
                    // Each product will be displayed as an article/card.
                    <div className="bg-surface border border-border rounded-2xl overflow-hidden">

                        <div className="grid grid-cols-1 gap-4 p-4">

                            // map() loops through the products array.
                            // For every product, React creates one article.
                            {products.map((product) => (

                                // key uniquely identifies this product card
                                // within this list so React can track updates.
                                <article
                                    key={product._id}
                                    className="border border-border rounded-xl p-4 flex flex-col lg:flex-row gap-4"
                                >

                                    // Display the first product image.
                                    // If there is no first image, use the
                                    // default product image.
                                    <img
                                        src={
                                            product.images?.[0] ||
                                            "/images/default-product.png"
                                        }
                                        alt={product.title}
                                        className="w-full lg:w-40 h-40 object-cover rounded-xl bg-gray-100"

                                        // If the image fails to load,
                                        // replace it with the default image.
                                        onError={(event) => {
                                            event.currentTarget.src =
                                                "/images/default-product.png";
                                        }}
                                    />

                                    // flex-1 allows this information section
                                    // to take up the remaining available space.
                                    // min-w-0 allows long text to shrink
                                    // instead of forcing the layout wider.
                                    <div className="flex-1 min-w-0">

                                        // Product title and approval badge
                                        // appear next to each other when possible.
                                        <div className="flex flex-wrap gap-2 items-center">

                                            <h2 className="text-lg font-semibold">
                                                {product.title}
                                            </h2>

                                            // Reuse the status badge component.
                                            // Pass the product's approval status.
                                            <ProductStatusBadge
                                                status={product.approvalStatus}
                                            />

                                        </div>

                                        // Display the product's reference ID.
                                        <p className="text-muted text-sm mt-1">
                                            {product.productId}
                                        </p>

                                        // Display the product's city.
                                        // Optional chaining prevents an error
                                        // if the location object is missing.
                                        <p className="text-muted mt-2">
                                            {product.location?.city}
                                        </p>

                                        // Convert the daily price into a number
                                        // and format it with thousands separators.
                                        <p className="font-semibold mt-2">
                                            Rs. {Number(product.pricePerDay).toLocaleString()} / day
                                        </p>

                                        // INITIAL PRODUCT REVIEW:
                                        // Show this message while the product's
                                        // first submission is awaiting approval.
                                        {product.approvalStatus === "pending" && (
                                            <p className="text-amber-700 text-sm mt-3">
                                                Your product is waiting for administrator approval.
                                            </p>
                                        )}

                                        // INITIAL REJECTION:
                                        // Show the reason when the administrator
                                        // rejects the original product submission.
                                        {product.approvalStatus === "rejected" && (
                                            <div className="mt-3 p-3 bg-red-50 rounded-lg">

                                                <p className="font-medium text-red-700 text-sm">
                                                    Product rejected
                                                </p>

                                                <p className="text-red-700 text-sm mt-1">
                                                    {product.rejectionReason ||
                                                        "Please review your product information."}
                                                </p>

                                            </div>
                                        )}

                                        // PENDING UPDATE:
                                        // This is different from the initial product
                                        // approval. It means the lender submitted
                                        // changes to an existing product and those
                                        // changes are awaiting administrator review.
                                        {product.pendingUpdateStatus === "pending" &&
                                            product.pendingChanges && (
                                                <p className="text-amber-700 text-sm mt-3">
                                                    Your proposed changes are waiting for administrator approval.
                                                </p>
                                            )}

                                        // REJECTED UPDATE:
                                        // Display this when the administrator rejects
                                        // the lender's proposed changes.
                                        {product.pendingUpdateStatus === "rejected" && (
                                            <div className="mt-3 p-3 bg-red-50 rounded-lg">

                                                <p className="font-medium text-red-700 text-sm">
                                                    Proposed update rejected
                                                </p>

                                                <p className="text-red-700 text-sm mt-1">
                                                    {product.pendingUpdateRejectionReason ||
                                                        "Your proposed changes were not approved."}
                                                </p>

                                                <p className="text-xs text-red-600 mt-2">
                                                    Your original approved listing remains unchanged.
                                                </p>

                                            </div>
                                        )}

                                        // SUSPENDED PRODUCT:
                                        // Explain that the administrator has
                                        // suspended this listing.
                                        {product.approvalStatus === "suspended" && (
                                            <p className="text-gray-700 text-sm mt-3">
                                                This listing is suspended. Please contact an administrator.
                                            </p>
                                        )}

                                    </div>

                                    // Action buttons for this product.
                                    // On smaller screens they can sit in a row.
                                    // On large screens they are arranged vertically.
                                    <div className="flex flex-wrap lg:flex-col gap-2 lg:w-44">

                                        // View the lender's own product details.
                                        <Link
                                            to={`/lender/products/${product._id}`}
                                            className="flex items-center justify-center gap-2 px-4 py-2 border border-border rounded-xl"
                                        >
                                            <FaEye />
                                            View
                                        </Link>

                                        // Only display Edit when the permission
                                        // checking function returns true.
                                        {getEditPermission(product) && (
                                            <Link
                                                to={`/lender/products/${product._id}/edit`}
                                                className="flex items-center justify-center gap-2 px-4 py-2 bg-accent text-white rounded-xl"
                                            >
                                                <FaEdit />
                                                Edit
                                            </Link>
                                        )}

                                        // Ask for confirmation and withdraw
                                        // this specific product when clicked.
                                        <button
                                            onClick={() => handleWithdraw(product)}
                                            className="flex items-center justify-center gap-2 px-4 py-2 bg-red-50 text-red-700 border border-red-200 rounded-xl"
                                        >
                                            <FaTrash />
                                            Withdraw
                                        </button>

                                    </div>

                                </article>
                            ))}

                        </div>

                    </div>
                )}

            </div>

        </div>
    );
}