import  express  from  "express" ;
import {
    loginUserAndOperatorRoute as loginUserAndOperator, 
    registerRegularUserRoute as registerRegularUser, 
    registerOperatorRoute as registerOperator, 
    getRegularUserProfileRoute as getRegularUserProfile, 
    getOperatorProfileRoute as getOperatorProfile, 
    updateRegularUserProfileRoute as updateRegularUserProfile,
    updateOperatorProfileRoute as updateOperatorProfile
} from "../Controller/AuthController.js";
import {
    verifyRegularUserToken, 
    verifyOperatorToken
} from "../Config/MiddleWare.js";

const router = express.Router();

// Route for user and operator login
router.post("/login", loginUserAndOperator);
router.post("/register/user", registerRegularUser);
router.post("/register/operator", registerOperator);
router.get("/profile/user", verifyRegularUserToken, getRegularUserProfile);
router.get("/profile/operator", verifyOperatorToken, getOperatorProfile);
router.put("/profile/user", verifyRegularUserToken, updateRegularUserProfile);
router.put("/profile/operator", verifyOperatorToken, updateOperatorProfile);


export default router;