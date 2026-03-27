const http = require('http');

http.get('http://localhost:3000/en', res => {
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => {
    // console.log(data); // if needed
    
    // Attempt to extract title
    const titleMatch = data.match(/<title>(.*?)<\/title>/);
    console.log('Title:', titleMatch ? titleMatch[1] : 'No title');
    
    // Next.js error overlays usually embed the error message in the NEXT_DATA script or data-nextjs-dialog-header
    const errorStringMatch = data.match(/"message":\s*"([^"]+)"/g);
    if (errorStringMatch) {
      console.log('Found Messages:', errorStringMatch.slice(0, 5));
    }
    
    const h1Match = data.match(/<h1[^>]*>(.*?)<\/h1>/g);
    if(h1Match) {
        console.log('Headers:', h1Match);
    }
  });
}).on('error', console.error);
