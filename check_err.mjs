const res = await fetch('http://localhost:3000/en');
const data = await res.text();

const titleMatch = data.match(/<title>(.*?)<\/title>/);
console.log('Title:', titleMatch ? titleMatch[1] : 'No title');

const messageRegex = /"message":"([^"]+)"/g;
let match;
while ((match = messageRegex.exec(data)) !== null) {
  console.log('Message:', match[1]);
}

const fileRegex = /"file":"([^"]+)"/g;
while ((match = fileRegex.exec(data)) !== null) {
  console.log('File:', match[1]);
}
