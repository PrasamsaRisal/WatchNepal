// Test/stress-test.js
const http = require('http');

const TARGET_URL = 'http://localhost:9000';
const DURATION = 30000; // Attack for 30 seconds
const FIRE_RATE = 5;    // Send a new request every 5 milliseconds (200 requests/sec)

console.log(`🚀 Starting stress test on ${TARGET_URL}...`);
console.log(`Firing requests every ${FIRE_RATE}ms for ${DURATION / 1000} seconds.\n`);

let requestCount = 0;
let errorCount = 0;

// 1. Start the attack loop
const attack = setInterval(() => {
  requestCount++;
  
  // Fire and forget: we don't wait for the response, we just spam the server
  const req = http.get(TARGET_URL, (res) => {
    res.on('data', () => {}); // Consume data to prevent memory leaks
  }).on('error', (err) => {
    errorCount++;
  });
  
  req.end();
}, FIRE_RATE);

// 2. Stop the attack automatically after the duration
setTimeout(() => {
  clearInterval(attack);
  console.log(`\n🏁 Stress test finished!`);
  console.log(`Total requests fired: ${requestCount}`);
  console.log(`Total connection errors caused: ${errorCount}`);
  process.exit(0);
}, DURATION);