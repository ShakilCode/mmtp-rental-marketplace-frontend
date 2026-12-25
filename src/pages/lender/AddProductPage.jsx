/*
    ADD PRODUCT PAGE
    File: src/pages/lender/AddProductPage.jsx

    PURPOSE:
    This page allows a logged-in lender to submit a new product
    to the MMTP rental marketplace.

    This page coordinates three important tasks:

    1. Uploading product images.
    2. Sending the product information to the backend.
    3. Navigating back to the lender's product list after submission.

    IMPORTANT:
    The actual form fields are not written in this file.
    They are inside the reusable ProductForm.jsx component.

    This page connects ProductForm.jsx with productApi.js.
*/


// Import useState from React.
//
// useState allows this component to remember information
// that can change while the page is being used.
//
// We use it to remember:
// 1. Whether the product submission is in progress.
// 2. Whether an error occurred.
import { useState } from "react";


// Link:
// Used to navigate to another page without refreshing the browser.
//
// useNavigate:
// Gives us a function that allows us to navigate to another page
// using JavaScript after an operation is completed.
import { Link, useNavigate } from "react-router-dom";


// Import the left-arrow icon used in the Back to my products link.
import { FaArrowLeft } from "react-icons/fa";


// Import two functions from our productApi.js file.
//
// addProduct:
// Sends the completed product information to the backend.
//
// uploadProductImages:
// Uploads the selected product images to the backend.
//
// These functions keep API communication separate from page design.
import {
    addProduct,
    uploadProductImages,
} from "../../api/productApi";


// Import our reusable product form.
//
// ProductForm contains the actual input fields, image selection,
// image previews, validation and form submission logic.
//
// We reuse this component instead of writing all those fields again
// inside AddProductPage.jsx.
import ProductForm from "../../components/products/ProductForm";


// Define the AddProductPage React component.
//
// App.jsx renders this page when the lender visits the
// /lender/products/add route.
export default function AddProductPage() {

    // -------------------------------------------------------
    // 1. NAVIGATION FUNCTION
    // -------------------------------------------------------

    // useNavigate() gives us a function called navigate.
    //
    // We can call navigate("/somewhere") to change the current page.
    //
    // We use this after the product has been submitted successfully.
    const navigate = useNavigate();


    // -------------------------------------------------------
    // 2. PAGE STATES
    // -------------------------------------------------------

    // Store whether the product submission is currently running.
    //
    // Initially false because no submission has started.
    //
    // When submission begins, we change it to true.
    //
    // When submission finishes, we change it back to false.
    const [loading, setLoading] = useState(false);


    // Store an error message if product submission fails.
    //
    // Initially an empty string means there is no error to display.
    const [error, setError] = useState("");


    // -------------------------------------------------------
    // 3. HANDLE PRODUCT FORM SUBMISSION
    // -------------------------------------------------------

    // This asynchronous function receives the completed product data
    // from ProductForm.jsx.
    //
    // productData is an object containing the product information.
    //
    // For example, it may contain:
    // title, description, category, prices, location,
    // availability, condition and image URLs.
    //
    // ProductForm prepares this object before calling onSubmit.
    const handleSubmit = async (productData) => {

        // Tell React that the submission has started.
        //
        // ProductForm also receives this loading state.
        // It can use it to disable its submit button
        // and show a loading label.
        setLoading(true);


        // Clear any error from a previous submission attempt.
        setError("");


        // try contains the operation we want to perform.
        //
        // If the API request succeeds, we continue to navigation.
        //
        // If something fails, JavaScript moves to catch.
        try {

            // Send the product information to the backend.
            //
            // addProduct() is imported from productApi.js.
            //
            // It sends a POST request to:
            // /products/add
            //
            // The backend validates the information,
            // checks the authenticated lender and creates the product.
            //
            // We use await because the API request takes time.
            await addProduct(productData);


            // The product was submitted successfully.
            //
            // Navigate the lender back to their product list.
            //
            // The second argument contains navigation state.
            //
            // We pass a success message so that the destination page
            // can display a message to the lender.
            navigate("/lender/products", {

                state: {

                    // This is a message for the next page.
                    // It is not stored in MongoDB.
                    message: "Product submitted for approval.",

                },

            });


        } catch (err) {

            // Something went wrong while submitting the product.
            //
            // Try to obtain a useful error message from the backend.
            //
            // First preference:
            // err.response?.data?.errors
            //
            // If the backend returns an array of validation errors,
            // join(", ") combines them into one readable string.
            //
            // Example:
            // ["Title is required", "Price is invalid"]
            //
            // becomes:
            // "Title is required, Price is invalid"
            //
            // Second preference:
            // err.response?.data?.message
            //
            // If there is no errors array, use the backend message.
            //
            // Final fallback:
            // "Failed to submit product."
            setError(
                err.response?.data?.errors?.join(", ") ||
                err.response?.data?.message ||
                "Failed to submit product."
            );


            // Send the error back to ProductForm.jsx.
            //
            // We rethrow it so the child component can also handle
            // the rejected submission promise.
            //
            // This is different from simply displaying the error here:
            // throw err makes the current async function reject.
            throw err;


        } finally {

            // This block runs whether the request succeeds or fails.
            //
            // Stop the loading state so the form is not stuck
            // showing that it is submitting.
            setLoading(false);
        }
    };


    // -------------------------------------------------------
    // 4. DISPLAY THE ADD PRODUCT PAGE
    // -------------------------------------------------------

    // return tells React what should appear in the browser.
    return (

        // Main page wrapper.
        //
        // min-h-screen:
        // Makes the page at least as tall as the browser screen.
        //
        // bg-background:
        // Uses our custom page background colour from index.css.
        //
        // p-4:
        // Adds padding on all four sides.
        //
        // sm:p-6:
        // On small screens and larger, increase the padding.
        <div className="min-h-screen bg-background p-4 sm:p-6">


            {/* ------------------------------------------------
                MAIN CONTENT CONTAINER
                ------------------------------------------------ */}

            {/*
                max-w-4xl:
                Limits the content width so the form does not
                become unnecessarily wide on large screens.

                mx-auto:
                Centres the container horizontally.
            */}
            <div className="max-w-4xl mx-auto">


                {/* ------------------------------------------------
                    BACK TO MY PRODUCTS LINK
                    ------------------------------------------------ */}

                {/*
                    Link is provided by React Router.

                    It navigates to /lender/products without
                    refreshing the entire browser page.

                    inline-flex:
                    Places the arrow icon and text next to each other.

                    items-center:
                    Vertically aligns the icon and text.

                    gap-2:
                    Adds space between the icon and text.

                    text-accent:
                    Uses our custom accent text colour.

                    mb-6:
                    Adds space below the link.
                */}
                <Link
                    to="/lender/products"
                    className="inline-flex items-center gap-2 text-accent mb-6"
                >

                    {/* Left arrow icon. */}
                    <FaArrowLeft />

                    {/* Text displayed beside the arrow. */}
                    Back to my products

                </Link>


                {/* ------------------------------------------------
                    MAIN PRODUCT FORM CARD
                    ------------------------------------------------ */}

                {/*
                    bg-surface:
                    Uses the white surface colour from our theme.

                    border:
                    Adds a border around the card.

                    border-border:
                    Uses our custom border colour.

                    rounded-2xl:
                    Gives the card rounded corners.

                    p-5:
                    Adds padding on all sides.

                    sm:p-8:
                    Increases the padding on small screens and larger.
                */}
                <div className="bg-surface border border-border rounded-2xl p-5 sm:p-8">


                    {/* ------------------------------------------------
                        PAGE TITLE
                        ------------------------------------------------ */}

                    {/* Main heading for this page. */}
                    <h1 className="text-2xl font-bold">
                        Add a product
                    </h1>


                    {/* Short explanation for the lender. */}
                    <p className="text-muted mt-2 mb-8">

                        {/* Explain that the product must be reviewed. */}
                        Submit your product for administrator review.

                        {/* Explain that approval is required before
                            public marketplace visibility. */}
                        It will not become publicly visible until approved.

                    </p>


                    {/* ------------------------------------------------
                        ERROR MESSAGE
                        ------------------------------------------------ */}

                    {/*
                        error && is conditional rendering.

                        If error contains a message, show this box.

                        If error is an empty string, show nothing.
                    */}
                    {error && (

                        <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl mb-5">

                            {/* Display the error message stored in state. */}
                            {error}

                        </div>

                    )}


                    {/* ------------------------------------------------
                        REUSABLE PRODUCT FORM
                        ------------------------------------------------ */}

                    {/*
                        This is the most important connection in this file.

                        ProductForm contains the actual product fields.

                        We pass four props to it:

                        1. onSubmit:
                           The function ProductForm calls after preparing
                           the product data.

                        2. uploadImages:
                           The function ProductForm uses to upload images.

                        3. submitLabel:
                           The text displayed on the form's submit button.

                        4. loading:
                           Tells ProductForm whether the parent page
                           is currently submitting the product.
                    */}
                    <ProductForm

                        // Pass the parent submission function to the child.
                        onSubmit={handleSubmit}

                        // Pass the image upload function to the child.
                        uploadImages={uploadProductImages}

                        // Change the default button text.
                        submitLabel="Submit for approval"

                        // Share the loading state with ProductForm.
                        loading={loading}

                    />

                </div>

            </div>

        </div>
    );
}