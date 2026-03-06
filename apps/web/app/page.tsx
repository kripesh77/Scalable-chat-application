"use client";
import { useState } from "react";
import classes from "./page.module.css";
import { useSocket } from "../context/SocketProvider";

export default function Page() {
  const { sendMessage } = useSocket();
  const [message, setMessage] = useState("");
  return (
    <div>
      <div>
        <h1>All messages will appear here</h1>
      </div>
      <div>
        <input
          className={classes["chat-input"]}
          type="text"
          placeholder="Message..."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
        />
        <button
          className={classes["button"]}
          onClick={() => {
            if (!message) return;
            sendMessage(message);
          }}
        >
          Send
        </button>
      </div>
    </div>
  );
}
