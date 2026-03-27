import https from 'https';

const url = 'https://deliver.kontent.ai/12bdfa07-4079-001e-9abe-cc389ddacf35/items';

https.get(url, (res) => {
  let data = '';
  res.on('data', (chunk) => data += chunk);
  res.on('end', () => {
    console.log("COMPLETE API RESPONSE:");
    console.log(JSON.stringify(JSON.parse(data), null, 2));
  });
}).on("error", (err) => {
  console.log("Error: " + err.message);
});
