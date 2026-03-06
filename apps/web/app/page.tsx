"use client";
import { FormEvent, useState } from "react";
import classes from "./page.module.css";
import { useSocket } from "../context/SocketProvider";

export default function Page() {
  const { sendMessage, messages } = useSocket();
  const [message, setMessage] = useState("");

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!message) return;
    sendMessage(message);
    setMessage("");
  }
  return (
    <div>
      <div>
        <h1>All messages will appear here</h1>
      </div>
      <form onSubmit={handleSubmit}>
        <input
          className={classes["chat-input"]}
          type="text"
          placeholder="Message..."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
        />
        <button className={classes["button"]}>Send</button>
      </form>
      <div>
        {messages.map((e, i) => (
          <li key={`${e}${i}`}>{e}</li>
        ))}
      </div>
    </div>
  );
}
