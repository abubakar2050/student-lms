import React, { useState } from 'react';
import { Award, Globe, CheckCircle, GraduationCap, Target, BookOpen } from 'lucide-react';

export default function AboutUsPage() {
  const [activeTab, setActiveTab] = useState('vision');

  const missionPoints = [
    'Deliver academically rigorous and practically relevant education',
    'Offer training that bridges theory with real-world application',
    'Create affordable and accessible learning opportunities for all',
    'Instil integrity, professionalism, and excellence in every learner'
  ];

  const stats = [
    { icon: Award, label: 'Quality Education' },
    { icon: BookOpen, label: 'Expert Faculty' },
    { icon: Globe, label: 'Global Standards' },
    { icon: GraduationCap, label: 'Career Success' }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
     
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-[#0C2340] to-[#D5AF72] text-white py-12 sm:py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold leading-tight mb-4 sm:mb-6">
              About Clientele Institute of Excellence
            </h1>
            <p className="text-lg sm:text-xl text-white/90 mb-4 sm:mb-6 leading-relaxed">
              We are committed to empowering learners through high-quality academic, professional, and skills-based programmes. Our mission is to equip individuals with the knowledge, practical expertise, and confidence they need to excel in their studies, careers, and beyond.
            </p>
            <p className="text-base sm:text-lg text-white/90 leading-relaxed">
              Our institute provides a diverse range of academic and skills-based programmes designed to enhance knowledge, develop critical abilities, and build confidence. Whether you are advancing in law, business, research, or professional practice, our goal is to provide you with the tools and guidance to achieve excellence.
            </p>
          </div>
        </div>
      </section>

      {/* Core Values */}
      <section className="py-12 sm:py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-8 sm:mb-12 text-center">Our Core Strengths</h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 lg:gap-8">
            {stats.map((stat, index) => {
              const IconComponent = stat.icon;
              return (
                <div key={index} className="text-center p-4 sm:p-6">
                  <div className="w-12 h-12 sm:w-14 sm:h-14 bg-[#1e3a5f] rounded-lg flex items-center justify-center mx-auto mb-3 sm:mb-4">
                    <IconComponent className="w-6 h-6 sm:w-7 sm:h-7 text-white" />
                  </div>
                  <div className="text-gray-700 font-semibold text-sm sm:text-base">{stat.label}</div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Vision and Mission */}
      <section className="py-12 sm:py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-8 sm:gap-12">
            {/* Vision */}
            <div className="bg-white rounded-lg p-6 sm:p-8 border border-gray-200">
              <div className="flex items-center mb-4 sm:mb-6">
                <div className="w-10 h-10 sm:w-12 sm:h-12 bg-[#1e3a5f] rounded-lg flex items-center justify-center mr-3 sm:mr-4">
                  <Target className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                </div>
                <h2 className="text-xl sm:text-2xl font-bold text-gray-900">Our Vision</h2>
              </div>
              <p className="text-gray-700 leading-relaxed text-sm sm:text-base">
                To be a global hub of learning and innovation that fosters intellectual growth, professional competence, and lifelong skills.
              </p>
            </div>

            {/* Mission */}
            <div className="bg-white rounded-lg p-6 sm:p-8 border border-gray-200">
              <div className="flex items-center mb-4 sm:mb-6">
                <div className="w-10 h-10 sm:w-12 sm:h-12 bg-[#D5AF72] rounded-lg flex items-center justify-center mr-3 sm:mr-4">
                  <BookOpen className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                </div>
                <h2 className="text-xl sm:text-2xl font-bold text-gray-900">Our Mission</h2>
              </div>
              <ul className="space-y-2 sm:space-y-3">
                {missionPoints.map((point, index) => (
                  <li key={index} className="flex items-start space-x-3">
                    <CheckCircle className="w-4 h-4 sm:w-5 sm:h-5 text-[#D5AF72] mt-0.5 flex-shrink-0" />
                    <span className="text-gray-700 leading-relaxed text-sm sm:text-base">{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-12 sm:py-16 bg-[#1e3a5f] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-2xl sm:text-3xl font-bold mb-3 sm:mb-4">Get Started Today</h2>
          <p className="text-base sm:text-lg text-white/90 mb-6 sm:mb-8 max-w-2xl mx-auto">
            Take the next step in your professional development
          </p>
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center">
            <a href="/programmes" className="bg-[#D5AF72] text-[#0C2340] px-6 sm:px-8 py-2.5 sm:py-3 rounded-lg font-semibold hover:bg-[#0C2340] hover:text-[#F8F8F4] transition-colors text-sm sm:text-base">
              View Programmes
            </a>
            <a href="/contact" className="bg-[#F8F8F4] text-[#0C2340] px-6 sm:px-8 py-2.5 sm:py-3 rounded-lg font-semibold hover:bg-[#D5AF72] hover:text-[#0C2340] transition-colors text-sm sm:text-base">
              Contact Us
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}