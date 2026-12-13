import "dotenv/config";
import express from "express";
import bootstrap from "./src/app.controller.js";

const app = express();
const port = process.env.PORT || 5890;

bootstrap(app)
  .then(() => {
    app.listen(port, (error) => {
      if (error) {
        console.log("unable to start the server:", error.message);
        process.exit(1);
      }
      console.log(`server running on port ${port}`);
    });
  })
  .catch((error) => {
    console.log("failed to start the app:", error.message);
    process.exit(1);
  });