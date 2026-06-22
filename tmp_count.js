const fs=require('fs');
const s=fs.readFileSync('index.html','utf8');
const count=(s.match(/<article class="product product--card/g)||[]).length;
console.log('product cards:',count);

