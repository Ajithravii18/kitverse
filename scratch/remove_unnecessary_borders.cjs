const fs = require('fs');

let code = fs.readFileSync('client/src/pages/Storefront.jsx', 'utf8');

// 1. Remove unnecessary border-b from section containers (below hero)
code = code.replace(
  'id="featured-kits">\n        <div className="max-w-[1720px] mx-auto px-6 md:px-12">\n          <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 pb-4 border-b border-[#d0d0d0] gap-4">',
  'id="featured-kits">\n        <div className="max-w-[1720px] mx-auto px-6 md:px-12">\n          <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">'
);
code = code.replace(
  '<section className="relative z-20 py-20 bg-[#f7f7f7] text-[#1d1d1d] border-b border-[#d0d0d0] shadow-none section-reveal" id="featured-kits">',
  '<section className="relative z-20 py-20 bg-[#f7f7f7] text-[#1d1d1d] shadow-none section-reveal" id="featured-kits">'
);

// 2. Shop By Category section header and section border
code = code.replace(
  '<section className="py-20 bg-white text-[#1d1d1d] border-b border-[#d0d0d0] section-reveal relative z-20" id="shop-by-category"',
  '<section className="py-20 bg-white text-[#1d1d1d] section-reveal relative z-20" id="shop-by-category"'
);
code = code.replace(
  'id="shop-by-category" data-purpose="shop-by-category">\n        <div className="max-w-[1720px] mx-auto px-6 md:px-12">\n          {/* Header Row */}\n          <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 pb-4 border-b border-[#d0d0d0] gap-4">',
  'id="shop-by-category" data-purpose="shop-by-category">\n        <div className="max-w-[1720px] mx-auto px-6 md:px-12">\n          {/* Header Row */}\n          <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">'
);

// 3. New Season Prototypes section header and section border
code = code.replace(
  '<section className="py-20 bg-[#f7f7f7] text-[#1d1d1d] border-b border-[#d0d0d0] section-reveal" id="new-season-prototypes">',
  '<section className="py-20 bg-[#f7f7f7] text-[#1d1d1d] section-reveal" id="new-season-prototypes">'
);
code = code.replace(
  'id="new-season-prototypes">\n        <div className="max-w-[1720px] mx-auto px-6 md:px-12">\n          <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 pb-4 border-b border-[#d0d0d0] gap-4">',
  'id="new-season-prototypes">\n        <div className="max-w-[1720px] mx-auto px-6 md:px-12">\n          <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">'
);

// 4. Choose by Team section header and section border
code = code.replace(
  '<section className="py-20 bg-white text-[#1d1d1d] border-b border-[#d0d0d0] section-reveal" id="choose-by-team">',
  '<section className="py-20 bg-white text-[#1d1d1d] section-reveal" id="choose-by-team">'
);
code = code.replace(
  'id="choose-by-team">\n        <div className="max-w-[1720px] mx-auto px-6 md:px-12">\n          <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 pb-4 border-b border-[#d0d0d0] gap-4 text-left">',
  'id="choose-by-team">\n        <div className="max-w-[1720px] mx-auto px-6 md:px-12">\n          <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4 text-left">'
);

// 5. Match Shorts section header and section border
code = code.replace(
  '<section className="py-20 bg-[#1d1d1d] text-white border-b border-black section-reveal" id="match-shorts">',
  '<section className="py-20 bg-[#1d1d1d] text-white section-reveal" id="match-shorts">'
);
code = code.replace(
  'id="match-shorts">\n        <div className="max-w-[1720px] mx-auto px-6 md:px-12">\n          <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 pb-4 border-b border-[#444444] gap-4">',
  'id="match-shorts">\n        <div className="max-w-[1720px] mx-auto px-6 md:px-12">\n          <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">'
);

// 6. Track Pants section header and section border
code = code.replace(
  '<section className="py-20 bg-[#f7f7f7] text-[#1d1d1d] border-b border-[#d0d0d0] section-reveal" id="track-pants">',
  '<section className="py-20 bg-[#f7f7f7] text-[#1d1d1d] section-reveal" id="track-pants">'
);
code = code.replace(
  'id="track-pants">\n        <div className="max-w-[1720px] mx-auto px-6 md:px-12">\n          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 pb-4 border-b border-neutral-200">',
  'id="track-pants">\n        <div className="max-w-[1720px] mx-auto px-6 md:px-12">\n          <div className="flex flex-col md:flex-row md:items-end justify-between mb-8">'
);

// 7. Quality Grades section header and section border
code = code.replace(
  '<section className="py-20 bg-white text-[#1d1d1d] border-b border-[#d0d0d0] section-reveal" id="quality-grades">',
  '<section className="py-20 bg-white text-[#1d1d1d] section-reveal" id="quality-grades">'
);
code = code.replace(
  'id="quality-grades">\n        <div className="max-w-[1720px] mx-auto px-6 md:px-12">\n          <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 pb-4 border-b border-[#d0d0d0] gap-4">',
  'id="quality-grades">\n        <div className="max-w-[1720px] mx-auto px-6 md:px-12">\n          <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">'
);

// Inside Quality cards: remove internal border-t lines above button
code = code.replace('<div className="pt-6 border-t border-[#f0f0f0] mt-6">', '<div className="pt-4 mt-auto">');
code = code.replace('<div className="pt-6 border-t border-[#333333] mt-6">', '<div className="pt-4 mt-auto">');
code = code.replace('<div className="pt-6 border-t border-[#f0f0f0] mt-6">', '<div className="pt-4 mt-auto">');

// 8. Reviews section header and section border
code = code.replace(
  '<section className="py-20 bg-[#f7f7f7] text-[#1d1d1d] border-b border-[#d0d0d0] section-reveal" id="reviews">',
  '<section className="py-20 bg-[#f7f7f7] text-[#1d1d1d] section-reveal" id="reviews">'
);
code = code.replace(
  'id="reviews">\n        <div className="max-w-[1720px] mx-auto px-6 md:px-12">\n          <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 pb-4 border-b border-[#d0d0d0] gap-4">',
  'id="reviews">\n        <div className="max-w-[1720px] mx-auto px-6 md:px-12">\n          <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">'
);

// Inside Review cards: remove border-t above author line
code = code.replace(/<p className="mt-auto pt-4 border-t border-\[#d0d0d0\] text-xs text-\[#5f5f5f\] font-sans">/g, '<p className="mt-auto pt-4 text-xs text-[#5f5f5f] font-sans">');

// 9. Product Card: remove internal border-t above the price/add-to-bag row
code = code.replace(
  'className={`flex items-center justify-between mt-auto pt-3 border-t ${\n          isDarkSection ? \'border-[#333333]\' : \'border-[#e5e5e5]\'\n        }`}',
  'className="flex items-center justify-between mt-auto pt-3"'
);

fs.writeFileSync('client/src/pages/Storefront.jsx', code, 'utf8');
console.log('Successfully cleaned unnecessary borders and horizontal lines!');

