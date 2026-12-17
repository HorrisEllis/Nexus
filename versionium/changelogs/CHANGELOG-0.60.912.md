# CHANGELOG 0.60.912 — Build works end to end from Idearium's page

James Brooks, 2026-12-17: "i just want it working end to end. pipeline. workflow." · "the visual part of seeing the agent typing and working. the canvas" · "using egx"

- A project's Home has a box for the idea and a Build button. The pipeline lays the slotted core, the local 3b writes the spec and each piece, and the checked zip and its picture are on the page (PL20).
- The tasks are drawn by EGX, with the model's words coming in as they are written (PL21).
- COS no longer puts a model to sleep in the middle of a build.
- The spec step turns one unit into another in a step of its own.
- The agents' edit tool works: an older page's address was catching every edit and refusing it. The project is given to the chunk tool by itself. Each tool's allowed words are in what the agent reads.
- One slow tool no longer holds up every other ask: three threads, not one.
- The plan page: 25 s to 1.4 s.
- Open: tools that need a system that is off (Versionium, Guardian, Diagnostic, Intelligence) fail saying so; ollama_generate still asks Ollama; systems built from a whole spec (PL22).
