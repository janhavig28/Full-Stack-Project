const express = require("express");
const mysql = require("mysql2");
const bodyParser = require("body-parser");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const app = express();
const PORT = 5000;

// ⭐ SERVE PUBLIC FOLDER (IMPORTANT)
app.use(express.static(__dirname + "/public"));
app.use(bodyParser.json());

// ================= MYSQL =================
const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "Shubhi@1234#", // put your mysql password
  database: "coderisk"
});

db.connect(err=>{
  if(err) throw err;
  console.log("✅ MySQL Connected");
});

// ================= SIGNUP =================
app.post("/signup",(req,res)=>{
  const {name,email,password} = req.body;

  db.query("SELECT * FROM users WHERE email=?",[email], async (err,result)=>{
    if(result.length>0){
      return res.json({success:false,message:"Email exists"});
    }

    const hash = await bcrypt.hash(password,10);

    db.query(
      "INSERT INTO users(name,email,password) VALUES(?,?,?)",
      [name,email,hash],
      (err)=>{
        if(err) throw err;

        const token = jwt.sign({email},SECRET);

        res.json({
          success:true,
          token:token,
          user:{name,email}
        });
      }
    );
  });
});

// ================= LOGIN =================
app.post("/login",(req,res)=>{
  const {email,password} = req.body;

  db.query("SELECT * FROM users WHERE email=?",[email], async (err,result)=>{
    if(result.length==0){
      return res.json({success:false,message:"User not found"});
    }

    const user = result[0];
    const match = await bcrypt.compare(password,user.password);

    if(!match){
      return res.json({success:false,message:"Wrong password"});
    }

    const token = jwt.sign({email:user.email},SECRET);

    res.json({
      success:true,
      token:token,
      user:{name:user.name,email:user.email}
    });
  });
});

// ================= HOME ROUTE =================
app.get("/",(req,res)=>{
  res.sendFile(__dirname+"/index.html");
});

app.listen(PORT,()=>{
  console.log("🚀 Server running → http://localhost:5000");
});
