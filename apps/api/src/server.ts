import app from "./app";
import dotenv from "dotenv";
import { startCleanupJob } from "./services/cleanup.service";

dotenv.config();

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📊 Environment: ${process.env.NODE_ENV}`);
  
  // Start the cleanup job for expired transactions
  startCleanupJob();
});
