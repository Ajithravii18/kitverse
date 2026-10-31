import fs from 'fs';

let s = fs.readFileSync('client/src/pages/Storefront.jsx', 'utf8');
s = s.replace("const TARGET_HERO_TITLE = 'KITVERSE';", "const TARGET_HERO_TITLE = 'KITVERSE.IN';");
s = s.replace('h-[calc(100vh-80px)]', 'h-[calc(100vh-114px)]');
s = s.replace('max-h-[72vh] sm:max-h-[76vh] lg:max-h-[80vh]', 'max-h-[64vh] sm:max-h-[67vh] lg:max-h-[70vh]');
s = s.replace('className="absolute bottom-4 sm:bottom-6 inset-x-0 z-30 px-6 md:px-12 pointer-events-auto"', 'className="absolute bottom-2 sm:bottom-3 inset-x-0 z-30 px-6 md:px-12 pointer-events-auto"');
s = s.replace('pt-3 sm:pt-4', 'pt-2 sm:pt-2.5');

fs.writeFileSync('client/src/pages/Storefront.jsx', s, 'utf8');
console.log('Updated Storefront.jsx successfully');

