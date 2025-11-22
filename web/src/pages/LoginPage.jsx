import React from "react";

export default function LoginPage() {
  return (
    <div className="page login-page">
      <div className="login-container">
        <h1>🔒 Locked Checklist</h1>
        <p>Time-Locked Daily Tasks with Voice Feedback</p>
        <form>
          <input type="email" placeholder="Email" required />
          <input type="password" placeholder="Password" required />
          <button type="submit">Login</button>
        </form>
        <p>
          Don't have an account? <a href="/register">Sign up</a>
        </p>
      </div>
    </div>
  );
}
