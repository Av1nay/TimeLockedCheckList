import React from "react";
import { AuthProvider } from "./context/AuthContext";
import { TaskProvider } from "./context/TaskContext";
import { AudioProvider } from "./context/AudioContext";
import RootNavigator from "./navigation/RootNavigator";

export default function App() {
  return (
    <AuthProvider>
      <TaskProvider>
        <AudioProvider>
          <RootNavigator />
        </AudioProvider>
      </TaskProvider>
    </AuthProvider>
  );
}
