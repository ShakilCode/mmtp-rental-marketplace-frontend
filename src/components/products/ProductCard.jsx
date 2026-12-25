// Import Link from React Router.
// Link allows users to navigate between pages inside our React application
// without refreshing the entire browser page.
import { Link } from "react-router-dom";

// Import two icons from the React Icons library.
import {
    FaMapMarkerAlt, // A location pin icon, used to represent the product's city.
    FaTag,          // A tag icon, available for displaying product/tag information.
} from "react-icons/fa";

// Create a React component called ProductCard and export it as the default export.
//
// This component receives one product through a prop named "product".
// The product object contains information such as its title, images,
// location, description, rental prices, condition, and deposit.
export default function ProductCard({ product }) {

    // Decide which image should be displayed on the product card.
    //
    // product.images?.[0]:
    // First, check whether the product has an images property.
    // The ?. is optional chaining. It prevents an error if images is null
    // or undefined.
    //
    // [0] means the first image in the images array.
    // JavaScript arrays start counting from index 0, not index 1.
    //
    // ||:
    // This is the logical OR operator.
    // If the first image is missing or is an empty string,
    // use the default image instead.
    //
    // "/images/default-product.png":
    // This is the fallback image stored in the frontend's public/images folder.
    const image =
        product.images?.[0] ||
        "/images/default-product.png";

    // Return the JSX that React will display for this product card.
    return (

        // <article> is a semantic HTML element.
        // It represents a self-contained piece of content.
        // A product card is a good example of an article-like content block.
        //
        // Tailwind classes:
        //
        // bg-surface:
        // Uses the custom surface colour defined in our Tailwind theme.
        //
        // border:
        // Adds a border around the card.
        //
        // border-border:
        // Uses our custom border colour from index.css.
        //
        // rounded-2xl:
        // Gives the card large rounded corners.
        //
        // overflow-hidden:
        // Hides content that extends outside the card's rounded boundaries.
        // This is particularly useful for the product image.
        //
        // shadow-sm:
        // Adds a small shadow below the card.
        //
        // hover:shadow-md:
        // Makes the shadow slightly stronger when the mouse is over the card.
        //
        // transition:
        // Makes supported visual changes, such as the shadow, smoother.
        <article className="bg-surface border border-border rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition">

            {/* 
                PRODUCT IMAGE LINK

                Link makes the product image clickable.

                to={`/products/${product.productId}`}:
                Navigates to the product details page.

                This is a JavaScript template literal.
                It inserts the product's actual productId into the URL.

                For example, if product.productId is "MMTP-12345",
                the resulting URL will be:

                /products/MMTP-12345

                This route is handled by React Router in App.jsx.
            */}
            <Link to={`/products/${product.productId}`}>

                {/*
                    IMAGE CONTAINER

                    h-56:
                    Gives the image container a fixed height of 14rem (224px).

                    bg-gray-100:
                    Adds a light grey background.
                    This can be seen while the image is loading
                    or if the image does not fill the container.

                    overflow-hidden:
                    Hides image parts that extend beyond the container.
                    This keeps the image inside the card's boundaries.
                */}
                <div className="h-56 bg-gray-100 overflow-hidden">

                    {/*
                        PRODUCT IMAGE

                        src={image}:
                        Tells the browser which image file or URL to display.
                        The value comes from the image variable created above.

                        alt={product.title}:
                        Provides alternative text describing the image.
                        Screen readers can use this text.
                        It is also useful if the image cannot be displayed.

                        className="w-full h-full object-cover":

                        w-full:
                        Makes the image take up 100% of its container's width.

                        h-full:
                        Makes the image take up 100% of its container's height.

                        object-cover:
                        Makes the image cover the entire image container.
                        It maintains the image's proportions, but may crop
                        some parts of the image if the image ratio differs
                        from the container ratio.

                        onError:
                        This event runs if the browser cannot load the image.
                        For example, the URL may be broken or the image may
                        have been deleted from storage.

                        event.currentTarget:
                        Refers to the actual HTML image element that triggered
                        the error event.

                        event.currentTarget.src:
                        Changes the image element's source.

                        If the original image fails, display the default image.
                    */}
                    <img
                        src={image}
                        alt={product.title}
                        className="w-full h-full object-cover"
                        onError={(event) => {
                            event.currentTarget.src =
                                "/images/default-product.png";
                        }}
                    />
                </div>
            </Link>


            {/* 
                PRODUCT INFORMATION CONTAINER

                This div contains the text and details shown underneath the image.

                p-5:
                Adds 1.25rem (20px) of padding on all four sides.
                This creates comfortable spacing between the card's content
                and its outer border.
            */}
            <div className="p-5">

                {/*
                    PRODUCT TITLE ROW

                    flex:
                    Enables Flexbox for the direct children.

                    items-start:
                    Aligns children at the start of the cross axis.
                    In this row, it aligns them towards the top.

                    justify-between:
                    Places the first child at the start and the last child
                    at the end, with space between them.

                    gap-3:
                    Adds 0.75rem (12px) of space between the direct children.

                    At the moment, this container only contains the product title.
                    The layout can also accommodate another element in the future.
                */}
                <div className="flex items-start justify-between gap-3">

                    {/*
                        PRODUCT TITLE

                        <h3>:
                        A heading element used for the product title.

                        font-semibold:
                        Makes the title semi-bold.

                        text-lg:
                        Sets the text size to 1.125rem (18px).

                        text-secondary:
                        Uses our custom secondary text colour.

                        line-clamp-2:
                        Limits the visible title to two lines.
                        If the title is longer, the remaining text is visually
                        truncated with an ellipsis.

                        product.title:
                        Displays the title received through the product prop.
                    */}
                    <h3 className="font-semibold text-lg text-secondary line-clamp-2">
                        {product.title}
                    </h3>

                </div>


                {/*
                    PRODUCT LOCATION

                    <p>:
                    A paragraph element.

                    text-muted:
                    Uses our custom muted text colour.

                    text-sm:
                    Displays smaller text (0.875rem / 14px).

                    mt-2:
                    Adds 0.5rem (8px) of margin above the paragraph.

                    flex:
                    Places the icon and location text in a flex row.

                    items-center:
                    Vertically centres the icon and text.

                    gap-2:
                    Adds 0.5rem (8px) of space between the icon and text.
                */}
                <p className="text-muted text-sm mt-2 flex items-center gap-2">

                    {/* Display the Font Awesome location pin icon. */}
                    <FaMapMarkerAlt />

                    {/*
                        product.location?.city:

                        product.location:
                        The location object received from the product data.

                        ?.city:
                        Safely accesses its city property.
                        If location is null or undefined, this returns undefined.

                        || "Location unavailable":

                        If the city value is missing or otherwise falsy,
                        display the fallback text instead.
                    */}
                    {product.location?.city || "Location unavailable"}

                </p>


                {/*
                    PRODUCT DESCRIPTION

                    text-muted:
                    Uses the muted theme colour.

                    text-sm:
                    Uses smaller text.

                    mt-2:
                    Adds space above the description.

                    line-clamp-2:
                    Shows a maximum of two lines.
                    Longer descriptions are visually truncated.

                    product.description:
                    Displays the product description from the product object.
                */}
                <p className="text-muted text-sm mt-2 line-clamp-2">
                    {product.description}
                </p>


                {/*
                    PRICE AND CONDITION ROW

                    mt-4:
                    Adds 1rem (16px) of space above this row.

                    flex:
                    Enables Flexbox.

                    items-center:
                    Vertically centres the price section and condition label.

                    justify-between:
                    Places the price on one side and condition on the other.

                    gap-3:
                    Adds space between the two sections.
                */}
                <div className="mt-4 flex items-center justify-between gap-3">

                    {/* 
                        PRICE INFORMATION CONTAINER

                        This div groups the rental-price label and daily price.
                    */}
                    <div>

                        {/*
                            RENTAL PRICE LABEL

                            text-xs:
                            Uses extra-small text (0.75rem / 12px).

                            text-muted:
                            Uses our muted theme colour.
                        */}
                        <p className="text-xs text-muted">
                            Rental price
                        </p>

                        {/*
                            DAILY RENTAL PRICE

                            text-xl:
                            Uses larger text (1.25rem / 20px).

                            font-bold:
                            Makes the price bold.

                            text-secondary:
                            Uses our custom secondary text colour.

                            Number(product.pricePerDay):
                            Converts the price value into a JavaScript number.

                            .toLocaleString():
                            Formats the number using the user's locale conventions.
                            For example, 15000 may display as 15,000.

                            Rs.:
                            Displays the Sri Lankan rupee currency label.

                            This component assumes pricePerDay contains a valid
                            numeric value from the product data.
                        */}
                        <p className="text-xl font-bold text-secondary">
                            Rs. {Number(product.pricePerDay).toLocaleString()}

                            {/*
                                DAILY PRICE UNIT

                                {" "}:
                                Inserts a space between the price and the unit.

                                text-sm:
                                Makes the unit smaller than the main price.

                                font-normal:
                                Removes the bold font weight for this part.

                                text-muted:
                                Uses the muted theme colour.

                                / day:
                                Tells the renter that the displayed price is per day.
                            */}
                            <span className="text-sm font-normal text-muted">
                                {" "} / day
                            </span>
                        </p>

                    </div>


                    {/*
                        PRODUCT CONDITION LABEL

                        <span>:
                        An inline HTML element used for a small piece of text.

                        text-xs:
                        Uses extra-small text.

                        capitalize:
                        Displays the first letter of each word in uppercase
                        through CSS text transformation.
                        It does not change the original JavaScript value.

                        bg-gray-100:
                        Adds a light grey background.

                        text-gray-700:
                        Makes the text dark grey.

                        px-3:
                        Adds 12px of horizontal padding.

                        py-1:
                        Adds 4px of vertical padding.

                        rounded-full:
                        Gives the label fully rounded, pill-shaped corners.

                        product.condition || "good":
                        Displays the product's condition if it exists.
                        Otherwise, displays "good" as the fallback.

                        Examples:
                        "new", "good", "used".
                    */}
                    <span className="text-xs capitalize bg-gray-100 text-gray-700 px-3 py-1 rounded-full">
                        {product.condition || "good"}
                    </span>

                </div>


                {/*
                    HOURLY RENTAL PRICE

                    This is conditional rendering using &&.

                    product.pricePerHour != null:

                    Checks whether the hourly price is neither null nor undefined.

                    != null is deliberately used here to check both null
                    and undefined, while still allowing a value of 0.

                    If the hourly price exists, React displays this paragraph.
                    Otherwise, this paragraph is not displayed.

                    text-sm:
                    Uses smaller text.

                    text-muted:
                    Uses the muted theme colour.

                    mt-1:
                    Adds 0.25rem (4px) of margin above the paragraph.

                    Number(...).toLocaleString():
                    Converts the hourly price to a number and formats it
                    with thousands separators according to the browser locale.
                */}
                {product.pricePerHour != null && (
                    <p className="text-sm text-muted mt-1">
                        Rs. {Number(product.pricePerHour).toLocaleString()} / hour
                    </p>
                )}


                {/*
                    SECURITY / RENTAL DEPOSIT INFORMATION

                    product.deposit > 0:

                    Checks whether the deposit is greater than zero.

                    If the deposit is greater than zero, display it.
                    If the deposit is zero, null, undefined, or otherwise
                    does not pass this comparison, the paragraph is hidden.

                    text-xs:
                    Uses extra-small text.

                    text-muted:
                    Uses the muted theme colour.

                    mt-2:
                    Adds 0.5rem (8px) of margin above the paragraph.

                    Number(product.deposit).toLocaleString():
                    Formats the deposit amount with thousands separators.
                */}
                {product.deposit > 0 && (
                    <p className="text-xs text-muted mt-2">
                        Deposit: Rs. {Number(product.deposit).toLocaleString()}
                    </p>
                )}


                {/*
                    VIEW PRODUCT BUTTON

                    This is a React Router Link styled to look like a button.

                    to={`/products/${product.productId}`}:
                    Opens the product details page for this specific product.

                    mt-5:
                    Adds 1.25rem (20px) of margin above the link.

                    block:
                    Makes the link behave as a block-level element.
                    This allows it to take up the full available width.

                    text-center:
                    Centres the button text.

                    w-full:
                    Makes the link take up 100% of the available width.

                    bg-accent:
                    Uses our custom accent colour from index.css.

                    text-white:
                    Makes the text white.

                    rounded-xl:
                    Gives the link rounded corners.

                    py-3:
                    Adds 12px of vertical padding.

                    font-medium:
                    Gives the text a medium font weight.

                    hover:opacity-90:
                    Slightly reduces the button opacity when hovered.

                    transition:
                    Smooths the visual change.

                    This is a Link rather than a button because its purpose
                    is to navigate to another page.
                */}
                <Link
                    to={`/products/${product.productId}`}
                    className="mt-5 block text-center w-full bg-accent text-white rounded-xl py-3 font-medium hover:opacity-90 transition"
                >
                    View product
                </Link>

            </div>

        </article>
    );
    // End of the ProductCard component.
}