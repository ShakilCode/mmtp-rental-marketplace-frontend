// Import the main Axios instance from api.js.
//
// We are not importing Axios directly here because api.js has already
// configured Axios with our backend URL, cookie settings, JSON headers,
// and JWT authentication interceptor.
//
// This means every request made through "api" can automatically use
// the configuration we created in api.js.
import api from "./api";


// ============================================================
// PUBLIC PRODUCT ENDPOINTS
// ============================================================

// Get all publicly available products.
//
// "export" means other frontend files can import and use this function.
//
// "const" creates a variable that we do not intend to reassign.
//
// "getPublicProducts" is the function name.
//
// "(params = {})" means this function accepts an optional parameter
// called "params". If the caller does not provide anything, it uses
// an empty object instead.
//
// "=>" is an arrow function.
//
// "api.get()" sends an HTTP GET request to the backend.
//
// "/products/public" is the backend endpoint.
//
// "{ params }" tells Axios to convert the object into URL query parameters.
// For example, { category: "Electronics", page: 1 } could become:
//
// /products/public?category=Electronics&page=1
//
// GET requests are normally used to retrieve information, not create it.
export const getPublicProducts = (params = {}) =>
    api.get("/products/public", { params });


// Get the details of one publicly available product.
//
// "id" is the product identifier passed into this function.
//
// The backticks (`) allow us to insert a JavaScript variable
// directly into a string using ${id}.
//
// For example, if id is "MMTP-123", the request becomes:
//
// GET /products/public/MMTP-123
//
// This function is useful when someone clicks a product card
// and wants to open that product's details page.
export const getPublicProduct = (id) =>
    api.get(`/products/public/${id}`);


// ============================================================
// LENDER PRODUCT ENDPOINTS
// ============================================================

// Get all products belonging to the currently logged-in lender.
//
// There is no product ID because we want to retrieve the lender's
// product collection, rather than one particular product.
//
// The backend uses the authenticated user's identity to determine
// which products belong to that lender.
//
// The JWT is normally added automatically by the interceptor
// inside api.js.
export const getMyProducts = () =>
    api.get("/products/my");


// Get one particular product belonging to the logged-in lender.
//
// "id" identifies the product we want.
//
// Example:
//
// getMyProduct("MMTP-123")
//
// sends:
//
// GET /products/my/MMTP-123
//
// This is useful when a lender opens one of their own product details.
export const getMyProduct = (id) =>
    api.get(`/products/my/${id}`);


// Add a new product.
//
// "productData" contains the information collected from the
// Add Product form in the frontend.
//
// It might contain information such as:
//
// - Product title
// - Description
// - Category
// - Rental price
// - Security deposit
// - Availability
// - Location
// - Image URLs
// - Condition
//
// "api.post()" sends an HTTP POST request.
//
// The second argument is the request body. In this case,
// productData is sent to the backend.
//
// The backend validates the information and handles saving
// the new product in MongoDB.
export const addProduct = (productData) =>
    api.post("/products/add", productData);


// Update an existing product.
//
// "id" identifies which product should be updated.
//
// "productData" contains the new information that we want to save.
//
// "api.patch()" sends an HTTP PATCH request.
//
// PATCH is commonly used when updating an existing resource.
// Unlike a typical full replacement with PUT, PATCH can update
// selected fields.
//
// Example:
//
// updateProduct("MMTP-123", { title: "Updated Camera" })
//
// sends a request to:
//
// PATCH /products/MMTP-123/update
//
// The backend decides which fields are allowed to be changed
// and performs the database update.
export const updateProduct = (id, productData) =>
    api.patch(`/products/${id}/update`, productData);


// Withdraw a lender's product.
//
// "id" identifies the product to withdraw.
//
// "api.delete()" sends an HTTP DELETE request.
//
// This does not necessarily mean the product is permanently
// erased from MongoDB. The backend may implement a soft-delete
// or withdrawal process by changing the product's status.
//
// The exact behaviour depends on the backend controller.
export const withdrawProduct = (id) =>
    api.delete(`/products/${id}`);


// Upload product images through our backend.
//
// "async" allows this function to use "await".
//
// "files" is expected to be an array of selected image files.
// These files normally come from an HTML file input or drag-and-drop
// image selection in the frontend.
//
// We use FormData because images are binary files.
// Ordinary JSON is not the right format for directly uploading
// the original file data.
export const uploadProductImages = async (files) => {

    // Create a new FormData object.
    //
    // FormData is a browser feature used to package form fields
    // and files for sending through an HTTP request.
    //
    // Think of it as a container that can hold multiple image files.
    const formData = new FormData();


    // Loop through every selected file.
    //
    // "forEach()" runs the provided callback once for each item
    // in the files array.
    //
    // "file" represents the current image file during each iteration.
    files.forEach((file) => {

        // Add the current file to the FormData container.
        //
        // "images" is the field name that the backend expects.
        //
        // Our backend upload middleware uses this field name
        // to identify the uploaded image files.
        //
        // Because we use the same field name repeatedly,
        // FormData can contain multiple files under "images".
        formData.append("images", file);
    });


    // Send the image files to the backend.
    //
    // "await" pauses this async function until the HTTP request
    // finishes or fails.
    //
    // The first argument is the backend endpoint.
    //
    // The second argument is the FormData container holding
    // the selected images.
    //
    // The third argument contains Axios request configuration.
    const response = await api.post(
        "/products/upload-images",
        formData,
        {
            headers: {

                // Tell the server that this request contains
                // multipart form data rather than ordinary JSON.
                //
                // This is the format commonly used for file uploads.
                "Content-Type": "multipart/form-data",
            },
        }
    );


    // Return only the uploaded image URLs from the backend response.
    //
    // "response" is the complete Axios response object.
    //
    // "response.data" is the response body sent by the backend.
    //
    // "response.data.images" accesses the images property
    // inside that response body.
    //
    // Our backend is expected to return an object containing
    // an "images" array with the uploaded image URLs.
    //
    // The calling component can then use these URLs when
    // creating or updating a product.
    return response.data.images;
};


// ============================================================
// ADMIN PRODUCT ENDPOINTS
// ============================================================

// Get products waiting for admin review.
//
// This is used by the admin dashboard to display products
// that need approval or moderation.
//
// The backend should restrict this endpoint to administrators.
export const getPendingProducts = () =>
    api.get("/products/admin/pending");


// Get the products available in the admin product management area.
//
// "params = {}" means this function can receive optional query
// parameters, just like getPublicProducts().
//
// For example, the admin page might pass search, status,
// category, or pagination filters.
//
// The exact supported filters depend on the backend controller.
export const getAdminProducts = (params = {}) =>
    api.get("/products/admin/all", { params });


// Get the details of one product in the admin area.
//
// "id" identifies the product.
//
// The admin can use this to inspect a product before reviewing,
// editing, changing its status, or taking another moderation action.
export const getAdminProduct = (id) =>
    api.get(`/products/admin/${id}`);


// Review a product as an administrator.
//
// "id" identifies the product being reviewed.
//
// "reviewData" contains the review information sent by the admin.
// Depending on the backend implementation, this could include
// an approval decision, rejection reason, or moderation notes.
//
// PATCH sends that information to the backend for processing.
export const reviewProduct = (id, reviewData) =>
    api.patch(`/products/admin/${id}/review`, reviewData);


// Update product information as an administrator.
//
// This is different from updateProduct() above.
//
// updateProduct() is intended for the lender's own product.
// adminUpdateProduct() is intended for an administrator's
// product-management action.
//
// The backend must check the admin's permissions and validate
// the submitted product information.
export const adminUpdateProduct = (id, productData) =>
    api.patch(`/products/admin/${id}/update`, productData);


// Change a product's status as an administrator.
//
// "statusData" contains the new status information.
//
// For example, the admin might change a product's availability
// or moderation status, depending on what the backend supports.
//
// The backend controller determines which status values are valid.
export const adminUpdateProductStatus = (id, statusData) =>
    api.patch(`/products/admin/${id}/status`, statusData);


// Delete a product through the admin area.
//
// "id" identifies the product.
//
// "data = {}" means the function accepts an optional request body.
// If the caller does not provide data, an empty object is used.
//
// Axios's DELETE method accepts its request body through the
// configuration object's "data" property.
//
// Therefore, we pass:
//
// { data }
//
// as the second argument to api.delete().
//
// This is useful if the backend expects additional information
// when an administrator deletes a product.
export const adminDeleteProduct = (id, data = {}) =>
    api.delete(`/products/admin/${id}`, { data });


// Restore a previously deleted or withdrawn product.
//
// "id" identifies the product to restore.
//
// PATCH sends a request to the backend's restore endpoint.
//
// The backend decides whether the product is eligible for restoration
// and updates its database state.
export const adminRestoreProduct = (id) =>
    api.patch(`/products/admin/${id}/restore`);