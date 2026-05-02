const http = require("http");
const fs = require("fs");

const FILE = "./data.json";

// Helper: Read data
const readData = () => {
  const data = fs.readFileSync(FILE);
  return JSON.parse(data);
};

// Helper: Write data
const writedata = (data) => {
  fs.writeFileSync(FILE, JSON.stringify(data, null, 2));
};

const server = http.createServer((req, res) => {
  const { method, url } = req;

  // GET → Read all data
  if (method === "GET" && url === "/items") {
    const data = readData();
    res.end(JSON.stringify(data));
  }

  // POST → Add new item
  else if (method === "POST" && url === "/items") {
    let body = "";
    req.on("data", chunk => body += chunk);
    req.on("end", () => {
      const newItem = JSON.parse(body);
      const data = readData();

      newItem.id = Date.now(); // simple id
      data.push(newItem);

      writeData(data);
      res.end(JSON.stringify(newItem));
    });
  }

  // PUT → Replace full item
  else if (method === "PUT" && url.startsWith("/items/")) {
    const id = parseInt(url.split("/")[2]);
    let body = "";

    req.on("data", chunk => body += chunk);
    req.on("end", () => {
      const updatedItem = JSON.parse(body);
      let data = readData();

      data = data.map(item =>
        item.id === id ? { id, ...updatedItem } : item
      );

      writeData(data);
      res.end("Item fully updated");
    });
  }

  // PATCH → Partial update
  else if (method === "PATCH" && url.startsWith("/items/")) {
    const id = parseInt(url.split("/")[2]);
    let body = "";

    req.on("data", chunk => body += chunk);
    req.on("end", () => {
      const updates = JSON.parse(body);
      let data = readData();

      data = data.map(item =>
        item.id === id ? { ...item, ...updates } : item
      );

      writeData(data);
      res.end("Item partially updated");
    });
  }

  // DELETE → Remove item
  else if (method === "DELETE" && url.startsWith("/items/")) {
    const id = parseInt(url.split("/")[2]);
    let data = readData();

    data = data.filter(item => item.id !== id);
    writeData(data);

    res.end("Item deleted");
  }

  else {
    res.statusCode = 404;
    res.end("Route not found");
  }
});

server.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
});



  

  
     

  