
/*
    LENDER PRODUCT DETAILS PAGE
    File: src/pages/lender/LenderProductDetailsPage.jsx

    PURPOSE:
    Displays the full details of a product belonging to the logged-in lender.

    This page allows the lender to:
    1. View their product information.
    2. View product images.
    3. View the product's approval status.
    4. Read an administrator's rejection reason.
    5. Check whether proposed changes are waiting for approval.
    6. View the proposed changes.
    7. Navigate to the edit page when editing is allowed.

    IMPORTANT:
    This page retrieves information from the backend.
    It does not directly update the product.

    The actual editing process happens in EditProductPage.jsx.
*/


// Import React hooks.
//
// useEffect:
// Runs side-effect code after rendering.
// We use it to retrieve the product from the backend.
//
// useState:
// Stores information that can change while the page is running.
// We use it for the product, loading state and error message.
import { useEffect, useState } from "react";


// Import React Router tools.
//
// Link:
// Allows navigation to another page without a full browser reload.
//
// useParams:
// Reads dynamic values from the URL.
// We use it to get the productId.
import { Link, useParams } from "react-router-dom";


// Import icons from React Icons.
//
// FaArrowLeft:
// Displays a left arrow beside the My products link.
//
// FaEdit:
// Displays an edit icon beside the Edit product button.
import { FaArrowLeft, FaEdit } from "react-icons/fa";


// Import the API function used to retrieve one of the lender's products.
//
// getMyProduct() is defined in productApi.js.
//
// It sends a GET request to the backend to retrieve
// the product identified by the supplied ID.
import { getMyProduct } from "../../api/productApi";


// Import the reusable product status badge.
//
// ProductStatusBadge.jsx is responsible for displaying
// a coloured badge such as Pending, Approved or Rejected.
//
// We do not need to write the badge styling again here.
import ProductStatusBadge from "../../components/products/ProductStatusBadge";


// Create and export the lender product details component.
export default function LenderProductDetailsPage() {


    // -------------------------------------------------------
    // 1. GET THE PRODUCT ID FROM THE URL
    // -------------------------------------------------------

    // useParams() reads the dynamic parameters from the current URL.
    //
    // For example, our route might be:
    // /lender/products/:productId
    //
    // If the lender visits:
    // /lender/products/MMTP-10025
    //
    // productId will contain:
    // "MMTP-10025"
    //
    // We use this ID to retrieve the correct product.
    const { productId } = useParams();


    // -------------------------------------------------------
    // 2. CREATE REACT STATE
    // -------------------------------------------------------

    // Stores the product object received from the backend.
    //
    // Initially null because we have not retrieved the product yet.
    //
    // After the API request succeeds, setProduct() stores
    // the returned product information here.
    const [product, setProduct] = useState(null);


    // Controls the initial loading screen.
    //
    // Starts as true because we must retrieve the product
    // before displaying its details.
    const [loading, setLoading] = useState(true);


    // Stores an error message if retrieving the product fails.
    //
    // An empty string means there is no current error.
    const [error, setError] = useState("");


    // -------------------------------------------------------
    // 3. RETRIEVE THE PRODUCT FROM THE BACKEND
    // -------------------------------------------------------

    // useEffect runs after the component renders.
    //
    // We use it because retrieving product information
    // from the backend is a side effect.
    //
    // [productId] is the dependency array.
    //
    // React runs this effect when the component first appears
    // and again if productId changes.
    useEffect(() => {

        // Create an asynchronous function to retrieve the product.
        //
        // We define this function inside useEffect because
        // the effect callback itself should not be async.
        const fetchProduct = async () => {

            try {

                // Call the API function from productApi.js.
                //
                // getMyProduct(productId) sends a GET request
                // for the product identified by productId.
                //
                // await waits for the backend response before
                // moving to the next line.
                const response = await getMyProduct(productId);


                // Extract the product object from the Axios response.
                //
                // response.data:
                // Contains the response body returned by the backend.
                //
                // response.data.product:
                // Contains the actual product object.
                //
                // setProduct() saves that object in React state.
                //
                // React then renders the component again using
                // the newly received product information.
                setProduct(response.data.product);


            } catch (err) {

                // If the API request fails, store an error message.
                //
                // First, try to use the message returned by the backend.
                //
                // If the backend did not provide a message,
                // display our own fallback message.
                setError(
                    err.response?.data?.message ||
                    "Unable to load product."
                );


            } finally {

                // finally runs whether the request succeeds or fails.
                //
                // Stop displaying the initial loading screen.
                setLoading(false);
            }
        };


        // Execute the function.
        //
        // Defining fetchProduct() alone does not run it.
        // This line actually starts the API request.
        fetchProduct();


    }, [productId]);


    // -------------------------------------------------------
    // 4. DISPLAY THE LOADING SCREEN
    // -------------------------------------------------------

    // If loading is true, display the loading message.
    //
    // return stops this render from reaching the main product UI.
    //
    // After the request finishes, setLoading(false) causes
    // React to render the component again.
    if (loading) {

        return (

            // min-h-screen:
            // Makes the container at least as tall as the screen.
            //
            // flex:
            // Enables Flexbox.
            //
            // items-center:
            // Vertically centres the loading message.
            //
            // justify-center:
            // Horizontally centres the loading message.
            <div className="min-h-screen flex items-center justify-center">

                Loading product...

            </div>
        );
    }


    // -------------------------------------------------------
    // 5. HANDLE ERRORS OR A MISSING PRODUCT
    // -------------------------------------------------------

    // Check two possible situations:
    //
    // error:
    // An error message was received.
    //
    // !product:
    // No product object is available.
    //
    // The || operator means OR.
    //
    // If either condition is true, show the error screen.
    if (error || !product) {

        return (

            // Add padding around the error content.
            <div className="p-6">

                {/* Display the error message. */}
                <p className="text-red-600">

                    {/*
                        Use the existing error message if available.

                        Otherwise, show "Product not found."

                        This is another example of the || operator.
                    */}
                    {error || "Product not found."}

                </p>

            </div>
        );
    }


    // -------------------------------------------------------
    // 6. CHECK WHETHER THE PRODUCT CAN BE EDITED
    // -------------------------------------------------------

    // Create a variable called canEdit.
    //
    // It stores true or false depending on the product's status.
    //
    // The lender should not see the Edit Product link when:
    //
    // 1. The original product is waiting for approval.
    // 2. The product is suspended.
    // 3. A proposed update is already waiting for approval.
    //
    // !== means "not equal to".
    //
    // && means AND.
    //
    // Every condition must be true for canEdit to become true.
    const canEdit =

        // The original product must not be pending approval.
        product.approvalStatus !== "pending" &&

        // The original product must not be suspended.
        product.approvalStatus !== "suspended" &&

        // A previous proposed update must not be pending review.
        product.pendingUpdateStatus !== "pending";


    // -------------------------------------------------------
    // 7. DISPLAY THE PRODUCT DETAILS PAGE
    // -------------------------------------------------------

    // At this point:
    //
    // - The loading process has finished.
    // - No error page needs to be displayed.
    // - A product object exists.
    // - We have calculated whether editing is allowed.
    //
    // We can now display the complete product details.
    return (

        // MAIN PAGE CONTAINER
        //
        // min-h-screen:
        // Minimum height of the full browser screen.
        //
        // bg-background:
        // Uses our custom background colour from index.css.
        //
        // p-4:
        // Adds padding around the page.
        //
        // sm:p-6:
        // Increases padding at the small breakpoint and above.
        <div className="min-h-screen bg-background p-4 sm:p-6">


            {/* MAIN CONTENT CONTAINER */}

            {/*
                max-w-6xl:
                Limits the maximum width of the content.

                mx-auto:
                Centres the container horizontally.
            */}
            <div className="max-w-6xl mx-auto">


                {/* ------------------------------------------------
                    TOP NAVIGATION AREA
                    ------------------------------------------------ */}

                {/*
                    flex:
                    Enables Flexbox.

                    flex-wrap:
                    Allows the two elements to wrap onto another line
                    when the screen is too narrow.

                    justify-between:
                    Pushes the Back link to one side
                    and the Edit link to the opposite side.

                    items-center:
                    Vertically centres the elements.

                    gap-4:
                    Adds space between them.

                    mb-6:
                    Adds space below this navigation area.
                */}
                <div className="flex flex-wrap justify-between items-center gap-4 mb-6">


                    {/* BACK TO MY PRODUCTS LINK */}

                    {/*
                        Link navigates to the lender's product list.

                        to="/lender/products":
                        Defines the destination URL.
                    */}
                    <Link
                        to="/lender/products"
                        className="flex items-center gap-2 text-accent"
                    >

                        {/* Display the left arrow icon. */}
                        <FaArrowLeft />

                        {/* Text displayed beside the icon. */}
                        My products

                    </Link>


                    {/* ------------------------------------------------
                        EDIT PRODUCT LINK
                        ------------------------------------------------ */}

                    {/*
                        Conditional rendering:

                        canEdit && (...):

                        If canEdit is true, React displays the Edit link.

                        If canEdit is false, React displays nothing
                        in this position.

                        The && operator is commonly used in React
                        for displaying elements conditionally.
                    */}
                    {canEdit && (

                        <Link

                            /*
                                Navigate to the edit page of this product.

                                product._id:
                                The MongoDB document ID stored in the product.

                                This URL matches the edit route in App.jsx.
                            */
                            to={`/lender/products/${product._id}/edit`}

                            className="flex items-center gap-2 bg-accent text-white px-4 py-3 rounded-xl"
                        >

                            {/* Display the edit icon. */}
                            <FaEdit />

                            {/* Button text. */}
                            Edit product

                        </Link>

                    )}

                </div>


                {/* ------------------------------------------------
                    MAIN PRODUCT DETAILS CARD
                    ------------------------------------------------ */}

                {/*
                    bg-surface:
                    Uses the custom surface background colour.

                    border:
                    Adds a border.

                    border-border:
                    Uses our custom border colour.

                    rounded-2xl:
                    Creates rounded corners.

                    p-5:
                    Adds internal padding.

                    sm:p-8:
                    Increases padding at the small breakpoint and above.
                */}
                <div className="bg-surface border border-border rounded-2xl p-5 sm:p-8">


                    {/* ------------------------------------------------
                        PRODUCT TITLE AND APPROVAL BADGE
                        ------------------------------------------------ */}

                    {/*
                        flex:
                        Places the title and status badge in a flex layout.

                        flex-wrap:
                        Allows the badge to move onto another line
                        if there is not enough horizontal space.

                        items-center:
                        Vertically aligns the title and badge.

                        gap-3:
                        Adds space between them.
                    */}
                    <div className="flex flex-wrap items-center gap-3">


                        {/* PRODUCT TITLE */}

                        {/*
                            text-2xl:
                            Large text size by default.

                            sm:text-3xl:
                            Larger text at the small breakpoint and above.

                            font-bold:
                            Makes the title bold.
                        */}
                        <h1 className="text-2xl sm:text-3xl font-bold">

                            {/* Display the product title from the backend. */}
                            {product.title}

                        </h1>


                        {/* PRODUCT APPROVAL STATUS */}

                        {/*
                            Render the reusable ProductStatusBadge component.

                            status={product.approvalStatus} passes the
                            current approval status as a prop.

                            ProductStatusBadge.jsx decides which colour
                            and text should be displayed.
                        */}
                        <ProductStatusBadge
                            status={product.approvalStatus}
                        />


                    </div>


                    {/* PRODUCT REFERENCE NUMBER */}

                    {/*
                        Display the product's public/reference identifier.

                        product.productId is different from product._id.

                        productId:
                        Our application's product reference, such as MMTP-10025.

                        _id:
                        The MongoDB document identifier.
                    */}
                    <p className="text-muted mt-2">

                        Reference: {product.productId}

                    </p>


                    {/* ------------------------------------------------
                        PRODUCT IMAGE AND DETAILS LAYOUT
                        ------------------------------------------------ */}

                    {/*
                        grid:
                        Enables CSS Grid.

                        grid-cols-1:
                        One column by default.

                        lg:grid-cols-2:
                        Two columns at the large breakpoint and above.

                        gap-8:
                        Adds space between the two columns.

                        mt-8:
                        Adds space above the grid.
                    */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-8">


                        {/* =================================================
                            LEFT COLUMN: PRODUCT IMAGES
                            ================================================= */}

                        <div>


                            {/* MAIN PRODUCT IMAGE */}

                            <img

                                /*
                                    Choose the first product image.

                                    product.images?.[0]:

                                    product.images:
                                    The array containing product image URLs.

                                    ?.:
                                    Optional chaining. It prevents an error
                                    if images is null or undefined.

                                    [0]:
                                    Gets the first image in the array.

                                    ||:
                                    If there is no first image, use the
                                    default product image.
                                */
                                src={
                                    product.images?.[0] ||
                                    "/images/default-product.png"
                                }


                                /* Use the product title as alternative text. */
                                alt={product.title}


                                className="w-full h-96 object-contain rounded-2xl bg-gray-50 border border-border"

                            />


                            {/* ------------------------------------------------
                                ADDITIONAL PRODUCT IMAGES
                                ------------------------------------------------ */}

                            {/*
                                Check whether there is more than one image.

                                product.images?.length:
                                Gets the number of images safely.

                                > 1:
                                Means there is at least one image
                                in addition to the main image.

                                If true, display the thumbnail grid.
                            */}
                            {product.images?.length > 1 && (

                                <div className="grid grid-cols-3 gap-3 mt-4">


                                    {/*
                                        slice(1):
                                        Creates a new array starting from index 1.

                                        Why index 1?

                                        Array positions start at zero.

                                        Index 0 = the main image.
                                        Index 1 = the second image.
                                        Index 2 = the third image.

                                        Therefore, slice(1) skips the main image
                                        because it is already displayed above.

                                        map():
                                        Creates one thumbnail for each remaining image.

                                        image:
                                        The current image URL.

                                        index:
                                        The position within the sliced array.
                                    */}
                                    {product.images.slice(1).map((image, index) => (

                                        <img

                                            // Give every thumbnail a stable key.
                                            key={`${image}-${index}`}


                                            // Use the current image URL.
                                            src={image}


                                            // Create alternative text for this image.
                                            //
                                            // index + 2:
                                            // The first thumbnail is actually
                                            // the second product image.
                                            alt={`${product.title} image ${index + 2}`}


                                            // w-full:
                                            // Fill the available width.

                                            // h-24:
                                            // Set the thumbnail height.

                                            // object-cover:
                                            // Fill the image container while
                                            // cropping excess parts if necessary.

                                            // rounded-xl:
                                            // Rounded corners.

                                            // border:
                                            // Add a border.

                                            // border-border:
                                            // Use the custom border colour.
                                            className="w-full h-24 object-cover rounded-xl border border-border"

                                        />

                                    ))}

                                </div>

                            )}

                        </div>


                        {/* =================================================
                            RIGHT COLUMN: PRODUCT INFORMATION
                            ================================================= */}

                        {/*
                            space-y-5:
                            Adds vertical space between the direct child elements.

                            This saves us from adding mt-5 to every section.
                        */}
                        <div className="space-y-5">


                            {/* ------------------------------------------------
                                PRODUCT DESCRIPTION
                                ------------------------------------------------ */}

                            <div>

                                {/* Section heading. */}
                                <h2 className="font-semibold">

                                    Description

                                </h2>


                                {/* Display the product description. */}
                                <p className="text-muted mt-2 whitespace-pre-wrap">

                                    {/*
                                        product.description:
                                        Gets the description from the product object.

                                        whitespace-pre-wrap:
                                        Preserves existing spaces and line breaks
                                        while allowing the text to wrap naturally.
                                    */}
                                    {product.description}

                                </p>

                            </div>


                            {/* ------------------------------------------------
                                PRODUCT PRICE AND OTHER INFORMATION
                                ------------------------------------------------ */}

                            {/*
                                grid:
                                Enables CSS Grid.

                                grid-cols-2:
                                Displays two columns.

                                gap-4:
                                Adds space between the information boxes.
                            */}
                            <div className="grid grid-cols-2 gap-4">


                                {/* DAILY RENTAL PRICE */}
                                <div className="p-4 rounded-xl bg-background">

                                    <p className="text-muted text-sm">

                                        Per day

                                    </p>

                                    <p className="font-bold mt-1">

                                        {/*
                                            Number():
                                            Converts the supplied value to a JavaScript number.

                                            toLocaleString():
                                            Formats the number with locale-specific separators.

                                            Example:
                                            25000 can appear as 25,000.

                                            Rs.:
                                            Displays the Sri Lankan Rupee label.
                                        */}
                                        Rs. {Number(product.pricePerDay).toLocaleString()}

                                    </p>

                                </div>


                                {/* PRODUCT DEPOSIT */}
                                <div className="p-4 rounded-xl bg-background">

                                    <p className="text-muted text-sm">

                                        Deposit

                                    </p>

                                    <p className="font-bold mt-1">

                                        {/*
                                            product.deposit || 0:

                                            If deposit is missing, null, undefined,
                                            or another falsy value, use zero.

                                            Number():
                                            Converts the value to a number.

                                            toLocaleString():
                                            Formats the number for display.
                                        */}
                                        Rs. {Number(product.deposit || 0).toLocaleString()}

                                    </p>

                                </div>


                                {/* PRODUCT CATEGORY */}
                                <div className="p-4 rounded-xl bg-background">

                                    <p className="text-muted text-sm">

                                        Category

                                    </p>

                                    <p className="font-bold mt-1">

                                        {/* Display the product category. */}
                                        {product.category}

                                    </p>

                                </div>


                                {/* PRODUCT CONDITION */}
                                <div className="p-4 rounded-xl bg-background">

                                    <p className="text-muted text-sm">

                                        Condition

                                    </p>

                                    <p className="font-bold mt-1 capitalize">

                                        {/*
                                            Display the condition.

                                            capitalize:
                                            Makes the first letter of each word
                                            appear in uppercase visually.
                                        */}
                                        {product.condition}

                                    </p>

                                </div>


                            </div>


                            {/* ------------------------------------------------
                                PRODUCT LOCATION
                                ------------------------------------------------ */}

                            <div>

                                <h2 className="font-semibold">

                                    Location

                                </h2>


                                <p className="text-muted mt-2">

                                    {/*
                                        Display the city.

                                        Optional chaining is used because
                                        product.location might be missing.
                                    */}
                                    {product.location?.city}


                                    {/*
                                        Check whether a district exists.

                                        If it exists:
                                        Display a comma followed by the district.

                                        If it does not exist:
                                        Display an empty string.

                                        The backticks create a template literal.
                                    */}
                                    {product.location?.district
                                        ? `, ${product.location.district}`
                                        : ""}


                                    {/*
                                        Check whether a country exists.

                                        If it exists:
                                        Display a comma followed by the country.

                                        Otherwise:
                                        Display nothing.
                                    */}
                                    {product.location?.country
                                        ? `, ${product.location.country}`
                                        : ""}

                                </p>

                            </div>


                            {/* ------------------------------------------------
                                INITIAL PRODUCT REJECTION REASON
                                ------------------------------------------------ */}

                            {/*
                                Conditional rendering:

                                If product.rejectionReason exists,
                                display the rejection information.

                                If there is no rejection reason,
                                display nothing.
                            */}

                            {/* Initial rejection reason */}
                            {product.rejectionReason && (

                                <div className="p-4 bg-red-50 border border-red-200 rounded-xl">


                                    {/* Rejection section heading. */}
                                    <h3 className="font-semibold text-red-700">

                                        Rejection reason

                                    </h3>


                                    {/* Display the administrator's reason. */}
                                    <p className="text-red-700 mt-2">

                                        {product.rejectionReason}

                                    </p>


                                </div>

                            )}


                            {/* ------------------------------------------------
                                PROPOSED UPDATE REVIEW STATUS
                                ------------------------------------------------ */}

                            {/*
                                pendingUpdateStatus:

                                Represents the review status of proposed changes
                                to an existing product.

                                This is different from approvalStatus.

                                approvalStatus:
                                The status of the original product.

                                pendingUpdateStatus:
                                The status of the proposed product changes.
                            */}

                            {/* Proposed update status */}
                            {product.pendingUpdateStatus && (

                                <div className="p-4 bg-background border border-border rounded-xl">


                                    <h3 className="font-semibold">

                                        Update review status

                                    </h3>


                                    {/* Display the proposed update's status. */}
                                    <p className="mt-2 capitalize">

                                        {product.pendingUpdateStatus}

                                    </p>


                                    {/* Display the proposed update rejection reason if available. */}
                                    {product.pendingUpdateRejectionReason && (

                                        <p className="text-red-700 mt-2">

                                            {product.pendingUpdateRejectionReason}

                                        </p>

                                    )}


                                </div>

                            )}


                            {/* ------------------------------------------------
                                DISPLAY THE PROPOSED CHANGES
                                ------------------------------------------------ */}

                            {/*
                                pendingChanges:

                                Contains the proposed new information
                                submitted by the lender.

                                If this value exists, show the changes
                                that are waiting for administrator approval.
                            */}

                            {/* Proposed changes */}
                            {product.pendingChanges && (

                                <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl">


                                    {/* Heading for the proposed changes section. */}
                                    <h3 className="font-semibold text-amber-800">

                                        Changes awaiting approval

                                    </h3>


                                    {/*
                                        pre:
                                        An HTML element used for preformatted text.

                                        JSON.stringify():
                                        Converts a JavaScript object into a JSON string.

                                        product.pendingChanges:
                                        The object containing the proposed changes.

                                        null:
                                        No special replacement function is used.

                                        2:
                                        Adds two spaces of indentation,
                                        making the JSON easier to read.

                                        overflow-x-auto:
                                        Allows horizontal scrolling if the content
                                        is wider than its container.

                                        whitespace-pre-wrap:
                                        Preserves formatting and allows long lines
                                        to wrap when possible.
                                    */}
                                    <pre className="text-sm overflow-x-auto mt-3 whitespace-pre-wrap">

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

                </div>

            </div>

        </div>
    );
}