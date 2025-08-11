const os = require('os');
const ping = require('ping');
const FastSpeedtest = require("fast-speedtest-api");
const https = require('https');
const fs = require('fs');

// ---- Network Info ----
console.log("=== Network Interfaces ===");
const nets = os.networkInterfaces();
for (const name of Object.keys(nets)) {
  for (const net of nets[name]) {
    if (net.family === 'IPv4' && !net.internal) {
      console.log(`${name}: ${net.address}`);
    }
  }
}

// ---- Ping Test ----
(async () => {
  console.log("\n=== Ping Test ===");
  const host = '8.8.8.8';
  try {
    const res = await ping.promise.probe(host);
    console.log(`Ping to ${host}: ${res.time} ms`);
  } catch (error) {
    console.error(`Ping error: ${error.message}`);
  }
})();

// ---- Speed Test ----
(async () => {
  console.log("\n=== Speed Test ===");
  
  // Download Speed Test using Fast.com
  try {
    console.log("Testing download speed...");
    let speedtest = new FastSpeedtest({
      token: "YXNkZmFzZGxmbnNkYWZoYXNkZmhrYWxm",
      verbose: false,
      timeout: 10000,
      https: true,
      urlCount: 5,
      bufferSize: 8,
      unit: FastSpeedtest.UNITS.Mbps
    });
    
    let downloadSpeed = await speedtest.getSpeed();
    console.log(`Download Speed: ${downloadSpeed} Mbps`);
    
    // Upload Speed Test (Custom implementation)
    console.log("Testing upload speed...");
    const uploadSpeed = await testUploadSpeed();
    console.log(`Upload Speed: ${uploadSpeed} Mbps`);
    
  } catch (error) {
    console.error("Speed test error:", error.message);
  }
})();

// Custom Upload Speed Test Function
async function testUploadSpeed() {
  const tests = [
    () => testUploadToHttpBin(),
    () => testUploadToPostmanEcho(),
    () => testUploadToRequestCatcher()
  ];
  
  for (const test of tests) {
    try {
      return await test();
    } catch (error) {
      console.log(`Upload test failed, trying next method...`);
      continue;
    }
  }
  
  return "Unable to test upload speed";
}

async function testUploadToHttpBin() {
  return new Promise((resolve, reject) => {
    const testData = Buffer.alloc(512 * 1024, 'A'); // 512KB test
    
    const options = {
      hostname: 'httpbin.org',
      port: 443,
      path: '/post',
      method: 'POST',
      headers: {
        'Content-Type': 'application/octet-stream',
        'Content-Length': testData.length
      },
      timeout: 10000
    };

    const startTime = Date.now();
    
    const req = https.request(options, (res) => {
      const endTime = Date.now();
      const duration = (endTime - startTime) / 1000;
      const speedMbps = (testData.length * 8) / (duration * 1000 * 1000);
      resolve(speedMbps.toFixed(2));
    });

    req.on('error', reject);
    req.on('timeout', () => reject(new Error('Upload test timeout')));
    req.write(testData);
    req.end();
  });
}

async function testUploadToPostmanEcho() {
  return new Promise((resolve, reject) => {
    const testData = Buffer.alloc(512 * 1024, 'B'); // 512KB test
    
    const options = {
      hostname: 'postman-echo.com',
      port: 443,
      path: '/post',
      method: 'POST',
      headers: {
        'Content-Type': 'application/octet-stream',
        'Content-Length': testData.length
      },
      timeout: 10000
    };

    const startTime = Date.now();
    
    const req = https.request(options, (res) => {
      const endTime = Date.now();
      const duration = (endTime - startTime) / 1000;
      const speedMbps = (testData.length * 8) / (duration * 1000 * 1000);
      resolve(speedMbps.toFixed(2));
    });

    req.on('error', reject);
    req.on('timeout', () => reject(new Error('Upload test timeout')));
    req.write(testData);
    req.end();
  });
}

async function testUploadToRequestCatcher() {
  return new Promise((resolve, reject) => {
    const testData = Buffer.alloc(256 * 1024, 'C'); // 256KB test
    
    const options = {
      hostname: 'reqres.in',
      port: 443,
      path: '/api/users',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': testData.length
      },
      timeout: 10000
    };

    const startTime = Date.now();
    
    const req = https.request(options, (res) => {
      const endTime = Date.now();
      const duration = (endTime - startTime) / 1000;
      const speedMbps = (testData.length * 8) / (duration * 1000 * 1000);
      resolve(speedMbps.toFixed(2));
    });

    req.on('error', reject);
    req.on('timeout', () => reject(new Error('Upload test timeout')));
    req.write(testData);
    req.end();
  });
}

// ---- Additional Network Diagnostics ----
(async () => {
  console.log("\n=== Additional Network Info ===");
  
  // DNS Resolution Test
  try {
    const dns = require('dns').promises;
    const dnsStart = Date.now();
    await dns.lookup('google.com');
    const dnsTime = Date.now() - dnsStart;
    console.log(`DNS Resolution Time: ${dnsTime} ms`);
  } catch (error) {
    console.error(`DNS test error: ${error.message}`);
  }
  
  // Multiple ping tests for better average
  console.log("\n=== Extended Ping Test ===");
  const hosts = ['8.8.8.8', '1.1.1.1', 'google.com'];
  
  for (const host of hosts) {
    try {
      const res = await ping.promise.probe(host);
      console.log(`Ping to ${host}: ${res.time} ms (${res.alive ? 'alive' : 'dead'})`);
    } catch (error) {
      console.error(`Ping to ${host} failed: ${error.message}`);
    }
  }
})();