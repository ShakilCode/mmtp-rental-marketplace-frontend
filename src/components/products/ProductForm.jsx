import { useEffect, useState } from "react";

// useState:
// React Hook that allows this component to store information that can change.
// Examples: form values, selected images, error messages and loading status.
//
// useEffect:
// React Hook that allows us to run code after React renders the component.
// We use it here to:
// 1. Fill the form when editing an existing product.
// 2. Generate image preview URLs and clean them up when they are no longer needed.


// --------------------------------------------------
// 1. DEFAULT FORM VALUES
// --------------------------------------------------

// This object contains the starting values for every field in our product form.
//
// When a lender opens the Add Product page, the form starts with these values.
//
// When a lender opens the Edit Product page, we replace these values
// with the information of the existing product.
//
// Keeping these values in one object makes the form easier to manage.

const initialForm = {
    title: "",           // Product name. Starts empty.
    description: "",     // Product description. Starts empty.
    altNames: "",        // Alternative search names, entered as comma-separated text.
    category: "",        // Selected product category.
    pricePerDay: "",     // Daily rental price.
    pricePerHour: "",    // Optional hourly rental price.
    oldPrice: "",        // Optional original product price.
    deposit: "0",        // Refundable deposit. Starts at zero.
    startDate: "",       // Date when the product becomes available.
    endDate: "",         // Date until which the product is available.
    city: "",            // Product's city.
    district: "",        // Product's district.
    country: "Sri Lanka",// Default country.
    condition: "good",   // Default product condition.
    isAvailable: true,   // Product is available for rental by default.
};


// --------------------------------------------------
// 2. IMAGE UPLOAD LIMITS
// --------------------------------------------------

// Maximum number of images allowed for one product.
// We use this constant in the file validation and image counter.
const MAX_IMAGES = 10;

// Maximum allowed size of one image file.
//
// 1 KB = 1024 bytes.
// 1 MB = 1024 KB.
// Therefore:
// 5 * 1024 * 1024 = 5,242,880 bytes = 5 MB.
//
// Each individual image must not exceed this size.
const MAX_FILE_SIZE = 5 * 1024 * 1024;


// These are the image MIME types accepted by the frontend.
//
// MIME type identifies the type of a file.
// JPEG images normally use image/jpeg.
// PNG images use image/png.
// WebP images use image/webp.
//
// This is an initial frontend check.
// Our backend must also validate the actual file content because
// a user can manipulate information sent by the browser.
const ALLOWED_TYPES = [
    "image/jpeg",
    "image/png",
    "image/webp",
];


// --------------------------------------------------
// 3. PRODUCT FORM COMPONENT
// --------------------------------------------------

// export default:
// Allows other files to import this component.
//
// ProductForm:
// Name of our reusable React component.
//
// The values inside ({ ... }) are PROPS.
// Props are information or functions passed into this component
// by its parent component.
//
// initialData:
// Existing product information when editing.
// It can be undefined when adding a new product.
//
// onSubmit:
// Function provided by the parent page.
// We call it after preparing and validating the product information.
//
// uploadImages:
// Function provided by the parent page.
// We call it to upload newly selected images.
//
// submitLabel:
// Text displayed on the submit button.
// If the parent does not provide a value, it displays "Submit product".
//
// loading:
// Tells this component whether the parent is currently saving the product.
// Its default value is false.
export default function ProductForm({
    initialData,
    onSubmit,
    uploadImages,
    submitLabel = "Submit product",
    loading = false,
}) {

    // --------------------------------------------------
    // 4. REACT STATE VARIABLES
    // --------------------------------------------------

    // form:
    // Stores all the values entered into the product form.
    //
    // setForm:
    // Function used to update those values.
    //
    // useState(initialForm):
    // The form starts with the values defined above.
    const [form, setForm] = useState(initialForm);


    // existingImages:
    // Stores image URLs that already belong to the product.
    //
    // This is especially useful on the Edit Product page.
    // For example, the product may already have three uploaded images.
    //
    // We store those URLs here so the lender can see or remove them.
    const [existingImages, setExistingImages] = useState([]);


    // selectedFiles:
    // Stores new image files selected from the user's computer.
    //
    // Important difference:
    // existingImages contains image URLs.
    // selectedFiles contains actual File objects from the computer.
    //
    // Newly selected images have not necessarily been uploaded yet.
    const [selectedFiles, setSelectedFiles] = useState([]);


    // previewUrls:
    // Stores temporary browser-generated URLs for displaying previews
    // of newly selected images.
    //
    // These are not the permanent Supabase image URLs.
    const [previewUrls, setPreviewUrls] = useState([]);


    // error:
    // Stores an error message when validation or an upload/save operation fails.
    //
    // An empty string means there is currently no error to display.
    const [error, setError] = useState("");


    // isDragging:
    // Tracks whether the user is currently dragging files over the upload area.
    //
    // We use this state to change the upload area's appearance.
    const [isDragging, setIsDragging] = useState(false);


    // uploading:
    // Tracks whether the selected images are currently being uploaded.
    //
    // This is separate from loading because image uploading and product saving
    // are two different operations.
    const [uploading, setUploading] = useState(false);


    // --------------------------------------------------
    // 5. LOAD EXISTING PRODUCT INFORMATION
    // --------------------------------------------------

    // useEffect runs after React renders the component.
    //
    // We use this effect to prepare the form whenever initialData changes.
    //
    // Dependency array: [initialData]
    // This tells React to run this effect when the initialData prop changes.
    //
    // Example:
    // Add Product page -> initialData is undefined.
    // Edit Product page -> initialData contains an existing product.
    useEffect(() => {

        // If there is no initialData, we are preparing a blank form.
        //
        // This is normally the Add Product situation.
        if (!initialData) {

            // Reset every form field to its default value.
            setForm(initialForm);

            // Remove any existing image URLs from the form state.
            setExistingImages([]);

            // Remove newly selected files.
            setSelectedFiles([]);

            // return stops the current effect here.
            // We do not need to execute the edit-product setup below.
            return;
        }


        // If initialData exists, we are preparing the form for editing.
        //
        // We copy the existing product information into our form state.
        setForm({

            // || means OR.
            // If the existing value is missing or otherwise falsy,
            // use an empty string instead.
            title: initialData.title || "",

            description: initialData.description || "",


            // The backend stores altNames as an array.
            //
            // Example backend value:
            // ["Camera", "DSLR", "Photography camera"]
            //
            // join(", ") converts that array into text:
            // "Camera, DSLR, Photography camera"
            //
            // This makes it easier to display inside one input field.
            altNames: (initialData.altNames || []).join(", "),


            category: initialData.category || "",


            // ?? is the nullish coalescing operator.
            //
            // It uses the right-hand value only when the left-hand value
            // is null or undefined.
            //
            // Unlike ||, it does not replace valid values such as 0.
            //
            // Example:
            // initialData.pricePerHour = 0 -> keeps 0.
            // initialData.pricePerHour = null -> uses "".
            pricePerDay: initialData.pricePerDay ?? "",
            pricePerHour: initialData.pricePerHour ?? "",
            oldPrice: initialData.oldPrice ?? "",
            deposit: initialData.deposit ?? "0",


            // The backend stores availability inside an object.
            //
            // Example:
            // availability: {
            //     startDate: "...",
            //     endDate: "..."
            // }
            //
            // ?. is optional chaining.
            // It safely checks whether availability exists before
            // trying to access startDate.
            //
            // new Date(...) converts the stored date into a JavaScript Date.
            // toISOString() converts it into an ISO date/time string.
            // slice(0, 10) keeps only YYYY-MM-DD.
            //
            // HTML input type="date" expects a value in YYYY-MM-DD format.
            startDate: initialData.availability?.startDate
                ? new Date(initialData.availability.startDate)
                    .toISOString()
                    .slice(0, 10)
                : "",

            endDate: initialData.availability?.endDate
                ? new Date(initialData.availability.endDate)
                    .toISOString()
                    .slice(0, 10)
                : "",


            // The backend stores location as an object.
            //
            // Optional chaining protects us if location is missing.
            city: initialData.location?.city || "",
            district: initialData.location?.district || "",
            country: initialData.location?.country || "Sri Lanka",


            // Use the saved condition if available.
            // Otherwise use "good".
            condition: initialData.condition || "good",


            // Use ?? instead of || because false is a valid value here.
            //
            // If a product is unavailable, isAvailable is false.
            // We must preserve that false value when editing.
            isAvailable: initialData.isAvailable ?? true,
        });


        // Load the product's already uploaded image URLs.
        //
        // If the product has no images, use an empty array.
        setExistingImages(initialData.images || []);


        // Start with no newly selected files.
        //
        // Existing image URLs and newly selected File objects
        // are managed separately.
        setSelectedFiles([]);

    }, [initialData]);


    // --------------------------------------------------
    // 6. CREATE IMAGE PREVIEW URLS AND CLEAN THEM UP
    // --------------------------------------------------

    // This effect runs whenever selectedFiles changes.
    //
    // We need it because File objects cannot be displayed directly
    // as image sources in an <img> element.
    useEffect(() => {

        // map() goes through every selected file.
        //
        // URL.createObjectURL(file) creates a temporary browser URL
        // that allows us to display that file as an image.
        //
        // Example:
        // selectedFiles = [file1, file2]
        // urls = [temporaryURL1, temporaryURL2]
        const urls = selectedFiles.map((file) =>
            URL.createObjectURL(file)
        );


        // Save the generated preview URLs in React state.
        setPreviewUrls(urls);


        // Cleanup function:
        //
        // React runs this cleanup when the effect is about to run again
        // or when the component is removed.
        //
        // URL.revokeObjectURL() releases the temporary browser URL.
        //
        // This helps avoid keeping unnecessary object URLs in memory.
        return () => {
            urls.forEach((url) => URL.revokeObjectURL(url));
        };

    // Re-run this effect whenever selectedFiles changes.
    }, [selectedFiles]);


    // --------------------------------------------------
    // 7. HANDLE NORMAL FORM INPUT CHANGES
    // --------------------------------------------------

    // This function runs whenever a form input changes.
    //
    // event:
    // The browser event object supplied by React.
    //
    // event.target:
    // The input, textarea, select or checkbox that triggered the event.
    const handleChange = (event) => {

        // Destructuring:
        // Instead of repeatedly writing event.target.name,
        // we extract the properties into separate variables.
        //
        // name: The input's name attribute.
        // value: The current value entered by the user.
        // type: The input type, such as text, number or checkbox.
        // checked: Whether a checkbox is checked.
        const { name, value, type, checked } = event.target;


        // Update the form state.
        //
        // previous:
        // The previous form object.
        //
        // ...previous:
        // Spread operator. Copies all existing form properties.
        //
        // [name]:
        // Computed property name.
        // It updates the field whose name matches the input's name.
        //
        // Example:
        // name = "title"
        // value = "Canon Camera"
        //
        // The resulting form object gets:
        // title: "Canon Camera"
        //
        // Checkbox values are different:
        // A checkbox needs true/false from checked, not text from value.
        setForm((previous) => ({
            ...previous,
            [name]: type === "checkbox" ? checked : value,
        }));
    };


    // --------------------------------------------------
    // 8. VALIDATE AND STORE SELECTED IMAGE FILES
    // --------------------------------------------------

    // This function handles files selected through the file input
    // and files dragged into the upload area.
    //
    // files:
    // A FileList or another collection of browser File objects.
    const handleFiles = (files) => {

        // Clear any previous error before checking the new selection.
        setError("");


        // Array.from() converts a FileList into a normal JavaScript array.
        //
        // This allows us to use array methods such as map(), forEach()
        // and other array operations.
        const incomingFiles = Array.from(files);


        // If the user did not select any files, stop here.
        if (!incomingFiles.length) {
            return;
        }


        // This array will contain files that pass our checks.
        const validFiles = [];


        // for...of:
        // Loops through each selected file one by one.
        for (const file of incomingFiles) {


            // Check whether the file type is allowed.
            //
            // includes() checks whether the file's MIME type exists
            // inside the ALLOWED_TYPES array.
            if (!ALLOWED_TYPES.includes(file.type)) {

                setError(
                    "Only JPEG, PNG and WebP images are allowed."
                );

                // Stop processing the selection if one file is invalid.
                return;
            }


            // Check whether this individual file is larger than 5 MB.
            //
            // file.size is measured in bytes.
            if (file.size > MAX_FILE_SIZE) {

                // Template literal:
                // Backticks allow us to insert a variable using ${...}.
                //
                // Example:
                // "camera.png exceeds the maximum file size of 5 MB."
                setError(
                    `${file.name} exceeds the maximum file size of 5 MB.`
                );

                return;
            }


            // This file passed both checks.
            // Add it to our valid files array.
            validFiles.push(file);
        }


        // Calculate the total number of images after adding the new files.
        //
        // existingImages:
        // Images already uploaded and kept by the user.
        //
        // selectedFiles:
        // New files selected previously.
        //
        // validFiles:
        // New files selected in the current operation.
        const totalImages =
            existingImages.length +
            selectedFiles.length +
            validFiles.length;


        // The total number of images must not exceed 10.
        if (totalImages > MAX_IMAGES) {

            setError("You can upload a maximum of 10 images.");

            return;
        }


        // Add the valid files to the selectedFiles state.
        //
        // previous:
        // The files already selected before this operation.
        //
        // ...previous:
        // Keeps the previous files.
        //
        // ...validFiles:
        // Adds the newly selected files.
        //
        // This allows the user to select images in multiple batches.
        setSelectedFiles((previous) => [
            ...previous,
            ...validFiles,
        ]);
    };


    // --------------------------------------------------
    // 9. HANDLE FILE INPUT SELECTION
    // --------------------------------------------------

    // This function runs when the user chooses files using
    // the computer's file selection window.
    const handleFileChange = (event) => {

        // event.target.files contains the selected File objects.
        // Pass them to our shared validation function.
        handleFiles(event.target.files);


        // Reset the file input's value.
        //
        // Why?
        // Imagine the user selects camera.png.
        // Then removes it and selects camera.png again.
        //
        // Without resetting the input, some browsers may not trigger
        // another change event because the selected file is the same.
        //
        // An empty value allows the same file to be selected again.
        event.target.value = "";
    };


    // --------------------------------------------------
    // 10. HANDLE DRAG AND DROP
    // --------------------------------------------------

    // This function runs when the user drops files into the upload area.
    const handleDrop = (event) => {

        // preventDefault() stops the browser's default drop behaviour.
        //
        // Without this, the browser may try to open the dropped image
        // instead of adding it to our form.
        event.preventDefault();


        // The user has finished dragging over the upload area.
        // Turn off the dragging visual state.
        setIsDragging(false);


        // dataTransfer.files contains the dropped files.
        //
        // We send them to the same validation function used by
        // the normal file input.
        handleFiles(event.dataTransfer.files);
    };


    // --------------------------------------------------
    // 11. REMOVE AN EXISTING IMAGE
    // --------------------------------------------------

    // index tells us which existing image the user wants to remove.
    const removeExistingImage = (index) => {

        // Update existingImages using the previous state.
        setExistingImages((previous) =>

            // filter() creates a new array containing only items
            // that pass the condition.
            //
            // _:
            // The current image value. We do not need it here.
            //
            // imageIndex:
            // The current image's position in the array.
            //
            // Keep every image except the one whose index matches
            // the image selected for removal.
            previous.filter((_, imageIndex) => imageIndex !== index)
        );
    };


    // --------------------------------------------------
    // 12. REMOVE A NEWLY SELECTED IMAGE
    // --------------------------------------------------

    // This is similar to removeExistingImage,
    // but it works with newly selected File objects.
    const removeSelectedFile = (index) => {

        setSelectedFiles((previous) =>

            // Keep every selected file except the one at this index.
            previous.filter((_, fileIndex) => fileIndex !== index)
        );
    };


    // --------------------------------------------------
    // 13. HANDLE FORM SUBMISSION
    // --------------------------------------------------

    // This function runs when the user clicks the submit button
    // or submits the form using the keyboard.
    //
    // async:
    // Allows us to use await for operations that take time,
    // such as uploading images and saving product information.
    const handleSubmit = async (event) => {

        // Stop the browser from performing its normal form submission.
        //
        // Normally, an HTML form may reload or navigate the page
        // when submitted.
        //
        // React handles the submission instead.
        event.preventDefault();


        // Clear the previous error message.
        setError("");


        // --------------------------------------------------
        // 13.1 VALIDATE REQUIRED FIELDS
        // --------------------------------------------------

        // trim() removes spaces from the beginning and end of a string.
        //
        // This prevents a user from entering only spaces
        // and treating that as a valid product title.
        if (!form.title.trim()) {

            setError("Product title is required.");

            // Stop submission when the title is missing.
            return;
        }


        // Product description is also required.
        if (!form.description.trim()) {

            setError("Product description is required.");

            return;
        }


        // A product category must be selected.
        if (!form.category.trim()) {

            setError("Category is required.");

            return;
        }


        // Daily rental price must be provided and greater than zero.
        //
        // form.pricePerDay comes from an input.
        // Number() converts the string into a number before comparison.
        //
        // Example:
        // Number("1500") = 1500
        //
        // This check rejects an empty value and zero or negative prices.
        if (
            !form.pricePerDay ||
            Number(form.pricePerDay) <= 0
        ) {

            setError("Daily rental price must be greater than zero.");

            return;
        }


        // City is a required location field.
        if (!form.city.trim()) {

            setError("City is required.");

            return;
        }


        // Check the selected availability dates.
        //
        // This comparison works because HTML date inputs give us
        // dates in YYYY-MM-DD format.
        //
        // Example:
        // "2026-12-30" > "2026-12-20" is true.
        //
        // We only compare dates when both fields have values.
        if (
            form.startDate &&
            form.endDate &&
            form.startDate > form.endDate
        ) {

            setError("End date must be after the start date.");

            return;
        }


        // --------------------------------------------------
        // 13.2 PREPARE THE PRODUCT IMAGE ARRAY
        // --------------------------------------------------

        // Start with the existing images that the user has kept.
        //
        // [...existingImages] creates a copy of the array.
        // We avoid directly modifying React state.
        let images = [...existingImages];


        // Check whether the user selected any new image files.
        if (selectedFiles.length > 0) {


            // We need an uploadImages function to upload the files.
            //
            // This function is passed into ProductForm by the parent page.
            if (!uploadImages) {

                setError("Image upload function is unavailable.");

                return;
            }


            // Tell React that image uploading has started.
            setUploading(true);


            // try...catch:
            // try contains code that may fail.
            // catch handles an error if something goes wrong.
            try {

                // Call the parent-provided upload function.
                //
                // await pauses this function until the upload finishes.
                //
                // The function should return an array of uploaded image URLs.
                //
                // Example:
                // [
                //   "https://.../camera-front.webp",
                //   "https://.../camera-back.webp"
                // ]
                const uploadedImages = await uploadImages(selectedFiles);


                // Confirm that the upload function returned an array.
                //
                // Array.isArray() returns true for arrays and false otherwise.
                if (!Array.isArray(uploadedImages)) {

                    // throw creates an error.
                    // This moves execution into the catch block.
                    throw new Error(
                        "The server returned an invalid image response."
                    );
                }


                // Combine the existing images with the newly uploaded URLs.
                //
                // Existing images are kept.
                // New uploaded image URLs are added.
                images = [
                    ...existingImages,
                    ...uploadedImages,
                ];

            } catch (err) {

                // Display the most useful error message available.
                //
                // err.response?.data?.message:
                // An error message returned by the backend through Axios.
                //
                // err.message:
                // A normal JavaScript error message.
                //
                // If neither exists, show our fallback message.
                //
                // The || operator uses the first truthy value.
                setError(
                    err.response?.data?.message ||
                    err.message ||
                    "Image upload failed. Please try again."
                );


                // Stop the uploading state.
                setUploading(false);


                // Stop the submission because image uploading failed.
                return;
            }


            // The image upload operation has finished successfully.
            setUploading(false);
        }


        // --------------------------------------------------
        // 13.3 CHECK THE FINAL IMAGE COUNT
        // --------------------------------------------------

        // Check the number of images that will be submitted.
        //
        // This is another check after combining existing and new images.
        if (images.length > MAX_IMAGES) {

            setError("You can provide a maximum of 10 images.");

            return;
        }


        // --------------------------------------------------
        // 13.4 PREPARE THE FINAL PRODUCT DATA OBJECT
        // --------------------------------------------------

        // This object is the clean data we send to the parent page.
        //
        // Notice that we do not send the form state directly.
        // We prepare values in the format expected by our backend.
        const productData = {

            // trim() removes unnecessary spaces.
            title: form.title.trim(),

            description: form.description.trim(),


            // Convert comma-separated alternative names into an array.
            //
            // Example input:
            // "Camera, DSLR, Photography camera"
            //
            // split(",") creates:
            // ["Camera", " DSLR", " Photography camera"]
            //
            // map() trims spaces around each name.
            //
            // filter(Boolean) removes empty values.
            //
            // Final result:
            // ["Camera", "DSLR", "Photography camera"]
            altNames: form.altNames
                .split(",")
                .map((name) => name.trim())
                .filter(Boolean),


            category: form.category.trim(),


            // Convert the daily price string into a number.
            pricePerDay: Number(form.pricePerDay),


            // If hourly price is empty, send null.
            // Otherwise convert it into a number.
            //
            // This prevents an empty input from being sent as an
            // accidental numeric zero.
            pricePerHour:
                form.pricePerHour === ""
                    ? null
                    : Number(form.pricePerHour),


            // Original price is optional.
            // Send null if the user leaves it empty.
            oldPrice:
                form.oldPrice === ""
                    ? null
                    : Number(form.oldPrice),


            // Convert deposit to a number.
            // If it is empty, use zero.
            deposit: Number(form.deposit || 0),


            // Group availability dates into one object.
            //
            // Empty date fields are converted to null.
            availability: {
                startDate: form.startDate || null,
                endDate: form.endDate || null,
            },


            // Group location details into one object.
            //
            // This matches the nested location structure
            // used by our product data model.
            location: {
                city: form.city.trim(),
                district: form.district.trim(),
                country: form.country.trim() || "Sri Lanka",
            },


            // If we have images, send their URLs.
            //
            // If there are no images, use the default product image path.
            images: images.length
                ? images
                : ["/images/default-product.png"],


            condition: form.condition,


            // This is a boolean value: true or false.
            isAvailable: form.isAvailable,
        };


        // --------------------------------------------------
        // 13.5 SEND PRODUCT DATA TO THE PARENT PAGE
        // --------------------------------------------------

        // We now have a complete productData object.
        //
        // onSubmit is a function received through props.
        //
        // The parent page decides what to do with this information.
        //
        // For example:
        // Add Product page -> call the product creation API.
        // Edit Product page -> call the product update API.
        //
        // await waits until that parent function finishes.
        try {

            await onSubmit(productData);

        } catch (err) {

            // If the parent function fails, display the returned
            // backend error message when available.
            //
            // Otherwise display a general error message.
            setError(
                err.response?.data?.message ||
                "Unable to save product. Please try again."
            );
        }
    };


    // --------------------------------------------------
    // 14. REUSABLE TAILWIND CLASS STRINGS
    // --------------------------------------------------

    // Instead of repeating the same Tailwind classes on every input,
    // we store the common input styles in one variable.
    //
    // Any input using className={inputClass} receives these styles.
    const inputClass =
        "w-full border border-border rounded-xl px-4 py-3 bg-background text-secondary focus:outline-none focus:ring-2 focus:ring-accent";


    // Shared styles for labels.
    //
    // Any label using className={labelClass} receives these styles.
    const labelClass =
        "block text-sm font-medium text-secondary mb-2";


    // --------------------------------------------------
    // 15. COMBINED SUBMITTING STATUS
    // --------------------------------------------------

    // loading comes from the parent page.
    // uploading is managed inside this component.
    //
    // If either operation is running, isSubmitting becomes true.
    //
    // We use this value to disable certain controls and prevent
    // the user from starting another operation through the UI.
    const isSubmitting = loading || uploading;


    // --------------------------------------------------
    // 16. DISPLAY THE PRODUCT FORM
    // --------------------------------------------------

    // return tells React what UI this component should display.
    return (

        // HTML form:
        // Groups all the product fields and handles submission.
        //
        // onSubmit:
        // When the user submits the form, call handleSubmit.
        //
        // className:
        // Tailwind styles applied to the form container.
        <form
            onSubmit={handleSubmit}
            className="space-y-6"
        >

            {/* ------------------------------------------------
                ERROR MESSAGE
                ------------------------------------------------ */}

            {/* 
                Conditional rendering:
                Only display this section when error contains a message.

                error && (...) means:
                If error is truthy, render the div.
                If error is empty, render nothing.
            */}
            {error && (
                <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
                    {error}
                </div>
            )}


            {/* ------------------------------------------------
                BASIC PRODUCT INFORMATION
                ------------------------------------------------ */}

            {/* section groups related product fields together. */}
            <section className="space-y-4">

                <h2 className="text-lg font-semibold">
                    Product information
                </h2>


                {/* PRODUCT TITLE */}
                <div>
                    <label className={labelClass}>
                        Product title *
                    </label>

                    <input
                        // handleChange uses this name to identify the field.
                        name="title"

                        // Controlled input:
                        // React state provides the input's current value.
                        value={form.title}

                        // When the user types, update form state.
                        onChange={handleChange}

                        // Maximum of 150 characters.
                        maxLength={150}

                        // Reuse the shared input styling.
                        className={inputClass}

                        // Helpful example shown before the user types.
                        placeholder="Example: Canon DSLR Camera"

                        // Browser requires a value before normal form submission.
                        required
                    />
                </div>


                {/* PRODUCT DESCRIPTION */}
                <div>
                    <label className={labelClass}>
                        Description *
                    </label>

                    {/* textarea is used for longer text. */}
                    <textarea
                        name="description"
                        value={form.description}
                        onChange={handleChange}

                        // Display five rows by default.
                        rows={5}

                        // Description cannot exceed 5,000 characters.
                        maxLength={5000}

                        className={inputClass}

                        placeholder="Describe your product, features and rental conditions..."

                        required
                    />
                </div>


                {/* ALTERNATIVE SEARCH NAMES */}
                <div>
                    <label className={labelClass}>
                        Alternative search names
                    </label>

                    <input
                        name="altNames"
                        value={form.altNames}
                        onChange={handleChange}
                        className={inputClass}
                        placeholder="Camera, DSLR, Photography camera"
                    />

                    <p className="text-xs text-muted mt-1">
                        Separate names with commas.
                    </p>
                </div>


                {/* PRODUCT CATEGORY */}
                <div>
                    <label className={labelClass}>
                        Category *
                    </label>

                    {/* select creates a dropdown menu. */}
                    <select
                        name="category"
                        value={form.category}
                        onChange={handleChange}
                        className={inputClass}
                        required
                    >
                        {/* Empty value means no category has been selected. */}
                        <option value="">Select category</option>

                        {/* Each option has a value sent in productData. */}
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


                {/* PRODUCT CONDITION */}
                <div>
                    <label className={labelClass}>
                        Condition
                    </label>

                    <select
                        name="condition"
                        value={form.condition}
                        onChange={handleChange}
                        className={inputClass}
                    >
                        <option value="new">New</option>
                        <option value="like new">Like new</option>
                        <option value="good">Good</option>
                        <option value="used">Used</option>
                    </select>
                </div>

            </section>


            {/* ------------------------------------------------
                RENTAL PRICING
                ------------------------------------------------ */}

            <section className="space-y-4">

                <h2 className="text-lg font-semibold">
                    Rental pricing
                </h2>

                {/* 
                    Responsive grid:

                    Small screens:
                    One column.

                    From the sm breakpoint:
                    Two columns.

                    gap-4:
                    Adds spacing between the grid items.
                */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">


                    {/* DAILY RENTAL PRICE */}
                    <div>
                        <label className={labelClass}>
                            Price per day (LKR) *
                        </label>

                        <input
                            name="pricePerDay"
                            type="number"

                            // Browser minimum is 1.
                            min="1"

                            // Allows decimal values with two decimal places.
                            step="0.01"

                            value={form.pricePerDay}
                            onChange={handleChange}
                            className={inputClass}
                            required
                        />
                    </div>


                    {/* HOURLY RENTAL PRICE */}
                    <div>
                        <label className={labelClass}>
                            Price per hour (LKR)
                        </label>

                        <input
                            name="pricePerHour"
                            type="number"
                            min="0"
                            step="0.01"
                            value={form.pricePerHour}
                            onChange={handleChange}
                            className={inputClass}
                        />
                    </div>


                    {/* ORIGINAL PRODUCT PRICE */}
                    <div>
                        <label className={labelClass}>
                            Original price (LKR)
                        </label>

                        <input
                            name="oldPrice"
                            type="number"
                            min="0"
                            step="0.01"
                            value={form.oldPrice}
                            onChange={handleChange}
                            className={inputClass}
                        />
                    </div>


                    {/* REFUNDABLE DEPOSIT */}
                    <div>
                        <label className={labelClass}>
                            Refundable deposit (LKR)
                        </label>

                        <input
                            name="deposit"
                            type="number"
                            min="0"
                            step="0.01"
                            value={form.deposit}
                            onChange={handleChange}
                            className={inputClass}
                        />
                    </div>

                </div>

            </section>


            {/* ------------------------------------------------
                PRODUCT AVAILABILITY DATES
                ------------------------------------------------ */}

            <section className="space-y-4">

                <h2 className="text-lg font-semibold">
                    Availability
                </h2>

                {/* One column on small screens, two from sm breakpoint. */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">


                    {/* START DATE */}
                    <div>
                        <label className={labelClass}>
                            Available from
                        </label>

                        <input
                            type="date"
                            name="startDate"
                            value={form.startDate}
                            onChange={handleChange}
                            className={inputClass}
                        />
                    </div>


                    {/* END DATE */}
                    <div>
                        <label className={labelClass}>
                            Available until
                        </label>

                        <input
                            type="date"
                            name="endDate"
                            value={form.endDate}
                            onChange={handleChange}
                            className={inputClass}
                        />
                    </div>

                </div>

            </section>


            {/* ------------------------------------------------
                PRODUCT LOCATION
                ------------------------------------------------ */}

            <section className="space-y-4">

                <h2 className="text-lg font-semibold">
                    Location
                </h2>


                {/* CITY */}
                <div>
                    <label className={labelClass}>
                        City *
                    </label>

                    <input
                        name="city"
                        value={form.city}
                        onChange={handleChange}
                        className={inputClass}
                        required
                    />
                </div>


                {/* DISTRICT AND COUNTRY */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                    <div>
                        <label className={labelClass}>
                            District
                        </label>

                        <input
                            name="district"
                            value={form.district}
                            onChange={handleChange}
                            className={inputClass}
                        />
                    </div>

                    <div>
                        <label className={labelClass}>
                            Country
                        </label>

                        <input
                            name="country"
                            value={form.country}
                            onChange={handleChange}
                            className={inputClass}
                        />
                    </div>

                </div>

            </section>


            {/* ------------------------------------------------
                PRODUCT IMAGES
                ------------------------------------------------ */}

            <section className="space-y-4">

                <h2 className="text-lg font-semibold">
                    Product images
                </h2>

                <p className="text-sm text-muted">
                    Upload up to 10 images. Maximum file size is 5 MB per image.
                    JPEG, PNG and WebP are supported.
                </p>


                {/* ------------------------------------------------
                    DRAG AND DROP IMAGE UPLOAD AREA
                    ------------------------------------------------ */}

                <label

                    // onDragOver runs while the user drags files over this area.
                    onDragOver={(event) => {

                        // Prevent the browser's default behaviour.
                        event.preventDefault();

                        // Set dragging state to true.
                        // Tailwind styling below changes based on this value.
                        setIsDragging(true);
                    }}

                    // When the user moves the dragged file outside the area,
                    // turn off the dragging visual state.
                    onDragLeave={() => setIsDragging(false)}

                    // When the user drops files, call handleDrop.
                    onDrop={handleDrop}

                    // Template literal:
                    // We combine fixed Tailwind classes with conditional classes.
                    //
                    // If isDragging is true:
                    // Use an accent border and a light accent background.
                    //
                    // Otherwise:
                    // Use the normal border and hover styles.
                    className={`flex flex-col items-center justify-center gap-3 border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition ${
                        isDragging
                            ? "border-accent bg-accent/10"
                            : "border-border hover:border-accent hover:bg-accent/5"
                    }`}
                >

                    {/* Camera emoji used as a simple upload visual. */}
                    <span className="text-3xl">
                        📷
                    </span>

                    <span className="font-medium">
                        Drag and drop images here
                    </span>

                    <span className="text-sm text-muted">
                        or click to select files from your computer
                    </span>

                    <span className="text-xs text-muted">
                        JPEG, PNG or WebP
                    </span>


                    {/* 
                        Actual file input:

                        type="file":
                        Allows the user to choose files.

                        accept:
                        Requests JPEG, PNG and WebP files in the file picker.

                        multiple:
                        Allows selecting more than one file.

                        onChange:
                        Handles normal file selection.

                        hidden:
                        Hides the browser's default file input appearance.
                        The surrounding label makes the upload area clickable.

                        disabled:
                        Prevents selection while submitting or uploading.
                    */}
                    <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        multiple
                        onChange={handleFileChange}
                        className="hidden"
                        disabled={isSubmitting}
                    />

                </label>


                {/* ------------------------------------------------
                    SHOW EXISTING PRODUCT IMAGES
                    ------------------------------------------------ */}

                {/*
                    Only display this section when existingImages
                    contains at least one image URL.
                */}
                {existingImages.length > 0 && (
                    <div className="space-y-2">

                        <h3 className="text-sm font-medium">
                            Existing images
                        </h3>

                        {/* 
                            Responsive image grid:

                            Two columns by default.
                            Three columns from sm.
                            Four columns from md.
                        */}
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">

                            {/* 
                                map() creates one image preview for every
                                existing image URL.
                            */}
                            {existingImages.map((image, index) => (

                                <div
                                    // React key helps identify each list item.
                                    key={`${image}-${index}`}
                                    className="relative"
                                >

                                    <img
                                        src={image}
                                        alt={`Product ${index + 1}`}
                                        className="w-full h-32 object-cover rounded-xl border border-border"
                                    />


                                    {/* REMOVE EXISTING IMAGE BUTTON */}
                                    <button
                                        // Prevent this button from submitting the form.
                                        type="button"

                                        // Remove the existing image at this index.
                                        onClick={() => removeExistingImage(index)}

                                        // Disable removal while submitting.
                                        disabled={isSubmitting}

                                        // Position the button over the top-right
                                        // corner of the image.
                                        className="absolute top-2 right-2 bg-red-600 text-white w-7 h-7 rounded-full flex items-center justify-center hover:bg-red-700 disabled:opacity-50"

                                        title="Remove image"
                                    >
                                        ×
                                    </button>

                                </div>
                            ))}

                        </div>

                    </div>
                )}


                {/* ------------------------------------------------
                    SHOW NEWLY SELECTED IMAGE PREVIEWS
                    ------------------------------------------------ */}

                {/*
                    This section is only shown when the user has selected
                    at least one new file from the computer.
                */}
                {selectedFiles.length > 0 && (
                    <div className="space-y-2">

                        <h3 className="text-sm font-medium">
                            Selected images
                        </h3>

                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">

                            {/* 
                                Go through every selected File object.
                                index is also used to find its preview URL.
                            */}
                            {selectedFiles.map((file, index) => (

                                <div
                                    key={`${file.name}-${index}`}
                                    className="relative"
                                >

                                    {/* 
                                        Only display an image if the corresponding
                                        preview URL is available.
                                    */}
                                    {previewUrls[index] && (
                                        <img
                                            src={previewUrls[index]}
                                            alt={file.name}
                                            className="w-full h-32 object-cover rounded-xl border border-border"
                                        />
                                    )}


                                    {/* REMOVE NEWLY SELECTED IMAGE BUTTON */}
                                    <button
                                        type="button"
                                        onClick={() => removeSelectedFile(index)}
                                        disabled={isSubmitting}
                                        className="absolute top-2 right-2 bg-red-600 text-white w-7 h-7 rounded-full flex items-center justify-center hover:bg-red-700 disabled:opacity-50"
                                        title="Remove image"
                                    >
                                        ×
                                    </button>


                                    {/* Display the original filename below the preview. */}
                                    <p className="text-xs text-muted mt-1 truncate">
                                        {file.name}
                                    </p>

                                </div>
                            ))}

                        </div>

                    </div>
                )}


                {/* 
                    Display the total number of images currently kept.

                    Existing image count + newly selected file count.

                    Example:
                    3 existing + 2 selected = 5 / 10.
                */}
                <p className="text-xs text-muted">
                    {existingImages.length + selectedFiles.length} / {MAX_IMAGES} images selected
                </p>

            </section>


            {/* ------------------------------------------------
                PRODUCT AVAILABLE / UNAVAILABLE CHECKBOX
                ------------------------------------------------ */}

            {/* 
                This controls whether the product is available for rental.

                It is different from the availability start and end dates above.
                This checkbox controls the isAvailable true/false property.
            */}
            <label className="flex items-center gap-3 border border-border p-4 rounded-xl">

                <input
                    type="checkbox"
                    name="isAvailable"

                    // For checkboxes, use checked instead of value.
                    // This keeps the checkbox connected to React state.
                    checked={form.isAvailable}

                    // handleChange reads the checked property.
                    onChange={handleChange}

                    className="w-4 h-4 accent-accent"

                    disabled={isSubmitting}
                />

                <span className="text-sm font-medium">
                    Product is available for rental
                </span>

            </label>


            {/* ------------------------------------------------
                FINAL SUBMIT BUTTON
                ------------------------------------------------ */}

            <button

                // Submit this form and trigger handleSubmit.
                type="submit"

                // Disable the button while uploading or saving.
                disabled={isSubmitting}

                className="w-full bg-accent text-white rounded-xl py-3 font-semibold disabled:opacity-60 hover:opacity-90 transition"
            >

                {/* 
                    Display different text depending on the current operation.

                    First priority:
                    If uploading is true, show "Uploading images...".

                    Second priority:
                    If loading is true, show "Submitting...".

                    Otherwise:
                    Show the submitLabel passed by the parent page.
                */}
                {uploading
                    ? "Uploading images..."
                    : loading
                        ? "Submitting..."
                        : submitLabel}

            </button>

        </form>
    );
}