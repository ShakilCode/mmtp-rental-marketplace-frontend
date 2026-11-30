import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
    FaMapMarkerAlt,
    FaArrowLeft,
} from "react-icons/fa";

import { getPublicProduct } from "../../api/productApi";
import { useAuth } from "../../context/AuthContext";
import Navbar from "../../components/layout/Navbar";

export default function ProductDetailsPage() {
    const { productId } = useParams();

    const { user, isAuthenticated } = useAuth();

    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [selectedImage, setSelectedImage] = useState("");

    // Fetch product details
    useEffect(() => {
        const fetchProduct = async () => {
            setLoading(true);
            setError("");

            try {
                const response = await getPublicProduct(productId);

                const data = response.data.product;

                setProduct(data);

                setSelectedImage(
                    data.images?.[0] ||
                    "/images/default-product.png"
                );
            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    "Product could not be found."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchProduct();
    }, [productId]);

    // Loading state
    if (loading) {
        return (
            <div className="min-h-screen bg-background">

                <Navbar />

                <div className="flex items-center justify-center py-20 text-muted">
                    Loading product...
                </div>

            </div>
        );
    }

    // Error state
    if (error || !product) {
        return (
            <div className="min-h-screen bg-background">

                <Navbar />

                <main className="p-6">

                    <Link
                        to="/products"
                        className="text-accent"
                    >
                        <FaArrowLeft className="inline mr-2" />
                        Back to products
                    </Link>

                    <div className="mt-8 text-red-600">
                        {error || "Product not found"}
                    </div>

                </main>

            </div>
        );
    }

    return (
        <div className="min-h-screen bg-background">

            {/* Navigation */}
            <Navbar />

            <main className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">

                {/* Back to marketplace */}
                <Link
                    to="/products"
                    className="text-accent flex items-center gap-2 mb-6"
                >
                    <FaArrowLeft />
                    Back to products
                </Link>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">

                    {/* Product images */}
                    <section>

                        <div className="bg-surface rounded-2xl border border-border overflow-hidden">

                            <img
                                src={selectedImage}
                                alt={product.title}
                                className="w-full h-[400px] sm:h-[500px] object-contain bg-gray-50"
                                onError={(event) => {
                                    event.currentTarget.src =
                                        "/images/default-product.png";
                                }}
                            />

                        </div>

                        {/* Image thumbnails */}
                        {product.images?.length > 1 && (
                            <div className="flex gap-3 mt-4 overflow-x-auto">

                                {product.images.map((image, index) => (
                                    <button
                                        key={`${image}-${index}`}
                                        onClick={() => setSelectedImage(image)}
                                        className={`shrink-0 border-2 rounded-xl overflow-hidden ${
                                            selectedImage === image
                                                ? "border-accent"
                                                : "border-border"
                                        }`}
                                    >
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

                    {/* Product details */}
                    <section className="bg-surface border border-border rounded-2xl p-6 sm:p-8">

                        {/* Category */}
                        <p className="text-sm text-accent font-medium">
                            {product.category}
                        </p>

                        {/* Title */}
                        <h1 className="text-3xl font-bold mt-2">
                            {product.title}
                        </h1>

                        {/* Location */}
                        <p className="text-muted mt-4 flex items-center gap-2">
                            <FaMapMarkerAlt />

                            {product.location?.city}

                            {product.location?.district
                                ? `, ${product.location.district}`
                                : ""}
                        </p>

                        {/* Rental price */}
                        <div className="mt-6 border-b border-border pb-6">

                            <p className="text-sm text-muted">
                                Rental price
                            </p>

                            <p className="text-3xl font-bold mt-1">
                                Rs. {Number(product.pricePerDay).toLocaleString()}

                                <span className="text-base text-muted font-normal">
                                    {" "}per day
                                </span>
                            </p>

                            {product.pricePerHour != null && (
                                <p className="text-muted mt-2">
                                    Rs. {Number(product.pricePerHour).toLocaleString()} per hour
                                </p>
                            )}

                            {product.oldPrice != null && (
                                <p className="text-muted text-sm mt-2 line-through">
                                    Original price: Rs. {Number(product.oldPrice).toLocaleString()}
                                </p>
                            )}

                        </div>

                        {/* Condition and deposit */}
                        <div className="grid grid-cols-2 gap-4 mt-6">

                            <div className="p-4 bg-background rounded-xl">

                                <p className="text-sm text-muted">
                                    Condition
                                </p>

                                <p className="font-semibold capitalize mt-1">
                                    {product.condition}
                                </p>

                            </div>

                            <div className="p-4 bg-background rounded-xl">

                                <p className="text-sm text-muted">
                                    Deposit
                                </p>

                                <p className="font-semibold mt-1">
                                    Rs. {Number(product.deposit || 0).toLocaleString()}
                                </p>

                            </div>

                        </div>

                        {/* Description */}
                        <div className="mt-6">

                            <h2 className="font-semibold text-lg">
                                Description
                            </h2>

                            <p className="text-muted leading-7 mt-3 whitespace-pre-wrap">
                                {product.description}
                            </p>

                        </div>

                        {/* Availability */}
                        <div className="mt-6">

                            <h2 className="font-semibold">
                                Availability
                            </h2>

                            <p className="text-muted mt-2">
                                {product.availability?.startDate
                                    ? new Date(product.availability.startDate).toLocaleDateString()
                                    : "Available immediately"}

                                {" — "}

                                {product.availability?.endDate
                                    ? new Date(product.availability.endDate).toLocaleDateString()
                                    : "No end date specified"}
                            </p>

                        </div>

                        {/* Rental action based on authentication and role */}
                        <div className="mt-8">

                            {/* Guest */}
                            {!isAuthenticated && (
                                <Link
                                    to="/login"
                                    className="block text-center bg-accent text-white py-3 rounded-xl font-semibold hover:opacity-90 transition"
                                >
                                    Login to rent this product
                                </Link>
                            )}

                            {/* Renter */}
                            {isAuthenticated && user?.role === "renter" && (
                                <div className="space-y-3">

                                    <div className="bg-background border border-border rounded-xl p-4">

                                        <p className="font-semibold text-secondary">
                                            Interested in renting this product?
                                        </p>

                                        <p className="text-sm text-muted mt-1">
                                            Rental requests will be available soon.
                                        </p>

                                    </div>

                                    <Link
                                        to="/renter"
                                        className="block text-center bg-accent text-white py-3 rounded-xl font-semibold hover:opacity-90 transition"
                                    >
                                        Go to Renter Dashboard
                                    </Link>

                                </div>
                            )}

                            {/* Lender */}
                            {isAuthenticated && user?.role === "lender" && (
                                <div className="bg-background border border-border rounded-xl p-4">

                                    <p className="font-semibold text-secondary">
                                        You are logged in as a lender
                                    </p>

                                    <p className="text-sm text-muted mt-1">
                                        Lender accounts cannot submit rental requests.
                                    </p>

                                    <Link
                                        to="/lender"
                                        className="inline-block mt-3 text-accent font-semibold hover:underline"
                                    >
                                        Go to Lender Dashboard
                                    </Link>

                                </div>
                            )}

                            {/* Admin */}
                            {isAuthenticated && user?.role === "admin" && (
                                <div className="bg-background border border-border rounded-xl p-4">

                                    <p className="font-semibold text-secondary">
                                        You are logged in as an administrator
                                    </p>

                                    <p className="text-sm text-muted mt-1">
                                        Rental requests are not available for administrator accounts.
                                    </p>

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