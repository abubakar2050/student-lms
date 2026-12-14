import React from 'react';
import {
  Facebook,
  Twitter,
  Instagram,
  Linkedin,
  Youtube,
  Mail,
  Phone,
  MapPin,
  ArrowRight,
  Heart
} from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-gray-900 text-white">
      {/* Main Footer Content */}
      <div className="max-w-8xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 sm:gap-8">

          {/* Company Info */}
          <div className="sm:col-span-2 lg:col-span-1">
            <div className="flex items-center">
              <a href="/" className="flex items-center space-x-2 sm:space-x-3 hover:opacity-90 transition-opacity duration-200">
                <img
                  src="/logo.png"
                  alt="Clientele Institute"
                  className="h-12 w-12 object-contain"
                />
                <span className="text-white text-base sm:text-lg font-bold tracking-tight">
                  Clientele Institute of Excellence
                </span>
              </a>
            </div>
            <p className="text-gray-400 text-sm mb-6 leading-relaxed mt-4">
              Shaping Knowledge. Building Skills. Creating Excellence. Your Global Partner in Education and Professional Growth.
            </p>

            {/* Social Media Icons */}
            <div className="flex space-x-3 sm:space-x-4">
              <a
                href="https://www.facebook.com/clienteleinstitute"
                target="_blank"
                rel="noopener noreferrer"
                className="w-8 h-8 sm:w-10 sm:h-10 bg-[#0C2340] rounded-lg flex items-center justify-center hover:bg-[#D5AF72] transition-colors duration-300 group"
                aria-label="Facebook"
              >
                <Facebook className="h-4 w-4 sm:h-5 sm:w-5 text-gray-400 group-hover:text-white" />
              </a>
              <a
                href="https://www.instagram.com/clienteleinstitute/"
                target="_blank"
                rel="noopener noreferrer"
                className="w-8 h-8 sm:w-10 sm:h-10 bg-[#0C2340] rounded-lg flex items-center justify-center hover:bg-[#D5AF72] transition-colors duration-300 group"
                aria-label="Instagram"
              >
                <Instagram className="h-4 w-4 sm:h-5 sm:w-5 text-gray-400 group-hover:text-white" />
              </a>
              <a
                href="https://www.youtube.com/@ClienteleInstitute"
                target="_blank"
                rel="noopener noreferrer"
                className="w-8 h-8 sm:w-10 sm:h-10 bg-[#0C2340] rounded-lg flex items-center justify-center hover:bg-[#D5AF72] transition-colors duration-300 group"
                aria-label="YouTube"
              >
                <Youtube className="h-4 w-4 sm:h-5 sm:w-5 text-gray-400 group-hover:text-white" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-base sm:text-lg font-semibold mb-4 sm:mb-6">Quick Links</h3>
            <ul className="space-y-2 sm:space-y-3">
              <li>
                <a href="/" className="text-gray-400 hover:text-white transition-colors duration-200 flex items-center group text-sm sm:text-base">
                  <ArrowRight className="h-3 w-3 sm:h-4 sm:w-4 mr-2 opacity-0 group-hover:opacity-100 transition-opacity" />
                  Home
                </a>
              </li>
              <li>
                <a href="/AboutUsPage" className="text-gray-400 hover:text-white transition-colors duration-200 flex items-center group text-sm sm:text-base">
                  <ArrowRight className="h-3 w-3 sm:h-4 sm:w-4 mr-2 opacity-0 group-hover:opacity-100 transition-opacity" />
                  About Us
                </a>
              </li>
              <li>
                <a href="/programmes" className="text-gray-400 hover:text-white transition-colors duration-200 flex items-center group text-sm sm:text-base">
                  <ArrowRight className="h-3 w-3 sm:h-4 sm:w-4 mr-2 opacity-0 group-hover:opacity-100 transition-opacity" />
                  Programmes
                </a>
              </li>
              <li>
                <a href="/coursesPage" className="text-gray-400 hover:text-white transition-colors duration-200 flex items-center group text-sm sm:text-base">
                  <ArrowRight className="h-3 w-3 sm:h-4 sm:w-4 mr-2 opacity-0 group-hover:opacity-100 transition-opacity" />
                  Courses
                </a>
              </li>


            </ul>
          </div>

          {/* Support */}
          <div>
            <h3 className="text-base sm:text-lg font-semibold mb-4 sm:mb-6">Support</h3>
            <ul className="space-y-2 sm:space-y-3">


              <li>
                <a href="/privacy-terms" className="text-gray-400 hover:text-white transition-colors duration-200 flex items-center group text-sm sm:text-base">
                  <ArrowRight className="h-3 w-3 sm:h-4 sm:w-4 mr-2 opacity-0 group-hover:opacity-100 transition-opacity" />
                  Privacy Policy
                </a>
              </li>
              <li>
                <a href="/contact" className="text-gray-400 hover:text-white transition-colors duration-200 flex items-center group text-sm sm:text-base">
                  <ArrowRight className="h-3 w-3 sm:h-4 sm:w-4 mr-2 opacity-0 group-hover:opacity-100 transition-opacity" />
                  Contact
                </a>
              </li>

            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h3 className="text-base sm:text-lg font-semibold mb-4 sm:mb-6">Contact Info</h3>
            <div className="space-y-3 sm:space-y-4">
              <div className="flex items-start space-x-3">
                <MapPin className="h-4 w-4 sm:h-5 sm:w-5 text-[#D5AF72] mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-gray-400 text-xs sm:text-sm">
                    192, Orion Building<br />
                    90 Navigation Street<br />
                    Birmingham, B5 4AB<br />
                    United Kingdom
                  </p>
                </div>
              </div>
              <div className="flex items-center space-x-3">
                <Phone className="h-4 w-4 sm:h-5 sm:w-5 text-[#D5AF72] flex-shrink-0" />
                <a href="tel:+447586989170" className="text-gray-400 hover:text-white transition-colors duration-200 text-xs sm:text-sm">
                  +44 7586 989170
                </a>
              </div>
              <div className="flex items-center space-x-3">
                <Mail className="h-4 w-4 sm:h-5 sm:w-5 text-[#D5AF72] flex-shrink-0" />
                <a href="mailto:info@clienteleinstitute.com" className="text-gray-400 hover:text-white transition-colors duration-200 text-xs sm:text-sm">
                  info@clienteleinstitute.com
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Newsletter Section */}


      {/* Bottom Bar */}
      <div className="border-t border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6">
          <div className="flex flex-col sm:flex-row items-center justify-between">
            <div className="text-gray-400 text-xs sm:text-sm mb-3 sm:mb-0 text-center sm:text-left">
              © {new Date().getFullYear()} Clientele Institute of Excellence. All rights reserved.
            </div>
            <div className="flex items-center text-gray-400 text-xs sm:text-sm">
              <span>Made with</span>
              <Heart className="h-3 w-3 sm:h-4 sm:w-4 text-red-500 mx-1" />
              <span>for education</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
