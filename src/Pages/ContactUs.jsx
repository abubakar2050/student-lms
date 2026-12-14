import React, { useState } from 'react';
import { MapPin, Phone, Mail, Clock, Send, User, MessageSquare, Building2 } from 'lucide-react';

export default function ContactUs() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: ''
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    // Simulate form submission
    setTimeout(() => {
      setSubmitMessage('Thank you for your inquiry! We will get back to you within 24 hours.');
      setIsSubmitting(false);
      setFormData({
        name: '',
        email: '',
        phone: '',
        subject: '',
        message: ''
      });
      
      // Clear success message after 5 seconds
      setTimeout(() => setSubmitMessage(''), 5000);
    }, 1500);
  };

  const contactInfo = [
    {
      icon: MapPin,
      title: 'Our Address',
      details: ['192, Orion Building', '90 Navigation Street', 'Birmingham, B5 4AB', 'United Kingdom']
    },
    {
      icon: Phone,
      title: 'Phone',
      details: [' +44 7586 989170']
    },
    
    {
      icon: Clock,
      title: 'Office Hours',
      details: ['Monday - Friday: 9:00 AM - 6:00 PM', 'Saturday: 10:00 AM - 4:00 PM', 'Sunday: Closed']
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <section className="bg-[#0C2340] text-white py-12 sm:py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold leading-tight mb-4 sm:mb-6">
              Contact Us
            </h1>
            <p className="text-base sm:text-lg text-white/90">
              Get in touch with us for any inquiries about our programmes, admissions, or general information.
            </p>
          </div>
        </div>
      </section>

      {/* Contact Info Cards */}
      <section className="py-12 sm:py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {contactInfo.map((info, index) => {
              const IconComponent = info.icon;
              return (
                <div 
                  key={index}
                  className="bg-white rounded-lg p-4 sm:p-6 border border-gray-200"
                >
                  <div className="w-10 h-10 sm:w-12 sm:h-12 bg-[#0C2340] rounded-lg flex items-center justify-center mb-3 sm:mb-4">
                    <IconComponent className="w-4 h-4 sm:w-5 sm:h-5 sm:w-6 sm:h-6 text-white" />
                  </div>
                  <h3 className="text-base sm:text-lg font-bold text-gray-900 mb-2 sm:mb-3">{info.title}</h3>
                  <div className="space-y-1">
                    {info.details.map((detail, idx) => (
                      <p key={idx} className="text-gray-600 text-xs sm:text-xs sm:text-sm leading-relaxed">{detail}</p>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Main Content - Form and Map */}
      <section className="py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-8 sm:gap-12">
            {/* Inquiry Form */}
            <div className="bg-white rounded-lg sm:rounded-xl sm:rounded-2xl p-6 sm:p-8 shadow-sm border border-gray-100">
              <div className="flex items-center mb-4 sm:mb-6">
                <div className="w-10 h-10 sm:w-12 sm:h-12 bg-[#D5AF72] rounded-lg sm:rounded-lg sm:rounded-xl flex items-center justify-center mr-3 sm:mr-4">
                  <MessageSquare className="w-4 h-4 sm:w-5 sm:h-5 sm:w-6 sm:h-6 text-white" />
                </div>
                <div>
                  <h2 className="text-xl sm:text-2xl font-bold text-gray-900">Send Us a Message</h2>
                  <p className="text-gray-600 text-xs sm:text-sm sm:text-base">We'll respond within 24 hours</p>
                </div>
              </div>

              {submitMessage && (
                <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg sm:rounded-xl text-green-700">
                  {submitMessage}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
                <div>
                  <label htmlFor="name" className="block text-xs sm:text-sm font-semibold text-gray-700 mb-2">
                    Full Name *
                  </label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 sm:w-5 sm:h-5 text-gray-400" />
                    <input
                      type="text"
                      id="name"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      required
                      className="w-full pl-11 pr-4 py-3 border border-gray-300 rounded-lg sm:rounded-xl focus:ring-2 focus:ring-[#D5AF72] focus:border-transparent outline-none transition-all"
                      placeholder="John Doe"
                    />
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label htmlFor="email" className="block text-xs sm:text-sm font-semibold text-gray-700 mb-2">
                      Email Address *
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 sm:w-5 sm:h-5 text-gray-400" />
                      <input
                        type="email"
                        id="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        required
                        className="w-full pl-11 pr-4 py-3 border border-gray-300 rounded-lg sm:rounded-xl focus:ring-2 focus:ring-[#D5AF72] focus:border-transparent outline-none transition-all"
                        placeholder="john@example.com"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="phone" className="block text-xs sm:text-sm font-semibold text-gray-700 mb-2">
                      Phone Number
                    </label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 sm:w-5 sm:h-5 text-gray-400" />
                      <input
                        type="tel"
                        id="phone"
                        name="phone"
                        value={formData.phone}
                        onChange={handleChange}
                        className="w-full pl-11 pr-4 py-3 border border-gray-300 rounded-lg sm:rounded-xl focus:ring-2 focus:ring-[#D5AF72] focus:border-transparent outline-none transition-all"
                        placeholder="+44 123 456 7890"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label htmlFor="subject" className="block text-xs sm:text-sm font-semibold text-gray-700 mb-2">
                    Subject *
                  </label>
                  <div className="relative">
                    <Building2 className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 sm:w-5 sm:h-5 text-gray-400" />
                    <select
                      id="subject"
                      name="subject"
                      value={formData.subject}
                      onChange={handleChange}
                      required
                      className="w-full pl-11 pr-4 py-3 border border-gray-300 rounded-lg sm:rounded-xl focus:ring-2 focus:ring-[#D5AF72] focus:border-transparent outline-none transition-all appearance-none bg-white"
                    >
                      <option value="">Select a subject</option>
                      <option value="sqe1">SQE1 Preparation Inquiry</option>
                      <option value="sqe2">SQE2 Preparation Inquiry</option>
                      <option value="admissions">Admissions Information</option>
                      <option value="general">General Inquiry</option>
                      <option value="partnership">Partnership Opportunities</option>
                      <option value="support">Technical Support</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="message" className="block text-xs sm:text-sm font-semibold text-gray-700 mb-2">
                    Your Message *
                  </label>
                  <textarea
                    id="message"
                    name="message"
                    value={formData.message}
                    onChange={handleChange}
                    required
                    rows="6"
                    className="w-full px-3 sm:px-4 py-2.5 sm:py-3 border border-gray-300 rounded-lg sm:rounded-xl focus:ring-2 focus:ring-[#D5AF72] focus:border-transparent outline-none transition-all resize-none"
                    placeholder="Please provide details about your inquiry..."
                  ></textarea>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className={`w-full bg-gradient-to-r from-[#D5AF72] to-[#0C2340] text-[#0C2340] px-8 py-4 rounded-lg sm:rounded-xl font-bold hover:shadow-lg transition-all duration-300 flex items-center justify-center space-x-2 ${
                    isSubmitting ? 'opacity-70 cursor-not-allowed' : ''
                  }`}
                >
                  {isSubmitting ? (
                    <>
                      <div className="w-4 h-4 text-white sm:w-5 sm:h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span>Sending...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4  text-white sm:w-5 sm:h-5" />
                      <span className='text-white'>Send Message</span>
                    </>
                  )}
                </button>

                <p className="text-xs sm:text-sm text-gray-500 text-center">
                  By submitting this form, you agree to our Privacy Policy and Terms of Service.
                </p>
              </form>
            </div>

            {/* Google Map */}
            <div className="bg-white rounded-xl sm:rounded-2xl p-6 sm:p-8 shadow-sm border border-gray-100">
              <div className="flex items-center mb-4 sm:mb-6">
                <div className="w-10 h-10 sm:w-12 sm:h-12 bg-[#D5AF72] rounded-lg sm:rounded-xl flex items-center justify-center mr-3 sm:mr-4">
                  <MapPin className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                </div>
                <div>
                  <h2 className="text-xl sm:text-2xl font-bold text-gray-900">Find Us</h2>
                  <p className="text-gray-600 text-sm sm:text-base">Visit our office in Birmingham</p>
                </div>
              </div>

              {/* Google Maps Embed */}
              <div className="rounded-lg sm:rounded-xl overflow-hidden shadow-md mb-4 sm:mb-6" style={{ height: '300px' }}>
                <iframe
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2428.8493951234567!2d-1.9056748!3d52.4777548!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x4870bc8eb5c5e3e1%3A0x2c9b9d5a1f9a1234!2s90%20Navigation%20St%2C%20Birmingham%20B5%204AB%2C%20UK!5e0!3m2!1sen!2sus!4v1234567890123!5m2!1sen!2sus"
                  width="100%"
                  height="100%"
                  style={{ border: 0 }}
                  allowFullScreen=""
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  title="Clientele Institute of Excellence Location"
                ></iframe>
              </div>

              {/* Address Card */}
              <div className="bg-gradient-to-r from-[#D5AF72]/10 to-[#0C2340]/10 rounded-lg sm:rounded-xl p-6 border border-[#D5AF72]/20">
                <h3 className="font-bold text-gray-900 mb-3 flex items-center">
                  <MapPin className="w-4 h-4 sm:w-5 sm:h-5 text-[#D5AF72] mr-2" />
                  Office Address
                </h3>
                <p className="text-gray-700 leading-relaxed">
                  <strong>Clientele Institute of Excellence</strong><br />
                  192, Orion Building<br />
                  90 Navigation Street<br />
                  Birmingham, B5 4AB<br />
                  United Kingdom
                </p>
                <div className="mt-4 pt-4 border-t border-[#D5AF72]/20">
                  <p className="text-xs sm:text-sm text-gray-600 mb-2">
                    <strong>Getting Here:</strong>
                  </p>
                  <p className="text-xs sm:text-sm text-gray-600">
                    We're located in the heart of Birmingham city centre, easily accessible by public transport. 
                    Birmingham New Street Station is just a 5-minute walk away.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Additional Info Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-[#0C2340] rounded-lg p-8 md:p-12 text-white text-center">
            <h2 className="text-2xl font-bold mb-4">Need Immediate Assistance?</h2>
            <p className="text-white/90 mb-8 max-w-2xl mx-auto">
              Our admissions team is ready to answer your questions about our programmes
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <a 
                href="tel:+441212345678"
                className="bg-[#D5AF72] text-[#0C2340] px-8 py-3 rounded-lg font-semibold hover:bg-[#0C2340] hover:text-[#F8F8F4] transition-colors inline-flex items-center justify-center gap-2"
              >
                <Phone className="w-4 h-4 sm:w-5 sm:h-5" />
                Call Now
              </a>
              <a 
                href="mailto:info@clienteleinstitute.com"
                className="bg-[#F8F8F4] text-[#0C2340] px-8 py-3 rounded-lg font-semibold hover:bg-[#D5AF72] hover:text-[#0C2340] transition-colors inline-flex items-center justify-center gap-2"
              >
                <Mail className="w-4 h-4 sm:w-5 sm:h-5" />
                Email Us
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

