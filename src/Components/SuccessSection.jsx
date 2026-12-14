import React from 'react';

const SuccessSection = () => {
  return (
    <div className="bg-gray-50 py-10 px-5 relative">
      {/* Header with blue bar and dimensions */}
      {/* <div className="relative mb-10">
        <div className="bg-teal-400 h-5 w-4/5 mx-auto rounded-b-lg"></div>
        <div className="absolute -top-5 right-[10%] bg-white px-2.5 py-1.5 border border-gray-200 rounded text-xs text-gray-600">
          544 × 892
        </div>
      </div> */}

      {/* Main content */}
      <div className="max-w-6xl mx-auto text-center">
        {/* Title */}
        <h1 className="text-4xl md:text-5xl font-bold text-gray-800 mb-5">Our Success</h1>

        {/* Latin placeholder text */}
        <p className="text-gray-600 text-base md:text-lg max-w-4xl mx-auto mb-16 leading-relaxed">
          Ornare id fames interdum porttitor nulla turpis etiam. Diam vitae sollicitudin at nec
          nam et pharetra gravida. Adipiscing a quis ultrices eu nare tristique vel nisi orci.
        </p>

        {/* Stats grid */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-8 md:gap-16 max-w-5xl mx-auto">
          {/* Stat items */}
          <div className="text-center">
            <div className="text-4xl md:text-5xl font-bold text-teal-400 mb-2">15K+</div>
            <div className="text-lg text-teal-400 font-medium">Students</div>
          </div>

          <div className="text-center">
            <div className="text-4xl md:text-5xl font-bold text-teal-400 mb-2">75%</div>
            <div className="text-lg text-teal-400 font-medium">Total success</div>
          </div>

          <div className="text-center">
            <div className="text-4xl md:text-5xl font-bold text-teal-400 mb-2">35</div>
            <div className="text-lg text-teal-400 font-medium">Main questions</div>
          </div>

          <div className="text-center">
            <div className="text-4xl md:text-5xl font-bold text-teal-400 mb-2">26</div>
            <div className="text-lg text-teal-400 font-medium">Chief experts</div>
          </div>

          <div className="text-center">
            <div className="text-4xl md:text-5xl font-bold text-teal-400 mb-2">16</div>
            <div className="text-lg text-teal-400 font-medium">Years of experience</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SuccessSection;
