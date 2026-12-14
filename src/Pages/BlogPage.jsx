import React, { useState } from 'react';
import { Calendar, Clock, User, ArrowRight, Search, Bell, Menu, Heart, MessageCircle, Share2, Bookmark } from 'lucide-react';

export default function BlogPage() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const trendingPosts = [
    {
      id: 1,
      title: "HTML",
      image: "https://images.unsplash.com/photo-1621839673705-6617adf9e890?w=300&h=200&fit=crop&crop=center",
      category: "Web Development"
    },
    {
      id: 2,
      title: "React",
      image: "https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=300&h=200&fit=crop&crop=center",
      category: "Frontend"
    },
    {
      id: 3,
      title: "PHP",
      image: "https://images.unsplash.com/photo-1599507593354-2b6d036eab4f?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
      category: "Backend"
    },
    {
      id: 4,
      title: "JavaScript",
      image: "https://images.unsplash.com/photo-1627398242454-45a1465c2479?w=300&h=200&fit=crop&crop=center",
      category: "Programming"
    }
  ];

  const relatedPosts = [
    {
      id: 1,
      title: "Clean code UX/UI review is the difference about to a happy versus unhappy interface",
      content: "User experience design is the process of creating products that provide meaningful and relevant experiences to users...",
      author: "Jane Smith",
      avatar: "https://images.unsplash.com/photo-1494790108755-2616b612b786?w=40&h=40&fit=crop&crop=face",
      date: "March 15, 2024",
      readTime: "5 min read",
      image: "https://images.unsplash.com/photo-1559028006-448665bd7c7f?w=400&h=250&fit=crop&crop=center",
      likes: 24,
      comments: 8
    },
    {
      id: 2,
      title: "Clean code UX/UI review is the difference about to a happy versus unhappy interface",
      content: "Creating intuitive user interfaces requires understanding user psychology and behavior patterns...",
      author: "John Doe",
      avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=40&h=40&fit=crop&crop=face",
      date: "March 12, 2024", 
      readTime: "3 min read",
      image: "https://images.unsplash.com/photo-1551650975-87deedd944c3?w=400&h=250&fit=crop&crop=center",
      likes: 18,
      comments: 12
    }
  ];

  const upcomingArticles = [
    {
      id: 1,
      title: "Swift Core Data concurrency to handle any thread related issue in your next project",
      author: "Sarah Wilson",
      avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=40&h=40&fit=crop&crop=face",
      date: "March 20, 2024",
      readTime: "8 min read",
      image: "https://images.unsplash.com/photo-1555949963-aa79dcee981c?w=300&h=200&fit=crop&crop=center",
      category: "iOS Development",
      likes: 156
    },
    {
      id: 2,
      title: "Swift Combine publisher to understand about the behavior difference",
      author: "Mike Johnson",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=40&h=40&fit=crop&crop=face",
      date: "March 18, 2024",
      readTime: "6 min read",
      image: "https://images.unsplash.com/photo-1517077304055-6e89abbf09b0?w=300&h=200&fit=crop&crop=center",
      category: "Swift Programming",
      likes: 89
    },
    {
      id: 3,
      title: "Swift Certified Solutions Architecture to become a proper AWS architect",
      author: "Alex Chen",
      avatar: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=40&h=40&fit=crop&crop=face",
      date: "March 16, 2024",
      readTime: "12 min read",
      image: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=300&h=200&fit=crop&crop=center",
      category: "Cloud Architecture",
      likes: 234
    },
    {
      id: 4,
      title: "Swift Certified Solutions Architecture to handle complex data structures",
      author: "Emma Davis",
      avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=40&h=40&fit=crop&crop=face",
      date: "March 14, 2024",
      readTime: "10 min read",
      image: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=300&h=200&fit=crop&crop=center",
      category: "Data Structures",
      likes: 167
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      {/* <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-4">
              <div className="text-2xl font-bold text-blue-600">TechBlog</div>
              <nav className="hidden md:flex space-x-8 ml-8">
                <a href="#" className="text-gray-700 hover:text-blue-600 font-medium transition-colors">Home</a>
                <a href="#" className="text-gray-700 hover:text-blue-600 font-medium transition-colors">Articles</a>
                <a href="#" className="text-gray-700 hover:text-blue-600 font-medium transition-colors">Categories</a>
                <a href="#" className="text-gray-700 hover:text-blue-600 font-medium transition-colors">About</a>
              </nav>
            </div>
            <div className="flex items-center space-x-4">
              <div className="relative hidden md:block">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input
                  type="text"
                  placeholder="Search articles..."
                  className="pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <button className="p-2 text-gray-500 hover:text-blue-600 transition-colors">
                <Bell className="w-5 h-5" />
              </button>
              <button
                className="md:hidden p-2 text-gray-500"
                onClick={() => setIsMenuOpen(!isMenuOpen)}
              >
                <Menu className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </header> */}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Hero Section */}
        <div className="bg-[#D5AF72] rounded-2xl p-8 md:p-12 text-[#0C2340] mb-12">
          <div className="max-w-3xl">
            <span className="inline-block bg-white/20 px-4 py-1 rounded-full text-sm font-medium mb-4">
              By TechDevelopers in JavaScript
            </span>
            <h1 className="text-3xl md:text-5xl font-bold mb-6 leading-tight">
              Why Swift UI Should Be on the Radar of Every Mobile Developer
            </h1>
            <p className="text-xl text-white/90 mb-8 leading-relaxed">
              SwiftUI represents a paradigm shift in iOS development, offering a declarative syntax that makes building user interfaces more intuitive and efficient than ever before.
            </p>
            <button className="bg-white text-blue-600 px-6 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors inline-flex items-center gap-2">
              Read Full Article
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
          {/* <div className="mt-8 md:absolute md:right-8 md:top-8 md:w-96">
            <img
              src="https://images.unsplash.com/photo-1555949963-aa79dcee981c?w=500&h=300&fit=crop&crop=center"
              alt="SwiftUI Development"
              className="rounded-xl shadow-2xl w-full"
            />
          </div> */}
        </div>

        {/* Trending Now */}
        <section className="mb-12">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Trending Now</h2>
            <a href="#" className="text-blue-600 hover:text-blue-700 font-medium inline-flex items-center gap-1">
              View All
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {trendingPosts.map((post) => (
              <div key={post.id} className="group cursor-pointer">
                <div className="relative overflow-hidden rounded-xl mb-3">
                  <img
                    src={post.image}
                    alt={post.title}
                    className="w-full h-32 object-cover group-hover:scale-110 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                  <div className="absolute bottom-3 left-3">
                    <span className="bg-white/20 backdrop-blur-sm px-2 py-1 rounded text-white text-xs font-medium">
                      {post.category}
                    </span>
                  </div>
                </div>
                <h3 className="font-bold text-gray-900 group-hover:text-blue-600 transition-colors">
                  {post.title}
                </h3>
              </div>
            ))}
          </div>
        </section>

        {/* Main Content Grid */}
        <div className="grid lg:grid-cols-3 gap-12">
          {/* Related Blog Posts */}
          <div className="lg:col-span-2">
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-2xl font-bold text-gray-900">Related Blog</h2>
              <a href="#" className="text-blue-600 hover:text-blue-700 font-medium inline-flex items-center gap-1">
                View All
                <ArrowRight className="w-4 h-4" />
              </a>
            </div>
            
            <div className="space-y-8">
              {relatedPosts.map((post) => (
                <article key={post.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-lg transition-shadow duration-300">
                  <div className="md:flex">
                    <div className="md:w-1/3">
                      <img
                        src={post.image}
                        alt={post.title}
                        className="w-full h-48 md:h-full object-cover"
                      />
                    </div>
                    <div className="p-6 md:w-2/3">
                      <h3 className="text-xl font-bold text-gray-900 mb-3 hover:text-blue-600 cursor-pointer transition-colors leading-tight">
                        {post.title}
                      </h3>
                      <p className="text-gray-600 mb-4 line-clamp-3">
                        {post.content}
                      </p>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <img
                            src={post.avatar}
                            alt={post.author}
                            className="w-8 h-8 rounded-full"
                          />
                          <div>
                            <p className="font-medium text-gray-900 text-sm">{post.author}</p>
                            <div className="flex items-center space-x-2 text-xs text-gray-500">
                              <span>{post.date}</span>
                              <span>•</span>
                              <span>{post.readTime}</span>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center space-x-4 text-gray-500">
                          <button className="flex items-center space-x-1 hover:text-red-500 transition-colors">
                            <Heart className="w-4 h-4" />
                            <span className="text-sm">{post.likes}</span>
                          </button>
                          <button className="flex items-center space-x-1 hover:text-blue-500 transition-colors">
                            <MessageCircle className="w-4 h-4" />
                            <span className="text-sm">{post.comments}</span>
                          </button>
                          <button className="hover:text-gray-700 transition-colors">
                            <Share2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="sticky top-8">
              {/* Upcoming Articles */}
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-8">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-xl font-bold text-gray-900">Upcoming Articles</h3>
                  <a href="#" className="text-blue-600 hover:text-blue-700 text-sm font-medium">
                    View All
                  </a>
                </div>
                
                <div className="space-y-6">
                  {upcomingArticles.map((article) => (
                    <div key={article.id} className="group cursor-pointer">
                      <div className="flex space-x-3">
                        <img
                          src={article.image}
                          alt={article.title}
                          className="w-16 h-16 rounded-lg object-cover flex-shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <h4 className="font-semibold text-gray-900 text-sm line-clamp-2 group-hover:text-blue-600 transition-colors mb-2">
                            {article.title}
                          </h4>
                          <div className="flex items-center space-x-2">
                            <img
                              src={article.avatar}
                              alt={article.author}
                              className="w-5 h-5 rounded-full"
                            />
                            <span className="text-xs text-gray-500">{article.author}</span>
                          </div>
                          <div className="flex items-center justify-between mt-2">
                            <div className="flex items-center space-x-2 text-xs text-gray-500">
                              <Calendar className="w-3 h-3" />
                              <span>{article.date}</span>
                              <span>•</span>
                              <Clock className="w-3 h-3" />
                              <span>{article.readTime}</span>
                            </div>
                            <div className="flex items-center space-x-1">
                              <Heart className="w-3 h-3 text-red-500" />
                              <span className="text-xs text-gray-500">{article.likes}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Newsletter Signup */}
              <div className="bg-[#D5AF72] rounded-2xl p-6 text-[#0C2340]">
                <h3 className="text-xl font-bold mb-2">Stay Updated</h3>
                <p className="text-blue-100 text-sm mb-4">
                  Get the latest articles and insights delivered to your inbox.
                </p>
                <div className="space-y-3">
                  <input
                    type="email"
                    placeholder="Enter your email"
                    className="w-full px-4 py-2 rounded-lg border border-black text-black placeholder-black  focus:outline-none focus:ring-2 focus:ring-black/50"
                  />
                  <button className="w-full bg-white text-black py-2 rounded-lg font-semibold hover:bg-gray-100 transition-colors">
                    Subscribe
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}