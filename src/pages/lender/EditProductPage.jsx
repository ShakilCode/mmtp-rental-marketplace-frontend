/*
    EDIT PRODUCT PAGE
    File: src/pages/lender/EditProductPage.jsx

    PURPOSE:
    Allows a lender to edit a product that they have already submitted.

    This page performs two main operations:

    1. Retrieves the existing product from the backend.
    2. Sends the edited product information back to the backend.

    IMPORTANT:
    The actual form fields are inside ProductForm.jsx.

    This page connects:
    - React Router: gets the product ID and handles navigation.
    - productApi.js: communicates with the backend.
    - ProductForm.jsx: displays and manages the editable form.
*/


// Import useEffect and useState from React.
//
// useState:
// Stores information that can change while the component is running.
//
// useEffect:
// Runs side-effect code, such as retrieving product information
// from the backend after the page appears.
import { useEffect, useState } from "react";


// Link:
// Creates navigation links without refreshing the whole browser.
//
// useNavigate:
// Allows JavaScript to navigate to another route.
//
// useParams:
// Reads dynamic values from the current URL.
// We use it to get the productId from the route.
import { Link, useNavigate, useParams } from "react-router-dom";


// Import the left arrow icon for the Back to product link.
import { FaArrowLeft } from "react-icons/fa";


// Import the required product API functions.
//
// getMyProduct:
// Retrieves one product belonging to the logged-in lender.
//
// updateProduct:
// Sends the edited product information to the backend.
//
// uploadProductImages:
// Uploads any newly selected images.
import {
    getMyProduct,
    updateProduct,
    uploadProductImages,
} from "../../api/productApi";


// Import the reusable product form.
//
// ProductForm displays the fields and handles form input,
// validation, image previews and image uploading.
//
// We use the same component for adding and editing products.
import ProductForm from "../../components/products/ProductForm";


// Define the EditProductPage React component.
export default function EditProductPage() {

    // -------------------------------------------------------
    // 1. GET THE PRODUCT ID FROM THE URL
    // -------------------------------------------------------

    // useParams() reads dynamic URL parameters.
    //
    // For example, if the current URL is:
    // /lender/products/65a123abc/edit
    //
    // and App.jsx defines the route as:
    // /lender/products/:productId/edit
    //
    // productId will contain:
    // "65a123abc"
    //
    // We use this ID to ask the backend for the correct product.
    const { productId } = useParams();


    // Create the navigate function.
    //
    // We use it after successfully updating the product
    // to return the lender to their product list.
    const navigate = useNavigate();


    // -------------------------------------------------------
    // 2. REACT STATE
    // -------------------------------------------------------

    // Stores the product information received from the backend.
    //
    // Initially null because we have not retrieved the product yet.
    //
    // After the API request succeeds, setProduct() stores
    // the product object here.
    const [product, setProduct] = useState(null);


    // Controls the initial product-loading screen.
    //
    // It starts as true because the page must retrieve the product
    // before it can display the edit form.
    const [loading, setLoading] = useState(true);


    // Tracks whether the edited product is currently being saved.
    //
    // This is separate from loading:
    //
    // loading = retrieving the existing product.
    // saving = submitting the edited product.
    const [saving, setSaving] = useState(false);


    // Stores any error message from retrieving or updating the product.
    //
    // An empty string means there is currently no error message.
    const [error, setError] = useState("");


    // -------------------------------------------------------
    // 3. RETRIEVE THE EXISTING PRODUCT
    // -------------------------------------------------------

    // useEffect runs this code after React renders the component.
    //
    // We need the product data before we can fill the edit form.
    //
    // The dependency array [productId] means:
    // Run this effect when productId changes.
    //
    // This is useful if the user navigates from one product's
    // edit page to another product's edit page.
    useEffect(() => {

        // Define an asynchronous function to retrieve the product.
        //
        // We define it inside useEffect because useEffect itself
        // should not be declared as an async function.
        const fetchProduct = async () => {

            try {

                // Ask the backend for this lender's product.
                //
                // getMyProduct() comes from productApi.js.
                //
                // It sends a GET request to:
                // /products/my/:id
                //
                // productId tells the backend which product we need.
                const response = await getMyProduct(productId);


                // The backend response contains the product.
                //
                // response.data:
                // The data returned by Axios.
                //
                // response.data.product:
                // The product object inside that response.
                //
                // setProduct() saves the product in React state.
                //
                // React then renders the page again using this data.
                setProduct(response.data.product);


            } catch (err) {

                // If the request fails, display a useful error.
                //
                // First, try the message returned by the backend.
                //
                // If no backend message exists, use our own message.
                setError(
                    err.response?.data?.message ||
                    "Unable to retrieve product."
                );


            } finally {

                // This runs whether the request succeeds or fails.
                //
                // Stop showing the initial loading screen.
                setLoading(false);
            }
        };


        // Actually call the function.
        //
        // Defining fetchProduct() does not execute it by itself.
        // We must call it here.
        fetchProduct();


    }, [productId]);


    // -------------------------------------------------------
    // 4. HANDLE THE EDITED PRODUCT SUBMISSION
    // -------------------------------------------------------

    // ProductForm calls this function when the lender submits
    // the completed edit form.
    //
    // productData contains the updated product information
    // prepared by ProductForm.jsx.
    const handleSubmit = async (productData) => {

        // Indicate that the updated product is being saved.
        setSaving(true);


        // Clear an error from a previous submission attempt.
        setError("");


        try {

            // Send the product ID and the updated product information
            // to the backend.
            //
            // updateProduct() comes from productApi.js.
            //
            // It sends a PATCH request to:
            // /products/:id/update
            //
            // productId identifies which product must be updated.
            //
            // productData contains the new form information.
            const response = await updateProduct(
                productId,
                productData
            );


            // If the update succeeds, return to the lender's product list.
            //
            // We also pass the backend's message to the next page.
            //
            // response.data.message is read from the API response.
            navigate("/lender/products", {

                state: {

                    // Pass the success message through navigation state.
                    message: response.data.message,

                },

            });


        } catch (err) {

            // The update request failed.
            //
            // Try to display backend validation errors first.
            //
            // If errors is an array, join(", ") combines its messages.
            //
            // If there is no errors array, use the backend's message.
            //
            // If neither exists, show our fallback message.
            setError(
                err.response?.data?.errors?.join(", ") ||
                err.response?.data?.message ||
                "Unable to update product."
            );


            // Rethrow the error so ProductForm can also know
            // that its submission failed.
            throw err;


        } finally {

            // Stop the saving state after success or failure.
            setSaving(false);
        }
    };


    // -------------------------------------------------------
    // 5. SHOW THE INITIAL LOADING SCREEN
    // -------------------------------------------------------

    // Before displaying the edit form, we need the existing product.
    //
    // If loading is true, return this screen immediately.
    //
    // React will not continue to the rest of this component's JSX
    // during this render.
    if (loading) {

        return (

            // Make the loading message fill the screen
            // and centre it horizontally and vertically.
            <div className="min-h-screen flex items-center justify-center">

                Loading product...

            </div>
        );
    }


    // -------------------------------------------------------
    // 6. SHOW AN ERROR IF THE PRODUCT COULD NOT BE RETRIEVED
    // -------------------------------------------------------

    // Check two things:
    //
    // error:
    // An error message exists.
    //
    // !product:
    // No product was successfully retrieved.
    //
    // Both must be true to display this error page.
    //
    // Why check !product?
    // Because we only use this special error page when we have
    // no product to display in the form.
    if (error && !product) {

        return (

            <div className="p-6">

                {/* Display the retrieval error in red. */}
                <p className="text-red-600">
                    {error}
                </p>


                {/* Give the lender a way to return to their products. */}
                <Link
                    to="/lender/products"
                    className="text-accent mt-4 inline-block"
                >
                    Back to my products
                </Link>

            </div>
        );
    }


    // -------------------------------------------------------
    // 7. SAFETY CHECK: NO PRODUCT AVAILABLE
    // -------------------------------------------------------

    // If there is still no product, return null.
    //
    // null means React renders nothing for this component.
    //
    // This prevents the main edit form from trying to access
    // properties of a missing product.
    if (!product) {
        return null;
    }


    // -------------------------------------------------------
    // 8. DISPLAY THE EDIT PRODUCT PAGE
    // -------------------------------------------------------

    // At this point:
    //
    // - The initial loading process has finished.
    // - We have not hit the error page.
    // - A product object is available.
    //
    // Therefore, we can safely display the edit form.
    return (

        // Main page wrapper.
        //
        // min-h-screen:
        // At least the full height of the browser screen.
        //
        // bg-background:
        // Uses our custom background colour.
        //
        // p-4:
        // Adds padding on all sides.
        //
        // sm:p-6:
        // Increases the padding at the small breakpoint and above.
        <div className="min-h-screen bg-background p-4 sm:p-6">


            {/* Main container: limits the width and centres the page. */}
            <div className="max-w-4xl mx-auto">


                {/* ------------------------------------------------
                    BACK TO PRODUCT LINK
                    ------------------------------------------------ */}

                {/*
                    Navigate to this specific product's details page.

                    product._id is the MongoDB document ID.

                    This is different from productId, which is the
                    URL parameter used to find the product.

                    The current product object contains both values
                    in our application.
                */}
                <Link
                    to={`/lender/products/${product._id}`}
                    className="inline-flex items-center gap-2 text-accent mb-6"
                >

                    {/* Left arrow icon. */}
                    <FaArrowLeft />

                    {/* Link text. */}
                    Back to product

                </Link>


                {/* ------------------------------------------------
                    MAIN EDIT FORM CARD
                    ------------------------------------------------ */}

                {/* White card that contains the heading and form. */}
                <div className="bg-surface border border-border rounded-2xl p-5 sm:p-8">


                    {/* Page heading. */}
                    <h1 className="text-2xl font-bold">
                        Edit product
                    </h1>


                    {/* ------------------------------------------------
                        APPROVAL STATUS EXPLANATION
                        ------------------------------------------------ */}

                    {/*
                        Display different instructions depending
                        on the product's approval status.

                        If approvalStatus is "rejected":
                        Tell the lender to correct and resubmit it.

                        Otherwise:
                        Explain that changes to an approved listing
                        require administrator approval.
                    */}
                    <p className="text-muted mt-2 mb-8">

                        {product.approvalStatus === "rejected"

                            ? "Correct the rejected product and resubmit it for approval."

                            : "Changes to an approved listing will require administrator approval. Your original listing will remain active while the changes are reviewed."}

                    </p>


                    {/* ------------------------------------------------
                        DISPLAY UPDATE ERRORS
                        ------------------------------------------------ */}

                    {/* Only show this error box when an error exists. */}
                    {error && (

                        <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl mb-5">

                            {/* Display the stored error message. */}
                            {error}

                        </div>

                    )}


                    {/* ------------------------------------------------
                        REUSABLE PRODUCT FORM
                        ------------------------------------------------ */}

                    {/*
                        ProductForm is the child component.

                        initialData:
                        Gives ProductForm the existing product.
                        It uses this information to fill the form fields.

                        onSubmit:
                        Gives ProductForm the parent's handleSubmit function.

                        uploadImages:
                        Gives ProductForm the image upload function.

                        submitLabel:
                        Changes the button text depending on approval status.

                        loading:
                        Passes the saving state to ProductForm.
                    */}
                    <ProductForm

                        // Existing product information fills the form.
                        initialData={product}

                        // Parent function that saves the edited product.
                        onSubmit={handleSubmit}

                        // Function used to upload newly selected images.
                        uploadImages={uploadProductImages}

                        // Show different button text for rejected products.
                        submitLabel={
                            product.approvalStatus === "rejected"
                                ? "Resubmit product"
                                : "Submit changes for review"
                        }

                        // Tell ProductForm when the update is being saved.
                        loading={saving}

                    />

                </div>

            </div>

        </div>
    );
}