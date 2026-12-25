/*
    PUBLIC PRODUCTS PAGE

    This page displays all publicly available products in the MMTP marketplace.

    Main responsibilities:

    1. Fetch products from the backend.
    2. Display products using ProductCard.
    3. Allow visitors to search for products.
    4. Allow visitors to filter products by category and city.
    5. Allow visitors to filter by minimum and maximum daily price.
    6. Display loading and error messages.
    7. Support pagination (Previous and Next pages).

    This page does not create products or update product information.
    It mainly retrieves and displays public product information.
*/


// useEffect:
// Runs code after React renders the component.
// We use it to fetch products when the page number changes.
//
// useState:
// Stores information that can change while the user uses the page.
// Examples: products, loading status, search text and current page.
import { useEffect, useState } from "react";


// FaSearch:
// Search icon displayed beside the search input.
//
// FaSlidersH:
// Filter/sliders icon displayed inside the Apply filters button.
import {
    FaSearch,
    FaSlidersH
} from "react-icons/fa";


// Import the API function responsible for retrieving public products.
//
// This function is defined in productApi.js.
// It sends a GET request to the backend public products endpoint.
import { getPublicProducts } from "../../api/productApi";


// Import the reusable ProductCard component.
//
// This component displays ONE product.
// We will use it repeatedly for every product returned by the backend.
import ProductCard from "../../components/products/ProductCard";


// Import the shared navigation bar.
//
// This allows visitors to navigate to Home, Marketplace, Login,
// Register and their dashboard when authenticated.
import Navbar from "../../components/layout/Navbar";


// Define the PublicProductsPage React component.
//
// React renders this component when the visitor opens /products.
export default function PublicProductsPage() {

    // -------------------------------------------------------
    // 1. PRODUCT DATA AND REQUEST STATUS
    // -------------------------------------------------------

    // Store the products returned by the backend.
    //
    // [] means the initial value is an empty array.
    //
    // Later, when the backend returns products,
    // setProducts() updates this array.
    const [products, setProducts] = useState([]);

    // Track whether the page is currently loading products.
    //
    // true means products are being loaded initially.
    // false means the loading operation has finished.
    const [loading, setLoading] = useState(true);

    // Store an error message if the API request fails.
    //
    // An empty string means there is currently no error message.
    const [error, setError] = useState("");


    // -------------------------------------------------------
    // 2. SEARCH AND FILTER STATES
    // -------------------------------------------------------

    // Store the text entered into the search input.
    //
    // Example: "Canon camera"
    const [search, setSearch] = useState("");

    // Store the category selected by the visitor.
    //
    // Example: "Electronics", "Vehicles" or "Photography".
    //
    // Empty string means all categories.
    const [category, setCategory] = useState("");

    // Store the city entered by the visitor.
    //
    // Example: "Colombo".
    const [city, setCity] = useState("");

    // Store the minimum daily rental price.
    //
    // Example: "500".
    //
    // Input values normally arrive as strings,
    // even when the input type is number.
    const [minPrice, setMinPrice] = useState("");

    // Store the maximum daily rental price.
    //
    // Example: "5000".
    const [maxPrice, setMaxPrice] = useState("");


    // -------------------------------------------------------
    // 3. PAGINATION STATES
    // -------------------------------------------------------

    // Store the page number currently being displayed.
    //
    // We start from page 1.
    const [page, setPage] = useState(1);

    // Store the total number of pages returned by the backend.
    //
    // We initially assume there is at least one page.
    const [pages, setPages] = useState(1);


    // -------------------------------------------------------
    // 4. FETCH PRODUCTS FROM THE BACKEND
    // -------------------------------------------------------

    // This asynchronous function retrieves public products.
    //
    // currentPage is the page number we want to retrieve.
    //
    // If no argument is provided, it uses the current page state.
    const fetchProducts = async (currentPage = page) => {

        // Show the loading message while the request is running.
        setLoading(true);

        // Clear any previous error message.
        setError("");

        try {

            // Create an object containing the query parameters
            // that will be sent to the backend.
            //
            // page: Which page of products we want.
            //
            // limit: Maximum number of products requested per page.
            //
            // Example:
            // {
            //     page: 1,
            //     limit: 12
            // }
            const params = {
                page: currentPage,
                limit: 12,
            };


            // Add the search parameter only when the visitor
            // has entered non-empty search text.
            //
            // trim() removes spaces from the beginning and end.
            //
            // Example:
            // "  Canon camera  ".trim()
            // becomes "Canon camera".
            if (search.trim()) {
                params.search = search.trim();
            }


            // Add the category only when a category was selected.
            //
            // If category is an empty string,
            // we do not add this parameter.
            if (category) {
                params.category = category;
            }


            // Add the city only when the visitor has entered one.
            //
            // trim() removes unnecessary spaces.
            if (city.trim()) {
                params.city = city.trim();
            }


            // Add the minimum price only when the input is not empty.
            //
            // We use !== "" instead of a simple truthy check
            // because 0 is a valid minimum price.
            if (minPrice !== "") {
                params.minPrice = minPrice;
            }


            // Add the maximum price only when the input is not empty.
            //
            // Again, 0 is allowed as a valid value.
            if (maxPrice !== "") {
                params.maxPrice = maxPrice;
            }


            // Send the GET request to the backend.
            //
            // getPublicProducts() is imported from productApi.js.
            //
            // params is passed as query parameters.
            //
            // Axios converts the object into URL parameters.
            const response = await getPublicProducts(params);


            // Extract the products from the backend response.
            //
            // response.data is the response body returned by Axios.
            // response.data.products contains the product array.
            //
            // If products is missing or undefined,
            // use an empty array instead.
            setProducts(response.data.products || []);


            // Extract the total number of pages from the backend.
            //
            // If pages is missing or undefined,
            // use 1 as the fallback value.
            setPages(response.data.pages || 1);


        } catch (err) {

            // If the request fails, display a useful error message.
            //
            // err.response?.data?.message:
            // Try to read the error message sent by the backend.
            //
            // The ?. operator prevents an error if one of these
            // properties does not exist.
            //
            // If no backend message exists,
            // display our own fallback message.
            setError(
                err.response?.data?.message ||
                "Unable to load products."
            );

        } finally {

            // This section runs whether the request succeeds or fails.
            //
            // Stop showing the loading state.
            setLoading(false);
        }
    };


    // -------------------------------------------------------
    // 5. AUTOMATICALLY LOAD PRODUCTS WHEN THE PAGE CHANGES
    // -------------------------------------------------------

    // useEffect runs after React renders this component.
    //
    // fetchProducts(page) requests products for the current page.
    //
    // [page] is the dependency array.
    //
    // When page changes, this effect runs again.
    //
    // Example:
    // page changes from 1 to 2.
    // React renders again.
    // This effect requests products from page 2.
    useEffect(() => {

        fetchProducts(page);

    }, [page]);


    // -------------------------------------------------------
    // 6. HANDLE SEARCH AND FILTER SUBMISSION
    // -------------------------------------------------------

    // This function runs when the visitor submits the search form.
    //
    // The event parameter represents the form submission event.
    const handleSearch = (event) => {

        // Stop the browser from performing its default form submission.
        //
        // Without this, the browser may refresh the entire page.
        event.preventDefault();


        // If we are already on page 1,
        // changing the page state to 1 would not cause a new render
        // because the value has not changed.
        //
        // Therefore, directly fetch products using the latest filters.
        if (page === 1) {

            fetchProducts(1);

        } else {

            // If we are on another page,
            // return to page 1.
            //
            // Changing page triggers the useEffect above.
            // That effect fetches products using the current filters.
            setPage(1);
        }
    };


    // -------------------------------------------------------
    // 7. CLEAR ALL SEARCH AND FILTER VALUES
    // -------------------------------------------------------

    // This function runs when the visitor clicks Clear filters.
    const clearFilters = () => {

        // Reset the search input.
        setSearch("");

        // Reset the category selection.
        setCategory("");

        // Reset the city input.
        setCity("");

        // Remove the minimum price filter.
        setMinPrice("");

        // Remove the maximum price filter.
        setMaxPrice("");

        // Return to the first page.
        setPage(1);


        // Fetch all products without search or filter parameters.
        //
        // This is a direct API request.
        //
        // We pass only page and limit.
        setLoading(true);
        setError("");

        getPublicProducts({
            page: 1,
            limit: 12,
        })

            // If the request succeeds, update the product list.
            .then((response) => {

                setProducts(response.data.products || []);

                setPages(response.data.pages || 1);
            })

            // If the request fails, show the error message.
            .catch((err) => {

                setError(
                    err.response?.data?.message ||
                    "Unable to load products."
                );
            })

            // Whether successful or unsuccessful,
            // stop showing the loading state.
            .finally(() => {

                setLoading(false);
            });
    };


    // -------------------------------------------------------
    // 8. DISPLAY THE PAGE
    // -------------------------------------------------------

    // return tells React what should appear on the screen.
    return (

        // Main page wrapper.
        //
        // min-h-screen:
        // The page should be at least as tall as the browser screen.
        //
        // bg-background:
        // Use our custom background colour from index.css.
        <div className="min-h-screen bg-background">


            {/* ------------------------------------------------
                SHARED NAVIGATION
                ------------------------------------------------ */}

            {/* Display the same navigation component used elsewhere. */}
            <Navbar />


            {/* ------------------------------------------------
                MAIN CONTENT CONTAINER
                ------------------------------------------------ */}

            {/* max-w-7xl:
                Restricts the maximum content width.

                mx-auto:
                Centres the content horizontally.

                px-4:
                Adds horizontal padding.

                py-8:
                Adds vertical padding.
            */}
            <main className="max-w-7xl mx-auto px-4 py-8">


                {/* ------------------------------------------------
                    PAGE HEADING
                    ------------------------------------------------ */}

                {/* Adds space below the page heading. */}
                <div className="mb-8">

                    {/* Main heading of the marketplace page. */}
                    <h1 className="text-3xl font-bold text-secondary">
                        Explore products
                    </h1>

                    {/* Short explanation below the heading. */}
                    <p className="text-muted mt-2">
                        Find products available for rent around you.
                    </p>

                </div>


                {/* ------------------------------------------------
                    SEARCH AND FILTER FORM
                    ------------------------------------------------ */}

                {/*

                    onSubmit:
                    Runs handleSearch when the form is submitted.

                    className:
                    Gives the form its background, border, rounded corners,
                    padding and bottom margin.
                */}
                <form
                    onSubmit={handleSearch}
                    className="bg-surface border border-border rounded-2xl p-5 mb-8"
                >

                    {/*

                        Responsive filter layout.

                        grid-cols-1:
                        One column on small screens.

                        md:grid-cols-2:
                        Two columns on medium screens.

                        lg:grid-cols-3:
                        Three columns on large screens.

                        gap-4:
                        Adds spacing between the grid items.
                    */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">


                        {/* ------------------------------------------------
                            SEARCH INPUT
                            ------------------------------------------------ */}

                        {/*

                            lg:col-span-2:
                            On large screens, the search section occupies
                            two grid columns instead of one.

                            This gives the search input more space.
                        */}
                        <div className="lg:col-span-2">

                            {/* Label describing the input. */}
                            <label className="text-sm font-medium block mb-2">
                                Search
                            </label>

                            {/*

                                This wrapper places the search icon
                                and the input next to each other.

                                flex:
                                Places children horizontally.

                                items-center:
                                Vertically centres the icon and input.

                                border:
                                Displays a border around the input area.

                                px-3:
                                Adds horizontal padding.
                            */}
                            <div className="flex items-center border border-border rounded-xl px-3">

                                {/* Search icon from react-icons. */}
                                <FaSearch className="text-muted" />


                                {/*

                                    Controlled React input.

                                    value={search}:
                                    The input displays the search state.

                                    onChange:
                                    Updates the search state whenever
                                    the visitor types something.

                                    e.target.value:
                                    Gets the current text from the input.

                                    placeholder:
                                    Displays guidance before the visitor types.

                                    bg-transparent:
                                    Removes the input's separate background.

                                    outline-none:
                                    Removes the browser's default outline
                                    styling.

                                    px-3 py-3:
                                    Adds space inside the input.
                                */}
                                <input
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Search products..."
                                    className="w-full bg-transparent outline-none px-3 py-3"
                                />

                            </div>

                        </div>


                        {/* ------------------------------------------------
                            CATEGORY FILTER
                            ------------------------------------------------ */}

                        <div>

                            {/* Label for the category dropdown. */}
                            <label className="text-sm font-medium block mb-2">
                                Category
                            </label>

                            {/*

                                select creates a dropdown menu.

                                value={category}:
                                Shows the currently selected category.

                                onChange:
                                Updates the category state when the selection changes.

                                Each option has a value that will be sent
                                to the backend when the form is submitted.
                            */}
                            <select
                                value={category}
                                onChange={(e) => setCategory(e.target.value)}
                                className="w-full border border-border rounded-xl px-3 py-3 bg-background"
                            >

                                {/* Empty value means no category filter. */}
                                <option value="">All categories</option>

                                {/* Available product categories. */}
                                <option value="Electronics">Electronics</option>
                                <option value="Photography">Photography</option>
                                <option value="Vehicles">Vehicles</option>
                                <option value="Tools">Tools</option>
                                <option value="Furniture">Furniture</option>
                                <option value="Sports">Sports</option>
                                <option value="Fashion">Fashion</option>
                                <option value="Home Appliances">Home Appliances</option>
                                <option value="Gaming">Gaming</option>
                                <option value="Others">Others</option>

                            </select>

                        </div>


                        {/* ------------------------------------------------
                            CITY FILTER
                            ------------------------------------------------ */}

                        <div>

                            {/* Label for the city input. */}
                            <label className="text-sm font-medium block mb-2">
                                City
                            </label>

                            {/*

                                value={city}:
                                Displays the current city state.

                                onChange:
                                Updates the city state as the visitor types.

                                placeholder:
                                Shows Colombo as an example.
                            */}
                            <input
                                value={city}
                                onChange={(e) => setCity(e.target.value)}
                                placeholder="Colombo"
                                className="w-full border border-border rounded-xl px-3 py-3 bg-background"
                            />

                        </div>


                        {/* ------------------------------------------------
                            MINIMUM DAILY PRICE FILTER
                            ------------------------------------------------ */}

                        <div>

                            {/* Label for the minimum price. */}
                            <label className="text-sm font-medium block mb-2">
                                Minimum price / day
                            </label>

                            {/*

                                type="number":
                                Requests numeric input.

                                min="0":
                                The browser should not accept a value
                                below zero through normal number controls.

                                value and onChange:
                                Connect this input to minPrice state.
                            */}
                            <input
                                type="number"
                                min="0"
                                value={minPrice}
                                onChange={(e) => setMinPrice(e.target.value)}
                                className="w-full border border-border rounded-xl px-3 py-3 bg-background"
                            />

                        </div>


                        {/* ------------------------------------------------
                            MAXIMUM DAILY PRICE FILTER
                            ------------------------------------------------ */}

                        <div>

                            {/* Label for the maximum price. */}
                            <label className="text-sm font-medium block mb-2">
                                Maximum price / day
                            </label>

                            {/*

                                This works like the minimum price input.

                                The visitor enters the highest daily price
                                they are willing to consider.
                            */}
                            <input
                                type="number"
                                min="0"
                                value={maxPrice}
                                onChange={(e) => setMaxPrice(e.target.value)}
                                className="w-full border border-border rounded-xl px-3 py-3 bg-background"
                            />

                        </div>

                    </div>


                    {/* ------------------------------------------------
                        APPLY AND CLEAR BUTTONS
                        ------------------------------------------------ */}

                    {/*

                        flex:
                        Places buttons horizontally when space allows.

                        flex-wrap:
                        Allows buttons to move to another line
                        when there is not enough space.

                        gap-3:
                        Adds space between buttons.

                        mt-5:
                        Adds space above this button section.
                    */}
                    <div className="flex flex-wrap gap-3 mt-5">


                        {/* APPLY FILTERS BUTTON */}

                        {/*

                            type="submit":
                            Submits the surrounding form.

                            This triggers handleSearch.

                            flex items-center:
                            Places the icon and button text in one row.

                            gap-2:
                            Adds space between the icon and text.

                            bg-accent:
                            Uses the custom accent colour.

                            text-white:
                            Makes the button text white.

                            px-5 py-3:
                            Adds internal horizontal and vertical padding.

                            rounded-xl:
                            Gives the button rounded corners.

                            hover:opacity-90:
                            Makes the button slightly transparent on hover.

                            transition:
                            Makes visual changes smoother.
                        */}
                        <button
                            type="submit"
                            className="flex items-center gap-2 bg-accent text-white px-5 py-3 rounded-xl hover:opacity-90 transition"
                        >

                            {/* Filter icon. */}
                            <FaSlidersH />

                            Apply filters

                        </button>


                        {/* CLEAR FILTERS BUTTON */}

                        {/*

                            type="button":
                            Important!

                            It prevents this button from submitting the form.

                            Instead, it runs clearFilters directly.

                            onClick:
                            Calls clearFilters when clicked.
                        */}
                        <button
                            type="button"
                            onClick={clearFilters}
                            className="px-5 py-3 rounded-xl border border-border hover:bg-background transition"
                        >
                            Clear filters
                        </button>

                    </div>

                </form>


                {/* ------------------------------------------------
                    ERROR MESSAGE
                    ------------------------------------------------ */}

                {/*

                    error && means:

                    If error contains a truthy value,
                    render the error message.

                    If error is an empty string,
                    render nothing.

                    This is called conditional rendering.
                */}
                {error && (

                    <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl mb-6">

                        {/* Display the actual error message. */}
                        {error}

                    </div>

                )}


                {/* ------------------------------------------------
                    PRODUCT LIST
                    ------------------------------------------------ */}

                {/*

                    This is a nested ternary condition.

                    First condition:
                    Is the page loading?

                    If yes:
                    Display Loading products...

                    Otherwise, check the next condition:
                    Are there zero products?

                    If yes:
                    Display No products found.

                    Otherwise:
                    Display the product cards.
                */}
                {loading ? (

                    // LOADING STATE
                    <div className="text-center py-20 text-muted">
                        Loading products...
                    </div>

                ) : products.length === 0 ? (

                    // EMPTY STATE
                    <div className="text-center py-20 bg-surface border border-border rounded-2xl">

                        <h2 className="text-xl font-semibold">
                            No products found
                        </h2>

                        <p className="text-muted mt-2">
                            Try changing your search or filters.
                        </p>

                    </div>

                ) : (

                    // PRODUCTS AVAILABLE: DISPLAY PRODUCT CARDS

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">

                        {/*

                            products.map():

                            map() loops through the products array.

                            For every product, React creates one ProductCard.

                            product:
                            The current product being processed.

                            key:
                            A unique identifier React uses to track
                            each rendered item.

                            product._id:
                            MongoDB document ID.

                            product:
                            Passes the complete product object
                            into the ProductCard component.
                        */}
                        {products.map((product) => (

                            <ProductCard
                                key={product._id}
                                product={product}
                            />

                        ))}

                    </div>

                )}


                {/* ------------------------------------------------
                    PAGINATION
                    ------------------------------------------------ */}

                {/*

                    !loading:
                    Pagination should not be displayed while loading.

                    pages > 1:
                    Pagination is only useful when there is more than one page.

                    &&:
                    Both conditions must be true before React displays it.
                */}
                {!loading && pages > 1 && (

                    <div className="flex justify-center items-center gap-4 mt-10">


                        {/* PREVIOUS PAGE BUTTON */}

                        {/*

                            disabled={page <= 1}:

                            Disable the button when the visitor is already
                            on the first page.

                            Example:
                            Page 1 -> disabled.
                            Page 2 -> enabled.

                            onClick:

                            When clicked, decrease the current page by one.

                            previous is the previous state value.

                            Functional state update ensures we calculate
                            the new page using the latest state.
                        */}
                        <button
                            disabled={page <= 1}
                            onClick={() => setPage((previous) => previous - 1)}
                            className="px-4 py-2 rounded-xl border border-border disabled:opacity-40"
                        >
                            Previous
                        </button>


                        {/* CURRENT PAGE INFORMATION */}

                        {/*

                            Display the current page and total pages.

                            Example:
                            Page 2 of 5
                        */}
                        <span className="text-sm text-muted">
                            Page {page} of {pages}
                        </span>


                        {/* NEXT PAGE BUTTON */}

                        {/*

                            disabled={page >= pages}:

                            Disable the button when the visitor reaches
                            the last available page.

                            onClick:
                            Increase the current page by one.

                            Updating page triggers the useEffect above,
                            which fetches the next page of products.
                        */}
                        <button
                            disabled={page >= pages}
                            onClick={() => setPage((previous) => previous + 1)}
                            className="px-4 py-2 rounded-xl border border-border disabled:opacity-40"
                        >
                            Next
                        </button>

                    </div>

                )}

            </main>

        </div>
    );
}