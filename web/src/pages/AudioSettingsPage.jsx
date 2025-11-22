import React from "react";

export default function AudioSettingsPage() {
  return (
    <div className="page audio-settings-page">
      <h1>🔊 Voice Settings</h1>
      <div className="settings-container">
        <div className="setting-group">
          <label>Voice Type</label>
          <select>
            <option>Male</option>
            <option>Female</option>
            <option>Robotic</option>
            <option>Natural</option>
          </select>
        </div>
        <div className="setting-group">
          <label>Speed</label>
          <select>
            <option>Slow (0.7x)</option>
            <option>Normal (1.0x)</option>
            <option>Fast (1.5x)</option>
          </select>
        </div>
        <div className="setting-group">
          <label>Volume</label>
          <input type="range" min="0" max="100" defaultValue="80" />
        </div>
      </div>
    </div>
  );
}
