/*
    FILE: ProductDetailsPage.jsx

    PURPOSE:
    This page displays the complete details of one public marketplace product.

    It:
    1. Reads the product ID from the URL.
    2. Requests the product information from the backend.
    3. Stores the received product in React state.
    4. Displays loading, error, or product information.
    5. Allows the visitor to select different product images.
    6. Shows different messages and links depending on the user's role.

    IMPORTANT:
    This page displays product information.
    It does not currently submit a rental request.
*/

// useEffect:
// Runs code after React renders the component.
// We use it to request product information from the backend.
//
// useState:
// Allows this component to store information that can change.
// Examples: product data, loading status, error message, selected image.
import { useEffect, useState } from "react";

// Link:
// Allows navigation between pages without a full browser reload.
//
// useParams:
// Reads dynamic values from the current URL.
// We use it to get the productId from /products/:productId.
import { Link, useParams } from "react-router-dom";

// FaMapMarkerAlt:
// Location marker icon used beside the product location.
//
// FaArrowLeft:
// Back arrow icon used in the link to the marketplace.
import {
    FaMapMarkerAlt,
    FaArrowLeft,
} from "react-icons/fa";

// getPublicProduct:
// A function from productApi.js.
// It sends a request to the backend to get one public product.
import { getPublicProduct } from "../../api/productApi";

// useAuth:
// A custom React hook from AuthContext.
// We use it to know whether someone is logged in
// and whether that person is a renter, lender, or admin.
import { useAuth } from "../../context/AuthContext";

// Navbar:
// Reusable navigation component displayed at the top of the page.
import Navbar from "../../components/layout/Navbar";


/*
    MAIN REACT COMPONENT

    export default:
    Makes this component the default export of this file.

    Other files can import it and use it as a page.
*/
export default function ProductDetailsPage() {

    /*
        STEP 1: GET THE PRODUCT ID FROM THE URL

        useParams() reads the dynamic URL parameters
        defined in React Router.

        In App.jsx, our route is:

        /products/:productId

        The colon means productId is a dynamic value.

        Example URL:
        /products/MMTP-202612-ABC123

        productId will contain:
        "MMTP-202612-ABC123"
    */
    const { productId } = useParams();


    /*
        STEP 2: GET AUTHENTICATION INFORMATION

        useAuth() reads the shared authentication information
        provided by AuthContext.jsx.

        user:
        Contains the currently logged-in user's information,
        including their role.

        isAuthenticated:
        Boolean value indicating whether the user is considered
        logged in by our frontend authentication context.

        We use these values later to decide which rental-related
        message and dashboard link should appear.
    */
    const { user, isAuthenticated } = useAuth();


    /*
        STEP 3: CREATE REACT STATE VARIABLES

        State is information React remembers for this component.

        When state changes, React can render the component again
        so that the screen displays the latest information.
    */


    /*
        product:
        Stores the product information received from the backend.

        Initial value: null

        Why null?
        Because when the page first opens, we have not received
        the product information yet.

        setProduct:
        Function used to update the product state.
    */
    const [product, setProduct] = useState(null);


    /*
        loading:
        Tracks whether the product request is still running.

        Initial value: true

        This means the page initially displays its loading message
        instead of trying to display product information
        that has not arrived yet.
    */
    const [loading, setLoading] = useState(true);


    /*
        error:
        Stores an error message if the product request fails.

        Initial value: an empty string.

        setError:
        Updates the error message when something goes wrong.
    */
    const [error, setError] = useState("");


    /*
        selectedImage:
        Stores the image URL currently displayed as the large image.

        Initial value: an empty string.

        Later, after receiving the product from the backend,
        we set this to the first product image.

        setSelectedImage:
        Changes the large image when the user clicks a thumbnail.
    */
    const [selectedImage, setSelectedImage] = useState("");


    /*
        STEP 4: FETCH PRODUCT DETAILS FROM THE BACKEND

        useEffect() runs this effect after the component renders.

        [productId] is the dependency array.

        It tells React to run this effect:
        - When this component first appears.
        - Again if productId changes.

        Example:
        If the visitor moves from product A to product B,
        React runs the effect again to fetch product B.
    */
    useEffect(() => {

        /*
            We define an async function inside useEffect.

            Why?

            API requests take time and return Promises.

            async/await allows us to wait for the API response
            without blocking the entire browser.

            We define the function here because the effect callback
            itself should not be an async function.
        */
        const fetchProduct = async () => {

            /*
                Start the loading process.

                This is especially important when productId changes.
                We want to show the loading state while requesting
                the newly selected product.
            */
            setLoading(true);

            /*
                Clear any previous error message.

                For example, if the previous product request failed,
                we don't want that old error to remain while
                requesting another product.
            */
            setError("");


            /*
                try:
                Starts a block of code that may produce an error.

                We put the API request and response handling here
                because network requests can fail.
            */
            try {

                /*
                    Call getPublicProduct() from productApi.js.

                    productId is passed as an argument.

                    In productApi.js, the function is:

                    getPublicProduct = (id) =>
                        api.get(`/products/public/${id}`);

                    So this call sends a GET request to:

                    /products/public/MMTP-202612-ABC123

                    The Axios instance adds the configured base URL
                    and handles the HTTP request.

                    await:
                    Waits until the request succeeds or fails.
                */
                const response = await getPublicProduct(productId);


                /*
                    Extract the product from the API response.

                    response:
                    The complete Axios response object.

                    response.data:
                    The response body returned by our backend.

                    response.data.product:
                    The product object inside that response body.

                    This assumes the backend sends a response
                    with a product property.

                    Example response structure:

                    {
                        "success": true,
                        "product": {
                            "productId": "MMTP-202612-ABC123",
                            "title": "Canon DSLR Camera"
                        }
                    }
                */
                const data = response.data.product;


                /*
                    Save the received product in React state.

                    React notices this state update and renders
                    the component again with the new product data.
                */
                setProduct(data);


                /*
                    Select the first product image automatically.

                    data.images?.[0]:

                    data.images:
                    The array containing the product's image URLs.

                    ?.:
                    Optional chaining.
                    It prevents an error if images is null
                    or undefined.

                    [0]:
                    Gets the first item in the array.

                    ||:
                    If the first image is missing or empty,
                    use the default product image instead.

                    This gives the large image area something
                    to display even if the product has no images.
                */
                setSelectedImage(
                    data.images?.[0] ||
                    "/images/default-product.png"
                );

            } catch (err) {

                /*
                    Handle an error if the request fails.

                    err:
                    The error object returned by Axios or JavaScript.

                    err.response:
                    Contains the HTTP response when the server
                    actually returned an error response.

                    err.response?.data?.message:

                    We try to get the message sent by the backend.

                    Optional chaining prevents errors if:
                    - response does not exist.
                    - data does not exist.
                    - message does not exist.

                    ||:
                    If the backend message is unavailable,
                    show our own fallback message.
                */
                setError(
                    err.response?.data?.message ||
                    "Product could not be found."
                );

            } finally {

                /*
                    finally runs whether the try block succeeds
                    or the catch block handles an error.

                    We set loading to false because the request
                    has finished.

                    The page can now display either:
                    - The product.
                    - An error message.
                */
                setLoading(false);
            }
        };


        /*
            Actually start the API request.

            Defining fetchProduct above does not execute it.
            We must call it to start the process.
        */
        fetchProduct();


        /*
            Dependency array:

            [productId]

            React watches productId.

            If productId changes, the effect runs again.

            This makes the same page reusable for different products
            without needing a completely different component.
        */
    }, [productId]);


    /*
        STEP 5: DISPLAY THE LOADING STATE

        This is an early return.

        If loading is true, React returns this JSX immediately
        and does not continue to the error or main product page JSX.

        This is called conditional rendering.
    */
    if (loading) {
        return (
            <div className="min-h-screen bg-background">

                {/* Show the shared navigation bar at the top. */}
                <Navbar />

                {/* Display a loading message while waiting for the API. */}
                <div className="flex items-center justify-center py-20 text-muted">
                    Loading product...
                </div>

            </div>
        );
    }


    /*
        STEP 6: DISPLAY THE ERROR STATE

        This condition checks two things:

        error:
        Did the API request produce an error message?

        !product:
        Is there no product information?

        || means OR.

        Therefore, show this page if:
        - An error exists, OR
        - Product information is missing.

        ! is the logical NOT operator.
        !product is true when product is null, undefined, etc.
    */
    if (error || !product) {
        return (
            <div className="min-h-screen bg-background">

                {/* Keep the navigation visible even when the product fails to load. */}
                <Navbar />

                <main className="p-6">

                    {/* Give the visitor a way to return to the marketplace. */}
                    <Link
                        to="/products"
                        className="text-accent"
                    >

                        {/* Display the back arrow icon. */}
                        <FaArrowLeft className="inline mr-2" />

                        Back to products
                    </Link>


                    {/* Display the actual error message if one exists.
                        Otherwise, show a general product-not-found message. */}
                    <div className="mt-8 text-red-600">
                        {error || "Product not found"}
                    </div>

                </main>

            </div>
        );
    }


    /*
        STEP 7: DISPLAY THE COMPLETE PRODUCT PAGE

        If execution reaches this point:

        - The loading process has finished.
        - There is no error.
        - A product object exists.

        Therefore, we can display the actual product details.
    */
    return (
        <div className="min-h-screen bg-background">

            {/* 
                NAVIGATION

                Navbar is a reusable component.
                We import it instead of writing the navigation
                HTML and styling again in every page.
            */}
            <Navbar />


            {/* 
                MAIN PAGE CONTENT

                max-w-7xl:
                Prevents the content from becoming excessively wide.

                mx-auto:
                Centres the content horizontally.

                p-4:
                Adds padding on small screens.

                sm:p-6:
                Uses larger padding from the small-screen breakpoint.

                lg:p-8:
                Uses even larger padding on large screens.
            */}
            <main className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">


                {/* 
                    BACK TO MARKETPLACE

                    Link navigates to /products.

                    This is client-side navigation.
                    React Router handles the page change without
                    a full browser reload.
                */}
                <Link
                    to="/products"
                    className="text-accent flex items-center gap-2 mb-6"
                >

                    {/* Back arrow icon. */}
                    <FaArrowLeft />

                    Back to products
                </Link>


                {/* 
                    MAIN TWO-COLUMN LAYOUT

                    grid:
                    Uses CSS Grid for arranging the two main sections.

                    grid-cols-1:
                    On smaller screens, use one column.
                    The image section appears above the details section.

                    lg:grid-cols-2:
                    On large screens, use two equal columns.

                    gap-8:
                    Adds space between the image and details sections.
                */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">


                    {/* 
                        SECTION 1: PRODUCT IMAGES

                        This section contains:
                        - One large selected image.
                        - Smaller clickable thumbnails when
                          the product has multiple images.
                    */}
                    <section>


                        {/* 
                            LARGE IMAGE CONTAINER

                            bg-surface:
                            Uses our custom surface background colour.

                            rounded-2xl:
                            Gives the container rounded corners.

                            border border-border:
                            Adds a border using our custom border colour.

                            overflow-hidden:
                            Hides anything extending outside the rounded
                            container boundaries.
                        */}
                        <div className="bg-surface rounded-2xl border border-border overflow-hidden">


                            {/* 
                                MAIN PRODUCT IMAGE

                                src:
                                The URL of the currently selected image.

                                alt:
                                Alternative text describing the image.

                                w-full:
                                Makes the image use the full available width.

                                h-[400px]:
                                Sets the image height to 400px by default.

                                sm:h-[500px]:
                                Increases the height to 500px
                                at the small-screen breakpoint and above.

                                object-contain:
                                Displays the entire image without cropping it.

                                bg-gray-50:
                                Adds a very light grey background behind the image.
                            */}
                            <img
                                src={selectedImage}
                                alt={product.title}
                                className="w-full h-[400px] sm:h-[500px] object-contain bg-gray-50"

                                /*
                                    onError:
                                    This browser event runs if the image
                                    cannot load successfully.

                                    event.currentTarget:
                                    Refers to the actual img element
                                    that triggered this event.

                                    We replace its source with our
                                    default product image.
                                */
                                onError={(event) => {
                                    event.currentTarget.src =
                                        "/images/default-product.png";
                                }}
                            />

                        </div>


                        {/* 
                            IMAGE THUMBNAILS

                            product.images?.length > 1:

                            Check whether the product has an images array
                            containing more than one image.

                            If it does, display the thumbnail section.

                            If it has only one image or no images,
                            this section is not displayed.
                        */}
                        {product.images?.length > 1 && (
                            <div className="flex gap-3 mt-4 overflow-x-auto">


                                {/* 
                                    .map():

                                    map() loops through the images array
                                    and creates one button for each image.

                                    image:
                                    The current image URL.

                                    index:
                                    The current image's position in the array.

                                    Example:
                                    First image  -> index 0
                                    Second image -> index 1
                                    Third image  -> index 2
                                */}
                                {product.images.map((image, index) => (

                                    <button

                                        /*
                                            key:

                                            React needs a key to identify
                                            each repeated element.

                                            We combine the image URL and index
                                            to create a key for this thumbnail.
                                        */
                                        key={`${image}-${index}`}

                                        /*
                                            When a visitor clicks a thumbnail,
                                            setSelectedImage updates the state.

                                            React then renders the large image
                                            using the newly selected URL.
                                        */
                                        onClick={() => setSelectedImage(image)}

                                        /*
                                            shrink-0:
                                            Prevents thumbnails from shrinking
                                            when the row runs out of space.

                                            border-2:
                                            Gives the button a 2px border.

                                            rounded-xl:
                                            Rounds the corners.

                                            overflow-hidden:
                                            Clips the thumbnail image
                                            to the rounded button boundary.

                                            The template literal adds a
                                            different border colour depending
                                            on whether this image is selected.
                                        */
                                        className={`shrink-0 border-2 rounded-xl overflow-hidden ${
                                            selectedImage === image
                                                ? "border-accent"
                                                : "border-border"
                                        }`}
                                    >

                                        {/* Small preview of this image. */}
                                        <img
                                            src={image}
                                            alt={`${product.title} ${index + 1}`}
                                            className="w-20 h-20 object-cover"
                                        />

                                    </button>
                                ))}

                            </div>
                        )}

                    </section>


                    {/* 
                        SECTION 2: PRODUCT DETAILS

                        This section displays the product's:
                        - Category
                        - Title
                        - Location
                        - Rental prices
                        - Condition
                        - Deposit
                        - Description
                        - Availability
                        - Role-based information and links
                    */}
                    <section className="bg-surface border border-border rounded-2xl p-6 sm:p-8">


                        {/* 
                            CATEGORY

                            Displays the product's category
                            received from the backend.

                            Example: Electronics, Vehicles, Tools.
                        */}
                        <p className="text-sm text-accent font-medium">
                            {product.category}
                        </p>


                        {/* 
                            PRODUCT TITLE

                            h1 is the main heading of this page.

                            product.title comes from the product object.

                            Example: Canon DSLR Camera.
                        */}
                        <h1 className="text-3xl font-bold mt-2">
                            {product.title}
                        </h1>


                        {/* 
                            PRODUCT LOCATION

                            FaMapMarkerAlt displays a location icon.

                            product.location?.city:
                            Gets the city if the location object exists.

                            product.location?.district:
                            Gets the district if the location object exists.

                            The ternary operator checks whether a district
                            value exists.

                            If it exists, display a comma and the district.
                            Otherwise, display an empty string.
                        */}
                        <p className="text-muted mt-4 flex items-center gap-2">
                            <FaMapMarkerAlt />

                            {product.location?.city}

                            {product.location?.district
                                ? `, ${product.location.district}`
                                : ""}
                        </p>


                        {/* 
                            RENTAL PRICE SECTION

                            mt-6:
                            Adds space above this section.

                            border-b:
                            Adds a bottom border.

                            border-border:
                            Uses our custom border colour.

                            pb-6:
                            Adds space inside the bottom of the section.
                        */}
                        <div className="mt-6 border-b border-border pb-6">


                            {/* Small label describing the price. */}
                            <p className="text-sm text-muted">
                                Rental price
                            </p>


                            {/* 
                                DAILY RENTAL PRICE

                                Number():
                                Converts the price into a JavaScript number.

                                toLocaleString():
                                Formats the number using the visitor's
                                browser locale.

                                Example:
                                15000 may display as 15,000.

                                Rs. is the currency label.
                            */}
                            <p className="text-3xl font-bold mt-1">
                                Rs. {Number(product.pricePerDay).toLocaleString()}


                                {/* 
                                    {" "} inserts a space in JSX.

                                    "per day" explains that the displayed
                                    amount is the daily rental price.
                                */}
                                <span className="text-base text-muted font-normal">
                                    {" "}per day
                                </span>
                            </p>


                            {/* 
                                HOURLY RENTAL PRICE

                                != null checks that pricePerHour
                                is neither null nor undefined.

                                If a value exists, display the hourly price.

                                If it does not exist, hide this paragraph.
                            */}
                            {product.pricePerHour != null && (
                                <p className="text-muted mt-2">
                                    Rs. {Number(product.pricePerHour).toLocaleString()} per hour
                                </p>
                            )}


                            {/* 
                                ORIGINAL PRICE

                                If oldPrice exists, display it.

                                line-through:
                                Draws a line through the text.

                                This is commonly used to show an older
                                or original price.
                            */}
                            {product.oldPrice != null && (
                                <p className="text-muted text-sm mt-2 line-through">
                                    Original price: Rs. {Number(product.oldPrice).toLocaleString()}
                                </p>
                            )}

                        </div>


                        {/* 
                            CONDITION AND DEPOSIT

                            grid:
                            Creates a CSS Grid layout.

                            grid-cols-2:
                            Divides the available space into two columns.

                            gap-4:
                            Adds space between the two columns.

                            The first card displays condition.
                            The second card displays the deposit.
                        */}
                        <div className="grid grid-cols-2 gap-4 mt-6">


                            {/* CONDITION CARD */}
                            <div className="p-4 bg-background rounded-xl">

                                <p className="text-sm text-muted">
                                    Condition
                                </p>

                                {/* 
                                    capitalize:
                                    Capitalizes the first letter of each word
                                    visually.

                                    Example: "good" appears as "Good".
                                */}
                                <p className="font-semibold capitalize mt-1">
                                    {product.condition}
                                </p>

                            </div>


                            {/* DEPOSIT CARD */}
                            <div className="p-4 bg-background rounded-xl">

                                <p className="text-sm text-muted">
                                    Deposit
                                </p>

                                {/* 
                                    product.deposit || 0:

                                    If deposit is missing or another falsy
                                    value such as 0, use 0.

                                    Number():
                                    Converts the result to a number.

                                    toLocaleString():
                                    Adds suitable number formatting.
                                */}
                                <p className="font-semibold mt-1">
                                    Rs. {Number(product.deposit || 0).toLocaleString()}
                                </p>

                            </div>

                        </div>


                        {/* 
                            PRODUCT DESCRIPTION

                            mt-6:
                            Adds space above the description section.
                        */}
                        <div className="mt-6">

                            {/* Section heading. */}
                            <h2 className="font-semibold text-lg">
                                Description
                            </h2>

                            {/* 
                                product.description:
                                Displays the description saved for the product.

                                leading-7:
                                Increases the line height to improve readability.

                                mt-3:
                                Adds space above the paragraph.

                                whitespace-pre-wrap:
                                Preserves line breaks and repeated spaces
                                in the description text while allowing
                                the text to wrap naturally.
                            */}
                            <p className="text-muted leading-7 mt-3 whitespace-pre-wrap">
                                {product.description}
                            </p>

                        </div>


                        {/* 
                            PRODUCT AVAILABILITY

                            Displays the dates during which the product
                            is available for rental, based on the
                            availability object received from the backend.
                        */}
                        <div className="mt-6">

                            <h2 className="font-semibold">
                                Availability
                            </h2>


                            <p className="text-muted mt-2">

                                {/*
                                    START DATE:

                                    Check whether startDate exists.

                                    If it exists:
                                    - Create a JavaScript Date object.
                                    - Convert it into a readable date string.

                                    If it does not exist:
                                    Display "Available immediately".
                                */}
                                {product.availability?.startDate
                                    ? new Date(product.availability.startDate).toLocaleDateString()
                                    : "Available immediately"}


                                {/* Display a separator between the dates. */}
                                {" — "}


                                {/*
                                    END DATE:

                                    If endDate exists, format and display it.

                                    Otherwise, display "No end date specified".
                                */}
                                {product.availability?.endDate
                                    ? new Date(product.availability.endDate).toLocaleDateString()
                                    : "No end date specified"}

                            </p>

                        </div>


                        {/* 
                            RENTAL ACTION AREA

                            This area changes depending on the
                            visitor's authentication status and role.

                            A guest sees a login link.
                            A renter sees renter-related information.
                            A lender sees lender-related information.
                            An admin sees administrator-related information.
                        */}
                        <div className="mt-8">


                            {/* 
                                GUEST USER

                                !isAuthenticated:

                                The exclamation mark means NOT.

                                Therefore, this condition is true
                                when the visitor is not authenticated.

                                The guest receives a link to the login page.
                            */}
                            {!isAuthenticated && (
                                <Link
                                    to="/login"
                                    className="block text-center bg-accent text-white py-3 rounded-xl font-semibold hover:opacity-90 transition"
                                >
                                    Login to rent this product
                                </Link>
                            )}


                            {/* 
                                RENTER USER

                                Both conditions must be true:

                                1. isAuthenticated must be true.
                                2. user?.role must equal "renter".

                                && means AND.

                                ?. safely checks the role even if user
                                is temporarily null or undefined.
                            */}
                            {isAuthenticated && user?.role === "renter" && (
                                <div className="space-y-3">


                                    {/* Informational message for renters. */}
                                    <div className="bg-background border border-border rounded-xl p-4">

                                        <p className="font-semibold text-secondary">
                                            Interested in renting this product?
                                        </p>

                                        <p className="text-sm text-muted mt-1">
                                            Rental requests will be available soon.
                                        </p>

                                    </div>


                                    {/* Link to the renter dashboard. */}
                                    <Link
                                        to="/renter"
                                        className="block text-center bg-accent text-white py-3 rounded-xl font-semibold hover:opacity-90 transition"
                                    >
                                        Go to Renter Dashboard
                                    </Link>

                                </div>
                            )}


                            {/* 
                                LENDER USER

                                Display this section only when:
                                - The user is authenticated.
                                - The user's role is "lender".

                                Lenders cannot submit rental requests
                                through this page.
                            */}
                            {isAuthenticated && user?.role === "lender" && (
                                <div className="bg-background border border-border rounded-xl p-4">

                                    <p className="font-semibold text-secondary">
                                        You are logged in as a lender
                                    </p>

                                    <p className="text-sm text-muted mt-1">
                                        Lender accounts cannot submit rental requests.
                                    </p>


                                    {/* Link to the lender dashboard. */}
                                    <Link
                                        to="/lender"
                                        className="inline-block mt-3 text-accent font-semibold hover:underline"
                                    >
                                        Go to Lender Dashboard
                                    </Link>

                                </div>
                            )}


                            {/* 
                                ADMIN USER

                                Display this section only when:
                                - The user is authenticated.
                                - The user's role is "admin".

                                Administrators are not allowed to
                                submit rental requests from this page.
                            */}
                            {isAuthenticated && user?.role === "admin" && (
                                <div className="bg-background border border-border rounded-xl p-4">

                                    <p className="font-semibold text-secondary">
                                        You are logged in as an administrator
                                    </p>

                                    <p className="text-sm text-muted mt-1">
                                        Rental requests are not available for administrator accounts.
                                    </p>


                                    {/* Link to the admin dashboard. */}
                                    <Link
                                        to="/admin"
                                        className="inline-block mt-3 text-accent font-semibold hover:underline"
                                    >
                                        Go to Admin Dashboard
                                    </Link>

                                </div>
                            )}

                        </div>

                    </section>

                </div>

            </main>

        </div>
    );
}