const express = require("express");
const app = express();
const fetch = require("node-fetch");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const path = require("path");

app.use(express.json());
app.use(express.static(__dirname));

// 🔐 自分専用アカウント（ここ変える！）
const USERNAME = "sironeko";
const PASSWORD_HASH = bcrypt.hashSync("04210421aA", 10); // ←好きなパスワード

// トップ
app.get("/", (req, res) => {
  res.send("OK");
});

// UI表示
app.get("/ui", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

// ログイン（固定ユーザーのみ）
app.post("/login", async (req, res) => {
  const { username, password } = req.body;

  // ユーザー名チェック
  if (username !== USERNAME) {
    return res.send("ユーザー違う");
  }

  // パスワードチェック
  const ok = await bcrypt.compare(password, PASSWORD_HASH);
  if (!ok) {
    return res.send("パスワード違う");
  }

  const token = jwt.sign({ username }, "secret", { expiresIn: "1h" });

  res.json({ token });
});

// 認証
function auth(req, res, next) {
  const token = req.headers.authorization;

  if (!token) return res.send("ログイン必要");

  try {
    jwt.verify(token, "secret");
    next();
  } catch {
    res.send("トークン無効");
  }
}

// プロキシ
app.get("/proxy", auth, async (req, res) => {
  const url = req.query.url;

  if (!url) {
    return res.send("URLがない");
  }

  try {
    const response = await fetch(url);
    const data = await response.text();

    res.send(data);
  } catch (err) {
    res.send("エラー");
  }
});

// 起動
app.listen(3000, () => {
  console.log("http://localhost:3000");
});
