import { Link } from "react-router-dom";
// Link allows navigation between pages without reloading the entire website.

import { FaBoxOpen, FaShieldAlt } from "react-icons/fa";
// FaBoxOpen is the MMTP box logo.
// FaShieldAlt represents security.

// A reusable layout for login, registration and OTP pages.
//
// Props:
// children = the actual form or content displayed inside this layout.
// title = the main heading displayed above the form.
// subtitle = the description displayed below the heading.
export default function AuthLayout({ children, title, subtitle }) {
    return (

        // Main screen wrapper.
        // min-h-screen = at least the full height of the browser screen.
        // bg-background = our custom background colour from index.css.
        // flex = activates Flexbox.
        // items-center = vertically centres the card.
        // justify-center = horizontally centres the card.
        // p-4 = adds space around the card.
        <div className="min-h-screen bg-background flex items-center justify-center p-4">

            {/* Main card containing the branding panel and form panel.
                w-full = use the available width.
                max-w-6xl = limit the maximum width.
                min-h-[650px] = minimum height of 650 pixels.
                bg-surface = custom surface colour.
                rounded-3xl = large rounded corners.
                shadow-xl = large shadow.
                border border-border = show a border using our custom colour.
                overflow-hidden = clip anything extending outside the card.
                grid = use CSS Grid.
                grid-cols-1 = one column on smaller screens.
                lg:grid-cols-2 = two columns on large screens. */}
            <div className="w-full max-w-6xl min-h-[650px] bg-surface rounded-3xl shadow-xl border border-border overflow-hidden grid grid-cols-1 lg:grid-cols-2">

                {/* LEFT PANEL: MARKETPLACE BRANDING

                    hidden = hide this panel on smaller screens.
                    lg:flex = display it as Flexbox on large screens.
                    flex-col = arrange its children vertically.
                    justify-between = distribute children with space between.
                    bg-secondary = use the dark brand colour.
                    text-white = default text colour is white.
                    p-12 = padding on all sides.
                    relative = positioning reference for decorative circles.
                    overflow-hidden = clip decorations outside this panel. */}
                <div className="hidden lg:flex flex-col justify-between bg-secondary text-white p-12 relative overflow-hidden">

                    {/* Decorative circle in the top-right corner.
                        absolute = position relative to the nearest positioned parent.
                        w-80 h-80 = width and height of 20rem.
                        bg-accent = custom accent colour.
                        opacity-20 = 20% opacity.
                        rounded-full = circular shape.
                        -top-20 -right-20 = move partly outside the top-right edges. */}
                    <div className="absolute w-80 h-80 bg-accent opacity-20 rounded-full -top-20 -right-20"></div>

                    {/* Decorative circle in the bottom-left corner.
                        w-64 h-64 = width and height of 16rem.
                        opacity-10 = 10% opacity.
                        -bottom-20 -left-20 = move partly outside the bottom-left edges. */}
                    <div className="absolute w-64 h-64 bg-accent opacity-10 rounded-full -bottom-20 -left-20"></div>

                    {/* Logo area.
                        relative z-10 = keep the logo above the decorative circles. */}
                    <div className="relative z-10">

                        {/* Clicking this logo navigates to the home page.
                            flex = place icon and text in a row.
                            items-center = vertically align them.
                            gap-3 = space between them. */}
                        <Link to="/" className="flex items-center gap-3">

                            {/* Coloured square behind the logo icon.
                                w-12 h-12 = 3rem square.
                                rounded-xl = rounded corners.
                                bg-accent = accent background.
                                flex items-center justify-center = centre the icon.
                                text-white = white icon.
                                text-2xl = large icon size. */}
                            <div className="w-12 h-12 rounded-xl bg-accent flex items-center justify-center text-white text-2xl">
                                <FaBoxOpen />
                            </div>

                            {/* MMTP brand name.
                                text-2xl = large text.
                                font-bold = bold text. */}
                            <span className="text-2xl font-bold">
                                MMTP
                            </span>

                        </Link>

                    </div>

                    {/* Main marketing message.
                        relative z-10 = keep content above decorations.
                        max-w-md = limit the text width for readability. */}
                    <div className="relative z-10 max-w-md">

                        {/* Main slogan.
                            text-4xl = large heading.
                            font-bold = bold font.
                            leading-tight = tighter line spacing.
                            mb-6 = bottom margin. */}
                        <h1 className="text-4xl font-bold leading-tight mb-6">
                            Rent what you need.
                            <br />
                            Share what you have.
                        </h1>

                        {/* Supporting description.
                            text-primary-200 = light custom primary colour.
                            text-lg = larger text.
                            leading-8 = comfortable line spacing. */}
                        <p className="text-primary-200 text-lg leading-8">
                            Discover a smarter way to rent and share products
                            with people in your community.
                        </p>

                        {/* Security message.
                            mt-10 = top margin.
                            flex = icon and text in a row.
                            items-center = vertically align both.
                            gap-3 = space between icon and text.
                            text-primary-200 = light text colour. */}
                        <div className="mt-10 flex items-center gap-3 text-primary-200">

                            {/* Shield icon.
                                text-accent = accent colour.
                                text-xl = larger icon size. */}
                            <FaShieldAlt className="text-accent text-xl" />

                            <span>
                                Secure accounts with email verification
                            </span>

                        </div>

                    </div>

                    {/* Copyright text at the bottom.
                        relative z-10 = place above decorations.
                        text-sm = small font.
                        text-primary-200 = light text colour. */}
                    <div className="relative z-10 text-sm text-primary-200">
                        © {new Date().getFullYear()} MMTP. All rights reserved.
                    </div>

                </div>

                {/* RIGHT PANEL: AUTHENTICATION FORM

                    This section is visible on mobile and desktop.
                    flex = activate Flexbox.
                    items-center = vertically centre the inner content.
                    justify-center = horizontally centre the inner content.
                    p-6 = padding on smaller screens.
                    sm:p-10 = larger padding from the small breakpoint.
                    lg:p-12 = even larger padding from the large breakpoint. */}
                <div className="flex items-center justify-center p-6 sm:p-10 lg:p-12">

                    {/* Form content wrapper.
                        w-full = use the available width.
                        max-w-md = limit the form content width. */}
                    <div className="w-full max-w-md">

                        {/* MOBILE LOGO

                            The left branding panel is hidden on smaller screens.
                            Therefore, we display a smaller logo here instead.

                            flex = icon and text in a row.
                            items-center = vertically align them.
                            gap-2 = small space between them.
                            mb-8 = bottom margin.
                            lg:hidden = hide this logo on large screens. */}
                        <Link
                            to="/"
                            className="flex items-center gap-2 mb-8 lg:hidden"
                        >

                            {/* Mobile logo icon.
                                text-accent = accent colour.
                                text-3xl = large icon. */}
                            <FaBoxOpen className="text-accent text-3xl" />

                            {/* Mobile logo text.
                                text-2xl = large text.
                                font-bold = bold text.
                                text-secondary = dark brand colour. */}
                            <span className="text-2xl font-bold text-secondary">
                                MMTP
                            </span>

                        </Link>

                        {/* PAGE HEADING AND DESCRIPTION

                            mb-8 = space below this heading section. */}
                        <div className="mb-8">

                            {/* Dynamic heading.
                                h2 = second-level heading.
                                text-3xl = large font.
                                font-bold = bold font.
                                text-secondary = dark brand colour.

                                {title} displays the title passed by the parent page. */}
                            <h2 className="text-3xl font-bold text-secondary">
                                {title}
                            </h2>

                            {/* Dynamic subtitle.
                                text-muted = custom muted text colour.
                                mt-2 = small top margin.

                                {subtitle} displays the subtitle passed by the parent. */}
                            <p className="text-muted mt-2">
                                {subtitle}
                            </p>

                        </div>

                        {/* CHILDREN: THE CONTENT PROVIDED BY THE PARENT PAGE

                            React's special children prop represents whatever
                            JSX is placed between the opening and closing
                            AuthLayout tags.

                            Example:

                            <AuthLayout title="Welcome Back" subtitle="Login">
                                <LoginForm />
                            </AuthLayout>

                            In this example, children represents <LoginForm />.

                            React renders that form at this exact position.
                            This allows the same layout to be reused by
                            login, registration and OTP pages. */}
                        {children}

                    </div>

                </div>

            </div>

        </div>
    );
}

// export default allows other files to import and use this component.