import { Link } from 'react-router-dom'
import Logo from './Logo'

export default function Footer() {
    return (
        <footer className="mt-16 bg-navy text-lavender">
            <div className="container-page grid gap-8 py-12 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                    <Logo variant="light" />
                    <p className="mt-2 text-sm">Discover Spaces. Connect People. Book Experiences.</p>
                </div>
                <div>
                    <h4 className="mb-3 font-semibold text-white">Explore</h4>
                    <ul className="space-y-2 text-sm">
                        <li><Link to="/explore" className="hover:text-white">All Properties</Link></li>
                        <li><Link to="/trending" className="hover:text-white">Trending</Link></li>
                        <li><Link to="/category/villa" className="hover:text-white">Villas</Link></li>
                    </ul>
                </div>
                <div>
                    <h4 className="mb-3 font-semibold text-white">Company</h4>
                    <ul className="space-y-2 text-sm">
                        <li><Link to="/about" className="hover:text-white">About Us</Link></li>
                        <li><Link to="/contact" className="hover:text-white">Contact Us</Link></li>
                    </ul>
                </div>
                <div>
                    <h4 className="mb-3 font-semibold text-white">Legal</h4>
                    <ul className="space-y-2 text-sm">
                        <li><Link to="/privacy" className="hover:text-white">Privacy Policy</Link></li>
                        <li><Link to="/terms" className="hover:text-white">Terms & Conditions</Link></li>
                    </ul>
                </div>
            </div>
            <div className="border-t border-white/10 py-4 text-center text-xs">
                © {new Date().getFullYear()} Velvet Space Connect. All rights reserved.
                {/* The new line: tells visitors this is a demo */}
                <p className="mt-1 opacity-70">Portfolio project. Listings are sample data.</p>
            </div>
        </footer>
    )
}