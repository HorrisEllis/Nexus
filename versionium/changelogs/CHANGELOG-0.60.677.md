# 0.60.677: the COS UI stays up; the pipeline keeps going on its own

James Brooks, 2026-12-03: "im sick of it crashing and kicking me out" · "it needs to not stop. it needs to figure it out. figure it out" · "just get it stable".

- **COS's UI floats.** The cockpit is its own process, started outside COS's process tree, so neither a manager restart nor the service's kill closes it. If it's already running, COS adopts it. Seen working: the cockpit answered while the manager was restarting.
- **The service is more patient.** It allows 10 missed health checks in a row before killing a busy COS, up from 3. With 3, a COS blocked by work was killed about every 11 minutes, which cut every pipeline run short. The new limit is in force since James restarted the service.
- **An open dependency is built first.** When a build step is refused because a phase it needs is still open (DEPS_OPEN), the step grows a branch that builds that phase, then tries itself again (cos/automation/deps.eg). Seen live: RQ2 refused → RQ1's build grown.
- **A system that's down is woken.** When a step is refused because a system didn't answer, it asks COS to wake that system, then tries again. It never wakes the same system twice in one run.
- **A refused API step keeps its whole answer.** Before, only 200 characters of text survived, so the dependency list was cut off.
- **Canvas:** a left click on a step or gate opens its node menu.

Not yet: RQ2 has not been built end to end. The COS app's Versions page doesn't show the app's own version or update it.
