import React from 'react';
import { Shield, Lock, FileText, Users } from 'lucide-react';

export default function PrivacyTerms() {
  const policies = [
    {
      icon: Shield,
      title: 'Confidentiality',
      description: 'All student information is handled with strict confidentiality.'
    },
    {
      icon: Lock,
      title: 'Secure Payments',
      description: 'Payments are processed securely.'
    },
    {
      icon: FileText,
      title: 'Course Materials',
      description: 'Course materials are for personal use only.'
    },
    {
      icon: Users,
      title: 'Code of Conduct',
      description: 'Students must adhere to our professional code of conduct.'
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <section className="bg-[#1e3a5f] text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="text-4xl md:text-5xl font-bold leading-tight mb-6">
              Privacy & Terms
            </h1>
            <p className="text-lg text-white/90">
              Review our privacy policies and terms of service
            </p>
          </div>
        </div>
      </section>

      {/* Policy Overview */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-6 mb-16">
            {policies.map((policy, index) => {
              const IconComponent = policy.icon;
              return (
                <div 
                  key={index} 
                  className="bg-white rounded-lg p-6 border border-gray-200 text-center"
                >
                  <div className="w-12 h-12 bg-[#1e3a5f] rounded-lg flex items-center justify-center mx-auto mb-4">
                    <IconComponent className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="text-lg font-bold text-gray-900 mb-2">{policy.title}</h3>
                  <p className="text-sm text-gray-600 leading-relaxed">{policy.description}</p>
                </div>
              );
            })}
          </div>

          {/* Detailed Sections */}
          <div className="space-y-8">
            {/* Privacy Policy */}
            <div className="bg-white rounded-lg p-8 border border-gray-200">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Privacy Policy</h2>
              <div className="space-y-4 text-gray-700">
                <div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-3">Data Protection</h3>
                  <p className="leading-relaxed">
                    At Clientele Institute of Excellence, we are committed to protecting your personal information. 
                    All student information is handled with strict confidentiality and in compliance with applicable 
                    data protection regulations. We collect only the information necessary to provide our educational 
                    services and never share your data with third parties without your explicit consent.
                  </p>
                </div>
                
                <div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-3">Information We Collect</h3>
                  <p className="leading-relaxed">
                    We collect personal information such as name, email address, contact details, and academic records 
                    to facilitate course enrollment, communication, and certification. Payment information is processed 
                    securely through encrypted channels and is never stored on our servers.
                  </p>
                </div>

                <div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-3">Your Rights</h3>
                  <p className="leading-relaxed">
                    You have the right to access, modify, or delete your personal information at any time. You may 
                    also request a copy of all data we hold about you. To exercise these rights, please contact our 
                    data protection officer at privacy@clienteleinstitute.com.
                  </p>
                </div>
              </div>
            </div>

            {/* Terms & Conditions */}
            <div className="bg-white rounded-lg p-8 border border-gray-200">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Terms & Conditions</h2>
              <div className="space-y-4 text-gray-700">
                <div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-3">Course Access and Usage</h3>
                  <p className="leading-relaxed">
                    Upon enrollment, students are granted access to course materials for the duration specified 
                    in the course description. All course materials, including videos, documents, and resources, 
                    are for personal use only and may not be shared, reproduced, or distributed without written 
                    permission from Clientele Institute of Excellence.
                  </p>
                </div>

                <div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-3">Payment Terms</h3>
                  <p className="leading-relaxed">
                    All payments are processed securely through our payment gateway partners. Course fees must be 
                    paid in full before access is granted unless otherwise stated. We offer various payment plans 
                    and methods to ensure accessibility. Refund policies vary by course and are clearly stated at 
                    the time of enrollment.
                  </p>
                </div>

                <div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-3">Professional Code of Conduct</h3>
                  <p className="leading-relaxed">
                    All students must adhere to our professional code of conduct, which includes:
                  </p>
                  <ul className="list-disc list-inside mt-3 space-y-2 ml-4">
                    <li>Treating instructors and fellow students with respect and professionalism</li>
                    <li>Maintaining academic integrity and honesty in all coursework</li>
                    <li>Respecting intellectual property rights and copyright laws</li>
                    <li>Using course platforms and resources responsibly</li>
                    <li>Providing constructive feedback and participating actively in learning activities</li>
                  </ul>
                  <p className="leading-relaxed mt-3">
                    Violation of the code of conduct may result in suspension or termination of course access 
                    without refund.
                  </p>
                </div>

                <div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-3">Intellectual Property</h3>
                  <p className="leading-relaxed">
                    All content provided through our platform, including but not limited to text, graphics, logos, 
                    videos, and software, is the property of Clientele Institute of Excellence or our content 
                    providers and is protected by copyright laws. Unauthorized use, reproduction, or distribution 
                    of course materials is strictly prohibited.
                  </p>
                </div>

                <div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-3">Limitation of Liability</h3>
                  <p className="leading-relaxed">
                    While we strive to provide accurate and up-to-date information, Clientele Institute of Excellence 
                    makes no warranties or representations regarding the completeness or accuracy of course content. 
                    We are not liable for any indirect, incidental, or consequential damages arising from your use 
                    of our services.
                  </p>
                </div>
              </div>
            </div>

            {/* Contact Information */}
            <div className="bg-gray-50 rounded-lg p-8 border border-gray-200">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Questions or Concerns?</h2>
              <p className="text-gray-700 leading-relaxed mb-4">
                If you have any questions about our Privacy Policy or Terms & Conditions, please contact us:
              </p>
              <div className="space-y-2 text-gray-700">
                <p><strong>Email:</strong> legal@clienteleinstitute.com</p>
                <p><strong>Phone:</strong> +44 121 234 5678</p>
                <p><strong>Address:</strong> 192, Orion Building, 90 Navigation Street, Birmingham, B5 4AB</p>
              </div>
              <p className="text-sm text-gray-600 mt-6">
                Last updated: {new Date().toLocaleDateString('en-GB', { year: 'numeric', month: 'long', day: 'numeric' })}
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

