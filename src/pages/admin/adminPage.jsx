// Import NavLink, Routes and Route from React Router.
// NavLink creates navigation links that know when they are active.
// Routes selects which page should be displayed.
// Route connects a URL path to a React component.
import { NavLink, Routes, Route } from "react-router-dom";

// Import all icons used by the admin sidebar menu.
import {
    FaBoxOpen,
    FaChartBar,
    FaCheckCircle,
    FaClock,
    FaCog,
    FaFileAlt,
    FaHistory,
    FaTachometerAlt,
    FaTimesCircle,
    FaUserCircle,
    FaUserPlus,
    FaUsers,
    FaUserTie,
    FaUserFriends,
    FaBan,
} from "react-icons/fa";

// Import the product management pages.
// These pages are displayed inside the AdminPage layout.
import AllProductsPage from "./AllProductsPage";
import PendingProductsPage from "./PendingProductsPage";
import AdminProductDetailsPage from "./AdminProductDetailsPage";

export default function AdminPage() {

    // This array contains the information for every item
    // that should appear in the admin sidebar.
    //
    // Each object represents one menu item.
    // name = text displayed to the administrator.
    // path = URL opened when the item is clicked.
    // icon = React icon displayed beside the menu name.
    const menuItems = [
        {
            name: "Dashboard",
            path: "/admin",
            icon: <FaTachometerAlt />,
        },
        {
            name: "Admin Profile",
            path: "/admin/admin-profile",
            icon: <FaUserCircle />,
        },
        {
            name: "View Admins",
            path: "/admin/admins",
            icon: <FaUsers />,
        },
        {
            name: "Create Admin",
            path: "/admin/admins/create",
            icon: <FaUserPlus />,
        },
        {
            name: "All Users",
            path: "/admin/users",
            icon: <FaUsers />,
        },
        {
            name: "Lenders",
            path: "/admin/users/lenders",
            icon: <FaUserTie />,
        },
        {
            name: "Renters",
            path: "/admin/users/renters",
            icon: <FaUserFriends />,
        },
        {
            name: "All Products",
            path: "/admin/products",
            icon: <FaBoxOpen />,
        },
        {
            name: "Pending Products",
            path: "/admin/products/pending",
            icon: <FaClock />,
        },
        {
            name: "Approved Products",
            path: "/admin/products/approved",
            icon: <FaCheckCircle />,
        },
        {
            name: "Rejected Products",
            path: "/admin/products/rejected",
            icon: <FaTimesCircle />,
        },
        {
            name: "Suspended Products",
            path: "/admin/products/suspended",
            icon: <FaBan />,
        },
        {
            name: "Analytics",
            path: "/admin/analytics",
            icon: <FaChartBar />,
        },
        {
            name: "Activity Logs",
            path: "/admin/activity-logs",
            icon: <FaHistory />,
        },
        {
            name: "Reports",
            path: "/admin/reports",
            icon: <FaFileAlt />,
        },
        {
            name: "Settings",
            path: "/admin/settings",
            icon: <FaCog />,
        },
    ];

    return (

        // Main admin layout.
        // min-h-screen = at least the full height of the browser screen.
        // bg-background = use the custom background colour from index.css.
        // flex = arrange the sidebar and main content using Flexbox.
        // flex-col = stack them vertically on smaller screens.
        // md:flex-row = place them side by side on medium screens and above.
        <div className="min-h-screen bg-background flex flex-col md:flex-row">

            {/* SIDEBAR:
                This is the navigation area on the left side of the admin panel.
                It contains the MMTP Admin heading and all admin menu links. */}
            <aside className="w-full md:w-72 bg-secondary text-white flex flex-col shrink-0">

                {/* Sidebar heading and description. */}
                <div className="p-6 border-b border-white/10">

                    <h1 className="text-2xl font-bold">
                        MMTP Admin
                    </h1>

                    <p className="text-primary-200 text-sm mt-1">
                        Administration Panel
                    </p>

                </div>

                {/* NAVIGATION MENU:
                    menuItems.map() creates one NavLink for every menu item.
                    flex-1 allows the navigation area to use the available
                    vertical space.
                    overflow-y-auto allows scrolling if the menu is too long. */}
                <nav className="flex-1 p-4 space-y-1 overflow-y-auto">

                    {menuItems.map((item) => (

                        // NavLink creates a link and automatically knows
                        // whether its destination matches the current URL.
                        <NavLink
                            key={item.path}
                            to={item.path}

                            // The Dashboard link should be active only when
                            // the URL is exactly /admin.
                            // Without this, /admin could also appear active
                            // when the URL is /admin/products or /admin/users.
                            end={item.path === "/admin"}

                            // NavLink provides isActive to this function.
                            // If the link is active, apply the blue background.
                            // Otherwise, apply the normal sidebar link styles.
                            className={({ isActive }) =>
                                `flex items-center gap-3 px-4 py-3 rounded-xl transition ${
                                    isActive
                                        ? "bg-accent text-white"
                                        : "text-primary-100 hover:bg-white/10"
                                }`
                            }
                        >

                            {/* Display the icon belonging to this menu item. */}
                            <span className="text-lg">
                                {item.icon}
                            </span>

                            {/* Display the menu item's name. */}
                            <span className="text-sm font-medium">
                                {item.name}
                            </span>

                        </NavLink>
                    ))}

                </nav>

            </aside>

            {/* MAIN CONTENT:
                This is the area to the right of the sidebar on larger screens.
                The selected admin page is displayed inside this area. */}
            <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8">

                {/* White content panel.
                    min-h-[calc(100vh-3rem)] gives it a minimum height
                    calculated from the browser height minus 3rem.
                    The padding and rounded corners create the content panel design. */}
                <div className="bg-surface min-h-[calc(100vh-3rem)] rounded-2xl border border-border p-5 sm:p-8 shadow-sm">

                    {/* NESTED ADMIN ROUTES:
                        These routes select which component or placeholder
                        should appear inside the main content panel.
                        The AdminPage sidebar remains visible while these
                        inner routes change. */}
                    <Routes>

                        {/* DASHBOARD:
                            index means this is the default child route.
                            It displays when the admin opens exactly /admin. */}
                        <Route
                            index
                            element={
                                <div>
                                    <h1 className="text-2xl font-bold">
                                        Admin Dashboard
                                    </h1>

                                    <p className="text-muted mt-3">
                                        Welcome to the MMTP administration panel.
                                    </p>

                                    {/* Two shortcut cards for common admin tasks. */}
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-8">

                                        {/* Navigate to the complete product list. */}
                                        <NavLink
                                            to="/admin/products"
                                            className="border border-border p-5 rounded-xl hover:shadow-sm"
                                        >
                                            <h2 className="font-semibold">
                                                Product management
                                            </h2>

                                            <p className="text-muted mt-2 text-sm">
                                                Manage listings and review product submissions.
                                            </p>
                                        </NavLink>

                                        {/* Navigate directly to products awaiting review. */}
                                        <NavLink
                                            to="/admin/products/pending"
                                            className="border border-border p-5 rounded-xl hover:shadow-sm"
                                        >
                                            <h2 className="font-semibold">
                                                Pending reviews
                                            </h2>

                                            <p className="text-muted mt-2 text-sm">
                                                Review new products and proposed changes.
                                            </p>
                                        </NavLink>

                                    </div>
                                </div>
                            }
                        />

                        {/* ADMIN PROFILE:
                            This is currently a placeholder heading.
                            The actual admin profile component can be added later. */}
                        <Route
                            path="admin-profile"
                            element={
                                <h1 className="text-2xl font-bold">
                                    Admin Profile
                                </h1>
                            }
                        />

                        {/* ADMIN MANAGEMENT:
                            This route currently displays a placeholder
                            for the page that will list administrators. */}
                        <Route
                            path="admins"
                            element={
                                <h1 className="text-2xl font-bold">
                                    View Admins
                                </h1>
                            }
                        />

                        {/* Route for creating a new administrator. */}
                        <Route
                            path="admins/create"
                            element={
                                <h1 className="text-2xl font-bold">
                                    Create Admin
                                </h1>
                            }
                        />

                        {/* Dynamic route for viewing an individual
                            administrator's activity.
                            :adminId is a URL parameter. */}
                        <Route
                            path="admins/:adminId/activity"
                            element={
                                <h1 className="text-2xl font-bold">
                                    Individual Admin Activity
                                </h1>
                            }
                        />

                        {/* USER MANAGEMENT:
                            These routes are placeholders for future
                            user-management pages. */}

                        {/* Display all registered users. */}
                        <Route
                            path="users"
                            element={
                                <h1 className="text-2xl font-bold">
                                    All Users
                                </h1>
                            }
                        />

                        {/* Display users whose role is lender. */}
                        <Route
                            path="users/lenders"
                            element={
                                <h1 className="text-2xl font-bold">
                                    Lenders
                                </h1>
                            }
                        />

                        {/* Display users whose role is renter. */}
                        <Route
                            path="users/renters"
                            element={
                                <h1 className="text-2xl font-bold">
                                    Renters
                                </h1>
                            }
                        />

                        {/* Dynamic route for an individual user's details.
                            :userId represents that user's ID in the URL. */}
                        <Route
                            path="users/:userId"
                            element={
                                <h1 className="text-2xl font-bold">
                                    User Details
                                </h1>
                            }
                        />

                        {/* Dynamic route for an individual user's activity history. */}
                        <Route
                            path="users/:userId/activity"
                            element={
                                <h1 className="text-2xl font-bold">
                                    User Activity
                                </h1>
                            }
                        />

                        {/* Dynamic route for viewing a user's sessions. */}
                        <Route
                            path="users/:userId/sessions"
                            element={
                                <h1 className="text-2xl font-bold">
                                    User Sessions
                                </h1>
                            }
                        />

                        {/* PRODUCT MANAGEMENT:
                            These routes load the actual product management
                            components that have been imported above. */}

                        {/* Display all products. */}
                        <Route
                            path="products"
                            element={<AllProductsPage />}
                        />

                        {/* Display products waiting for initial approval
                            or review of proposed changes. */}
                        <Route
                            path="products/pending"
                            element={<PendingProductsPage />}
                        />

                        {/* Reuse AllProductsPage, but ask it to start
                            with the approved status filter. */}
                        <Route
                            path="products/approved"
                            element={<AllProductsPage initialStatus="approved" />}
                        />

                        {/* Reuse AllProductsPage with the rejected filter. */}
                        <Route
                            path="products/rejected"
                            element={<AllProductsPage initialStatus="rejected" />}
                        />

                        {/* Reuse AllProductsPage with the suspended filter. */}
                        <Route
                            path="products/suspended"
                            element={<AllProductsPage initialStatus="suspended" />}
                        />

                        {/* Dynamic product route.
                            AdminProductDetailsPage receives the product ID
                            from the URL using useParams(). */}
                        <Route
                            path="products/:productId"
                            element={<AdminProductDetailsPage />}
                        />

                        {/* ANALYTICS:
                            Placeholder for marketplace statistics and charts. */}
                        <Route
                            path="analytics"
                            element={
                                <h1 className="text-2xl font-bold">
                                    Marketplace Analytics
                                </h1>
                            }
                        />

                        {/* ACTIVITY LOGS:
                            Placeholder for the administrator's activity log page. */}
                        <Route
                            path="activity-logs"
                            element={
                                <h1 className="text-2xl font-bold">
                                    Activity Logs
                                </h1>
                            }
                        />

                        {/* REPORTS:
                            Placeholder for the reports management page. */}
                        <Route
                            path="reports"
                            element={
                                <h1 className="text-2xl font-bold">
                                    Reports
                                </h1>
                            }
                        />

                        {/* Dynamic route for one individual report. */}
                        <Route
                            path="reports/:reportId"
                            element={
                                <h1 className="text-2xl font-bold">
                                    Report Details
                                </h1>
                            }
                        />

                        {/* SETTINGS:
                            Placeholder for admin settings. */}
                        <Route
                            path="settings"
                            element={
                                <h1 className="text-2xl font-bold">
                                    Admin Settings
                                </h1>
                            }
                        />

                    </Routes>

                </div>

            </main>

        </div>
    );
}