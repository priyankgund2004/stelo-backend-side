const httpException = require("../utils/httpExeption.utils");
const jwt = require("jsonwebtoken");
const dotenv = require("dotenv");
const db = require("../models");

var auth = () => {
  return async function (req, res, next) {
    try {
      var authHeader = req.headers.authorization;
      var bearer = "Bearer ";

      if (!authHeader && !authHeader.startsWith(bearer)) {
        throw new httpException(401, "Access denied. No credential sent!");
      }

      const token = authHeader.replace(bearer, "");
      const secretKey = process.env.SECRET_KEY || "";

      var decode = jwt.verify(token, secretKey);
      
      var input = decode.email;
      
      
      
       var currentUser = await db.user.findOne({
          email: input,
        });
  
      
      if(!currentUser){
        throw new httpException(401 , "Authentication failed !!")
      }
      
      req.currentUser = currentUser;
      next();
    } catch (e) {
        e.status = 401;
        next(e);
    }
  };
};

module.exports = auth;
