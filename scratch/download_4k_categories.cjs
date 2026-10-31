const fs = require('fs');
const https = require('https');
const path = require('path');

const targetDir = 'client/public/images/categories/4k';
if (!fs.existsSync(targetDir)) {
  fs.mkdirSync(targetDir, { recursive: true });
}

// 8 curated high-resolution 4k images matching each category:
const categoryImages = [
  {
    name: 'player-version.jpg',
    url: 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=2400&q=90' // High-energy football player match atmosphere
  },
  {
    name: 'master-copy.jpg',
    url: 'https://images.unsplash.com/photo-1600679472829-3044539ce8ed?auto=format&fit=crop&w=2400&q=90' // Elite professional football jersey close detailing
  },
  {
    name: 'first-copy-sets.jpg',
    url: 'https://images.unsplash.com/photo-1516478177764-9fe5bd7e9717?auto=format&fit=crop&w=2400&q=90' // Complete football squad match kit combo
  },
  {
    name: 'fan-version.jpg',
    url: 'https://images.unsplash.com/photo-1518091043644-c1d4457512c6?auto=format&fit=crop&w=2400&q=90' // Terrace football culture & stadium vibe
  },
  {
    name: 'match-shorts.jpg',
    url: 'https://images.unsplash.com/photo-1551958219-acbc608c6377?auto=format&fit=crop&w=2400&q=90' // Dynamic athletic match kick shorts
  },
  {
    name: 'track-pants.jpg',
    url: 'https://images.unsplash.com/photo-1552374196-1ab2a1c593e8?auto=format&fit=crop&w=2400&q=90' // Athletic tapered training track pants
  },
  {
    name: 'retro-archive.jpg',
    url: 'https://images.unsplash.com/photo-1489944440615-453fc2b6a9a9?auto=format&fit=crop&w=2400&q=90' // Historic classic vintage stadium archive
  },
  {
    name: 'collar-polos.jpg',
    url: 'https://images.unsplash.com/photo-1586363104862-3a5e2ab60d99?auto=format&fit=crop&w=2400&q=90' // Classic pique collar polo shirt
  }
];

function download(item) {
  return new Promise((resolve, reject) => {
    const dest = path.join(targetDir, item.name);
    const file = fs.createWriteStream(dest);

    https.get(item.url, (response) => {
      if (response.statusCode >= 300 && response.statusCode < 400 && response.headers.location) {
        https.get(response.headers.location, (redirectRes) => {
          redirectRes.pipe(file);
          file.on('finish', () => {
            file.close();
            console.log('Downloaded redirect:', item.name, fs.statSync(dest).size);
            resolve();
          });
        }).on('error', reject);
      } else {
        response.pipe(file);
        file.on('finish', () => {
          file.close();
          console.log('Downloaded:', item.name, fs.statSync(dest).size);
          resolve();
        });
      }
    }).on('error', reject);
  });
}

(async () => {
  for (const item of categoryImages) {
    await download(item);
  }
  console.log('All 4K category images downloaded successfully!');
})();

