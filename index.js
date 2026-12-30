const http = require("http");
const PORT = process.env.PORT || 3000;
let events = [];
let online = new Map();

http.createServer((req, res) => {
  if (req.method === "POST" && req.url === "/api/events") {
    let body = "";
    req.on("data", c => body += c);
    req.on("end", () => {
      try {
        const d = JSON.parse(body || "{}");
        if (!d.event || !d.username) {
          res.writeHead(400);
          return res.end();
        }
        const msg = d.event === "join"
          ? "دخل اللاعب: " + d.username
          : "خرج اللاعب: " + d.username;
        events.unshift({
          event: d.event,
          userId: d.userId,
          username: d.username,
          time: d.time || Date.now(),
          msg: msg
        });
        if (events.length > 500) events.length = 500;
        if (d.event === "join") online.set(String(d.userId), d.username);
        if (d.event === "leave") online.delete(String(d.userId));
        console.log("[olliE] " + msg);
        res.writeHead(200, {"Content-Type": "application/json"});
        res.end(JSON.stringify({ok: true}));
      } catch (e) {
        res.writeHead(400);
        res.end();
      }
    });
    return;
  }

  if (req.url === "/api/events") {
    res.writeHead(200, {"Content-Type": "application/json"});
    res.end(JSON.stringify({
      events: events,
      online: Array.from(online.entries())
    }));
    return;
  }

  const html = [
    "<!DOCTYPE html>",
    "<html lang='ar' dir='rtl'><head>",
    "<meta charset='UTF-8'>",
    "<meta name='viewport' content='width=device-width,initial-scale=1'>",
    "<title>RS Tracker</title>",
    "<style>body{margin:0;font-family:Tahoma;background:#0f0f13;color:#eee;padding:14px}",
    ".card{background:#17171e;border:1px solid #2c2c38;border-radius:12px;padding:16px;margin-bottom:12px}",
    ".e{padding:8px;border-bottom:1px solid #222;font-family:monospace;font-size:12px}",
    ".join{color:#63d68a}.leave{color:#ff7b6b}</style></head><body>",
    "<div class='card'><h1>RS Tracker</h1><div>Place ID: 13853493395</div></div>",
    "<div class='card'><div id='log'>لا توجد أحداث بعد...</div></div>",
    "<script>setInterval(function(){fetch('/api/events').then(function(r){return r.json()}).then(function(d){",
    "var el=document.getElementById('log');",
    "if(!d.events.length)return;",
    "el.innerHTML=d.events.map(function(e){",
    "return '<div class=e '+e.event+'>'+e.msg+'</div>';",
    "}).join('');",
    "})},1500);</script></body></html>"
  ].join("");

  res.writeHead(200, {"Content-Type": "text/html; charset=utf-8"});
  res.end(html);
}).listen(PORT, "0.0.0.0", () => {
  console.log("RS Tracker on :" + PORT);
});
