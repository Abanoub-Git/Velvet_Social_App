import express from "express";
import mongoose from "mongoose";
import { DB_URI } from "../config.js";
import { realtimeGateway } from "../modules/index.js";


export const bootstrapDB = async (app:express.Application, port:number) => {
  try {
    await mongoose.connect(DB_URI, { serverSelectionTimeoutMS: 30000 });
    console.log("DB Connected Successfully 🌸");
    const httpServer = app.listen(port, () => console.log(`Example app listening on port ${port}!`))
    realtimeGateway.initializeIo(httpServer)
  } catch (error) {
    console.log(error);
    console.log("Fail to connect on DB ❌");
  }
};