import React, { useState } from 'react';
import { BookOpen, Clock, PoundSterling, CheckCircle, GraduationCap, Users, FileText, Briefcase, Scale, MessageSquare, PenTool, Search, Star, Award, Target, Lightbulb, TrendingUp, Globe } from 'lucide-react';

export default function ProgrammesPage() {
  const [activeSQE, setActiveSQE] = useState('sqe1');

  const sqe1Topics = {
    flk1: [
      'Business Law & Practice',
      'Dispute Resolution',
      'Contract Law',
      'Tort Law',
      'Legal System of England & Wales',
      'Constitutional & Administrative Law',
      'EU Law',
      'Legal Services'
    ],
    flk2: [
      'Property Practice',
      'Wills & Administration of Estates',
      'Solicitors\' Accounts',
      'Land Law',
      'Laws',
      'Criminal Law & Practice'
    ]
  };

  const sqe1Methods = [
    { icon: BookOpen, text: 'Detailed lectures with real-world examples' },
    { icon: Search, text: 'Extensive legal research & case law analysis' },
    { icon: FileText, text: 'Practice questions and timed mock exams' },
    { icon: Target, text: 'Guidance on exam strategy and critical thinking' }
  ];

  const sqe2Skills = [
    { icon: MessageSquare, text: 'Client interviewing & attendance notes' },
    { icon: Scale, text: 'Advocacy' },
    { icon: FileText, text: 'Case and matter analysis' },
    { icon: Search, text: 'Legal research' },
    { icon: PenTool, text: 'Legal writing' },
    { icon: FileText, text: 'Legal drafting' }
  ];

  const sqe2PracticeAreas = [
    'Criminal Litigation (including police station advising)',
    'Dispute Resolution',
    'Property Practice',
    'Wills & Intestacy, Probate Administration & Practice',
    'Business Organisations (including AML & financial services)'
  ];

  const sqe2Methods = [
    { icon: Users, text: 'Practical simulations & role-plays' },
    { icon: MessageSquare, text: 'Mock advocacy sessions' },
    { icon: PenTool, text: 'Drafting workshops' },
    { icon: Award, text: 'Individualised feedback from experienced practitioners' }
  ];

  const upcomingProgrammes = [
    {
      icon: Search,
      title: 'Research & Academic Writing Mastery',
      description: 'Develop advanced research, critical analysis, and writing techniques.',
      color: 'from-blue-500 to-blue-600'
    },
    {
      icon: TrendingUp,
      title: 'Professional Communication & Leadership',
      description: 'Sharpen negotiation, public speaking, and leadership skills.',
      color: 'from-purple-500 to-purple-600'
    },
    {
      icon: Globe,
      title: 'Global Business & Ethics',
      description: 'Understand corporate governance, compliance, and decision-making.',
      color: 'from-green-500 to-green-600'
    },
    {
      icon: Award,
      title: 'Test Preparation Programmes',
      description: 'Support for IELTS, professional certifications, and CPD.',
      color: 'from-orange-500 to-orange-600'
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-[#0C2340] via-[#1a3a5c] to-[#2a4a6c] text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-4xl md:text-5xl font-bold leading-tight mb-6">
              Our Programmes
            </h1>
            <p className="text-xl text-white/90 max-w-3xl mx-auto">
              We design courses with a focus on academic strength, skill development, and professional readiness.
            </p>
          </div>
        </div>
      </section>

      {/* SQE Programme Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Solicitors Qualifying Examination (SQE) Preparation
            </h2>
            <p className="text-lg text-gray-700 max-w-4xl leading-relaxed">
              Becoming a solicitor of England and Wales requires passing the SQE assessments. We provide structured coaching for both SQE1 and SQE2, combining legal knowledge with hands-on practice.
            </p>
          </div>

          {/* SQE Tab Navigation */}
          <div className="flex justify-center mb-12">
            <div className="bg-gray-100 p-1 rounded-2xl">
              <button
                onClick={() => setActiveSQE('sqe1')}
                className={`px-8 py-3 rounded-xl font-semibold transition-all duration-300 ${
                  activeSQE === 'sqe1'
                    ? 'bg-[#D5AF72] text-[#0C2340] shadow-lg'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                SQE1 Preparation
              </button>
              <button
                onClick={() => setActiveSQE('sqe2')}
                className={`px-8 py-3 rounded-xl font-semibold transition-all duration-300 ${
                  activeSQE === 'sqe2'
                    ? 'bg-[#D5AF72] text-[#0C2340] shadow-lg'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                SQE2 Preparation
              </button>
            </div>
          </div>

          {/* SQE1 Content */}
          {activeSQE === 'sqe1' && (
            <div className="max-w-6xl mx-auto">
              {/* Programme Details */}
              <div className="bg-gray-50 rounded-lg p-6 mb-12 border border-gray-200">
                <div className="grid md:grid-cols-3 gap-6">
                  <div className="flex items-center space-x-3">
                    <Clock className="w-6 h-6 text-[#1e3a5f]" />
                    <div>
                      <p className="text-sm text-gray-600">Duration</p>
                      <p className="font-bold text-gray-900">6 months</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <PoundSterling className="w-6 h-6 text-[#1e3a5f]" />
                    <div>
                      <p className="text-sm text-gray-600">Fee</p>
                      <p className="font-bold text-gray-900">£1000</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <GraduationCap className="w-6 h-6 text-[#1e3a5f]" />
                    <div>
                      <p className="text-sm text-gray-600">Format</p>
                      <p className="font-bold text-gray-900">Online/Hybrid</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Content Sections */}
              <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100 mb-8">
                <h3 className="text-2xl font-bold text-gray-900 mb-6 flex items-center">
                  <BookOpen className="w-7 h-7 text-[#D5AF72] mr-3" />
                  Course Content
                </h3>
                
                <div className="space-y-6">
                  {/* FLK1 */}
                  <div>
                    <h4 className="text-xl font-bold text-[#D5AF72] mb-4">FLK1: Functioning Legal Knowledge 1</h4>
                    <div className="grid md:grid-cols-2 gap-3">
                      {sqe1Topics.flk1.map((topic, index) => (
                        <div key={index} className="flex items-start space-x-3 bg-gray-50 rounded-lg p-3">
                          <CheckCircle className="w-5 h-5 text-[#D5AF72] mt-0.5 flex-shrink-0" />
                          <span className="text-gray-700">{topic}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* FLK2 */}
                  <div>
                    <h4 className="text-xl font-bold text-[#D5AF72] mb-4">FLK2: Functioning Legal Knowledge 2</h4>
                    <div className="grid md:grid-cols-2 gap-3">
                      {sqe1Topics.flk2.map((topic, index) => (
                        <div key={index} className="flex items-start space-x-3 bg-gray-50 rounded-lg p-3">
                          <CheckCircle className="w-5 h-5 text-[#D5AF72] mt-0.5 flex-shrink-0" />
                          <span className="text-gray-700">{topic}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Teaching Method */}
              <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100">
                <h3 className="text-2xl font-bold text-gray-900 mb-6 flex items-center">
                  <Target className="w-7 h-7 text-[#D5AF72] mr-3" />
                  Teaching Method
                </h3>
                <div className="grid md:grid-cols-2 gap-4">
                  {sqe1Methods.map((method, index) => {
                    const IconComponent = method.icon;
                    return (
                      <div key={index} className="flex items-start space-x-4 p-4 bg-[#D5AF72]/5 rounded-xl">
                        <div className="w-10 h-10 bg-[#D5AF72] rounded-lg flex items-center justify-center flex-shrink-0">
                          <IconComponent className="w-5 h-5 text-white" />
                        </div>
                        <p className="text-gray-700 pt-2">{method.text}</p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* SQE2 Content */}
          {activeSQE === 'sqe2' && (
            <div className="max-w-6xl mx-auto">
              {/* Programme Details */}
              <div className="bg-gray-50 rounded-lg p-6 mb-12 border border-gray-200">
                <div className="grid md:grid-cols-3 gap-6">
                  <div className="flex items-center space-x-3">
                    <Clock className="w-6 h-6 text-[#1e3a5f]" />
                    <div>
                      <p className="text-sm text-gray-600">Duration</p>
                      <p className="font-bold text-gray-900">6 months</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <PoundSterling className="w-6 h-6 text-[#1e3a5f]" />
                    <div>
                      <p className="text-sm text-gray-600">Fee</p>
                      <p className="font-bold text-gray-900">£1500</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <Briefcase className="w-6 h-6 text-[#1e3a5f]" />
                    <div>
                      <p className="text-sm text-gray-600">Focus</p>
                      <p className="font-bold text-gray-900">Practical Skills</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Legal Skills Assessed */}
              <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100 mb-8">
                <h3 className="text-2xl font-bold text-gray-900 mb-6 flex items-center">
                  <Scale className="w-7 h-7 text-[#D5AF72] mr-3" />
                  Legal Skills Assessed
                </h3>
                <div className="grid md:grid-cols-2 gap-4">
                  {sqe2Skills.map((skill, index) => {
                    const IconComponent = skill.icon;
                    return (
                      <div key={index} className="flex items-center space-x-4 p-4 bg-gray-50 rounded-xl">
                        <div className="w-10 h-10 bg-[#D5AF72]/10 rounded-lg flex items-center justify-center flex-shrink-0">
                          <IconComponent className="w-5 h-5 text-[#D5AF72]" />
                        </div>
                        <span className="text-gray-700 font-medium">{skill.text}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Practice Areas */}
              <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100 mb-8">
                <h3 className="text-2xl font-bold text-gray-900 mb-6 flex items-center">
                  <Briefcase className="w-7 h-7 text-[#D5AF72] mr-3" />
                  Practice Areas
                </h3>
                <div className="space-y-3">
                  {sqe2PracticeAreas.map((area, index) => (
                    <div key={index} className="flex items-start space-x-3 bg-gradient-to-r from-[#D5AF72]/5 to-transparent rounded-lg p-4">
                      <CheckCircle className="w-5 h-5 text-[#D5AF72] mt-0.5 flex-shrink-0" />
                      <span className="text-gray-700 font-medium">{area}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Teaching Method */}
              <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100">
                <h3 className="text-2xl font-bold text-gray-900 mb-6 flex items-center">
                  <Target className="w-7 h-7 text-[#D5AF72] mr-3" />
                  Teaching Method
                </h3>
                <div className="grid md:grid-cols-2 gap-4">
                  {sqe2Methods.map((method, index) => {
                    const IconComponent = method.icon;
                    return (
                      <div key={index} className="flex items-start space-x-4 p-4 bg-[#D5AF72]/5 rounded-xl">
                        <div className="w-10 h-10 bg-[#D5AF72] rounded-lg flex items-center justify-center flex-shrink-0">
                          <IconComponent className="w-5 h-5 text-white" />
                        </div>
                        <p className="text-gray-700 pt-2">{method.text}</p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Coming Soon Programmes */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Additional Programmes (Coming Soon)
            </h2>
            <p className="text-lg text-gray-700">
              Expanding our offerings to support your complete professional development
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {upcomingProgrammes.map((programme, index) => {
              const IconComponent = programme.icon;
              return (
                <div key={index} className="bg-white rounded-lg p-6 border border-gray-200">
                  <div className="flex items-start space-x-4">
                    <div className="w-12 h-12 bg-[#1e3a5f] rounded-lg flex items-center justify-center flex-shrink-0">
                      <IconComponent className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-gray-900 mb-2">{programme.title}</h3>
                      <p className="text-gray-600 leading-relaxed">{programme.description}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-[#1e3a5f] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold mb-4">Ready to Enroll?</h2>
          <p className="text-lg text-white/90 mb-8 max-w-2xl mx-auto">
            Contact us to learn more about our SQE preparation programmes
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a href="/contact" className="bg-[#D5AF72] text-[#0C2340] px-8 py-3 rounded-lg font-semibold hover:bg-[#0C2340] hover:text-[#F8F8F4] transition-colors">
              Apply Now
            </a>
            <a href="/contact" className="bg-[#F8F8F4] text-[#0C2340] px-8 py-3 rounded-lg font-semibold hover:bg-[#D5AF72] hover:text-[#0C2340] transition-colors">
              Contact Us
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}

