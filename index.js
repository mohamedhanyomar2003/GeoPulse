import { bootstrap } from "./src/app.js";
import express from "express";
import { connectDB } from "./src/common/config/database.js";
import { initAssociations, bootstrapAdmin } from "./src/common/config/models.js";
import { db } from "./src/common/config/database.js";

const app = express();
bootstrap(app, express);
const startServer = async () => {
    await connectDB()
    initAssociations();
    await db.sync({ alter: true });
    await bootstrapAdmin();
    app.listen(process.env.PORT || 3000, () => {
        console.log(`Server is running on port ${process.env.PORT || 3000}`);
    });
}
startServer();
