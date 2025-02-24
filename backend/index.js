import express from "express";
import sequelize from "./config/database.js";
import "./models/associations.js";
import cors from "cors";
import cookieParser from "cookie-parser";

const app = express();

app.use(express.json());
app.use(cookieParser());
app.use(cors({ origin: 'http://localhost:5173', credentials: true }));

import userRoutes from "./routes/userRoutes.js";
import qrRoutes from "./routes/qrRoutes.js";

app.use("/users", userRoutes);
app.use("/qr",  qrRoutes);

app.get("/", (req, res) => {
  res.send("QR-generator API");
})

//Sync DB
sequelize.sync({ alter: true }).then(() => {
    console.log("Database synced ✔");
}).catch((error) => {
    console.error("Error syncing database:", error);
});


app.listen(process.env.PORT, () => {
  console.log(`Server is running on port http://localhost:${process.env.PORT}`);
});
