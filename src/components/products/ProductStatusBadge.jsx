// This object stores the Tailwind CSS classes for each product status.
// Instead of writing the colours repeatedly inside JSX,
// we define them once here and reuse them whenever needed.
const statusStyles = {
    // Pending means the product is waiting for an admin's review.
    // Amber background + dark amber text.
    pending: "bg-amber-100 text-amber-800",

    // Approved means the admin has approved the product.
    // Green background + dark green text.
    approved: "bg-green-100 text-green-800",

    // Rejected means the admin has rejected the product.
    // Red background + dark red text.
    rejected: "bg-red-100 text-red-800",

    // Suspended means the product has been temporarily disabled.
    // Grey background + dark grey text.
    suspended: "bg-gray-200 text-gray-800",

    // Deleted means the product has been marked as deleted.
    // Light grey background + darker grey text.
    deleted: "bg-gray-100 text-gray-600",
};

// This is a reusable React component.
// It receives the product's status from its parent component.
//
// Example:
// <ProductStatusBadge status="approved" />
//
// The status value arrives through props.
export default function ProductStatusBadge({ status }) {

    // If the parent does not provide a status,
    // we use "pending" as the default display value.
    //
    // The || operator means:
    // Use status if it is truthy; otherwise use "pending".
    const normalizedStatus = status || "pending";

    // Find the Tailwind classes matching the current status.
    //
    // Example:
    // If normalizedStatus is "approved",
    // style becomes "bg-green-100 text-green-800".
    //
    // If the status is not in statusStyles,
    // use neutral grey styling instead.
    const style =
        statusStyles[normalizedStatus] ||
        "bg-gray-100 text-gray-700";

    // Return the badge that the browser will display.
    return (
        <span
            // Combine the common badge classes with the status-specific
            // colour classes stored in the style variable.
            className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold capitalize ${style}`}
        >
            {/* 
                Display the status text.

                replaceAll("-", " ") replaces every hyphen with a space.

                Example:
                "awaiting-review" becomes "awaiting review".
            */}
            {normalizedStatus.replaceAll("-", " ")}
        </span>
    );
}