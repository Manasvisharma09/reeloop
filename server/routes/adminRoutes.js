const express = require("express");
const router = express.Router();
const { checkToken, checkAdmin ,getAllReturns} = require("../middlewares/auth");
const {getAdminProfile}=require("../middlewares/auth")



router.get("/returns", checkToken, checkAdmin, getAllReturns);
router.get('/me', checkToken, checkAdmin, getAdminProfile);


module.exports = router;
