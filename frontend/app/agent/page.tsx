"use client"

import { useState } from "react"
import { AgentTourLayout } from "@/components/agent/agent-tour-layout"
import { TourDashboard } from "@/components/agent/tour-dashboard"
import { StartTourScreen } from "@/components/agent/start-tour-screen"
import { TourInProgress } from "@/components/agent/tour-in-progress"
import { EndTourScreen } from "@/components/agent/end-tour-screen"

type TourState = "idle" | "active" | "ended"

export default function AgentPage() {
  const [tourState, setTourState] = useState<TourState>("idle")

  return (
    <AgentTourLayout>
      {tourState === "idle" && (
        <>
          <TourDashboard />
          <StartTourScreen onStart={() => setTourState("active")} />
        </>
      )}

      {tourState === "active" && <TourInProgress onEnd={() => setTourState("ended")} />}

      {tourState === "ended" && <EndTourScreen onStartNew={() => setTourState("idle")} />}
    </AgentTourLayout>
  )
}
