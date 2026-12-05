import http from "node:http";
import { Server } from "socket.io";
import type { ClientToServerEvents, ServerToClientEvents } from "./shared/types.ts";

export function attachWebSocket(httpServer: http.Server) {
    const wss = new Server<ClientToServerEvents, ServerToClientEvents> (httpServer);
    
    wss.on("connection", (socket) => {
        wss.emit("study:presence", {count: wss.sockets.sockets.size});
        
        socket.on("study:finish", (data) => {
            if(typeof data.accuracy !== "number" 
                || !Number.isFinite(data.accuracy)
                || typeof data.collectionTitle !== "string") return;

            if(data.collectionTitle.length > 80 || data.collectionTitle.length < 0) data.collectionTitle = "a deck";
            
            const accuracy = Math.round(Math.min(Math.max(data.accuracy, 0), 100));
            const collectionTitle = data.collectionTitle.trim();
            
            socket.broadcast.emit("study:activity", {text: `A student finished ${collectionTitle} (${accuracy}% accuracy)`});
        });
        
        socket.on("disconnect", () => {
            wss.emit("study:presence", {count: wss.sockets.sockets.size});
        });
        
    });

    return wss;
}