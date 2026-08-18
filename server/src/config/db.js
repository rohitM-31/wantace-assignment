import mongoose from 'mongoose';

let connectionPromise = null;

export function connectDB(uri) {
  if (!uri) {
    throw new Error('DATABASE_URL is not set. Copy server/.env.example to server/.env and fill it in.');
  }

  if (!connectionPromise) {
    mongoose.set('strictQuery', true);
    connectionPromise = mongoose
      .connect(uri)
      .then((conn) => {
        console.log(`[db] connected to ${conn.connection.name}`);
        return conn;
      })
      .catch((err) => {
        connectionPromise = null;
        throw err;
      });
  }

  return connectionPromise;
}
